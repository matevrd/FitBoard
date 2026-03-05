import workoutsRouter from "./workouts-service/src/routes/workouts.js";
import profileRouter from "./profile-service/src/routes/profile.js";
import { createProxyMiddleware } from "http-proxy-middleware";
import authRouter from "./auth-service/src/routes/auth.js";
import jwt from "jsonwebtoken";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

// Laden der Umgebungsvariablen aus der .env-Datei
dotenv.config();

// Initialisierung der Express-Anwendung
const app = express();

/**
 * CORS-Konfiguration
 * Konfiguriert Cross-Origin Resource Sharing um Anfragen von folgenden Quellen zu erlauben:
 * - Lokaler Entwicklungsserver (localhost:5173)
 * - Produktionsumgebung (devstud.imn.htwk-leipzig.de)
 */
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.10.5:8080",
      "http://devstud.imn.htwk-leipzig.de",
    ],
    credentials: true,
  })
);

app.use(express.json());

/**
 * JSON-Syntaxfehler-Handler
 * Fängt fehlerhafte JSON-Anfragen ab und gibt eine benutzerfreundliche Fehlermeldung zurück
 *
 * @param {Error} err - Das Fehlerobjekt
 * @param {Request} req - Express Request-Objekt
 * @param {Response} res - Express Response-Objekt
 * @param {Function} next - Nächste Middleware-Funktion
 */
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    console.error("Invalid JSON received:", err.message);
    return res.status(400).json({ error: "Invalid JSON" });
  }
  next(err);
});

/**
 * Service-Konfiguration
 * Definiert die URLs für Backend-Microservices mit Fallbacks für lokale Entwicklung
 */
const services = {
  auth: process.env.AUTH_SERVICE_URL || "http://localhost:4001",
  profile: process.env.PROFILE_SERVICE_URL || "http://localhost:4002",
  workouts: process.env.WORKOUTS_SERVICE_URL || "http://localhost:4003",
};

/**
 * Request-Logging-Middleware
 * Protokolliert alle eingehenden Anfragen mit Methode und URL für Debugging-Zwecke
 *
 * @param {Request} req - Express Request-Objekt
 * @param {Response} res - Express Response-Objekt
 * @param {Function} next - Nächste Middleware-Funktion
 */
app.use((req, res, next) => {
  console.log(`[GATEWAY] ${req.method} ${req.url}`);
  next();
});

/**
 * Auth-Service Health-Check-Proxy
 * Leitet Health-Check-Anfragen an den Authentifizierungsservice weiter
 */
app.use(
  "/api/auth/health",
  createProxyMiddleware({
    target: services.auth,
    changeOrigin: true,
    pathRewrite: { "^/api/auth/health": "/health" },
  })
);

/**
 * Auth-Service-Proxy
 * Leitet alle authentifizierungsbezogenen Anfragen an den Auth-Microservice weiter
 */
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: services.auth,
    changeOrigin: true,
    pathRewrite: { "^/api/auth": "" },
  })
);

/**
 * Profile-Service Health-Check-Proxy
 * Leitet Health-Check-Anfragen an den Profil-Service weiter
 */
app.use(
  "/api/profile/health",
  createProxyMiddleware({
    target: services.profile,
    changeOrigin: true,
    pathRewrite: { "^/api/profile/health": "/health" },
  })
);

/**
 * Profile-Service-Proxy
 * Leitet alle profilbezogenen Anfragen an den Profile-Microservice weiter
 */
app.use(
  "/api/profile",
  createProxyMiddleware({
    target: services.profile,
    changeOrigin: true,
    pathRewrite: { "^/api/profile": "/" },
  })
);

/**
 * Workouts-Service Health-Check-Proxy
 * Leitet Health-Check-Anfragen an den Workout-Service weiter
 */
app.use(
  "/api/workouts/health",
  createProxyMiddleware({
    target: services.workouts,
    changeOrigin: true,
    pathRewrite: { "^/api/workouts/health": "/health" },
  })
);

/**
 * Workouts-Service-Proxy
 * Leitet alle workout-bezogenen Anfragen an den Workouts-Microservice weiter
 */
app.use(
  "/api/workouts",
  createProxyMiddleware({
    target: services.workouts,
    changeOrigin: true,
    pathRewrite: { "^/api/workouts": "/" },
  })
);

