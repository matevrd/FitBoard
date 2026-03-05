import { verifyToken } from "../../../shared/middleware/auth.js";
import { getProfile } from "../../../shared/services/db.js";
import express from "express";

/**
 * Express Router für Profil-Endpoints
 * @type {express.Router}
 */
const router = express.Router();

/**
 * Ruft das eigene Benutzerprofil basierend auf dem JWT-Token ab
 * @name GET /me
 * @function
 * @memberof module:routes/profile
 * @param {express.Request} req - Request-Objekt mit Benutzerinformationen aus dem Token
 * @param {express.Response} res - Response-Objekt
 * @param {Function} next - Next-Funktion für Error Handling (nicht explizit verwendet)
 * @returns {Object} JSON-Objekt mit den Profildaten des authentifizierten Benutzers
 * @throws {500} Internal Server Error - Bei Datenbankfehlern oder anderen Serverproblemen
 */
router.get("/me", verifyToken, async (req, res) => {
  try {
    const profile = await getProfile(req.user.id);
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Ruft das Benutzerprofil einer anderen Person anhand der Benutzer-ID ab
 * @name GET /:id
 * @function
 * @memberof module:routes/profile
 * @param {express.Request} req - Request-Objekt mit Benutzer-ID als Parameter
 * @param {express.Response} res - Response-Objekt
 * @param {Function} next - Next-Funktion für Error Handling (nicht explizit verwendet)
 * @returns {Object} JSON-Objekt mit den Profildaten des angeforderten Benutzers
 * @throws {500} Internal Server Error - Bei Datenbankfehlern oder anderen Serverproblemen
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const profile = await getProfile(req.params.id);
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Exportiert den Router für die Verwendung in der Hauptanwendung
 * @type {express.Router}
 */
export default router;
