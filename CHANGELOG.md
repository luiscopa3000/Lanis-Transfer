# Changelog

Notación basada en [SemVer 2.0.0](https://semver.org/spec/v2.0.0.html). El versionado de la app sigue `MAJOR.MINOR.PATCH`.

## [0.2.0] - 2026-05-04

### Added

#### Core (`src/core/`)

- **Dominio**: tipos de emparejamiento (`pairing.types`) y de transferencia (`transfer.types`), contratos `interfaces.signaling` / `interfaces.transfer`, errores de dominio (`TransferValidationError`, `TransferChunkSequenceError`, `TransferStateError`).
- **PairingModule**: handshake de perfiles, reenvío de señales opacas y suscripción a pares.
- **SenderModule**: lectura por `IFileSliceReader`, corte con `listChunkRanges`, emisión con soporte de backpressure (`emitChunk` async), pausa y abort.
- **ReceiverModule**: validación de secuencia de chunks, escritura vía `IBinarySink`, pausa y finalización al último chunk.
- **TransferController**: sesiones mutuamente excluyentes envío/recepción, `getSnapshot()` para la UI, delegación en emisor/receptor.
- **Utilidades**: `chunk-schedule`, `peer-id`, `transfer-id`.
- **API pública**: barrel `src/core/index.ts` reexportando dominio y módulos.

#### Infraestructura

- **PeerJSSignalingTransport**: implementación de `ISignalingTransport` con Peer.js (`DataConnection`).

#### Tooling

- **Vitest** y `vitest.config.ts` con alias `@/*`.

### Changed

- **PeerManager** (`src/services/peer-manager.ts`): fachada sobre `PairingModule` + `PeerJSSignalingTransport`.
- **usePeerManager**: creación del `PeerManager` en `useEffect` y `dispose` al desmontar (evita Peer/WebRTC durante el prerender).
- **useTransfer**: import por defecto de `TransferService`.

### Technical notes

- Los archivos grandes se modelan solo por rangos de bytes en core; OPFS/WebRTC se implementarán en `src/infrastructure/` cumpliendo las interfaces del dominio.

## [0.1.0] - 2026-03-20

### Added

- **Servicio PeerManager** (legado documentado): gestión de señalización con PeerJS.
- **Handshake de metadatos** y **hook usePeerManager** / dashboard de señalización (evolucionado en 0.2.0 hacia capa core).
