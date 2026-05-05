import { TransferStateError } from "@/core/domain/errors";
import type {
  IBinarySink,
  IFileSliceReader,
  IReceiverModule,
  ISenderModule,
  ITransferController,
  ReceiverModuleEvent,
  SenderModuleEvent,
  TransferControllerEvent,
} from "@/core/domain/interfaces";
import type {
  ControllerSnapshot,
  TransferChunk,
  TransferControllerMode,
  TransferPlan,
  TransferSessionPhase,
} from "@/core/domain/types";
import { ReceiverModule } from "@/core/modules/ReceiverModule/ReceiverModule";
import { SenderModule } from "@/core/modules/SenderModule/SenderModule";

/**
 * Orquesta envío y recepción mutuamente excluyentes y expone una vista unificada para la UI.
 */
export class TransferController implements ITransferController {
  private readonly sender: ISenderModule;
  private readonly receiver: IReceiverModule;
  private mode: TransferControllerMode = "none";
  private activeTransferId: string | null = null;
  private lastError: string | null = null;
  private readonly listeners: ((e: TransferControllerEvent) => void)[] = [];

  private unsubSender: (() => void) | null = null;
  private unsubReceiver: (() => void) | null = null;

  constructor(
    sender: ISenderModule = new SenderModule(),
    receiver: IReceiverModule = new ReceiverModule(),
  ) {
    this.sender = sender;
    this.receiver = receiver;
    this.wireChildren();
  }

  private wireChildren(): void {
    this.unsubSender?.();
    this.unsubReceiver?.();
    this.unsubSender = this.sender.subscribe((event) => {
      this.emit({ type: "sender", event });
      this.touchSessionFromSender(event);
      this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
    });
    this.unsubReceiver = this.receiver.subscribe((event) => {
      this.emit({ type: "receiver", event });
      this.touchSessionFromReceiver(event);
      this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
    });
  }

  private touchSessionFromSender(event: SenderModuleEvent): void {
    if (event.type === "error") {
      this.lastError = event.error.message;
      return;
    }
    if (event.type === "completed" || event.type === "aborted") {
      this.mode = "none";
      this.activeTransferId = null;
    }
  }

  private touchSessionFromReceiver(event: ReceiverModuleEvent): void {
    if (event.type === "error") {
      this.lastError = event.error.message;
      return;
    }
    if (event.type === "completed" || event.type === "aborted") {
      this.mode = "none";
      this.activeTransferId = null;
    }
  }

  getSender(): ISenderModule {
    return this.sender;
  }

  getReceiver(): IReceiverModule {
    return this.receiver;
  }

  getSnapshot(): ControllerSnapshot {
    return {
      mode: this.mode,
      sessionPhase: this.resolveSessionPhase(),
      activeTransferId: this.activeTransferId,
      sendProgress: this.sender.getProgress(),
      receiveProgress: this.receiver.getProgress(),
      lastError: this.lastError,
    };
  }

  private resolveSessionPhase(): TransferSessionPhase {
    if (this.mode === "sending") return this.sender.getPhase();
    if (this.mode === "receiving") return this.receiver.getPhase();
    return "idle";
  }

  subscribe(handler: (ev: TransferControllerEvent) => void): () => void {
    this.listeners.push(handler);
    handler({ type: "snapshot", snapshot: this.getSnapshot() });
    return () => {
      const i = this.listeners.indexOf(handler);
      if (i !== -1) this.listeners.splice(i, 1);
    };
  }

  private emit(ev: TransferControllerEvent): void {
    for (const l of this.listeners) l(ev);
  }

  async startSending(
    plan: TransferPlan,
    reader: IFileSliceReader,
    emitChunk: (chunk: TransferChunk) => void | Promise<void>,
  ): Promise<void> {
    if (this.mode !== "none") {
      throw new TransferStateError(
        "TransferController: ya hay una sesión activa; abort antes de enviar",
      );
    }
    this.lastError = null;
    this.mode = "sending";
    this.activeTransferId = plan.transferId;
    this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
    try {
      await this.sender.start(plan, reader, emitChunk);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.lastError = msg;
      this.mode = "none";
      this.activeTransferId = null;
      this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
      throw e;
    }
    this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
  }

  async startReceiving(plan: TransferPlan, sink: IBinarySink): Promise<void> {
    if (this.mode !== "none") {
      throw new TransferStateError(
        "TransferController: ya hay una sesión activa; abort antes de recibir",
      );
    }
    this.lastError = null;
    this.mode = "receiving";
    this.activeTransferId = plan.transferId;
    this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
    try {
      await this.receiver.acceptPlan(plan, sink);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.lastError = msg;
      this.mode = "none";
      this.activeTransferId = null;
      this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
      throw e;
    }
    this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
  }

  async receiveChunk(chunk: TransferChunk): Promise<void> {
    if (this.mode !== "receiving") {
      throw new TransferStateError(
        "TransferController: receiveChunk solo en modo recepción",
      );
    }
    await this.receiver.pushChunk(chunk);
  }

  pause(): void {
    if (this.mode === "sending") this.sender.pause();
    if (this.mode === "receiving") this.receiver.pause();
    this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
  }

  resume(): void {
    if (this.mode === "sending") this.sender.resume();
    if (this.mode === "receiving") this.receiver.resume();
    this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
  }

  abort(reason?: string): void {
    if (this.mode === "sending") this.sender.abort(reason);
    if (this.mode === "receiving") this.receiver.abort(reason);
    this.mode = "none";
    this.activeTransferId = null;
    this.emit({ type: "snapshot", snapshot: this.getSnapshot() });
  }
}
