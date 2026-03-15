"use client"
import { Button } from "@/components/ui/button";
import { ConnectedDevicesComponent } from "@/modules/signaling-devices/components/conected-devices";
import { ConnectedDevices2 } from "@/modules/signaling-devices/components/conected-devices2";
import { DiscoveryPanel } from "@/modules/signaling-devices/components/discover-panel";
import { FileReceiver } from "@/modules/signaling-devices/components/file-receiver";
import { FileSender } from "@/modules/signaling-devices/components/file-sender";
import { MyDeviceInfo } from "@/modules/signaling-devices/components/my-device-info";
import { NetworkNode } from "@/modules/signaling-devices/components/network-node";
import { FileAreaComponent } from "@/modules/transfers/file-area";
import { LanDevicesComponent } from "@/modules/transfers/lan-devices";
import { LogActivity } from "@/modules/transfers/log-activity";
import { SendButton } from "@/modules/transfers/send-buttons";
import { SetDeviceInfoComponent } from "@/modules/transfers/setDeviceInfo";
import { StatusTransferComponent } from "@/modules/transfers/status-transfer";
import Image from "next/image";
import { useState } from "react";

export default function Home() {// Generar un ID aleatorio para que cada equipo tenga uno distinto al cargar
  const [tempId] = useState(() => Math.random().toString(36).substring(2, 8));
  return (
    <div className="grid md:grid-cols-2 mx-10 lg:mx-50 space-x-2 space-y-2">
      <div className="m-10"></div>
      <div className="col-span-full">
        <FileAreaComponent />
        <StatusTransferComponent />
      </div>
      <div className="space-y-2">
        <ConnectedDevicesComponent myID={tempId}/>
        <SendButton/>
      </div>
      <div>
        <MyDeviceInfo initialId={tempId}/>
      </div>
      <div className="col-span-full">
        <LogActivity />
      </div>
    </div>
  );
}
