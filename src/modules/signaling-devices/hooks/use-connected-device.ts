"use client";

import { useState, useEffect, useCallback } from "react";
import { PairingService } from "../services/pairing.service";

export const useConnectedDevices = () => {

  const [devices, setDevices] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {

    PairingService.initialize();

    const unsubPeers = PairingService.subscribeToPeers((peers)=>{
      setDevices(peers);
    });

    const unsubSelection = PairingService.subscribeToSelection((ids)=>{
      setSelectedIds(ids);
    });

    return ()=>{
      unsubPeers();
      unsubSelection();
    }

  },[])

  const toggleSelection = useCallback((id:string)=>{
    PairingService.toggleSelection(id)
  },[])

  return {

    devices,

    disconnectDevice: PairingService.disconnect,

    hasConnections: devices.length > 0,

    selectedIds,

    toggleSelection

  }

}