import {
  TransferChunkSequenceError,
  TransferStateError,
  TransferValidationError,
} from "@/core/domain/errors";
import type {
  IBinarySink,
  IReceiverModule,
  ReceiverModuleEvent,
} from "@/core/domain/interfaces";
import type {
  ReceiveProgress,
  TransferChunk,
  TransferPlan,
  TransferSessionPhase,
} from "@/core/domain/types";
import { listChunkRanges, type ChunkRange } from "@/core/utils/chunk-schedule";

function assertPlan(plan: TransferPlan): void {
  if (!plan.transferId?.trim()) {
    throw new TransferValidationError("transferId es obligatorio");
  }
  if (plan.chunkSize <= 0) {
    throw new TransferValidationError("chunkSize debe ser > 0");
  }
  if (plan.totalBytes < 0) {
    throw new TransferValidationError("totalBytes inválido");
  }
}

/**
 * Ensambla chunks ordenados y escribe en un IBinarySink (sin cargar el archivo entero en RAM).
 */
export class ReceiverModule implements IReceiverModule {
  activePlan: TransferPlan | null = null;

  private phase: TransferSessionPhase = "idle";
  private progress: ReceiveProgress | null = null;
  private readonly listeners: ((e: ReceiverModuleEvent) => void)[] = [];

  private sink: IBinarySink | null = null;
  private nextChunkIndex = 0;
  private totalChunks = 0;
  private ranges: ChunkRange[] = [];

  private paused = false;
  private readonly pauseResolvers: (() => void)[] = [];

  getPhase(): TransferSessionPhase {
    return this.phase;
  }

  getProgress(): ReceiveProgress | null {
    return this.progress;
  }

  subscribe(handler: (ev: ReceiverModuleEvent) => void): () => void {
    this.listeners.push(handler);
    return () => {
      const i = this.listeners.indexOf(handler);
      if (i !== -1) this.listeners.splice(i, 1);
    };
  }

  private emit(ev: ReceiverModuleEvent): void {
    for (const l of this.listeners) l(ev);
  }

  async acceptPlan(plan: TransferPlan, sink: IBinarySink): Promise<void> {
    if (
      this.phase !== "idle" &&
      this.phase !== "completed" &&
      this.phase !== "aborted" &&
      this.phase !== "error"
    ) {
      throw new TransferStateError(
        "ReceiverModule: sesión previa no liberada; abort antes de aceptar otro plan",
      );
    }

    assertPlan(plan);
    this.activePlan = plan;
    this.sink = sink;
    this.nextChunkIndex = 0;
    this.ranges =
      plan.totalBytes === 0
        ? []
        : listChunkRanges(plan.totalBytes, plan.chunkSize);
    this.totalChunks = this.ranges.length;

    this.phase = "preparing";
    this.emit({ type: "phase", phase: "preparing" });

    try {
      await sink.prepare(plan);
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      this.phase = "error";
      this.emit({ type: "phase", phase: "error" });
      this.emit({ type: "error", error: err });
      this.cleanup();
      throw err;
    }

    this.progress =
      plan.totalBytes === 0
        ? {
            bytesReceived: 0,
            totalBytes: 0,
            lastChunkIndex: -1,
            totalChunks: 0,
          }
        : {
            bytesReceived: 0,
            totalBytes: plan.totalBytes,
            lastChunkIndex: -1,
            totalChunks: this.totalChunks,
          };

    if (plan.totalBytes === 0) {
      await sink.finalize();
      this.phase = "completed";
      this.emit({ type: "phase", phase: "completed" });
      this.emit({ type: "completed", plan });
      this.emit({ type: "progress", progress: this.progress });
      this.cleanup();
      return;
    }

    this.phase = "active";
    this.emit({ type: "phase", phase: "active" });
  }

  async pushChunk(chunk: TransferChunk): Promise<void> {
    const plan = this.activePlan;
    const sink = this.sink;
    if (!plan || !sink) {
      throw new TransferStateError("ReceiverModule: no hay plan activo");
    }
    if (this.phase !== "active" && this.phase !== "paused") {
      throw new TransferStateError(
        `ReceiverModule: estado ${this.phase} no acepta chunks`,
      );
    }

    await this.awaitIfPaused();

    if (chunk.transferId !== plan.transferId) {
      throw new TransferValidationError("transferId del chunk no coincide con la sesión");
    }

    if (chunk.chunkIndex !== this.nextChunkIndex) {
      throw new TransferChunkSequenceError(
        `Se esperaba chunk ${this.nextChunkIndex}, llegó ${chunk.chunkIndex}`,
        this.nextChunkIndex,
        chunk.chunkIndex,
      );
    }

    const expectedRange = this.ranges[chunk.chunkIndex];
    if (!expectedRange) {
      throw new TransferValidationError("índice de chunk fuera de rango");
    }
    if (chunk.byteLength !== expectedRange.byteLength) {
      throw new TransferValidationError("byteLength del chunk no coincide con el plan");
    }
    if (chunk.byteOffset !== expectedRange.byteOffset) {
      throw new TransferValidationError("byteOffset del chunk no coincide con el plan");
    }

    await sink.write(chunk.byteOffset, chunk.data);

    this.nextChunkIndex += 1;
    this.progress = {
      bytesReceived: chunk.byteOffset + chunk.byteLength,
      totalBytes: plan.totalBytes,
      lastChunkIndex: chunk.chunkIndex,
      totalChunks: this.totalChunks,
    };
    this.emit({ type: "progress", progress: this.progress as ReceiveProgress });

    if (chunk.isLast) {
      if (chunk.chunkIndex !== this.totalChunks - 1) {
        throw new TransferValidationError(
          "isLast solo es válido en el último índice esperado",
        );
      }
      if (chunk.byteOffset + chunk.byteLength !== plan.totalBytes) {
        throw new TransferValidationError(
          "el último chunk no cubre hasta totalBytes",
        );
      }
      await sink.finalize();
      this.phase = "completed";
      this.emit({ type: "phase", phase: "completed" });
      this.emit({ type: "completed", plan });
      this.cleanup();
    }
  }

  pause(): void {
    if (this.phase !== "active") return;
    this.paused = true;
    this.phase = "paused";
    this.emit({ type: "phase", phase: "paused" });
  }

  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    this.phase = "active";
    const pending = this.pauseResolvers.splice(0);
    for (const r of pending) r();
    this.emit({ type: "phase", phase: "active" });
  }

  abort(reason?: string): void {
    const sink = this.sink;
    if (sink) {
      void sink.abort(reason);
    }
    this.phase = "aborted";
    this.emit({ type: "phase", phase: "aborted" });
    this.emit({ type: "aborted", reason });
    this.cleanup();
  }

  private async awaitIfPaused(): Promise<void> {
    if (!this.paused) return;
    return new Promise<void>((resolve) => {
      this.pauseResolvers.push(resolve);
    });
  }

  private cleanup(): void {
    this.activePlan = null;
    this.sink = null;
    this.progress = null;
    this.nextChunkIndex = 0;
    this.totalChunks = 0;
    this.ranges = [];
    this.paused = false;
    this.pauseResolvers.length = 0;
    if (this.phase === "completed" || this.phase === "aborted") {
      this.phase = "idle";
      this.emit({ type: "phase", phase: "idle" });
    }
  }
}
