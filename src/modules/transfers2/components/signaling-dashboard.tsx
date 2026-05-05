"use client";

import { useState } from "react";
import { usePeerManager } from "../hooks/use-peer-manager";

export const SignalingDashboard = () => {
  const { 
    myId, 
    myDetails, 
    onlineDevices, 
    connect, 
    updateMyName 
  } = usePeerManager();

  const [targetId, setTargetId] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState("");

  const handleNameChange = () => {
    if (newName.trim()) {
      updateMyName(newName);
      setIsEditingName(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto my-10 p-6 bg-slate-50 rounded-2xl shadow-xl font-sans border border-slate-200">
      {/* HEADER */}
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          🚀 <span className="hidden sm:inline">P2P Signaling Node</span>
        </h1>
        <div className="bg-blue-600 text-white px-4 py-1.5 rounded-full font-mono text-sm shadow-md">
          ID: {myId || "Generando..."}
        </div>
      </header>

      {/* SECCIÓN: MI PERFIL */}
      <section className="mb-8">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Mi Dispositivo</h3>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          {isEditingName ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <input 
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                value={newName} 
                placeholder={myDetails?.deviceName}
                onChange={(e) => setNewName(e.target.value)}
                autoFocus
              />
              <div className="flex gap-2">
                <button 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  onClick={handleNameChange}
                >
                  Guardar
                </button>
                <button 
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors"
                  onClick={() => setIsEditingName(false)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-between items-center">
              <div>
                <strong className="text-lg text-slate-800 block">
                  {myDetails?.deviceName} <span className="text-blue-500 text-sm font-normal">(Tú)</span>
                </strong>
                <p className="text-sm text-slate-500 mt-1">
                  {myDetails?.os} • {myDetails?.type} • {myDetails?.language}
                </p>
              </div>
              <button 
                className="text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg text-sm font-medium border border-blue-100 transition-all"
                onClick={() => {
                  setNewName(myDetails?.deviceName || "");
                  setIsEditingName(true);
                }}
              >
                Editar Nombre
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="h-px bg-slate-200 my-8 w-full" />

      {/* SECCIÓN: CONECTAR */}
      <section className="mb-8">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Enlazar nuevo par</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input 
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
            placeholder="Introduce el ID del par (ej: b5ukvr)" 
            value={targetId} 
            onChange={(e) => setTargetId(e.target.value)} 
          />
          <button 
            className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-2 rounded-lg font-semibold shadow-lg shadow-slate-200 transition-all active:scale-95" 
            onClick={() => { connect(targetId); setTargetId(""); }}
          >
            Conectar
          </button>
        </div>
      </section>

      {/* SECCIÓN: DISPOSITIVOS REMOTOS */}
      <section>
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
          Nodos en la Red 
          <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-md text-xs">{onlineDevices.length}</span>
        </h3>
        
        {onlineDevices.length === 0 ? (
          <div className="text-center py-12 bg-slate-100/50 rounded-xl border-2 border-dashed border-slate-200">
            <p className="text-slate-400">Esperando conexiones entrantes...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {onlineDevices.map((device) => (
              <div 
                key={device.id} 
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="flex items-center gap-3 mb-4 pb-3 border-bottom border-slate-50 border-b">
                  <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                  <strong className="text-slate-700 group-hover:text-blue-600 transition-colors">
                    {device.details?.deviceName || "Cargando info..."}
                  </strong>
                </div>
                
                <div className="space-y-2 text-sm text-slate-600 mb-5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">ID:</span>
                    <span className="font-mono bg-slate-50 px-2 rounded border border-slate-100 text-xs py-0.5">{device.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Sistema:</span>
                    <span>{device.details?.os}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Plataforma:</span>
                    <span className="truncate ml-4 text-right" title={device.details?.platform}>
                      {device.details?.platform}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 italic mt-2">
                    Visto por última vez: {device.joinedAt.toLocaleTimeString()}
                  </p>
                </div>
                
                <button className="w-full py-2 bg-white border border-blue-600 text-blue-600 rounded-lg text-sm font-bold hover:bg-blue-600 hover:text-white transition-all transform active:scale-95 shadow-sm">
                  Abrir Túnel de Datos
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};