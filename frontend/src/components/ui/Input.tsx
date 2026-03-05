import { cn } from "../../lib/utils";
import * as React from "react";

/**
 * Input-Komponente
 *
 * Repräsentiert ein standardmäßiges Texteingabefeld.
 * Unterstützt alle HTMLInput-Attribute via Props und kann per Ref referenziert werden.
 *
 * Props:
 * - className: zusätzliche CSS-Klassen
 * - type: Input-Typ (text, password, email, etc.)
 * - alle weiteren HTMLInputAttribute werden direkt an das <input> Element weitergegeben
 */
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

export { Input };
