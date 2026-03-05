import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "../../lib/utils";
import * as React from "react";

/**
 * Popover-Komponente
 *
 * Root-Komponente für Popovers.
 * - Verwaltet den Zustand des Popovers (offen/geschlossen)
 * - Akzeptiert alle Props von Radix PopoverPrimitive.Root
 */
function Popover({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

/**
 * PopoverTrigger-Komponente
 *
 * Der Auslöser für das Popover.
 * - Kann jeder beliebige Button/Element sein
 * - Akzeptiert alle Props von Radix PopoverPrimitive.Trigger
 */
function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

/**
 * PopoverContent-Komponente
 *
 * Enthält den Inhalt des Popovers.
 * - Kann positioniert und ausgerichtet werden (align, sideOffset)
 * - Unterstützt Animationen und Styling über Tailwind
 * - Akzeptiert alle Props von Radix PopoverPrimitive.Content
 */
function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

/**
 * PopoverAnchor-Komponente
 *
 * Optionaler Ankerpunkt für das Popover.
 * - Positioniert das Popover relativ zum Anker
 * - Akzeptiert alle Props von Radix PopoverPrimitive.Anchor
 */
function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
