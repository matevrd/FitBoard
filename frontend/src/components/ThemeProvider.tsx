import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

/**
 * Unterstützte Theme-Optionen.
 * - "light"  → Helles Theme
 * - "dark"   → Dunkles Theme
 * - "system" → Folgt der Betriebssystemeinstellung
 */
type Theme = "dark" | "light" | "system";

/**
 * Props für den ThemeProvider.
 *
 * Enthält die Konfigurationsparameter für den Provider:
 * - `children`: Alle untergeordneten Komponenten, die den Kontext nutzen.
 * - `defaultTheme`: Initialwert für das Theme (Standard: `"system"`).
 * - `storageKey`: Schlüssel für localStorage (Standard: `"vite-ui-theme"`).
 */
interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

/**
 * Zustand, den der ThemeProvider über den Kontext bereitstellt.
 *
 * Beinhaltet:
 * - `theme`: Das aktuell gesetzte Theme (`"light" | "dark" | "system"`).
 * - `resolvedTheme`: Das konkret aufgelöste Theme (`"light"` oder `"dark"`).
 * - `setTheme`: Funktion zum expliziten Setzen und Speichern eines Themes.
 * - `toggleTheme`: Funktion zum Umschalten zwischen `"light"` und `"dark"`.
 */
interface ThemeProviderState {
  theme: Theme;
  resolvedTheme: "dark" | "light";
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

/**
 * React Context für Theme-Einstellungen.
 */
const ThemeProviderContext = createContext<ThemeProviderState | undefined>(
  undefined
);

/**
 * ThemeProvider-Komponente
 *
 * - Stellt einen Theme-Kontext bereit (light, dark, system)
 * - Synchronisiert Theme mit localStorage
 * - Reagiert auf System-Theme-Änderungen, wenn "system" gewählt ist
 * - Wendet die Theme-Klasse (`.light` oder `.dark`) auf `<html>` an
 */
export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("light");

  /**
   * Wendet das angegebene Theme auf `<html>` an.
   * - Bei "system" wird das System-Theme ausgelesen
   */
  const applyTheme = useCallback((newTheme: Theme) => {
    if (typeof window === "undefined") return;

    const root = document.documentElement;
    root.classList.remove("light", "dark");

    let actualTheme: "dark" | "light";

    if (newTheme === "system") {
      actualTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    } else {
      actualTheme = newTheme;
    }

    root.classList.add(actualTheme);
    setResolvedTheme(actualTheme);
  }, []);

  /**
   * Initialisiert das Theme beim ersten Laden:
   * - Liest aus localStorage
   * - Fällt zurück auf defaultTheme
   */
  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = localStorage.getItem(storageKey) as Theme | null;
    const initialTheme = stored || defaultTheme;

    setTheme(initialTheme);
    applyTheme(initialTheme);
  }, [applyTheme, defaultTheme, storageKey]);

  /**
   * Reagiert auf Änderungen des System-Themes,
   * aber nur wenn `theme === "system"` aktiv ist.
   */
  useEffect(() => {
    if (theme !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyTheme("system");

    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, [theme, applyTheme]);

  /**
   * Setzt ein neues Theme:
   * - Speichert in localStorage
   * - Wendet das Theme an
   */
  const handleSetTheme = (newTheme: Theme) => {
    localStorage.setItem(storageKey, newTheme);
    setTheme(newTheme);
    applyTheme(newTheme);
  };

  /**
   * Schaltet zwischen "light" und "dark" um.
   * - "system" wird hierbei nicht berücksichtigt
   */
  const toggleTheme = () => {
    const newTheme = resolvedTheme === "dark" ? "light" : "dark";
    handleSetTheme(newTheme);
  };

  const value: ThemeProviderState = {
    theme,
    resolvedTheme,
    setTheme: handleSetTheme,
    toggleTheme,
  };

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

/**
 * Hook zum Zugriff auf den Theme-Kontext.
 * Muss innerhalb von `<ThemeProvider>` verwendet werden.
 *
 * @throws Error wenn außerhalb von ThemeProvider aufgerufen
 */
export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
