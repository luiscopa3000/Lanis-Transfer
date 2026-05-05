/**
 * Contratos de transferencia de archivos (capa core).
 */

import type {
  ControllerSnapshot,
  ReceiveProgress,
  SendProgress,
  TransferChunk,
  TransferPlan,
  TransferSessionPhase,
} from "@/core/domain/transfer.types";

export interface IFileSliceReader {
  readonly byteLength: number;
  read(byteOffset: number, length: number): Promise<ArrayBuffer>;
}

export interface IBinarySink {
  prepare(plan: TransferPlan): Promise<void>;
  write(byteOffset: number, data: ArrayBuffer): Promise<void>;
  finalize(): Promise<void>;
  abort(reason?: string): Promise<void>;
}

export type SenderModuleEvent =
  | { type: "phase"; phase: TransferSessionPhase }
  | { type: "progress"; progress: SendProgress }
  | { type: "completed"; plan: TransferPlan }
  | { type: "aborted"; reason?: string }
  | { type: "error"; error: Error };

export interface ISenderModule {
  readonly activePlan: TransferPlan | null;
  getPhase(): TransferSessionPhase;
  getProgress(): SendProgress | null;
  start(
    plan: TransferPlan,
    reader: IFileSliceReader,
    emitChunk: (chunk: TransferChunk) => void | Promise<void>,
  ): Promise<void>;
  pause(): void;
  resume(): void;
  abort(reason?: string): void;
  subscribe(handler: (ev: SenderModuleEvent) => void): () => void;
}

export type ReceiverModuleEvent =
  | { type: "phase"; phase: TransferSessionPhase }
  | { type: "progress"; progress: ReceiveProgress }
  | { type: "completed"; plan: TransferPlan }
  | { type: "aborted"; reason?: string }
  | { type: "error"; error: Error };

export interface IReceiverModule {
  readonly activePlan: TransferPlan | null;
  getPhase(): TransferSessionPhase;
  getProgress(): ReceiveProgress | null;
  acceptPlan(plan: TransferPlan, sink: IBinarySink): Promise<void>;
  pushChunk(chunk: TransferChunk): Promise<void>;
  pause(): void;
  resume(): void;
  abort(reason?: string): void;
  subscribe(handler: (ev: ReceiverModuleEvent) => void): () => void;
}

export type TransferControllerEvent =
  | { type: "snapshot"; snapshot: ControllerSnapshot }
  | { type: "sender"; event: SenderModuleEvent }
  | { type: "receiver"; event: ReceiverModuleEvent };

export interface ITransferController {
  getSnapshot(): ControllerSnapshot;
  getSender(): ISenderModule;
  getReceiver(): IReceiverModule;
  startSending(
    plan: TransferPlan,
    reader: IFileSliceReader,
    emitChunk: (chunk: TransferChunk) => void | Promise<void>,
  ): Promise<void>;
  startReceiving(plan: TransferPlan, sink: IBinarySink): Promise<void>;
  receiveChunk(chunk: TransferChunk): Promise<void>;
  pause(): void;
  resume(): void;
  abort(reason?: string): void;
  subscribe(handler: (ev: TransferControllerEvent) => void): () => void;
}
