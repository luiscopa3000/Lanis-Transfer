"use client"
import { Button } from '@/components/ui/button';
// components/DiscoveryPanel.tsx
import { useDiscovery } from '../hooks/use-discovery';

export const DiscoveryPanel = () => {
  const { nodes, startDiscovery } = useDiscovery();

  return (
    <div>
      <Button onClick={startDiscovery}>Escanear Red Local</Button>
      <ul>
        {nodes.map(ip => (
          <li key={ip}>
            Dispositivo encontrado: {ip}
          </li>
        ))}
      </ul>
    </div>
  );
};