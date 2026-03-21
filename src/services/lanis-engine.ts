//src/service/lanis-engine.ts

import type { Peer, DataConnection } from "peerjs";

export type EngineStatus = "offline" | "online" | "connecting" | "error";

export interface EngineState {
  status: EngineStatus;
  errorMessage: string | null;
  myId: string;
  connections: Map<string, DataConnection>;
}

export class LanisEngine {
  private static instance: LanisEngine;
  private peer: Peer | null = null;
  private state: EngineState = {
    status: "offline",
    errorMessage: null,
    myId: "",
    connections: new Map(),
  };
  
  private observers: ((state: EngineState) => void)[] = [];
  private dataCallbacks: ((id: string, data: any) => void)[] = [];
  
  // NUEVO: Callback de alta prioridad para datos binarios (Archivos)
  private binaryDataHandler: ((id: string, data: ArrayBuffer | any) => boolean) | null = null;

  public static getInstance() {
    if (!LanisEngine.instance) LanisEngine.instance = new LanisEngine();
    return LanisEngine.instance;
  }

  public getState(): EngineState {
    return {
      ...this.state,
      connections: new Map(this.state.connections),
    };
  }

  /**
   * ESTABLECER INTERCEPTOR BINARIO
   * Este método permite que el módulo de transferencia "capture" los datos
   * antes de que lleguen al SignalingService.
   */
  public setBinaryInterceptor(handler: (id: string, data: any) => boolean) {
    this.binaryDataHandler = handler;
  }

  public subscribe(obs: (state: EngineState) => void) {
    this.observers.push(obs);
    obs(this.getState());
    return () => {
      this.observers = this.observers.filter((o) => o !== obs);
    };
  }

  private notify() {
    const currentState = this.getState();
    this.observers.forEach((obs) => obs(currentState));
  }

  public async boot(id: string) {
    if (typeof window === "undefined") return;
    const { default: Peer } = await import("peerjs");
    if (this.peer) this.peer.destroy();

    this.state.myId = id;
    this.state.status = "connecting";
    this.notify();

    this.peer = new Peer(id);
    this.peer.on("open", () => {
      this.state.status = "online";
      this.state.errorMessage = null;
      this.notify();
    });
    this.peer.on("error", (err: any) => {
      this.state.status = "error";
      this.state.errorMessage = err.type;
      this.notify();
    });

    this.peer.on("connection", (conn) => this.registerConnection(conn));
  }
  public connect(remoteId: string) {
    if (!this.peer || this.peer.destroyed) return;

    // Cambiamos 'none' por 'binary' para evitar el error de constructor
    // 'binary' es eficiente para los Workers y no rompe PeerJS
    const conn = this.peer.connect(remoteId, { 
      serialization: 'binary', 
      reliable: true 
    });

    this.registerConnection(conn);
  }

  private registerConnection(conn: DataConnection) {
    conn.on("open", () => {
      this.state.connections.set(conn.peer, conn);
      this.notify();
    });
    
    conn.on("close", () => {
      this.state.connections.delete(conn.peer);
      this.notify();
    });

    conn.on("data", (data) => {
      this.internalDataHandler(conn.peer, data);
    });
  }

  public onData(callback: (id: string, data: any) => void) {
    this.dataCallbacks.push(callback);
    return () => {
      this.dataCallbacks = this.dataCallbacks.filter((c) => c !== callback);
    };
  }

  private internalDataHandler(id: string, data: any) {
    // 1. ¿Es un archivo o mensaje de control de transferencia?
    // Si el interceptor devuelve 'true', significa que él se encargó
    // y no molestamos a los demás servicios.
    if (this.binaryDataHandler && this.binaryDataHandler(id, data)) {
      return; 
    }

    // 2. Si no es un archivo, se lo pasamos al Signaling/Pairing (Emparejamiento)
    this.dataCallbacks.forEach((cb) => cb(id, data));
  }

  public send(targetId: string, data: any) {
    const conn = this.state.connections.get(targetId);
    if (conn && conn.open) conn.send(data);
  }

  public destroy() {
    this.peer?.destroy();
    this.peer = null;
    this.state.status = "offline";
    this.state.connections.clear();
    this.notify();
  }
}

export const lanisEngine = LanisEngine.getInstance();