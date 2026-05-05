"use client";
import { Card, CardContent } from "@/components/ui/card";
import { MdLaptopMac } from "react-icons/md";
import { HiServer } from "react-icons/hi";
import { FaMobile } from "react-icons/fa";
import { Checkbox } from "@/components/ui/checkbox";

export const LanDevicesComponent = () => {
  return (
    <div>
      <div className="grid grid-cols-[1fr_auto] p-3">
        <p className="font-bold">Dispositivos en LAN</p>
        <p className="font-bold text-primary/80">3 DETECTADOS</p>
      </div>
      <Card className="py-3">
        <CardContent className="p-0">
          <div className="grid grid-cols-[auto_1fr_auto] items-center px-3 py-2 border-b">
            <div className="bg-blue-500 rounded-full h-12 w-12 flex items-center justify-center text-white">
              <MdLaptopMac className="text-3xl " />
            </div>
            <div className="ml-2">
              <p className="">MackBook Pro</p>
              <p className="text-muted-foreground">192.168.1.15</p>
            </div>
            <div>
              <Checkbox className="w-6 h-6" />
            </div>
          </div>
          <div className="grid grid-cols-[auto_1fr_auto] items-center px-3 py-2 border-b">
            <div className="bg-blue-500 rounded-full h-12 w-12 flex items-center justify-center text-white">
              <HiServer className="text-3xl " />
            </div>
            <div className="ml-2">
              <p className="">Linux Server</p>
              <p className="text-muted-foreground">192.168.7.5</p>
            </div>
            <div>
              <Checkbox className="w-6 h-6" />
            </div>
          </div>
          <div className="grid grid-cols-[auto_1fr_auto] items-center px-3 py-2">
            <div className="bg-blue-500 rounded-full h-12 w-12 flex items-center justify-center text-white">
              <FaMobile className="text-2xl " />
            </div>
            <div className="ml-2">
              <p className="">MobilePhone</p>
              <p className="text-muted-foreground">193.168.7.4</p>
            </div>
            <div>
              <Checkbox className="w-6 h-6" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
