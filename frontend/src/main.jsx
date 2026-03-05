import { AuthContextProvider } from "./components/auth/AuthContext";
import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import "@mantine/core/styles.css";
import App from "./App";
import "./index.css";

/**
 * Einstiegspunkt der React-Anwendung.
 *
 * - Bindet globale Styles ein (Mantine & eigene CSS-Dateien).
 * - Initialisiert den React-Root über `createRoot`.
 * - Umhüllt die App mit `StrictMode` für zusätzliche Entwicklungswarnungen.
 * - Stellt den Auth-Kontext über `AuthContextProvider` bereit.
 */
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthContextProvider>
      <App />
    </AuthContextProvider>
  </StrictMode>
);
