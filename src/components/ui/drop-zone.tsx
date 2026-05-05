import React from "react";
import { CloudUpload } from "lucide-react";

interface DropzoneProps {
  onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Dropzone = ({ onFileSelect }: DropzoneProps) => {
  return (
    <div className="group relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-muted-foreground/25 rounded-xl bg-secondary/30 hover:bg-secondary/50 hover:border-primary/50 transition-all cursor-pointer">
      <div className="flex flex-col items-center justify-center pt-5 pb-6">
        <div className="p-4 bg-primary/10 rounded-full mb-4 group-hover:scale-110 transition-transform">
          <CloudUpload className="w-8 h-8 text-primary" />
        </div>
        <p className="mb-2 text-sm text-foreground">
          <span className="font-semibold">Haz clic para subir</span> o arrastra y suelta
        </p>
        <p className="text-xs text-muted-foreground">PDF, ZIP, MP4 o Imágenes (máx. 2GB)</p>
        
        {/* Botón para quienes prefieren usar el botón */}
        <button 
          className="mt-4 px-4 py-2 bg-accent-foreground text-white rounded-lg hover:bg-primary/80 transition-all"
          onClick={() => document.getElementById("file-input")?.click()} 
        >
          Seleccionar archivo
        </button>
      </div>
      
      {/* Zona de arrastre con input oculto */}
      <input 
        id="file-input"
        type="file" 
        className="absolute inset-0 opacity-0 cursor-pointer" 
        onChange={onFileSelect} 
      />
    </div>
  );
};