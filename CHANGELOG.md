## [1.1.0] - 2026-03-20

### ✨ Added
- **Servicio PeerManager**: Gestor central de señalización basado en PeerJS para descubrimiento de pares en red local (LAN).
- **Handshake de Metadatos**: Intercambio automático de información técnica (`os`, `platform`, `type`, `language`) al establecer conexión.
- **Sincronización de Perfil**: Capacidad de cambiar el `deviceName` local y notificar el cambio a todos los nodos conectados en tiempo real.
- **Hook usePeerManager**: Interfaz reactiva para componentes React con soporte para múltiples observadores.
- **Dashboard de Señalización**: Interfaz de usuario construida con Tailwind CSS para visualizar nodos, conectar por ID y gestionar el perfil propio.

### 🛠️ Technical Improvements
- Implementación de **Patrón Observer** para desacoplar la lógica de red de la UI.
- Generación de IDs cortos alfanuméricos para facilitar el emparejamiento manual.
- Filtrado de mensajes internos (`__DEVICE_HANDSHAKE__`) para no ensuciar el canal de señales de WebRTC.