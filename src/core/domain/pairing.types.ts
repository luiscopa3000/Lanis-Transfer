/**
 * Tipos de dominio para emparejamiento y señalización (capa core).
 * No dependen de Peer.js ni del navegador.
 */

export const PAIRING_MESSAGE_TYPE = {
  DEVICE_HANDSHAKE: "lanis.pairing.device-handshake",
} as const;

export interface DeviceProfile {
  os: string;
  platform: string;
  language: string;
  userAgent: string;
  type: "desktop" | "mobile" | "tablet";
  deviceName: string;
}

export interface PairedPeer {
  id: string;
  status: "online" | "offline";
  joinedAt: Date;
  details?: DeviceProfile;
}

/** Alias retrocompatible con el nombre usado en la UI existente */
export type DeviceDetails = DeviceProfile;
export type Device = PairedPeer;
