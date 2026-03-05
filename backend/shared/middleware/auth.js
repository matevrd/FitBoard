import jwt from "jsonwebtoken";

/**
 * Verifiziert JWT-Tokens von verschiedenen Authentifizierungsanbietern
 * @function verifyToken
 * @memberof module:middleware/auth
 * @param {express.Request} req - Express Request-Objekt
 * @param {Object} req.headers - Request-Header
 * @param {string} req.headers.authorization - Authorization Header mit Bearer Token
 * @param {express.Response} res - Express Response-Objekt
 * @param {Function} next - Next-Funktion für Middleware-Chain
 * @returns {void|Object} Führt next() aus bei Erfolg oder sendet Error-Response bei Fehler
 * @throws {401} Unauthorized - Kein Token vorhanden oder unbekannte Token-Struktur
 * @throws {403} Forbidden - Ungültiges oder abgelaufenes Token
 */
export function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];

  // Prüft ob Authorization Header vorhanden ist
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  // Extrahiert Token aus Bearer Schema
  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    // Verifiziert das JWT-Token mit dem geheimen Schlüssel
    const decoded = jwt.verify(token, process.env.VITE_SUPABASE_JWT_SECRET);
    console.log("JWT payload:", decoded);

    /**
     * Verarbeitet verschiedene Token-Strukturen basierend auf dem Authentifizierungsanbieter
     * @namespace decoded
     * @property {string} [sub] - Supabase User ID (für Supabase Login)
     * @property {string} [email] - User Email (für beide Anbieter)
     * @property {string} [id] - GitLab User ID (für GitLab Login)
     * @property {string} [username] - GitLab Username (für GitLab Login)
     */

    // Supabase Login: sub Feld vorhanden
    if (decoded.sub) {
      req.user = { id: String(decoded.sub), email: decoded.email };
    }
    // GitLab Login: id Feld vorhanden
    else if (decoded.id) {
      req.user = {
        id: String(decoded.id),
        username: decoded.username,
        email: decoded.email,
      };
    } else {
      return res.status(401).json({ error: "Unknown token structure" });
    }

    // Setzt die Middleware-Kette fort
    next();
  } catch (err) {
    console.error("Token verify error:", err);

    /**
     * Behandelt verschiedene JWT-Verifizierungsfehler
     * @param {Error} err - JWT-Verifizierungsfehler
     * @returns {Object} JSON-Response mit Fehlermeldung
     */
    return res.status(403).json({ error: "Invalid token" });
  }
}
