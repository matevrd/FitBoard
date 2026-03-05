import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";
import { cn } from "../../lib/utils";

/**
 * Definition der möglichen Button-Varianten und Größen.
 * `cva` (Class Variance Authority) erzeugt die entsprechenden Tailwind-Klassen
 * basierend auf `variant` und `size`.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

/**
 * Props für den Button.
 *
 * @property {boolean} [asChild=false] - Wenn true, rendert den Button als `Slot`-Komponente (z. B. für `Radix UI`-Integration).
 * @property {VariantProps<typeof buttonVariants>} variant - Legt das visuelle Erscheinungsbild des Buttons fest.
 * @property {VariantProps<typeof buttonVariants>} size - Legt die Größe des Buttons fest.
 * @property {React.ButtonHTMLAttributes<HTMLButtonElement>} - Alle Standard-Button-Attribute (z. B. `onClick`, `disabled`).
 */
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/**
 * Wiederverwendbare Button-Komponente.
 * Unterstützt Variants, Größen und die Option, als `Slot` zu rendern.
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
