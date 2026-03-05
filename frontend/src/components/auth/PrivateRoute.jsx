import { Navigate } from "react-router-dom";
import { UserAuth } from "./AuthContext";

/**
 * PrivateRoute-Komponente
 *
 * Schützt Routen, die nur von angemeldeten Benutzern aufgerufen werden dürfen.
 *
 * - Wenn die Authentifizierung noch lädt, wird ein Ladezustand angezeigt.
 * - Wenn eine aktive Session existiert, werden die Kindkomponenten gerendert.
 * - Wenn keine Session vorhanden ist, erfolgt eine Weiterleitung zur Startseite ("/").
 *
 * @component
 * @param {object} props
 * @param {React.ReactNode} props.children - Die geschützten Komponenten, die nur bei aktiver Session angezeigt werden.
 * @returns {JSX.Element}
 */
const PrivateRoute = ({ children }) => {
  const { session, loading } = UserAuth();

  if (loading) return <div>Loading...</div>;

  return session ? children : <Navigate to="/" replace />;
};

export default PrivateRoute;
