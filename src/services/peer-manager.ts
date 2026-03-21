import { getTechnicalDetails } from "@/utils/device-info";
import { Peer, DataConnection } from "peerjs";

// --- INTERFACES ---
export interface DeviceDetails {
  os: string;
  platform: string;
  language: string;
  userAgent: string;
  type: 'desktop' | 'mobile' | 'tablet';
  deviceName: string;
}

export interface Device {
  id: string;
  status: "online" | "offline";
  connection: DataConnection;
  joinedAt: Date;
  details?: DeviceDetails; 
}

type DevicesObserver = (devices: Device[]) => void;
type SignalObserver = (fromId: string, signalData: any) => void;
type MyDetailsObserver = (details: DeviceDetails) => void;

export class PeerManager {
  private peer: Peer;
  private connections: Map<string, Device> = new Map();
  
  // Datos propios (Estado persistente del dispositivo local)
  private myDetails: DeviceDetails = getTechnicalDetails();
  
  // Suscriptores
  private deviceObservers: DevicesObserver[] = [];
  private signalObservers: SignalObserver[] = [];
  private myDetailsObservers: MyDetailsObserver[] = [];

  constructor(onIdReady: (id: string) => void) {
    const customId = this.generateShortId();
    this.peer = new Peer(customId);

    this.peer.on("open", (id) => onIdReady(id));
    this.peer.on("connection", (conn) => this.setupConnection(conn));
    this.peer.on("error", (err) => console.error("PeerManager Error:", err));
  }

  private generateShortId(length: number = 6): string {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Actualiza el nombre de este dispositivo y lo sincroniza con los demás
   */
  public updateMyName(newName: string) {
    this.myDetails.deviceName = newName;
    
    // Notificar a mis observadores locales (UI)
    this.myDetailsObservers.forEach(cb => cb(this.myDetails));

    // Notificar a todos los dispositivos conectados actualmente
    const broadcastPayload = { 
      type: "__DEVICE_HANDSHAKE__", 
      payload: this.myDetails 
    };

    this.connections.forEach(device => {
      if (device.connection.open) {
        device.connection.send(broadcastPayload);
      }
    });
  }

  public connectToDevice(targetId: string) {
    if (this.connections.has(targetId)) return;
    const conn = this.peer.connect(targetId);
    this.setupConnection(conn);
  }

  private setupConnection(conn: DataConnection) {
    conn.on("open", () => {
      // 1. Registro del dispositivo remoto
      this.connections.set(conn.peer, {
        id: conn.peer,
        status: "online",
        connection: conn,
        joinedAt: new Date(),
      });

      // 2. Presentación: Enviamos nuestros detalles (incluyendo nombre personalizado)
      conn.send({ 
        type: "__DEVICE_HANDSHAKE__", 
        payload: this.myDetails 
      });

      this.notifyDevicesChanged();
    });

    conn.on("data", (data: any) => {
      // 3. Recepción de Handshake (inicial o por cambio de nombre)
      if (data && data.type === "__DEVICE_HANDSHAKE__") {
        const device = this.connections.get(conn.peer);
        if (device) {
          device.details = data.payload;
          this.notifyDevicesChanged();
        }
        return;
      }

      // Señalización WebRTC nativa
      this.notifySignalReceived(conn.peer, data);
    });

    conn.on("close", () => this.handleDisconnection(conn.peer));
    conn.on("error", () => this.handleDisconnection(conn.peer));
  }

  private handleDisconnection(id: string) {
    if (this.connections.has(id)) {
      this.connections.delete(id);
      this.notifyDevicesChanged();
    }
  }

  public sendSignal(targetId: string, signalPayload: any) {
    const device = this.connections.get(targetId);
    if (device && device.connection.open) {
      device.connection.send(signalPayload);
    }
  }

  // --- PATRÓN OBSERVER ---

  public subscribeToDevices(callback: DevicesObserver) {
    this.deviceObservers.push(callback);
    callback(this.getAllDevices());
    return () => {
      this.deviceObservers = this.deviceObservers.filter((obs) => obs !== callback);
    };
  }

  public subscribeToSignals(callback: SignalObserver) {
    this.signalObservers.push(callback);
    return () => {
      this.signalObservers = this.signalObservers.filter((obs) => obs !== callback);
    };
  }

  public subscribeToMyDetails(callback: MyDetailsObserver) {
    this.myDetailsObservers.push(callback);
    callback(this.myDetails);
    return () => {
      this.myDetailsObservers = this.myDetailsObservers.filter((obs) => obs !== callback);
    };
  }

  private notifyDevicesChanged() {
    const devices = this.getAllDevices();
    this.deviceObservers.forEach((cb) => cb(devices));
  }

  private notifySignalReceived(fromId: string, data: any) {
    this.signalObservers.forEach((cb) => cb(fromId, data));
  }

  public getAllDevices(): Device[] {
    return Array.from(this.connections.values());
  }

  public getMyDetails(): DeviceDetails {
    return this.myDetails;
  }
}