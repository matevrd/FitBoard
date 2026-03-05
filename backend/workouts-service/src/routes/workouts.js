import { verifyToken } from "../../../shared/middleware/auth.js";
import { supabase } from "../../../shared/services/db.js";
import express from "express";

/**
 * Express Router für Workout-Endpoints
 * @type {express.Router}
 */
const router = express.Router();

/**
 * Ruft alle Community-Workouts mit Benutzernamen ab
 * @name GET /community
 * @function
 * @memberof module:routes/workouts
 * @param {express.Request} req - Request-Objekt
 * @param {express.Response} res - Response-Objekt
 * @returns {Object[]} Array von Workout-Objekten mit Benutzernamen
 * @throws {500} Internal Server Error - Bei Datenbankfehlern
 */
router.get("/community", async (req, res) => {
  try {
    const { data: workouts, error: workoutsError } = await supabase
      .from("workouts")
      .select("*")
      .eq("visibility", "community")
      .order("created_at", { ascending: false });

    if (workoutsError) {
      return res.status(500).json({ error: workoutsError.message });
    }

    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, name");

    if (profilesError) {
      return res.status(500).json({ error: profilesError.message });
    }

    const workoutsWithNames = workouts.map((w) => {
      const profile = profiles.find((p) => p.id === w.user_id);
      return { ...w, user_name: profile ? profile.name : "Unknown" };
    });

    res.json(workoutsWithNames);
  } catch (err) {
    console.error("Error fetching community workouts:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Ruft private Workouts des authentifizierten Benutzers ab
 * @name GET /private
 * @function
 * @memberof module:routes/workouts
 * @param {express.Request} req - Request-Objekt mit JWT-Token
 * @param {express.Response} res - Response-Objekt
 * @returns {Object[]} Array von privaten Workout-Objekten
 * @throws {401} Unauthorized - Bei ungültigem Token
 * @throws {500} Internal Server Error - Bei Datenbankfehlern
 */
router.get("/private", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: privateworkouts, error: privateworkoutsError } =
      await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", userId)
        .eq("visibility", "private")
        .order("created_at", { ascending: false });

    if (privateworkoutsError) {
      return res.status(500).json({ error: privateworkoutsError.message });
    }

    res.json(privateworkouts);
  } catch (err) {
    console.error("Error fetching private workouts:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Erstellt ein neues Workout für den authentifizierten Benutzer
 * @name POST /
 * @function
 * @memberof module:routes/workouts
 * @param {express.Request} req - Request-Objekt mit Workout-Daten
 * @param {Object} req.body - Workout-Daten
 * @param {string} req.body.name - Name des Workouts
 * @param {string} req.body.description - Beschreibung des Workouts
 * @param {number} req.body.duration - Dauer in Minuten
 * @param {string} req.body.intensity - Intensitätslevel
 * @param {string[]} req.body.tags - Tags für das Workout
 * @param {string} req.body.visibility - Sichtbarkeit (private/community)
 * @param {express.Response} res - Response-Objekt
 * @returns {Object} Erstelltes Workout-Objekt
 * @throws {401} Unauthorized - Bei ungültigem Token
 * @throws {500} Internal Server Error - Bei Datenbankfehlern
 */
router.post("/", verifyToken, async (req, res) => {
  console.log("JWT user payload:", req.user);
  try {
    const userId = req.user.id;
    console.log("Creating workout for user:", userId);
    console.log("Request body:", req.body);

    const { name, description, duration, intensity, tags, visibility } =
      req.body;

    const { data, error } = await supabase
      .from("workouts")
      .insert([
        {
          user_id: userId,
          name,
          description,
          duration,
          intensity,
          tags,
          visibility,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error("Error creating workout:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Aktualisiert ein bestehendes Workout
 * @name PUT /:id
 * @function
 * @memberof module:routes/workouts
 * @param {express.Request} req - Request-Objekt mit Workout-ID und Daten
 * @param {string} req.params.id - ID des zu aktualisierenden Workouts
 * @param {Object} req.body - Zu aktualisierende Workout-Daten
 * @param {string} req.body.name - Name des Workouts
 * @param {string} req.body.description - Beschreibung des Workouts
 * @param {number} req.body.duration - Dauer in Minuten
 * @param {string} req.body.intensity - Intensitätslevel
 * @param {string[]} req.body.tags - Tags für das Workout
 * @param {express.Response} res - Response-Objekt
 * @returns {Object} Aktualisiertes Workout-Objekt
 * @throws {401} Unauthorized - Bei ungültigem Token
 * @throws {403} Forbidden - Wenn Benutzer nicht Besitzer des Workouts ist
 * @throws {404} Not Found - Wenn Workout nicht existiert
 * @throws {500} Internal Server Error - Bei Datenbankfehlern
 */
router.put("/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  const { name, description, duration, intensity, tags } = req.body;
  const userId = req.user.id;

  const { data: workout, error: fetchError } = await supabase
    .from("workouts")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !workout)
    return res.status(404).json({ error: "Workout not found" });
  if (workout.user_id !== userId)
    return res.status(403).json({ error: "Unauthorized" });

  const { data, error } = await supabase
    .from("workouts")
    .update({ name, description, duration, intensity, tags })
    .eq("id", id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

/**
 * Löscht ein Workout
 * @name DELETE /:id
 * @function
 * @memberof module:routes/workouts
 * @param {express.Request} req - Request-Objekt mit Workout-ID
 * @param {string} req.params.id - ID des zu löschenden Workouts
 * @param {express.Response} res - Response-Objekt
 * @returns {Object} Erfolgsmeldung
 * @returns {boolean} success - true bei erfolgreicher Löschung
 * @throws {401} Unauthorized - Bei ungültigem Token
 * @throws {403} Forbidden - Wenn Benutzer nicht Besitzer des Workouts ist
 * @throws {404} Not Found - Wenn Workout nicht existiert
 * @throws {500} Internal Server Error - Bei Datenbankfehlern
 */
router.delete("/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  console.log("JWT payload:", req.user);
  console.log("Workout ID:", id);

  const { data: workout, error: fetchError } = await supabase
    .from("workouts")
    .select("*")
    .eq("id", id)
    .single();

  console.log("Fetched workout:", workout);

  if (fetchError || !workout)
    return res.status(404).json({ error: "Workout not found" });
  if (workout.user_id !== userId)
    return res.status(403).json({ error: "Unauthorized" });

  const { error } = await supabase.from("workouts").delete().eq("id", id);
  if (error) return res.status(500).json({ error: error.message });

  res.json({ success: true });
});

/**
 * Exportiert den Router für die Verwendung in der Hauptanwendung
 * @type {express.Router}
 */
export default router;
