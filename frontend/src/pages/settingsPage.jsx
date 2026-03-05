/**
 * SettingsPage-Komponente
 *
 * - Zeigt das Layout für die Einstellungen der App.
 * - Oberes Grid: 4 Platzhalter-Boxen (z. B. für Schnelleinstellungen oder Widgets).
 * - Unteres Grid: 2 größere Platzhalter-Boxen (z. B. für detaillierte Einstellungen oder Content).
 * - Unterstützt Dark- und Light-Mode via TailwindCSS.
 */
export default function SettingsPage() {
  return (
    <div className="flex flex-1">
      <div className="p-2 md:p-10 rounded-tl-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 flex flex-col gap-2 flex-1 w-full h-full">
        {/* Oberes Grid mit 4 Boxen */}
        <div className="flex gap-2">
          {[...new Array(4)].map((_, i) => (
            <div
              key={"first-array" + i}
              className="h-20 w-full rounded-lg bg-gray-100 dark:bg-neutral-800"
            ></div>
          ))}
        </div>

        {/* Unteres Grid mit 2 größeren Boxen */}
        <div className="flex gap-2 flex-1">
          {[...new Array(2)].map((_, i) => (
            <div
              key={"second-array" + i}
              className="h-full w-full rounded-lg bg-gray-100 dark:bg-neutral-800"
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}
