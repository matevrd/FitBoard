import authRoutes from "./routes/auth.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

// Umgebungsvariablen aus .env Datei laden
dotenv.config();

/**
 * Express-Anwendungsinstanz
 * @type {express.Application}
 */
const app = express();

// Middleware für Cross-Origin Resource Sharing
app.use(cors());

// Middleware zum Parsen von JSON-Anfragekörpern
app.use(express.json());

/**
 * Health Check Endpoint
 * @name GET /health
 * @function
 * @memberof module:app
 * @param {express.Request} req - Express Request-Objekt
 * @param {express.Response} res - Express Response-Objekt
 * @returns {Object} JSON-Objekt mit Statusinformationen
 * @returns {string} status - Service-Status ("OK")
 * @returns {string} service - Service-Name ("auth-service")
 */
app.get("/health", (req, res) => {
  res.json({ status: "OK", service: "auth-service" });
});

// Authentication Routes registrieren
app.use("/", authRoutes);

/**
 * Startet den Server auf Port 4001
 * @function
 * @memberof module:app
 * @param {number} 4001 - Portnummer für den Server
 * @listens Express.Application#listen
 */
app.listen(4001, () => {
  console.log(`Auth-service running on port 4001`);
});

export default app;