// Direkte Route-Handler für Services (Alternative zum Proxy)
app.use("/auth", authRouter);
app.use("/profile", profileRouter);
app.use("/workouts", workoutsRouter);

/**
 * OAuth-Callback-Handler
 * Behandelt den OAuth-Callback von GitLab, tauscht Autorisierungscode gegen Access-Token,
 * holt Benutzerdaten, generiert JWT-Token und leitet zum Frontend weiter
 *
 * Ablauf:
 * 1. Empfang des Autorisierungscodes von GitLab
 * 2. Austausch des Codes gegen Access-Token
 * 3. Abruf der Benutzerdaten mit dem Access-Token
 * 4. Generierung eines JWT-Tokens mit Benutzerdaten
 * 5. Weiterleitung zum Frontend mit JWT-Token
 *
 * @route GET /oauth/callback
 * @param {string} code - Autorisierungscode vom OAuth-Provider
 * @returns {Redirect} Leitet zum Frontend mit JWT-Token oder Fehler weiter
 */
app.get("/oauth/callback", async (req, res) => {
  // Umgebung basierend auf Host-Header bestimmen
  const host = req.headers.host;
  const isLocal = host.includes("localhost");

  // Redirect-URLs basierend auf Umgebung konfigurieren
  const redirectBackendUrl = isLocal
    ? "http://localhost:3000"
    : "http://devstud.imn.htwk-leipzig.de/dev5/api";

  const redirectFrontendUrl = isLocal
    ? "http://localhost:5173/dev5"
    : "http://devstud.imn.htwk-leipzig.de/dev5";

  // Autorisierungscode aus Query-Parametern extrahieren
  const { code } = req.query;
  if (!code) return res.redirect(`${redirectFrontendUrl}/`);

  try {
    // Autorisierungscode gegen Access-Token tauschen
    const response = await fetch(
      "https://git.imn.htwk-leipzig.de/oauth/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: process.env.OAUTH_CLIENT_ID,
          client_secret: process.env.OAUTH_CLIENT_SECRET,
          code,
          grant_type: "authorization_code",
          redirect_uri: `${redirectBackendUrl}/oauth/callback`,
        }),
      }
    );

    const data = await response.json();

    // OAuth-Fehler behandeln
    if (data.error) {
      return res.status(400).json({ error: data.error_description });
    }

    const { access_token } = data;

    // Benutzerdaten von GitLab-API abrufen
    const userResponse = await fetch(
      "https://git.imn.htwk-leipzig.de/api/v4/user",
      {
        headers: { Authorization: `Bearer ${access_token}` },
      }
    );

    const userData = await userResponse.json();

    // JWT-Token mit Benutzerdaten generieren
    const token = jwt.sign(
      { id: String(userData.id), ...userData },
      process.env.VITE_SUPABASE_JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Zum Frontend mit JWT-Token weiterleiten
    res.redirect(`${redirectFrontendUrl}/auth/callback?token=${token}`);
  } catch (err) {
    console.error("[OAuth Callback] Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

/**
 * 404-Handler
 * Fängt alle nicht übereinstimmenden Routen ab und gibt einen 404-Fehler zurück
 *
 * @param {Request} req - Express Request-Objekt
 * @param {Response} res - Express Response-Objekt
 */
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

/**
 * Globaler Fehler-Handler
 * Fängt alle unbehandelten Fehler ab und gibt einen 500-Fehler zurück
 *
 * @param {Error} err - Das Fehlerobjekt
 * @param {Request} req - Express Request-Objekt
 * @param {Response} res - Express Response-Objekt
 * @param {Function} next - Nächste Middleware-Funktion
 */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

// Export der App für Tests oder externe Verwendung
export default app;

/**
 * Server-Start
 * Startet den Server nur wenn diese Datei direkt ausgeführt wird (nicht importiert)
 * Stellt Konsolen-Output mit Service-URLs für Debugging bereit
 */
if (import.meta.url === `file://${process.argv[1]}`) {
  const PORT = 3000;

  app.listen(PORT, () => {
    console.log(
      `Backend (Gateway + OAuth) running on http://localhost:${PORT}`
    );
    console.log("Available services:");
    console.log(`- Auth: ${services.auth}`);
    console.log(`- Profile: ${services.profile}`);
    console.log(`- Workouts: ${services.workouts}`);
  });
}
