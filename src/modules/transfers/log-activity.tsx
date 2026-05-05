import { Card, CardContent } from "@/components/ui/card";
import { FaCheckCircle } from "react-icons/fa";
import { BiRefresh } from "react-icons/bi";
import { IoIosAlert } from "react-icons/io";

export const LogActivity = () => {
  return (
    <>
      <div>
        <p className="font-bold mb-3">Registro de actividades</p>
      </div>
      <Card className="mb-20">
        <CardContent className="p-0">
          <div className="grid grid-cols-[auto_auto_1fr_auto] items-center border-b p-5">
            <div>
              <FaCheckCircle className="text-1xl text-green-500 mr-3" />
            </div>
            <p className="font-bold mr-2">Recibido:</p>
            <p>report_annual_2023.pdf de Linux Server</p>
            <p>Hace 2m</p>
          </div>

          <div className="grid grid-cols-[auto_auto_1fr_auto] items-center border-b p-5">
            <div>
              <BiRefresh className="text-primary text-1xl mr-3" />
            </div>
            <p className="font-bold mr-2">Enviando:</p>
            <p>presentacion_v2_final.zip a Linux Server</p>
            <p>Ahora</p>
          </div>

          <div className="grid grid-cols-[auto_1fr_auto] items-center border-b p-5">
            <div>
              <IoIosAlert className="text-muted-foreground mr-3" />
            </div>
            <p className="text-muted-foreground">Conexion establecida con MackBook Pro</p>
            <p>Hace 15m</p>
          </div>
        </CardContent>
      </Card>
    </>
  );
};
