import { useNavigate, useSearchParams } from "react-router-dom";
import { UserAuth } from "../../components/auth/AuthContext";
import { jwtDecode } from "jwt-decode";
import { useEffect } from "react";

/**
 * React-Komponente für OAuth / Auth Callback.
 *
 * - Liest den `token` Parameter aus der URL.
 * - Decodiert das JWT-Token.
 * - Speichert die Session über `UserAuth`.
 * - Leitet den Benutzer danach auf `/dashboard` weiter.
 * - Bei Fehlern oder fehlendem Token erfolgt ein Redirect auf `/`.
 */
const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { saveSession } = UserAuth();

  useEffect(() => {
    /**
     * Handler für Authentifizierung:
     * - Token aus URL abrufen
     * - JWT decodieren
     * - Session speichern
     * - Weiterleitung
     */
    const handleAuth = async () => {
      const token = searchParams.get("token");

      if (!token) {
        console.warn("[AuthCallback] No token found, redirecting home.");
        return navigate("/", { replace: true });
      }

      try {
        const decoded: any = jwtDecode(token);

        const sessionData = {
          access_token: token,
          user: {
            id: String(decoded.id),
            username: decoded.username || decoded.name || "Unknown",
            email: decoded.email || "",
          },
        };
        saveSession(sessionData);

        navigate("/dashboard", { replace: true });
      } catch (err) {
        console.error("[AuthCallback] JWT decode error:", err);
        navigate("/", { replace: true });
      }
    };

    handleAuth();
  }, [searchParams, saveSession, navigate]);

  // Keine UI, Redirect erfolgt automatisch
  return null;
};

export default AuthCallback;
