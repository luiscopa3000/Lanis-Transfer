import {
  PAIRING_MESSAGE_TYPE,
  type DeviceProfile,
  type PairedPeer,
} from "@/core/domain/types";
import type {
  ISignalingTransport,
  SignalingTransportEvent,
} from "@/core/domain/interfaces";

type DevicesObserver = (devices: PairedPeer[]) => void;
type SignalObserver = (fromId: string, signalData: unknown) => void;
type MyProfileObserver = (profile: DeviceProfile) => void;

function isDeviceHandshake(
  data: unknown,
): data is { type: string; payload: DeviceProfile } {
  return (
    typeof data === "object" &&
    data !== null &&
    "type" in data &&
    (data as { type: string }).type === PAIRING_MESSAGE_TYPE.DEVICE_HANDSHAKE &&
    "payload" in data &&
    typeof (data as { payload: unknown }).payload === "object" &&
    (data as { payload: unknown }).payload !== null
  );
}

/**
 * Lógica de emparejamiento: perfiles, handshake y reenvío de señales opacas (SDP/ICE).
 * El transporte real (Peer.js) se inyecta vía ISignalingTransport.
 */
export class PairingModule {
  private readonly transport: ISignalingTransport;
  private localProfile: DeviceProfile;
  private readonly peers = new Map<string, PairedPeer>();
  private unsubscribeTransport: (() => void) | null = null;
  private started = false;

  private deviceObservers: DevicesObserver[] = [];
  private signalObservers: SignalObserver[] = [];
  private myProfileObservers: MyProfileObserver[] = [];

  constructor(transport: ISignalingTransport, initialProfile: DeviceProfile) {
    this.transport = transport;
    this.localProfile = { ...initialProfile };
  }

  async start(): Promise<string> {
    if (this.started) {
      const id = this.transport.localId;
      if (!id) throw new Error("PairingModule: transport sin id local");
      return id;
    }
    this.started = true;
    // Suscribirse antes de start() para no perder conexiones entrantes tempranas.
    this.unsubscribeTransport = this.transport.subscribe((ev) =>
      this.onTransportEvent(ev),
    );
    return this.transport.start();
  }

  private onTransportEvent(event: SignalingTransportEvent): void {
    switch (event.type) {
      case "peer-open":
        this.onPeerOpen(event.peerId);
        break;
      case "peer-close":
        this.onPeerClose(event.peerId);
        break;
      case "data":
        this.onPeerData(event.peerId, event.payload);
        break;
      case "error":
        console.error("[PairingModule] transport error:", event.error);
        break;
      default:
        break;
    }
  }

  private onPeerOpen(peerId: string): void {
    if (this.peers.has(peerId)) return;
    this.peers.set(peerId, {
      id: peerId,
      status: "online",
      joinedAt: new Date(),
    });
    this.transport.send(peerId, {
      type: PAIRING_MESSAGE_TYPE.DEVICE_HANDSHAKE,
      payload: this.localProfile,
    });
    this.notifyDevicesChanged();
  }

  private onPeerData(peerId: string, payload: unknown): void {
    if (isDeviceHandshake(payload)) {
      const peer = this.peers.get(peerId);
      if (peer) {
        peer.details = payload.payload;
        this.notifyDevicesChanged();
      }
      return;
    }
    this.notifySignalReceived(peerId, payload);
  }

  private onPeerClose(peerId: string): void {
    if (this.peers.delete(peerId)) {
      this.notifyDevicesChanged();
    }
  }

  connectToPeer(remotePeerId: string): void {
    if (this.peers.has(remotePeerId)) return;
    this.transport.connect(remotePeerId);
  }

  updateLocalProfileName(name: string): void {
    this.localProfile = { ...this.localProfile, deviceName: name };
    this.notifyMyProfileChanged();
    const message = {
      type: PAIRING_MESSAGE_TYPE.DEVICE_HANDSHAKE,
      payload: this.localProfile,
    };
    for (const peer of this.peers.values()) {
      this.transport.send(peer.id, message);
    }
  }

  /** Reemplaza el perfil completo (p. ej. tras leer detalles del dispositivo en cliente) */
  setLocalProfile(profile: DeviceProfile): void {
    this.localProfile = { ...profile };
    this.notifyMyProfileChanged();
  }

  sendSignal(targetPeerId: string, signalPayload: unknown): void {
    this.transport.send(targetPeerId, signalPayload);
  }

  getLocalProfile(): DeviceProfile {
    return { ...this.localProfile };
  }

  getAllPeers(): PairedPeer[] {
    return Array.from(this.peers.values());
  }

  subscribeToPeers(callback: DevicesObserver): () => void {
    this.deviceObservers.push(callback);
    callback(this.getAllPeers());
    return () => {
      this.deviceObservers = this.deviceObservers.filter((cb) => cb !== callback);
    };
  }

  subscribeToSignals(callback: SignalObserver): () => void {
    this.signalObservers.push(callback);
    return () => {
      this.signalObservers = this.signalObservers.filter((cb) => cb !== callback);
    };
  }

  subscribeToLocalProfile(callback: MyProfileObserver): () => void {
    this.myProfileObservers.push(callback);
    callback(this.getLocalProfile());
    return () => {
      this.myProfileObservers = this.myProfileObservers.filter(
        (cb) => cb !== callback,
      );
    };
  }

  dispose(): void {
    this.unsubscribeTransport?.();
    this.unsubscribeTransport = null;
    this.peers.clear();
    this.transport.dispose();
    this.started = false;
  }

  private notifyDevicesChanged(): void {
    const list = this.getAllPeers();
    this.deviceObservers.forEach((cb) => cb(list));
  }

  private notifySignalReceived(fromId: string, data: unknown): void {
    this.signalObservers.forEach((cb) => cb(fromId, data));
  }

  private notifyMyProfileChanged(): void {
    const p = this.getLocalProfile();
    this.myProfileObservers.forEach((cb) => cb(p));
  }
}
