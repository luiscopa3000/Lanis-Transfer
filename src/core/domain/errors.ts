/** Errores de dominio para transferencias (sin dependencias de plataforma). */

export class TransferValidationError extends Error {
  readonly code = "TRANSFER_VALIDATION" as const;
  constructor(message: string) {
    super(message);
    this.name = "TransferValidationError";
  }
}

export class TransferChunkSequenceError extends Error {
  readonly code = "TRANSFER_CHUNK_SEQUENCE" as const;
  constructor(
    message: string,
    readonly expectedIndex: number,
    readonly receivedIndex: number,
  ) {
    super(message);
    this.name = "TransferChunkSequenceError";
  }
}

export class TransferStateError extends Error {
  readonly code = "TRANSFER_STATE" as const;
  constructor(message: string) {
    super(message);
    this.name = "TransferStateError";
  }
}
