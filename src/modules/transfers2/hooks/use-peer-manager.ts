import { useEffect, useState, useCallback, useMemo } from 'react';
import { PeerManager, Device, DeviceDetails } from '@/services/peer-manager';

export const usePeerManager = () => {
  const [myId, setMyId] = useState<string>('');
  
  // 1. Estado para tu propia información técnica y nombre
  const [myDetails, setMyDetails] = useState<DeviceDetails | null>(null);
  
  // 2. Estado para la lista de dispositivos remotos (con sus detalles)
  const [onlineDevices, setOnlineDevices] = useState<Device[]>([]);
  
  // Instanciamos el servicio una sola vez
  const peerManager = useMemo(() => new PeerManager((id) => setMyId(id)), []);

  useEffect(() => {
    // Suscripción a mis propios detalles (cuando cambio mi nombre, esto se dispara)
    const unsubscribeMyDetails = peerManager.subscribeToMyDetails((details) => {
      setMyDetails({ ...details });
    });

    // Suscripción a la lista de dispositivos conectados
    const unsubscribeDevices = peerManager.subscribeToDevices((devices) => {
      setOnlineDevices([...devices]);
    });

    // Suscripción a señales técnicas (SDP/ICE para el futuro WebRTC)
    const unsubscribeSignals = peerManager.subscribeToSignals((fromId, data) => {
      console.log(`📩 Señal de control recibida desde [${fromId}]:`, data);
    });

    return () => {
      unsubscribeMyDetails();
      unsubscribeDevices();
      unsubscribeSignals();
    };
  }, [peerManager]);

  /**
   * Cambia el nombre de tu dispositivo y lo comunica a toda la red local
   */
  const updateMyName = useCallback((newName: string) => {
    peerManager.updateMyName(newName);
  }, [peerManager]);

  /**
   * Inicia el enlace de señalización con otro ID
   */
  const connect = useCallback((targetId: string) => {
    peerManager.connectToDevice(targetId);
  }, [peerManager]);

  /**
   * Envía un paquete de señalización (SDP/ICE) a través del canal de PeerJS
   */
  const sendSignal = useCallback((targetId: string, payload: any) => {
    peerManager.sendSignal(targetId, payload);
  }, [peerManager]);

  return {
    myId,            // Tu ID corto (ej: "b5ukvr")
    myDetails,       // Tu info (os, deviceName, type, etc.)
    onlineDevices,   // Lista de otros dispositivos [{id, details, status, ...}]
    updateMyName,    // Función para renombrarte
    connect,         // Función para conectar a un par
    sendSignal       // Función para enviar señales de WebRTC
  };
};