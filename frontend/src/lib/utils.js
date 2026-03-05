import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";

/**
 * Utility-Funktion zum Kombinieren von TailwindCSS-Klassen.
 *
 * - Verbindet mehrere Klassenstrings, Arrays oder Objekte.
 * - Löst Konflikte automatisch mithilfe von `tailwind-merge`.
 *
 * @param inputs - Beliebig viele Klassenangaben (`string | string[] | Record<string, boolean>`), die kombiniert werden sollen.
 * @returns Zusammengeführter Klassenstring.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
