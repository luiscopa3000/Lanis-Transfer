"use client";

import Peer, { type DataConnection } from "peerjs";
import { generateShortPeerId } from "@/core/utils/peer-id";
import type {
  ISignalingTransport,
  SignalingStartOptions,
  SignalingTransportEvent,
  SignalingTransportListener,
} from "@/core/domain/interfaces";

/**
 * Adaptador de señalización con Peer.js (DataConnection).
 * Cumple ISignalingTransport definida en core.
 */
export class PeerJSSignalingTransport implements ISignalingTransport {
  private peer: Peer | null = null;
  private localIdValue: string | null = null;
  private readonly listeners: SignalingTransportListener[] = [];
  private readonly connections = new Map<string, DataConnection>();
  private startOnce: Promise<string> | null = null;

  get localId(): string | null {
    return this.localIdValue;
  }

  async start(options?: SignalingStartOptions): Promise<string> {
    if (this.startOnce) return this.startOnce;
    this.startOnce = this.runStart(options);
    return this.startOnce;
  }

  private runStart(options?: SignalingStartOptions): Promise<string> {
    if (this.peer && !this.peer.destroyed && this.localIdValue) {
      return Promise.resolve(this.localIdValue);
    }

    const id = options?.localPeerId ?? generateShortPeerId();
    this.peer = new Peer(id);
    this.peer.on("connection", (conn) => this.wireConnection(conn));

    return new Promise((resolve, reject) => {
      if (!this.peer) return reject(new Error("Peer no inicializado"));

      this.peer.on("open", (openedId) => {
        this.localIdValue = openedId;
        this.emit({ type: "local-id", id: openedId });
        resolve(openedId);
      });

      this.peer.on("error", (err) => {
        const error =
          err instanceof Error ? err : new Error(String(err));
        this.emit({ type: "error", error });
        reject(err);
      });
    });
  }

  connect(remotePeerId: string): void {
    if (!this.peer || this.peer.destroyed) return;
    if (this.connections.has(remotePeerId)) return;
    const conn = this.peer.connect(remotePeerId);
    this.wireConnection(conn);
  }

  send(peerId: string, payload: unknown): void {
    const conn = this.connections.get(peerId);
    if (conn?.open) {
      conn.send(payload);
    }
  }

  subscribe(listener: SignalingTransportListener): () => void {
    this.listeners.push(listener);
    return () => {
      const i = this.listeners.indexOf(listener);
      if (i !== -1) this.listeners.splice(i, 1);
    };
  }

  dispose(): void {
    this.peer?.destroy();
    this.peer = null;
    this.connections.clear();
    this.localIdValue = null;
    this.startOnce = null;
  }

  private emit(event: SignalingTransportEvent): void {
    for (const l of this.listeners) l(event);
  }

  private wireConnection(conn: DataConnection): void {
    const peerId = conn.peer;

    conn.on("open", () => {
      this.connections.set(peerId, conn);
      this.emit({ type: "peer-open", peerId });
    });

    conn.on("data", (data: unknown) => {
      this.emit({ type: "data", peerId, payload: data });
    });

    const onEnd = () => {
      this.connections.delete(peerId);
      this.emit({ type: "peer-close", peerId });
    };

    conn.on("close", onEnd);
    conn.on("error", onEnd);
  }
}
