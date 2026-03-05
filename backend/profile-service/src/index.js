import profileRoutes from "./routes/profile.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

/**
 * Lädt Umgebungsvariablen aus der .env Datei
 * @function
 */
dotenv.config();

/**
 * Express-Anwendungsinstanz für den Profile-Service
 * @type {express.Application}
 */
const app = express();

// Middleware-Konfiguration
/**
 * CORS Middleware - Ermöglicht Cross-Origin Requests
 * @middleware
 */
app.use(cors());

/**
 * JSON Parsing Middleware - Parset JSON-Anfragekörper
 * @middleware
 */
app.use(express.json());

/**
 * Health Check Endpoint
 * @name GET /health
 * @function
 * @memberof module:app
 * @param {express.Request} req - Express Request-Objekt
 * @param {express.Response} res - Express Response-Objekt
 * @returns {Object} JSON-Objekt mit Statusinformationen des Services
 * @returns {string} status - Service-Status ("OK")
 * @returns {string} service - Service-Name ("profile-service")
 * @returns {string} timestamp - Zeitstempel der Anfrage in ISO-Format
 */
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    service: "profile-service",
    timestamp: new Date().toISOString(),
  });
});

/**
 * Profil-Routes registrieren
 * @function
 * @param {string} "/" - Basispfad für die Routen
 * @param {express.Router} profileRoutes - Router mit Profil-Endpoints
 */
app.use("/", profileRoutes);

/**
 * Globale Error-Handling Middleware
 * @name ErrorHandler
 * @function
 * @memberof module:app
 * @param {Error} err - Error-Objekt
 * @param {express.Request} req - Express Request-Objekt
 * @param {express.Response} res - Express Response-Objekt
 * @param {Function} next - Next-Funktion für Middleware-Chain
 * @returns {Object} JSON-Objekt mit Fehlermeldung
 * @returns {string} error - Fehlermeldung ("Internal server error")
 */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

/**
 * Startet den Profile-Service auf Port 4002
 * @function
 * @memberof module:app
 * @param {number} 4002 - Portnummer für den Profile-Service
 * @listens Express.Application#listen
 */
app.listen(4002, () => {
  console.log(`Profile-service running on port 4002`);
});

export default app;
