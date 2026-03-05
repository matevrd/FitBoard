import { BrowserRouter } from "react-router";
import Auth from "./pages/auth";
import "./App.css";

/**
 * Root-Komponente der Anwendung.
 *
 * - Initialisiert den Browser-Router mit dem `basename` für die Deployment-Umgebung.
 * - Bindet die Auth-Routes ein.
 */
function App() {
  return (
    <BrowserRouter basename="/dev5/">
      <Auth />
    </BrowserRouter>
  );
}

export default App;
