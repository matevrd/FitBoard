import { cva, type VariantProps } from "class-variance-authority";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "../../lib/utils";
import * as React from "react";

/**
 * Label-Komponente
 *
 * Repräsentiert ein beschriftendes Element für Formulareingaben.
 * Unterstützt Variants über `class-variance-authority` und kann per Ref referenziert werden.
 *
 * Eigenschaften:
 * - className: zusätzliche CSS-Klassen
 * - alle weiteren Props werden an das Radix Label weitergereicht
 * - Variants (derzeit nur Standard-Style, leicht erweiterbar)
 */
const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
);

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
));

Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
