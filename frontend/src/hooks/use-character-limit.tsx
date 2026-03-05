import { ChangeEvent, useState } from "react";

/**
 * Properties für den useCharacterLimit Hook.
 *
 * @property maxLength - Maximale Anzahl an erlaubten Zeichen.
 * @property initialValue - Startwert des Eingabefeldes (Standard: `""`).
 */
type UseCharacterLimitProps = {
  maxLength: number;
  initialValue?: string;
};

/**
 * React-Hook, um Eingaben mit einer Zeichenbegrenzung zu verwalten.
 *
 * - Verwaltet den aktuellen Eingabewert (`value`).
 * - Hält die aktuelle Zeichenanzahl (`characterCount`) synchron.
 * - Ignoriert Eingaben, die über das Limit hinausgehen.
 *
 * @param props - Übergabeparameter für den Hook.
 * @returns Objekt mit Eingabewert, Zeichenanzahl, Change-Handler und Limit.
 */
export function useCharacterLimit({
  maxLength,
  initialValue = "",
}: UseCharacterLimitProps) {
  const [value, setValue] = useState(initialValue);
  const [characterCount, setCharacterCount] = useState(initialValue.length);

  /**
   * Change-Handler für `<input>` oder `<textarea>`.
   * Setzt nur Werte, die das Zeichenlimit nicht überschreiten.
   */
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const newValue = e.target.value;
    if (newValue.length <= maxLength) {
      setValue(newValue);
      setCharacterCount(newValue.length);
    }
  };

  return {
    value,
    characterCount,
    handleChange,
    maxLength,
  };
}
