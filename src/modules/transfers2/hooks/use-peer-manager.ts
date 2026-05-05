import { useEffect, useState, useCallback } from "react";
import {
  PeerManager,
  type Device,
  type DeviceDetails,
} from "@/services/peer-manager";

export const usePeerManager = () => {
  const [myId, setMyId] = useState<string>("");
  const [myDetails, setMyDetails] = useState<DeviceDetails | null>(null);
  const [onlineDevices, setOnlineDevices] = useState<Device[]>([]);
  const [peerManager, setPeerManager] = useState<PeerManager | null>(null);

  useEffect(() => {
    const pm = new PeerManager((id) => setMyId(id));
    setPeerManager(pm);
    return () => {
      pm.dispose();
    };
  }, []);

  useEffect(() => {
    if (!peerManager) return;

    const unsubscribeMyDetails = peerManager.subscribeToMyDetails(
      (details) => {
        setMyDetails({ ...details });
      },
    );

    const unsubscribeDevices = peerManager.subscribeToDevices((devices) => {
      setOnlineDevices([...devices]);
    });

    const unsubscribeSignals = peerManager.subscribeToSignals(
      (fromId, data) => {
        console.log(`📩 Señal de control recibida desde [${fromId}]:`, data);
      },
    );

    return () => {
      unsubscribeMyDetails();
      unsubscribeDevices();
      unsubscribeSignals();
    };
  }, [peerManager]);

  const updateMyName = useCallback(
    (newName: string) => {
      peerManager?.updateMyName(newName);
    },
    [peerManager],
  );

  const connect = useCallback(
    (targetId: string) => {
      peerManager?.connectToDevice(targetId);
    },
    [peerManager],
  );

  const sendSignal = useCallback(
    (targetId: string, payload: unknown) => {
      peerManager?.sendSignal(targetId, payload);
    },
    [peerManager],
  );

  return {
    myId,
    myDetails,
    onlineDevices,
    updateMyName,
    connect,
    sendSignal,
  };
};
