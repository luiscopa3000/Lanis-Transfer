import { describe, it, expect, vi, beforeEach } from "vitest";
import { PairingModule } from "./PairingModule";
import { PAIRING_MESSAGE_TYPE } from "@/core/domain/types";
import type {
  ISignalingTransport,
  SignalingTransportEvent,
  SignalingTransportListener,
} from "@/core/domain/interfaces";

function profile(name: string) {
  return {
    os: "TestOS",
    platform: "test",
    language: "es",
    userAgent: "vitest",
    type: "desktop" as const,
    deviceName: name,
  };
}

class FakeTransport implements ISignalingTransport {
  localId: string | null = "local-test";
  private listeners: SignalingTransportListener[] = [];
  sent: { peerId: string; payload: unknown }[] = [];
  connects: string[] = [];
  disposed = false;

  async start(): Promise<string> {
    this.localId = "local-test";
    return this.localId;
  }

  connect(remotePeerId: string): void {
    this.connects.push(remotePeerId);
  }

  send(peerId: string, payload: unknown): void {
    this.sent.push({ peerId, payload });
  }

  subscribe(listener: SignalingTransportListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  dispose(): void {
    this.disposed = true;
  }

  emit(ev: SignalingTransportEvent): void {
    for (const l of this.listeners) l(ev);
  }
}

describe("PairingModule", () => {
  let transport: FakeTransport;
  let pairing: PairingModule;

  beforeEach(() => {
    transport = new FakeTransport();
    pairing = new PairingModule(transport, profile("A"));
  });

  it("start suscribe antes de abrir el transporte y devuelve el id local", async () => {
    const id = await pairing.start();
    expect(id).toBe("local-test");
  });

  it("al abrir un par envía handshake con el perfil local", async () => {
    await pairing.start();
    transport.emit({ type: "peer-open", peerId: "peer-1" });
    expect(transport.sent).toContainEqual({
      peerId: "peer-1",
      payload: {
        type: PAIRING_MESSAGE_TYPE.DEVICE_HANDSHAKE,
        payload: profile("A"),
      },
    });
    const peers = pairing.getAllPeers();
    expect(peers).toHaveLength(1);
    expect(peers[0].id).toBe("peer-1");
  });

  it("actualiza el perfil remoto al recibir handshake", async () => {
    await pairing.start();
    transport.emit({ type: "peer-open", peerId: "peer-1" });
    transport.sent.length = 0;
    transport.emit({
      type: "data",
      peerId: "peer-1",
      payload: {
        type: PAIRING_MESSAGE_TYPE.DEVICE_HANDSHAKE,
        payload: profile("Remoto"),
      },
    });
    const peers = pairing.getAllPeers();
    expect(peers[0].details?.deviceName).toBe("Remoto");
  });

  it("reenvía datos que no son handshake a observadores de señal", async () => {
    const onSignal = vi.fn();
    pairing.subscribeToSignals(onSignal);
    await pairing.start();
    transport.emit({ type: "peer-open", peerId: "peer-1" });
    const sdp = { type: "offer", sdp: "x" };
    transport.emit({ type: "data", peerId: "peer-1", payload: sdp });
    expect(onSignal).toHaveBeenCalledWith("peer-1", sdp);
  });

  it("updateLocalProfileName difunde el nuevo perfil a todos los pares", async () => {
    await pairing.start();
    transport.emit({ type: "peer-open", peerId: "p1" });
    transport.emit({ type: "peer-open", peerId: "p2" });
    transport.sent.length = 0;
    pairing.updateLocalProfileName("Nuevo");
    const handshakes = transport.sent.filter(
      (s) =>
        typeof s.payload === "object" &&
        s.payload !== null &&
        "type" in s.payload &&
        (s.payload as { type: string }).type ===
          PAIRING_MESSAGE_TYPE.DEVICE_HANDSHAKE,
    );
    expect(handshakes).toHaveLength(2);
    expect(
      (handshakes[0].payload as { payload: { deviceName: string } }).payload
        .deviceName,
    ).toBe("Nuevo");
  });

  it("elimina el par al recibir peer-close", async () => {
    await pairing.start();
    transport.emit({ type: "peer-open", peerId: "peer-1" });
    expect(pairing.getAllPeers()).toHaveLength(1);
    transport.emit({ type: "peer-close", peerId: "peer-1" });
    expect(pairing.getAllPeers()).toHaveLength(0);
  });

  it("dispose libera el transporte", async () => {
    await pairing.start();
    pairing.dispose();
    expect(transport.disposed).toBe(true);
  });
});
