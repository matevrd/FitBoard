import * as React from "react";
import { useState } from "react";

/**
 * Standard-Breakpoint für mobile Ansicht.
 * Wird für die Media Query verwendet.
 */
const MOBILE_BREAKPOINT = 768;

/**
 * Custom Hook, um festzustellen, ob der aktuelle Viewport mobil ist.
 *
 * - Nutzt `window.matchMedia` und `window.innerWidth`, um die Größe zu prüfen.
 * - Aktualisiert den State automatisch, wenn sich die Fenstergröße ändert.
 *
 * @returns `true`, wenn die Viewport-Breite kleiner als 768px ist, sonst `false`.
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);

    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);

    return () => {
      mql.removeEventListener("change", onChange);
    };
  }, []);

  return !!isMobile;
}
