import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

/**
 * Kontext für die Authentifizierung des Benutzers.
 * Enthält Informationen über den aktuellen Benutzer, die Session
 * und Methoden zum Anmelden, Abmelden und Registrieren.
 */
const AuthContext = createContext();

/**
 * Basis-URL für API-Aufrufe. Unterscheidet zwischen
 * lokaler Entwicklung und Deployment-Server.
 */
const baseUrl =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000"
    : "http://devstud.imn.htwk-leipzig.de/dev5/api";

/**
 * Context-Provider für Authentifizierung.
 *
 * Stellt Kindern im React-Baum Authentifizierungsfunktionen
 * und Statusinformationen zur Verfügung.
 *
 * @component
 * @param {object} props
 * @param {React.ReactNode} props.children - Untergeordnete Komponenten, die den Kontext nutzen können.
 */
export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Speichert die Session im LocalStorage und aktualisiert Zustand.
   *
   * @param {object} sessionData - Sessiondaten mit Benutzerinformationen.
   */
  const saveSession = useCallback((sessionData) => {
    localStorage.setItem("session", JSON.stringify(sessionData));
    setSession(sessionData);
    setUser(sessionData.user);
  }, []);

  /**
   * Registriert einen neuen Benutzer.
   *
   * @async
   * @param {string} name - Benutzername.
   * @param {string} email - E-Mail-Adresse.
   * @param {string} password - Passwort.
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  const signUpUser = async (name, email, password) => {
    try {
      const res = await fetch(`${baseUrl}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");

      saveSession(data.session);
      return { success: true, data };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  /**
   * Meldet einen existierenden Benutzer an.
   *
   * @async
   * @param {string} email - E-Mail-Adresse.
   * @param {string} password - Passwort.
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  const signInUser = async (email, password) => {
    try {
      console.log("Sending login request:", email);
      const res = await fetch(`${baseUrl}/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      console.log("Response status:", res.status);
      const data = await res.json();
      console.log("Response data:", data);
      if (!res.ok) throw new Error(data.error || "Signin failed");

      saveSession(data.session);
      return { success: true, data };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  /**
   * Meldet den Benutzer ab und löscht die Session.
   */
  const signOutUser = useCallback(() => {
    localStorage.removeItem("session");
    setSession(null);
    setUser(null);
  }, []);

  // Prüft beim Laden der Anwendung, ob eine Session im LocalStorage gespeichert ist.
  useEffect(() => {
    try {
      const stored = localStorage.getItem("session");
      if (stored) {
        const sessionData = JSON.parse(stored);
        setSession(sessionData);
        setUser(sessionData.user);
      }
    } catch (err) {
      console.error("Error parsing stored session:", err);
      localStorage.removeItem("session");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        signUpUser,
        signInUser,
        signOutUser,
        user,
        saveSession,
        session,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom Hook, um auf den Authentifizierungskontext zuzugreifen.
 *
 * @returns {object} Authentifizierungsfunktionen und -status.
 * @throws {Error} Wenn der Hook außerhalb eines AuthContextProviders verwendet wird.
 */
export const UserAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("UserAuth must be used within an AuthContextProvider");
  }
  return context;
};
