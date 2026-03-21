"use client"
import React from 'react';
import { useTransferManager } from '../hooks/use-transfer';

export const TransferView: React.FC = () => {
  const { 
    sendFile, 
    sendProgress, 
    receiveProgress, 
    totalSize, 
    fileName 
  } = useTransferManager();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) sendFile(file);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="p-6 max-w-lg mx-auto bg-white rounded-xl shadow-md space-y-4 border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800">P2P Real-Time Stream</h2>
      
      {/* SECCIÓN DE ENVÍO */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Enviar Archivo Gigante</label>
        <input 
          type="file" 
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        {sendProgress > 0 && (
          <div className="mt-2">
            <div className="flex justify-between text-xs mb-1">
              <span>Subiendo: {fileName}</span>
              <span>{sendProgress.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${sendProgress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      <hr className="border-gray-100" />

      {/* SECCIÓN DE RECEPCIÓN */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">Estado de Recepción Nativa</h3>
        {receiveProgress > 0 ? (
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center space-x-3">
              <div className="animate-pulse bg-green-500 h-3 w-3 rounded-full"></div>
              <span className="text-sm text-green-700 font-medium">Recibiendo streaming directo al disco...</span>
            </div>
            <p className="text-xs text-green-600 mt-2">
              Bytes procesados: <strong>{formatBytes(receiveProgress)}</strong>
            </p>
            <p className="text-[10px] text-green-500 mt-1 italic">
              * El archivo aparecerá en tu carpeta de descargas al finalizar.
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">Esperando conexión entrante...</p>
        )}
      </div>

      <div className="text-[10px] text-gray-400 text-center pt-4">
        Protección de RAM activa: Procesando en chunks de 4MB
      </div>
    </div>
  );
};