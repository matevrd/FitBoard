import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Props für den `useImageUpload` Hook.
 *
 * @property onUpload - Optionaler Callback, der aufgerufen wird, wenn ein Bild hochgeladen wurde.
 *                     Übergibt die generierte Blob-URL des Bildes.
 */
interface UseImageUploadProps {
  onUpload?: (url: string) => void;
}

/**
 * Custom Hook zur Verwaltung von Bild-Uploads mit Vorschau.
 *
 * Funktionen:
 * - Ermöglicht das Öffnen des Dateidialogs über ein Ref (`fileInputRef`).
 * - Erstellt automatisch eine Vorschau-URL (`previewUrl`) für das hochgeladene Bild.
 * - Speichert den Dateinamen (`fileName`).
 * - Bietet eine Funktion zum Entfernen des Bildes (`handleRemove`), inkl. Aufräumen des ObjectURLs.
 * - Ruft optional `onUpload` auf, wenn ein Bild erfolgreich hochgeladen wurde.
 *
 * @param props - Optionale Props, u.a. `onUpload`.
 * @returns Methoden und States zur Verwaltung des Uploads.
 */
export function useImageUpload({ onUpload }: UseImageUploadProps = {}) {
  const previewRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  /**
   * Öffnet den versteckten Datei-Dialog (z. B. durch Klick auf ein Thumbnail).
   */
  const handleThumbnailClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  /**
   * Handler für Dateiänderungen (`<input type="file" />`).
   * Erstellt eine Vorschau-URL und ruft ggf. `onUpload` auf.
   */
  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        setFileName(file.name);
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        previewRef.current = url;
        onUpload?.(url);
      }
    },
    [onUpload]
  );

  /**
   * Entfernt die aktuell ausgewählte Datei und bereinigt die Blob-URL.
   */
  const handleRemove = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setFileName(null);
    previewRef.current = null;
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [previewUrl]);

  /**
   * Cleanup beim Unmount:
   * Entfernt eventuell noch vorhandene Blob-URLs, um Speicherlecks zu vermeiden.
   */
  useEffect(() => {
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
      }
    };
  }, []);

  return {
    previewUrl,
    fileName,
    fileInputRef,
    handleThumbnailClick,
    handleFileChange,
    handleRemove,
  };
}
