"use client";

import { PairingModule } from "@/core/modules/PairingModule";
import { PeerJSSignalingTransport } from "@/infrastructure/signaling/peerjs-signaling.transport";
import { getTechnicalDetails } from "@/utils/device-info";
import type { Device, DeviceDetails } from "@/core/domain/types";

export type { Device, DeviceDetails };

/**
 * Fachada de presentación/servicio: conecta el módulo de dominio con Peer.js.
 * Mantiene la API previa (`PeerManager`) para hooks y componentes existentes.
 */
export class PeerManager {
  private readonly pairing: PairingModule;

  constructor(onIdReady: (id: string) => void) {
    const transport = new PeerJSSignalingTransport();
    this.pairing = new PairingModule(transport, getTechnicalDetails());
    void this.pairing
      .start()
      .then(onIdReady)
      .catch((e) => console.error("PeerManager:", e));
  }

  updateMyName(newName: string): void {
    this.pairing.updateLocalProfileName(newName);
  }

  connectToDevice(targetId: string): void {
    this.pairing.connectToPeer(targetId);
  }

  sendSignal(targetId: string, payload: unknown): void {
    this.pairing.sendSignal(targetId, payload);
  }

  subscribeToDevices(callback: (devices: Device[]) => void): () => void {
    return this.pairing.subscribeToPeers(callback);
  }

  subscribeToSignals(
    callback: (fromId: string, signalData: unknown) => void,
  ): () => void {
    return this.pairing.subscribeToSignals(callback);
  }

  subscribeToMyDetails(callback: (details: DeviceDetails) => void): () => void {
    return this.pairing.subscribeToLocalProfile(callback);
  }

  getAllDevices(): Device[] {
    return this.pairing.getAllPeers();
  }

  getMyDetails(): DeviceDetails {
    return this.pairing.getLocalProfile();
  }

  dispose(): void {
    this.pairing.dispose();
  }
}
