import { Card, CardContent } from "@/components/ui/card"
import { SiGoogledocs } from "react-icons/si"
export const StatusTransferComponent = () => {
    return (
    <>
    <div className="p-3">
        <p className="font-bold">Transferencia</p>
    </div>
    <Card className="">
        <CardContent className="p-5 space-y-2">
            <div className="grid grid-cols-[auto_1fr_auto]">
                <div className="bg-primary/10 rounded-md">
                    <SiGoogledocs className="h-7 w-7 m-3 text-primary"/>

                </div>
                <div className="ml-2">
                    <p className="">presentacion_v2_final.zip</p>
                    <p className="text-muted-foreground -mt-1" >45.2 MB / 120.5 MB</p>
                </div>
                <div>
                    <p className="font-bold text-primary/70">35%</p>
                </div>
            </div>
            <div className="flex justify-between">
                <p className=" text-sm text-muted-foreground">VELOCIDAD 12MB/s</p>
                <p className="text-sm text-muted-foreground">RESTANTE 12S</p>
            </div>
        </CardContent>
    </Card>
    </>
    )
} 