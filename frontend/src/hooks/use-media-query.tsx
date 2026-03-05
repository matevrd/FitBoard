import * as React from "react";
import { useState } from "react";

/**
 * Custom Hook, um Media Queries in React zu beobachten.
 *
 * @param query - CSS Media Query als String, z. B. "(max-width: 768px)".
 * @returns `true`, wenn die Media Query aktuell zutrifft, sonst `false`.
 */
export function useMediaQuery(query: string) {
  const [value, setValue] = useState(false);

  React.useEffect(() => {
    function onChange(event: MediaQueryListEvent) {
      setValue(event.matches);
    }

    const result = matchMedia(query);
    result.addEventListener("change", onChange);
    setValue(result.matches);

    return () => result.removeEventListener("change", onChange);
  }, [query]);

  return value;
}

/**
 * Custom Hook, um zu prüfen, ob der Viewport mobil ist.
 *
 * Definiert als `(max-width: 768px)`.
 *
 * @returns `true`, wenn die Viewport-Breite 768px oder kleiner ist, sonst `false`.
 */
export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 768px)");
}
