/**
 * Tipos de dominio para transferencia P2P de archivos grandes (sin APIs del navegador).
 */

export const DEFAULT_TRANSFER_CHUNK_SIZE = 256 * 1024;

export type TransferSessionPhase =
  | "idle"
  | "preparing"
  | "active"
  | "paused"
  | "completing"
  | "completed"
  | "aborted"
  | "error";

export type TransferControllerMode = "none" | "sending" | "receiving";

export interface TransferPlan {
  transferId: string;
  fileName: string;
  totalBytes: number;
  chunkSize: number;
  startedAt?: number;
  mimeType?: string;
}

export interface SendProgress {
  bytesSent: number;
  totalBytes: number;
  chunkIndex: number;
  totalChunks: number;
}

export interface ReceiveProgress {
  bytesReceived: number;
  totalBytes: number;
  lastChunkIndex: number;
  totalChunks: number;
}

export interface TransferChunk {
  transferId: string;
  chunkIndex: number;
  byteOffset: number;
  byteLength: number;
  data: ArrayBuffer;
  isLast: boolean;
}

export interface ControllerSnapshot {
  mode: TransferControllerMode;
  sessionPhase: TransferSessionPhase;
  activeTransferId: string | null;
  sendProgress: SendProgress | null;
  receiveProgress: ReceiveProgress | null;
  lastError: string | null;
}
