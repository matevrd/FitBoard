import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

/**
 * Lädt Umgebungsvariablen aus der .env Datei
 * @function
 */
dotenv.config();

/**
 * Supabase Client Instanz für Datenbankoperationen
 * @type {import('@supabase/supabase-js').SupabaseClient}
 * @constant
 * @description
 * Erstellt eine Supabase Client-Instanz mit der URL und dem Anon Key aus den Environment Variables.
 * Diese Instanz wird für alle Datenbankoperationen verwendet.
 */
export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

/**
 * Ruft das Benutzerprofil anhand der User-ID ab
 * @async
 * @function getProfile
 * @memberof module:services/db
 * @param {string} userId - Die eindeutige ID des Benutzers
 * @returns {Promise<Object>} Promise das sich mit den Profildaten auflöst
 * @returns {Object} data - Das Benutzerprofil-Objekt
 * @returns {string} data.name - Der Name des Benutzers
 * @throws {Error} Wirft einen Fehler bei Datenbankfehlern oder wenn kein Profil gefunden wird
 */
export async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("name")
    .eq("id", userId)
    .single();

  if (error) {
    /**
     * @error Datenbankfehler
     * @description Wirft einen Fehler bei Problemen mit der Datenbankabfrage
     */
    throw error;
  }

  return data;
}
