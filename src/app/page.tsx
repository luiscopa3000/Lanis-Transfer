"use client"
import { ConnectedDevicesComponent } from "@/modules/signaling-devices/components/conected-devices";
import { MyDeviceInfo } from "@/modules/signaling-devices/components/my-device-info";
import { FileAreaComponent } from "@/modules/transfers/file-area";
import { LogActivity } from "@/modules/transfers/log-activity";
import { SendButton } from "@/modules/transfers/send-buttons";
import { StatusTransferComponent } from "@/modules/transfers/status-transfer";
import { SignalingDashboard } from "@/modules/transfers2/components/signaling-dashboard";
import { TransferView } from "@/modules/transfers2/components/transfer-view";
import { useState } from "react";

export default function Home() {// Generar un ID aleatorio para que cada equipo tenga uno distinto al cargar
  const [tempId] = useState(() => Math.random().toString(36).substring(2, 8));
  return (
    <div className="grid md:grid-cols-2 mx-10 lg:mx-50 space-x-2 space-y-2">
      <div className="m-10"></div>
      <div className="col-span-full">
        {/*<FileAreaComponent />*/}
        {/*<StatusTransferComponent />*/}
      </div>
      <div className="space-y-2">
        {/*<ConnectedDevicesComponent/>*/}
        {/*<SendButton/>*/}
      </div>
      <div>
        {/*<MyDeviceInfo initialId={tempId}/>*/}
      </div>
      <div className="col-span-full">
        {/*<LogActivity />*/}
        {/*<TransferView/>*/}
        <SignalingDashboard/>
      </div>
    </div>
  );
}
