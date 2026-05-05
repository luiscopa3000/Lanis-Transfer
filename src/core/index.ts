/**
 * API pública del núcleo (dominio + módulos). La UI y los hooks deben importar desde aquí.
 */
export * from "./domain/types";
export * from "./domain/interfaces";
export * from "./domain/errors";

export * from "./utils/chunk-schedule";
export * from "./utils/peer-id";
export { createTransferId } from "./utils/transfer-id";

export { PairingModule } from "./modules/PairingModule";
export { SenderModule } from "./modules/SenderModule/SenderModule";
export { ReceiverModule } from "./modules/ReceiverModule/ReceiverModule";
export { TransferController } from "./modules/ControllerModule/TransferController";
