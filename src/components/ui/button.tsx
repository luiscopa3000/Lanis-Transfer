import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-95",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground shadow-md hover:brightness-110",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-12 rounded-xl px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

// Definimos una interfaz simple que hereda de los props del botón normal y las variantes
interface ButtonProps 
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, 
    VariantProps<typeof buttonVariants> {}

export const Button = ({ className, variant, size, ...props }: ButtonProps) => {
  return (
    <button 
      className={cn(
        buttonVariants({ variant, size }), // Aplica las clases de variantes
        className, // El `className` se pasa al final para que sobrescriba cualquier cosa
        "transition-all duration-300 ease-out", // Transición suave
        "focus-visible:outline-none", // Elimina outline por defecto
        "focus-visible:ring-2 focus-visible:ring-primary/50", // Foco sutil
        "focus-visible:ring-offset-2", // Espacio alrededor del foco

        // Resplandor suave visible por defecto (sin mouse)
        "shadow-sm shadow-primary/30", // Resplandor sutil por defecto

        // Resplandor más fuerte al pasar el mouse (hover)
        "hover:shadow-lg hover:shadow-primary/60", // Resplandor más grande al pasar el mouse

        // Resplandor aún más intenso cuando el botón está enfocado
        "focus-visible:shadow-xl focus-visible:shadow-primary/80", // Resplandor grande al enfocar
        
        // Resplandor constante en los bordes (efecto permanente)
        "border-2 border-transparent hover:border-primary/70 focus:border-primary/80", // Bordes para el resplandor
      )} 
      {...props} 
    />
  );
};