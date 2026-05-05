/**
 * Contrato de transporte de señalización: implementado en infrastructure (p. ej. Peer.js).
 */

export type SignalingTransportEvent =
  | { type: "local-id"; id: string }
  | { type: "peer-open"; peerId: string }
  | { type: "peer-close"; peerId: string }
  | { type: "data"; peerId: string; payload: unknown }
  | { type: "error"; error: Error };

export type SignalingTransportListener = (event: SignalingTransportEvent) => void;

export interface SignalingStartOptions {
  localPeerId?: string;
}

export interface ISignalingTransport {
  start(options?: SignalingStartOptions): Promise<string>;
  connect(remotePeerId: string): void;
  send(peerId: string, payload: unknown): void;
  subscribe(listener: SignalingTransportListener): () => void;
  dispose(): void;
  readonly localId: string | null;
}
