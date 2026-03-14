import { Button } from "@/components/ui/button";
import { DiscoveryPanel } from "@/modules/signaling-devices/components/discover-panel";
import { FileAreaComponent } from "@/modules/transfers/file-area";
import { LanDevicesComponent } from "@/modules/transfers/lan-devices";
import { LogActivity } from "@/modules/transfers/log-activity";
import { SendButton } from "@/modules/transfers/send-buttons";
import { SetDeviceInfoComponent } from "@/modules/transfers/setDeviceInfo";
import { StatusTransferComponent } from "@/modules/transfers/status-transfer";
import Image from "next/image";

export default function Home() {
  return (
    <div className="grid md:grid-cols-2 mx-10 lg:mx-50 space-x-2 space-y-2">
      <div className="m-10"></div>
      <div className="col-span-full">
        <FileAreaComponent />
      </div>
      <div className="space-y-2">
        <LanDevicesComponent />
        <SendButton/>
      </div>
      <div>
        <StatusTransferComponent />
      </div>
      <div className="col-span-full">
        <LogActivity />
        <DiscoveryPanel/>
      </div>
    </div>
  );
}
