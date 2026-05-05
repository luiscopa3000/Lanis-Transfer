import { TransferValidationError } from "@/core/domain/errors";
import type {
  IFileSliceReader,
  ISenderModule,
  SenderModuleEvent,
} from "@/core/domain/interfaces";
import type {
  SendProgress,
  TransferChunk,
  TransferPlan,
  TransferSessionPhase,
} from "@/core/domain/types";
import { listChunkRanges } from "@/core/utils/chunk-schedule";

function assertValidPlan(plan: TransferPlan, reader: IFileSliceReader): void {
  if (!plan.transferId?.trim()) {
    throw new TransferValidationError("transferId es obligatorio");
  }
  if (plan.chunkSize <= 0) {
    throw new TransferValidationError("chunkSize debe ser > 0");
  }
  if (plan.totalBytes < 0) {
    throw new TransferValidationError("totalBytes inválido");
  }
  if (reader.byteLength !== plan.totalBytes) {
    throw new TransferValidationError(
      "El tamaño del lector no coincide con totalBytes del plan",
    );
  }
}

/**
 * Orquesta lectura por slices y emisión de chunks con pausa/abort y progreso agregado.
 */
export class SenderModule implements ISenderModule {
  activePlan: TransferPlan | null = null;

  private phase: TransferSessionPhase = "idle";
  private progress: SendProgress | null = null;
  private readonly listeners: ((e: SenderModuleEvent) => void)[] = [];

  private paused = false;
  private readonly pauseResolvers: (() => void)[] = [];
  private aborted = false;
  private abortReason: string | undefined;

  getPhase(): TransferSessionPhase {
    return this.phase;
  }

  getProgress(): SendProgress | null {
    return this.progress;
  }

  subscribe(handler: (ev: SenderModuleEvent) => void): () => void {
    this.listeners.push(handler);
    return () => {
      const i = this.listeners.indexOf(handler);
      if (i !== -1) this.listeners.splice(i, 1);
    };
  }

  private emit(ev: SenderModuleEvent): void {
    for (const l of this.listeners) l(ev);
  }

  async start(
    plan: TransferPlan,
    reader: IFileSliceReader,
    emitChunk: (chunk: TransferChunk) => void | Promise<void>,
  ): Promise<void> {
    if (
      this.phase !== "idle" &&
      this.phase !== "completed" &&
      this.phase !== "aborted" &&
      this.phase !== "error"
    ) {
      throw new TransferValidationError(
        "SenderModule: ya hay una transferencia activa o no reiniciada",
      );
    }

    this.resetRunState();
    assertValidPlan(plan, reader);

    this.activePlan = plan;
    this.phase = "preparing";
    this.emit({ type: "phase", phase: "preparing" });

    if (plan.totalBytes === 0) {
      this.progress = {
        bytesSent: 0,
        totalBytes: 0,
        chunkIndex: 0,
        totalChunks: 0,
      };
      this.phase = "completing";
      this.emit({ type: "progress", progress: this.progress });
      this.phase = "completed";
      this.emit({ type: "phase", phase: "completed" });
      this.emit({ type: "completed", plan });
      this.activePlan = null;
      this.progress = null;
      this.phase = "idle";
      this.emit({ type: "phase", phase: "idle" });
      return;
    }

    const ranges = listChunkRanges(plan.totalBytes, plan.chunkSize);
    const totalChunks = ranges.length;
    this.phase = "active";
    this.emit({ type: "phase", phase: "active" });

    try {
      for (const r of ranges) {
        if (this.aborted) {
          this.phase = "aborted";
          this.emit({ type: "phase", phase: "aborted" });
          this.emit({ type: "aborted", reason: this.abortReason });
          return;
        }

        await this.awaitIfPaused();

        if (this.aborted) {
          this.phase = "aborted";
          this.emit({ type: "phase", phase: "aborted" });
          this.emit({ type: "aborted", reason: this.abortReason });
          return;
        }

        const data = await reader.read(r.byteOffset, r.byteLength);
        const bytesSentAfter = r.byteOffset + r.byteLength;
        const isLast = r.chunkIndex === totalChunks - 1;

        const chunk: TransferChunk = {
          transferId: plan.transferId,
          chunkIndex: r.chunkIndex,
          byteOffset: r.byteOffset,
          byteLength: r.byteLength,
          data,
          isLast,
        };

        await emitChunk(chunk);

        this.progress = {
          bytesSent: bytesSentAfter,
          totalBytes: plan.totalBytes,
          chunkIndex: r.chunkIndex,
          totalChunks,
        };
        this.emit({ type: "progress", progress: this.progress });
      }

      this.phase = "completing";
      this.emit({ type: "phase", phase: "completing" });
      this.phase = "completed";
      this.emit({ type: "phase", phase: "completed" });
      this.emit({ type: "completed", plan });
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      this.phase = "error";
      this.emit({ type: "phase", phase: "error" });
      this.emit({ type: "error", error: err });
      throw err;
    } finally {
      this.activePlan = null;
      this.progress = null;
      this.phase = "idle";
      this.emit({ type: "phase", phase: "idle" });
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
    this.aborted = true;
    this.abortReason = reason;
    if (this.paused) {
      const pending = this.pauseResolvers.splice(0);
      for (const r of pending) r();
    }
  }

  private resetRunState(): void {
    this.aborted = false;
    this.abortReason = undefined;
    this.paused = false;
    this.pauseResolvers.length = 0;
  }

  private awaitIfPaused(): Promise<void> {
    if (!this.paused) return Promise.resolve();
    return new Promise<void>((resolve) => {
      this.pauseResolvers.push(resolve);
    });
  }
}
