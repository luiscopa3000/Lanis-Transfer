//src/modules/signaling-devices/services/signaling.service.ts

import { lanisEngine, EngineState } from "@/services/lanis-engine";
import { getTechnicalDetails } from "../utils/device-parser.util";

export class SignalingService {
  private static remoteMetadata = new Map<string, any>();
  private static lastSeen = new Map<string, number>(); // Registro de actividad
  private static metadataObservers: ((data: Map<string, any>) => void)[] = [];

  private static sentToPeers = new Set<string>();
  private static isInitialized = false;
  private static cleanupInterval: NodeJS.Timeout | null = null;

  private static customDeviceName: string | null = null;

  /**
   * Inicializa el servicio de señalización.
   */
  public static initialize(id: string) {
    if (this.isInitialized) return;
    this.isInitialized = true;

    // Dentro de SignalingService.initialize
    lanisEngine.onData((remoteId, data) => {
      // OPTIMIZACIÓN: Si el dato es un ArrayBuffer o Blob, ignorar de inmediato.
      // Este servicio no maneja archivos.
      if (data instanceof ArrayBuffer || data instanceof Blob) return;

      this.lastSeen.set(remoteId, Date.now());

      if (data?.type === "SIGNALLING_IDENT") {
        this.remoteMetadata.set(remoteId, data.payload);
        this.notifyMetadata();
      }
    });

    // 2. Handshake cuando se abre una conexión
    lanisEngine.subscribe((state) => {
      state.connections.forEach((conn) => {
        if (conn.open && !this.sentToPeers.has(conn.peer)) {
          this.broadcastMyIdentity(conn.peer);
          this.sentToPeers.add(conn.peer);
          this.lastSeen.set(conn.peer, Date.now());
        }
      });
    });

    // 3. Iniciar bucle de monitoreo
    this.startMonitorLoop();

    lanisEngine.boot(id);
  }

  /**
   * Bucle que envía latidos y limpia dispositivos muertos
   */
  private static startMonitorLoop() {
    if (this.cleanupInterval) clearInterval(this.cleanupInterval);

    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      const state = lanisEngine.getState();
      const TIMEOUT = 8000; // Si no responde en 8 segundos, se va.

      let hasChanges = false;

      // A. Enviar Latido (Heartbeat) a todos los que considero abiertos
      state.connections.forEach((conn) => {
        if (conn.open) {
          lanisEngine.send(conn.peer, { type: "HEARTBEAT" });
        }
      });

      // B. Verificar quién ha muerto (Muerte silenciosa)
      this.remoteMetadata.forEach((_, peerId) => {
        const lastActivity = this.lastSeen.get(peerId) || 0;
        const diff = now - lastActivity;

        // Si el motor dice que cerró O si pasó el tiempo de espera
        if (
          diff > TIMEOUT ||
          !state.connections.has(peerId) ||
          !state.connections.get(peerId)?.open
        ) {
          this.remoteMetadata.delete(peerId);
          this.lastSeen.delete(peerId);
          this.sentToPeers.delete(peerId);
          hasChanges = true;
          console.log(`[Signaling] Dispositivo eliminado por inactividad: ${peerId}`);
        }
      });

      if (hasChanges) this.notifyMetadata();
    }, 3000); // Revisar cada 3 segundos
  }

  public static getMyCurrentName(): string {
    const info = getTechnicalDetails();
    return this.customDeviceName || info.deviceName;
  }

  public static updateLocalName(newName: string) {
    this.customDeviceName = newName;
    const state = lanisEngine.getState();
    state.connections.forEach((conn) => {
      if (conn.open) this.broadcastMyIdentity(conn.peer);
    });
    this.notifyMetadata();
  }

  private static broadcastMyIdentity(targetPeerId: string) {
    const info = getTechnicalDetails();
    lanisEngine.send(targetPeerId, {
      type: "SIGNALLING_IDENT",
      payload: {
        name: this.getMyCurrentName(),
        os: info.os,
        type: info.type,
      },
    });
  }

  public static connect(targetId: string) {
    lanisEngine.connect(targetId);
  }

  public static subscribeToEngine(callback: (state: EngineState) => void) {
    return lanisEngine.subscribe(callback);
  }

  public static subscribeToMetadata(callback: (meta: Map<string, any>) => void) {
    this.metadataObservers.push(callback);
    callback(new Map(this.remoteMetadata));
    return () => {
      this.metadataObservers = this.metadataObservers.filter((o) => o !== callback);
    };
  }

  private static notifyMetadata() {
    const copy = new Map(this.remoteMetadata);
    this.metadataObservers.forEach((obs) => obs(copy));
  }
}
