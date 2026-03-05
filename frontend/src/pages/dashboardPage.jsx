import { PersonalRecords } from "../components/ui/PersonalRecords";
import { RecentWorkouts } from "../components/ui/RecentWorkouts";
import { UserAuth } from "../components/auth/AuthContext";
import { Calendar } from "../components/ui/MiniCalendar";
import { Statcard } from "../components/ui/StatCard";
import Goals from "../components/ui/GoalsAndTargets";
import { useState, useEffect } from "react";

/**
 * DashboardPage-Komponente
 *
 * - Zeigt die persönliche Übersicht des Benutzers.
 * - Beinhaltet: Statcards, Personal Records, Recent Workouts, Kalender, Goals & Targets.
 * - Dynamische Begrüßung basierend auf Benutzername oder E-Mail.
 * - Holt Benutzerprofil vom Backend, falls kein Username vorhanden.
 */
export default function DashboardPage() {
  const { session } = UserAuth();
  const [name, setName] = useState("");

  // Backend-URL abhängig von Environment
  const baseUrl =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
      ? "http://localhost:3000"
      : "http://devstud.imn.htwk-leipzig.de/dev5/api";

  /**
   * Fetches the user's profile from session or backend.
   * - Wenn `username` vorhanden ist: wird aus der E-Mail ein Display-Name erstellt.
   * - Sonst: Backend-Call mit Bearer-Token.
   */
  useEffect(() => {
    if (!session) return;

    const fetchProfile = async () => {
      let displayName = "";

      if (session.user?.username) {
        const email = session.user.email || "User";
        const rawName = email.split("@")[0];
        const parts = rawName
          .split(/[._]/)
          .map(
            (part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
          );
        displayName = parts.join(" ");
        setName(displayName || "User");
      } else {
        try {
          const res = await fetch(`${baseUrl}/profile/${session.user.id}`, {
            headers: { Authorization: `Bearer ${session.access_token}` },
          });

          if (res.ok) {
            const data = await res.json();
            displayName = data?.name ?? "";
            setName(displayName || "User");
          }
        } catch (err) {
          console.error("Profile fetch failed:", err);
          setName("User");
        }
      }
    };

    fetchProfile();
  }, [session, baseUrl]);

  return (
    <main className="flex-1 bg-neutral-900 rounded-tl-4xl p-8 overflow-auto">
      {/* Header mit Begrüßung */}
      <header className="mb-12">
        <h1 className="text-5xl font-extrabold text-white uppercase mb-2">
          Welcome back, {name}!
        </h1>
        <p className="text-gray-400 text-lg">Train. Track. Repeat.</p>
      </header>

      {/* Grid-Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 auto-rows-[minmax(300px,auto)]">
        {/* Linke Spalte */}
        <div className="flex flex-col gap-5">
          <div className="flex gap-3 items-stretch">
            <div className="flex-1">
              <div className="h-[280px]">
                <Statcard />
              </div>
            </div>
            <div className="flex-1">
              <div className="h-[280px]">
                <PersonalRecords />
              </div>
            </div>
          </div>
          <Calendar /> {/* Activity Tracker */}
        </div>

        {/* Rechte Spalte */}
        <div className="col-span-1 space-y-5">
          <RecentWorkouts /> {/* Recent Workouts */}
          <Goals /> {/* Goals & Targets */}
        </div>
      </div>
    </main>
  );
}
