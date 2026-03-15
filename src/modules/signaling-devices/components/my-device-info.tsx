"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Edit2, Check, X } from "lucide-react"; 
import { useSignaling } from "../hooks/use-signaling";

interface MyDeviceInfoProps {
  initialId: string;
}

export const MyDeviceInfo = ({ initialId }: MyDeviceInfoProps) => {
  // 1. ELIMINAMOS useDeviceIdentity. 
  // Ahora la única fuente de verdad es useSignaling.
  const { status, myId, localName, error, init, connect, renameDevice } = useSignaling();
  
  const [targetId, setTargetId] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState("");

  // 2. Inicialización
  useEffect(() => {
    if (initialId) {
      init(initialId);
    }
  }, [initialId, init]);

  // Sincronizar el input con el nombre real del servicio al empezar a editar
  const handleStartEdit = () => {
    setTempName(localName);
    setIsEditing(true);
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      renameDevice(tempName.trim());
      setIsEditing(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      <div className="px-1">
        <h2 className="text-lg font-bold tracking-tight">Mi Dispositivo</h2>
      </div>

      <Card className="border-2 shadow-none">
        <CardContent className="p-6 space-y-5">
          {/* Sección de Datos */}
          <div className="space-y-3">
            <div className="flex justify-between items-center min-h-[40px]">
              <span className="text-sm text-muted-foreground">Nombre:</span>
              
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="h-8 text-sm font-semibold w-40"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  />
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600" onClick={handleSaveName}>
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => setIsEditing(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 group">
                  <span className="text-sm font-bold text-primary">
                    {/* USAMOS localName: Lo que tú ves es lo que los demás ven */}
                    {localName || "Cargando..."}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={handleStartEdit}
                  >
                    <Edit2 className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">ID Local:</span>
              <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded border">
                {myId || "Generando..."}
              </span>
            </div>

            <div className="flex justify-between items-center border-t pt-3">
              <span className="text-sm text-muted-foreground">Estado de Red:</span>
              <span className={`text-sm font-bold ${status === 'online' ? 'text-green-600' : 'text-yellow-600'}`}>
                {status === "online" ? "✅ En línea" : 
                 status === "connecting" ? "⏳ Conectando..." : 
                 status === "error" ? "❌ Error de Red" : "💤 Offline"}
              </span>
            </div>
          </div>

          {/* Alert de Error */}
          {error && (
            <div className="p-3 text-xs bg-destructive/10 text-destructive rounded-md border border-destructive/20">
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* Input de Conexión */}
          <div className="flex items-center gap-2 pt-2 border-t">
            <Input
              placeholder="ID del equipo remoto"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="font-mono h-9"
            />
            <Button 
              size="sm"
              className="h-9"
              disabled={!targetId || status !== "online"}
              onClick={() => {
                connect(targetId);
                setTargetId("");
              }}
            >
              Conectar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};