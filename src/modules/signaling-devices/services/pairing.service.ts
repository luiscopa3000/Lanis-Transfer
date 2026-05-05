//src/modules/signaling-devices/services/pairing.service.ts

import { lanisEngine } from "@/services/lanis-engine";

export interface PeerDevice {
  id: string;
  metadata?: any;
}

export class PairingService {
  private static devices = new Map<string, PeerDevice>();
  private static observers: ((devices: PeerDevice[]) => void)[] = []; // NUEVO: Manejo de selección (Aislado)
  private static selectedIds = new Set<string>();
  private static selectionObservers: ((selected: string[]) => void)[] = [];

  public static initialize() {
    lanisEngine.subscribe((state) => {
      const activeIds = Array.from(state.connections.keys());
      this.devices.forEach((_, id) => {
        if (!activeIds.includes(id)) {
          this.devices.delete(id); // Si se desconecta, lo quitamos de seleccionados sin romper el flujo
          this.selectedIds.delete(id);
        }
      });

      activeIds.forEach((id) => {
        if (!this.devices.has(id)) {
          this.devices.set(id, { id });
        }
      });
      this.notify();
      this.notifySelection(); // Notificar cambio en selección por desconexión
    });

    lanisEngine.onData((remoteId, data) => {
      if (data?.type === "SIGNALLING_IDENT") {
        const current = this.devices.get(remoteId) || { id: remoteId };
        this.devices.set(remoteId, { ...current, metadata: data.payload });
        this.notify();
      }
    });
  } // --- MANTENEMOS TUS MÉTODOS ORIGINALES ---

  public static subscribeToPeers(callback: (devices: PeerDevice[]) => void) {
    this.observers.push(callback);
    callback(Array.from(this.devices.values()));
    return () => {
      this.observers = this.observers.filter((o) => o !== callback);
    };
  }

  private static notify() {
    const list = Array.from(this.devices.values());
    this.observers.forEach((obs) => obs(list));
  }

  public static disconnect(id: string) {
    const state = lanisEngine.getState();
    const conn = state.connections.get(id);
    if (conn) conn.close();
  } // --- NUEVAS FUNCIONES DE SELECCIÓN (Agregadas al final) ---

  public static toggleSelection(id: string) {
    if (this.selectedIds.has(id)) this.selectedIds.delete(id);
    else this.selectedIds.add(id);
    this.notifySelection();
  }

  public static subscribeToSelection(callback: (selected: string[]) => void) {
    this.selectionObservers.push(callback);
    callback(Array.from(this.selectedIds));
    return () => {
      this.selectionObservers = this.selectionObservers.filter((o) => o !== callback);
    };
  }

  private static notifySelection() {
    const list = Array.from(this.selectedIds);
    this.selectionObservers.forEach((obs) => obs(list));
  }

  public static getSelectedIds() {
    return Array.from(this.selectedIds);
  }
}
