import { useIsMobile } from "../hooks/use-media-query";
import { cn } from "../lib/utils";
import React from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./Dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./Drawer";

/**
 * Kontext, der speichert, ob gerade Mobile-Ansicht aktiv ist.
 */
const ModalContext = React.createContext<{ isMobile: boolean } | null>(null);

/**
 * Custom Hook: Stellt sicher, dass eine Modal-Unterkomponente
 * innerhalb von `<Modal>` verwendet wird.
 */
function useContext() {
  const context = React.useContext(ModalContext);
  if (!context) {
    throw new Error("Trigger or Content must be used within <Modal>");
  }
  return context;
}

/**
 * Eigenschaften für die Modal-Komponente.
 *
 * - Nutzt intern entweder `Dialog` (für Desktop) oder `Drawer` (für Mobile),
 *   abhängig vom aktuellen Viewport (ermittelt über `useIsMobile`).
 * - Dient als Wrapper, um eine einheitliche API für beide Varianten bereitzustellen.
 *
 * Props:
 * - `open`: Gibt an, ob das Modal geöffnet ist.
 * - `onOpenChange`: Callback, das aufgerufen wird, wenn sich der Open-Status ändert.
 * - `defaultOpen`: Optionaler Initialzustand, ob das Modal beim ersten Render geöffnet ist.
 * - `children`: Inhalt des Modals.
 * - `dialogProps`: Zusätzliche Props, die an `Dialog` (Desktop-Variante) weitergegeben werden.
 * - `drawerProps`: Zusätzliche Props, die an `Drawer` (Mobile-Variante) weitergegeben werden.
 */
type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
  dialogProps?: React.ComponentProps<typeof Dialog>;
  drawerProps?: React.ComponentProps<typeof Drawer>;
};

/**
 * Modal-Komponente
 *
 * Wrapper, der je nach Device automatisch ein `Dialog` (Desktop)
 * oder `Drawer` (Mobile) rendert.
 */
const Modal = ({
  dialogProps,
  open,
  onOpenChange,
  drawerProps,
  children,
}: ModalProps) => {
  const isMobile = useIsMobile();
  const Component = isMobile ? Drawer : Dialog;
  const props = isMobile ? drawerProps : dialogProps;

  return (
    <ModalContext.Provider value={{ isMobile }}>
      <Component open={open} onOpenChange={onOpenChange} {...props}>
        {children}
      </Component>
    </ModalContext.Provider>
  );
};

type ModalTriggerProps = {
  className?: string;
  children: React.ReactNode;
  asChild?: boolean;
  drawerProps?: React.ComponentProps<typeof DrawerTrigger>;
  popoverProps?: React.ComponentProps<typeof DialogTrigger>;
};

/**
 * ModalTrigger
 *
 * Öffnet das Modal. Rendert entweder einen `DialogTrigger` (Desktop)
 * oder `DrawerTrigger` (Mobile).
 */
const ModalTrigger = ({
  className,
  children,
  asChild,
  drawerProps,
  popoverProps,
}: ModalTriggerProps) => {
  const { isMobile } = useContext();
  const Component = isMobile ? DrawerTrigger : DialogTrigger;
  const props = isMobile ? drawerProps : popoverProps;

  return (
    <Component className={className} asChild={asChild} {...props}>
      {children}
    </Component>
  );
};

type ModalCloseProps = {
  className?: string;
  children?: React.ReactNode;
  asChild?: boolean;
  drawerProps?: React.ComponentProps<typeof DrawerClose>;
  popoverProps?: React.ComponentProps<typeof DialogClose>;
};

/**
 * ModalClose
 *
 * Schließt das Modal. Rendert entweder einen `DialogClose` (Desktop)
 * oder `DrawerClose` (Mobile).
 */
const ModalClose = ({
  className,
  children,
  asChild,
  drawerProps,
  popoverProps,
}: ModalCloseProps) => {
  const { isMobile } = useContext();
  const Component = isMobile ? DrawerClose : DialogClose;
  const props = isMobile ? drawerProps : popoverProps;

  return (
    <Component className={className} asChild={asChild} {...props}>
      {children}
    </Component>
  );
};

type ModalContentProps = {
  children: React.ReactNode;
  className?: string;
  drawerProps?: React.ComponentProps<typeof DrawerContent>;
  popoverProps?: React.ComponentProps<typeof DialogContent>;
};

/**
 * ModalContent
 *
 * Wrapper für den Hauptinhalt des Modals. Rendert `DialogContent`
 * oder `DrawerContent`.
 */
const ModalContent = ({
  className,
  children,
  drawerProps,
  popoverProps,
}: ModalContentProps) => {
  const { isMobile } = useContext();
  const Component = isMobile ? DrawerContent : DialogContent;
  const props = isMobile ? drawerProps : popoverProps;

  return (
    <Component className={className} {...props}>
      {children}
    </Component>
  );
};

/**
 * ModalHeader
 *
 * Kopfbereich des Modals. Rendert `DialogHeader` oder `DrawerHeader`.
 */
const ModalHeader = ({ className, ...props }: React.ComponentProps<"div">) => {
  const { isMobile } = useContext();
  const Component = isMobile ? DrawerHeader : DialogHeader;

  return <Component className={className} {...props} />;
};

type ModalTitleProps = {
  className?: string;
  children: React.ReactNode;
  drawerProps?: React.ComponentProps<typeof DrawerTitle>;
  popoverProps?: React.ComponentProps<typeof DialogTitle>;
};

/**
 * ModalTitle
 *
 * Titel des Modals. Rendert `DialogTitle` oder `DrawerTitle`.
 */
const ModalTitle = ({
  className,
  children,
  drawerProps,
  popoverProps,
}: ModalTitleProps) => {
  const { isMobile } = useContext();
  const Component = isMobile ? DrawerTitle : DialogTitle;
  const props = isMobile ? drawerProps : popoverProps;

  return (
    <Component className={className} {...props}>
      {children}
    </Component>
  );
};

type ModalDescriptionProps = {
  className?: string;
  children: React.ReactNode;
  drawerProps?: React.ComponentProps<typeof DrawerDescription>;
  popoverProps?: React.ComponentProps<typeof DialogDescription>;
};

/**
 * ModalDescription
 *
 * Untertitel oder Beschreibungstext für das Modal.
 * Rendert `DialogDescription` oder `DrawerDescription`.
 */
const ModalDescription = ({
  className,
  children,
  drawerProps,
  popoverProps,
}: ModalDescriptionProps) => {
  const { isMobile } = useContext();
  const Component = isMobile ? DrawerDescription : DialogDescription;
  const props = isMobile ? drawerProps : popoverProps;

  return (
    <Component className={className} {...props}>
      {children}
    </Component>
  );
};

/**
 * ModalBody
 *
 * Standard-Wrapper für den Hauptinhalt des Modals mit Padding.
 */
const ModalBody = ({ className, ...props }: React.ComponentProps<"div">) => {
  return <div className={cn("px-4 py-6", className)} {...props} />;
};

/**
 * ModalFooter
 *
 * Fußbereich des Modals (z. B. Buttons).
 * Rendert `DialogFooter` oder `DrawerFooter`.
 */
const ModalFooter = ({ className, ...props }: React.ComponentProps<"div">) => {
  const { isMobile } = useContext();
  const Component = isMobile ? DrawerFooter : DialogFooter;
  return <Component className={className} {...props} />;
};

export {
  Modal,
  ModalTrigger,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
  ModalBody,
  ModalFooter,
};
