import workoutsRouter from "./routes/workouts.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

/**
 * Lädt Umgebungsvariablen aus der .env Datei
 * @function
 */
dotenv.config();

/**
 * Express-Anwendungsinstanz für den Workouts-Service
 * @type {express.Application}
 */
const app = express();

/**
 * CORS Middleware - Ermöglicht Cross-Origin Requests von verschiedenen Domains
 * @middleware
 */
app.use(cors());

/**
 * JSON Parsing Middleware - Parset eingehende JSON-Anfragen in JavaScript-Objekte
 * @middleware
 */
app.use(express.json());

/**
 * Health Check Endpoint - Überprüft den Status des Workouts-Service
 * @name GET /health
 * @function
 * @memberof module:app
 * @param {express.Request} req - Express Request-Objekt
 * @param {express.Response} res - Express Response-Objekt
 * @returns {Object} JSON-Objekt mit Statusinformationen des Services
 * @returns {string} status - Service-Status ("OK")
 * @returns {string} service - Service-Name ("workouts-service")
 */
app.get("/health", (req, res) => {
  res.json({ status: "OK", service: "workouts-service" });
});

/**
 * Workouts-Routes registrieren
 * @function
 * @param {string} "/" - Basispfad für die Workouts-Routen
 * @param {express.Router} workoutsRouter - Router mit Workouts-Endpoints
 */
app.use("/", workoutsRouter);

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
 * @returns {string} error - Allgemeine Fehlermeldung ("Something went wrong!")
 * @throws {500} Internal Server Error - Bei unerwarteten Fehlern
 */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

/**
 * Startet den Workouts-Service auf Port 4003
 * @function
 * @memberof module:app
 * @param {number} 4003 - Portnummer für den Workouts-Service
 * @listens Express.Application#listen
 */
app.listen(4003, () => {
  console.log(`Workouts service running on port 4003`);
});

/**
 * Exportiert die Express-Anwendung für Testing oder andere Module
 * @type {express.Application}
 */
export default app;
