// hooks/useDiscovery.ts
import { useState, useEffect } from 'react';
import { SignalingService } from '../../../services/signaling-server';

export const useDiscovery = () => {
  const [nodes, setNodes] = useState<string[]>([]); // Lista de IPs activas

  const startDiscovery = async () => {
    // Lógica para obtener la subred local automáticamente o manual
    const mySubnet = "192.168.1"; 
    await SignalingService.scanSubnet(mySubnet, (ip) => {
      setNodes((prev) => [...new Set([...prev, ip])]);
    });
  };

  return { nodes, startDiscovery };
};