import { supabase } from "../../../shared/services/db.js";
import express from "express";

// Erstelle Express Router-Instanz
const router = express.Router();

/**
 * Regulärer Ausdruck für Namensvalidierung
 * Erlaubt nur Buchstaben und Leerzeichen, 3-40 Zeichen lang
 * @constant {RegExp}
 */
const nameRegex = /^[a-zA-Z ]{3,40}$/;

/**
 * Regulärer Ausdruck für E-Mail-Validierung
 * Validiert E-Mail-Adressen nach RFC 5322 Standard
 * @constant {RegExp}
 */
const emailRegex =
  /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

/**
 * Benutzerregistrierung (Signup)
 *
 * Erstellt einen neuen Benutzer mit E-Mail und Passwort.
 * Validiert Eingabedaten und erstellt automatisch ein Benutzerprofil.
 *
 * Validierungsregeln:
 * - Name: 3-40 Zeichen, nur Buchstaben und Leerzeichen
 * - E-Mail: Gültiges E-Mail-Format
 * - Passwort: Wird von Supabase validiert
 *
 * @route POST /signup
 * @param {Object} req.body - Request Body
 * @param {string} req.body.name - Vollständiger Name des Benutzers
 * @param {string} req.body.email - E-Mail-Adresse des Benutzers
 * @param {string} req.body.password - Passwort des Benutzers
 * @returns {Object} 200 - Erfolgreich registriert
 * @returns {Object} 200.session - Supabase Session-Objekt
 * @returns {Object} 200.user - Supabase User-Objekt
 * @returns {Object} 400 - Ungültige Eingabedaten
 * @returns {Object} 500 - Server-Fehler
 */
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  // Namensvalidierung
  if (!nameRegex.test(name)) {
    return res.status(400).json({ error: "Invalid name format" });
  }

  // E-Mail-Validierung
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  try {
    // Benutzer bei Supabase registrieren
    const { data, error } = await supabase.auth.signUp({
      email: email.toLowerCase(),
      password,
    });

    // Supabase-Authentifizierungsfehler behandeln
    if (error) return res.status(400).json({ error: error.message });

    // Benutzerprofil in der Datenbank erstellen
    const { error: profileError } = await supabase.from("profiles").insert({
      id: data.user.id,
      name,
    });

    // Fehler bei der Profilerstellung behandeln
    if (profileError)
      return res.status(500).json({ error: profileError.message });

    // Erfolgreiche Registrierung - Session und User-Daten zurückgeben
    res.json({ session: data.session, user: data.user });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Benutzeranmeldung (Signin)
 *
 * Authentifiziert einen bestehenden Benutzer mit E-Mail und Passwort.
 * Gibt bei erfolgreicher Anmeldung Session- und User-Daten zurück.
 *
 * @route POST /signin
 * @param {Object} req.body - Request Body
 * @param {string} req.body.email - E-Mail-Adresse des Benutzers
 * @param {string} req.body.password - Passwort des Benutzers
 * @returns {Object} 200 - Erfolgreich angemeldet
 * @returns {Object} 200.session - Supabase Session-Objekt
 * @returns {Object} 200.user - Supabase User-Objekt
 * @returns {Object} 401 - Ungültige Anmeldedaten
 * @returns {Object} 500 - Server-Fehler
 */
router.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  try {
    // Anmeldung bei Supabase mit E-Mail und Passwort
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase(),
      password,
    });

    // Authentifizierungsfehler behandeln
    if (error) return res.status(401).json({ error: error.message });

    // Erfolgreiche Anmeldung - Session und User-Daten zurückgeben
    res.json({ session: data.session, user: data.user });
  } catch (err) {
    console.error("Signin error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Benutzerabmeldung (Signout)
 *
 * Beendet die Benutzersitzung. Da die Session-Verwaltung hauptsächlich
 * client-seitig erfolgt, gibt diese Route nur eine Erfolgsbestätigung zurück.
 * Das Frontend ist dafür verantwortlich, die lokale Session zu löschen.
 *
 * Hinweis: In einer vollständigen Implementation könnte hier zusätzlich
 * eine server-seitige Session-Invalidierung oder Token-Blacklisting
 * implementiert werden.
 *
 * @route POST /signout
 * @returns {Object} 200 - Erfolgreich abgemeldet
 * @returns {boolean} 200.success - Bestätigung der erfolgreichen Abmeldung
 */
router.post("/signout", (req, res) => {
  // Einfache Erfolgsbestätigung
  // Das Frontend übernimmt die lokale Session-Bereinigung
  res.json({ success: true });
});

// Router-Export für Verwendung im Hauptserver
export default router;
