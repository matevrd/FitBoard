import { LayoutDashboard, Settings, BicepsFlexed, Rss } from "lucide-react";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/Sidebar";
import { Routes, Route, useLocation } from "react-router-dom";
import { EditProfileDialog } from "./EditProfileDialog";
import DashboardPage from "../pages/dashboardPage";
import CommunityPage from "../pages/communityPage";
import SettingsPage from "../pages/settingsPage";
import WorkoutPage from "../pages/workoutPage";
import { UserAuth } from "./auth/AuthContext";
import profilePicture from "./ui/Profile.png";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "../lib/utils";

/**
 * SidebarDemo-Komponente
 *
 * Stellt die Sidebar für das Dashboard dar, inklusive Navigation und Profil-Dialog.
 * - Zeigt nur bestimmte erlaubte Routen an
 * - Dynamisches Abrufen des Benutzerprofils
 * - Responsive Sidebar (Desktop + Mobile)
 */
export function SidebarDemo() {
  const location = useLocation();
  const [name, setName] = useState("");
  const { session } = UserAuth();
  const allowedRoutes = ["/dashboard", "/community", "/settings", "/workout"];

  // Basis-URL für API-Requests je nach Umgebung
  const baseUrl =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
      ? "http://localhost:3000"
      : "http://devstud.imn.htwk-leipzig.de/dev5/api";

  // Benutzerprofil abrufen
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
        }
      }
    };

    fetchProfile();
  }, [session, baseUrl]);

  // Wenn die aktuelle Route nicht erlaubt ist, nichts rendern
  if (!allowedRoutes.includes(location.pathname)) {
    return null;
  }

  // Sidebar-Links
  const links = [
    {
      label: "Dashboard",
      to: "/dashboard",
      icon: (
        <LayoutDashboard className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Community",
      to: "/community",
      icon: (
        <Rss className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Workout",
      to: "/workout",
      icon: (
        <BicepsFlexed className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Settings",
      to: "/settings",
      icon: (
        <Settings className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
  ];

  const [open, setOpen] = useState(false);

  return (
    <div
      className={cn(
        "flex flex-row w-full h-screen bg-gray-100 dark:bg-neutral-800"
      )}
    >
      {/* Sidebar-Komponente */}
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-5 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>

          {/* Profil-Dialog */}
          <EditProfileDialog
            name={name}
            profilePicture={profilePicture}
            open={open}
          />
        </SidebarBody>
      </Sidebar>

      {/* Hauptinhalt */}
      <div className="flex flex-1">
        <Routes>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/workout" element={<WorkoutPage />} />
        </Routes>
      </div>
    </div>
  );
}

/**
 * Vollständiges Logo (für offene Sidebar)
 */
export const Logo = () => {
  return (
    <a
      href="dashboard"
      className="font-normal flex space-x-3 items-center text-sm text-black py-1 relative z-20"
    >
      <div className="h-5 w-6 bg-black dark:bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium text-black dark:text-white whitespace-pre"
      >
        FitBoard
      </motion.span>
    </a>
  );
};

/**
 * Nur Logo-Icon (für geschlossene Sidebar)
 */
export const LogoIcon = () => {
  return (
    <a
      href="#"
      className="font-normal flex space-x-2 items-center text-sm text-black py-1 relative z-20"
    >
      <div className="h-5 w-6 bg-black dark:bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    </a>
  );
};
