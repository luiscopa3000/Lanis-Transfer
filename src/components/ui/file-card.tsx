import { FileText, X, CheckCircle2 } from "lucide-react";

interface FileCardProps {
  name: string;
  size: string;
  progress: number;
  status: "loading" | "done" | "error";
}

export const FileCard = ({ name, size, progress, status }: FileCardProps) => {
  return (
    <div className="flex items-center p-4 bg-card border border-border rounded-xl shadow-sm gap-4 transition-all hover:shadow-md">
      <div className="p-3 bg-primary/5 rounded-lg">
        <FileText className="w-6 h-6 text-primary" />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start mb-1">
          <p className="text-sm font-medium text-foreground truncate">{name}</p>
          <span className="text-xs text-muted-foreground">{size}</span>
        </div>

        {/* Barra de Progreso */}
        <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-primary h-full transition-all duration-300 ease-in-out" 
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-between mt-2">
          <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">
            {status === 'loading' ? 'Subiendo...' : status === 'done' ? 'Completado' : 'Error'}
          </p>
          <p className="text-[10px] text-muted-foreground font-medium">{progress}%</p>
        </div>
      </div>

      <button className="p-1 hover:bg-destructive/10 hover:text-destructive rounded-full transition-colors text-muted-foreground group">
        {status === 'done' ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
        ) : (
          <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
        )}
      </button>
    </div>
  );
};