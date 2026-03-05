import PrivateRoute from "../../components/auth/PrivateRoute";
import { SidebarDemo } from "../../components/AppDashboard";
import { Routes, Route } from "react-router-dom";
import AuthCallback from "./authcallback";
import { Signup } from "./signup";
import { Login } from "./login";

/**
 * Routing-Komponente für den Auth-Bereich.
 *
 * - Stellt öffentliche Routen für Login, Signup und Auth Callback bereit.
 * - Private Routen werden über `PrivateRoute` geschützt.
 *
 * Routenübersicht:
 * - `/` → Login
 * - `/signup` → Signup
 * - `/auth/callback` → AuthCallback (OAuth / JWT Callback)
 * - Alle anderen Routen (`/*`) → Geschützte App-Routen mit SidebarDemo
 */
export default function Auth() {
  return (
    <Routes>
      {/* Öffentliche Auth-Routen */}
      <Route path="/" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="auth/callback" element={<AuthCallback />} />

      {/* Private Routen */}
      <Route
        path="/*"
        element={
          <PrivateRoute>
            <SidebarDemo />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}
