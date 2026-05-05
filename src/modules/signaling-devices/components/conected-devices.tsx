"use client";
import { useEffect, useState } from "react";
import { useConnectedDevices } from "../hooks/use-connected-device";
import { Card, CardContent } from "@/components/ui/card";
import { MdLaptopMac } from "react-icons/md";
import { Checkbox } from "@/components/ui/checkbox";
import { HiServer } from "react-icons/hi";
import { FaMobile } from "react-icons/fa";
import { Laptop, Smartphone } from "lucide-react";

export function ConnectedDevicesComponent() {
  const { devices, disconnectDevice, hasConnections, toggleSelection, selectedIds } =
    useConnectedDevices();
  
  useEffect(()=>{
    console.log("devices:",devices);
    console.log("selectedIds:",selectedIds);
  },[devices, selectedIds]);
  if (!hasConnections) return <>Cenectando</>;
  return (
    <div>
      <div className="grid grid-cols-[1fr_auto] p-3">
        <div>
          <p className="font-bold">Dispositivos en LAN</p>
          {selectedIds.length > 0 && (
            <p className="text-[10px] font-bold text-blue-600 uppercase">
              {selectedIds.length} seleccionados
            </p>
          )}
        </div>
        <p className="font-bold text-primary/80">{devices.length} CONECTADO{devices.length>1&&("S")}</p>
      </div>
      <Card className="p-0">
        <CardContent className="p-0">
          {devices.map((device) => {
            const isSelected = selectedIds.includes(device.id);
            return (
              <div key={device.id} className="grid grid-cols-[auto_1fr_auto] items-center px-5 py-4 border-b space-x-5">
                <div className="p-2 bg-blue-50 rounded-xl">
                  {device.metadata?.type === "mobile" ? (
                    <Smartphone className="h-5 w-5 text-blue-500" />
                  ) : (
                    <Laptop className="h-5 w-5 text-blue-500" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black text-gray-800 truncate">
                    {device.metadata?.name || "Equipo Anónimo"}
                  </p>
                  <p className="text-[10px] font-medium text-gray-400">
                    {device.metadata?.os || "OS Desconocido"} • ID: {device.id}
                  </p>
                </div>{/* Checkbox funcional */}
                <div onClick={(e) => e.stopPropagation()}> 
                  <Checkbox
                    className="w-4 h-4"
                    checked={isSelected}
                    onChange={() => toggleSelection(device.id)}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
