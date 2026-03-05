import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { ThemeProvider } from "../ThemeProvider";
import { UserAuth } from "../auth/AuthContext";
import { cn } from "../../lib/utils";
import { Button } from "./Button";
import { Input } from "./Input";
import { Label } from "./Label";
import { Alert } from "./Alert";
import {
  CheckCircle,
  X,
  TriangleAlert,
  Flame,
  Medal,
  Dumbbell,
  Dna,
} from "lucide-react";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "../Modal";

/**
 * Struktur für ein Workout-Item im BentoGrid.
 *
 * @property {string} id - Eindeutige ID des Workouts
 * @property {string} title - Titel des Workouts
 * @property {string} description - Beschreibung des Workouts
 * @property {React.ReactNode} icon - Icon zur Darstellung
 * @property {string} [status] - Intensität oder Status
 * @property {string[]} [tags] - Schlagwörter
 * @property {string} [meta] - Dauer oder Zusatzinfo
 * @property {string} [cta] - Call-to-Action Text
 * @property {number} [colSpan] - Spaltenanzahl im Grid
 * @property {boolean} [hasPersistentHover] - Dauerhaft Hover-Effekt
 * @property {string} [user_id] - Ersteller-ID
 * @property {string} [user_name] - Ersteller-Name
 */
export interface BentoItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  status?: string;
  tags?: string[];
  meta?: string;
  cta?: string;
  colSpan?: number;
  hasPersistentHover?: boolean;
  user_id?: string;
  user_name?: string;
}

/**
 * BentoGrid-Komponente
 *
 * Zeigt Workouts in einem Grid an, unterstützt:
 * - Laden von Workouts von Backend
 * - Anzeigen von Alerts bei Erfolg/Fehler
 * - Editieren und Löschen eigener Workouts
 * - Modal für detaillierte Ansicht
 *
 * @component
 * @returns {JSX.Element} Rendered BentoGrid
 */
function BentoGrid({ refreshWorkouts }) {
  const [items, setItems] = useState<BentoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [alert, setAlert] = useState(null);
  const { session } = UserAuth();

  const baseUrl =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
      ? "http://localhost:3000"
      : "http://devstud.imn.htwk-leipzig.de/dev5/api";

  /**
   * Zeigt Alerts nur für 3 Sekunden an.
   */
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  /**
   * Lädt Workouts vom Backend und mappt sie auf BentoItem-Struktur.
   */
  useEffect(() => {
    const fetchWorkouts = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${baseUrl}/workouts/community`, {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
        });
        if (!res.ok) throw new Error("Failed to fetch workouts");

        const data: any[] = await res.json();

        const mappedItems: BentoItem[] = data.map((workout) => ({
          id: workout.id,
          title: workout.name,
          description: workout.description,
          tags: workout.tags || [],
          meta: workout.duration,
          status: workout.intensity,
          user_id: workout.user_id,
          user_name: workout.user_name || "Unknown",
          cta: "Explore →",
          icon: getIconByTag(workout.tags || []),
          colSpan: 10,
          hasPersistentHover: false,
        }));

        setItems(mappedItems);
      } catch (err: any) {
        console.error("Error fetching workouts:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkouts();
  }, [refreshWorkouts]);

  /**
   * Handle edit of a workout (PUT request to backend)
   *
   * @param {React.FormEvent<HTMLFormElement>} e - Form submission event
   */
  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedWorkout) return;

    const formData = new FormData(e.currentTarget);
    const update = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      duration: formData.get("duration") as string,
      intensity: formData.get("intensity") as string,
      tags: (formData.get("tags") as string)?.split(",").map((t) => t.trim()),
    };

    try {
      const res = await fetch(`${baseUrl}/workouts/${selectedWorkout.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify(update),
      });

      if (!res.ok) throw new Error("Failed to update workout");

      const updatedWorkout = await res.json();

      setItems((prev) =>
        prev.map((item) =>
          item.id === selectedWorkout.id
            ? {
                ...item,
                title: updatedWorkout.name,
                description: updatedWorkout.description,
                meta: updatedWorkout.duration,
                status: updatedWorkout.intensity,
                tags: updatedWorkout.tags,
              }
            : item
        )
      );

      setAlert(
        <Alert
          layout="row"
          isNotification
          icon={
            <CheckCircle
              className="text-emerald-500"
              size={16}
              strokeWidth={2}
            />
          }
          action={
            <Button
              variant="ghost"
              className="group -my-1.5 -me-2 size-8 p-0 hover:bg-transparent"
              aria-label="Close notification"
              onClick={() => setAlert(null)}
            >
              <X
                size={16}
                strokeWidth={2}
                className="opacity-60 transition-opacity group-hover:opacity-100"
              />
            </Button>
          }
        >
          <p className="text-sm">Workout updated successfully!</p>
        </Alert>
      );

      setExploreOpen(false);
    } catch (err: any) {
      console.error("Update failed:", err.message);
    }
  };

  /**
   * Returns appropriate icon by tag array.
   *
   * @param {string[]} tags - Tags of the workout
   * @returns {React.ReactNode} Icon component
   */
  const getIconByTag = (tags: string[]) => {
    if (tags.includes("cardio"))
      return <Flame className="w-4 h-4 text-red-400" />;
    if (tags.includes("strength"))
      return <Dumbbell className="w-4 h-4 text-teal-400" />;
    if (tags.includes("flexibility"))
      return <Dna className="w-4 h-4 text-indigo-400" />;
    return <Medal className="w-4 h-4 text-sky-400" />;
  };

  if (loading) return <p className="text-center py-4">Loading workouts...</p>;

  return (
    <ThemeProvider defaultTheme="dark">
      <AnimatePresence>
        {alert && (
          <motion.div
            key="alert"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="fixed top-4.5 left-1/2 -translate-x-1/2 z-[9999] text-white"
          >
            {alert}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 max-w-7xl mx-auto">
        {items.map((item, index) => (
          <div
            key={index}
            className={cn(
              "group relative p-2.5 rounded-xl overflow-hidden transition-all duration-300",
              "border border-gray-100/80 dark:border-white/10 bg-white dark:bg-black",
              "hover:shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:hover:shadow-[0_2px_12px_rgba(255,255,255,0.03)]",
              "hover:-translate-y-0.5 will-change-transform",
              item.colSpan || "col-span-1",
              item.colSpan === 2 ? "md:col-span-2" : "",
              {
                "shadow-[0_2px_12px_rgba(0,0,0,0.03)] -translate-y-0.5":
                  item.hasPersistentHover,
                "dark:shadow-[0_2px_12px_rgba(255,255,255,0.03)]":
                  item.hasPersistentHover,
              }
            )}
          >
            <div
              className={`absolute inset-0 ${
                item.hasPersistentHover
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100"
              } transition-opacity duration-300`}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[length:4px_4px]" />
            </div>

            <div className="relative flex flex-col space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-black/5 dark:bg-white/10 group-hover:bg-gradient-to-br transition-all duration-300">
                  {item.icon}
                </div>
                <span
                  className={cn(
                    "text-xs font-medium px-2 py-1 rounded-lg backdrop-blur-sm",
                    "bg-black/5 dark:bg-white/10 text-gray-600 dark:text-gray-300",
                    "transition-colors duration-300 group-hover:bg-black/10 dark:group-hover:bg-white/20"
                  )}
                >
                  {item.status || "Active"}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-medium text-gray-900 dark:text-gray-100 tracking-tight text-[15px]">
                  {item.title}
                  <span className="ml-2 text-xs text-gray-500 dark:text-gray-400 font-normal">
                    {item.meta}
                  </span>
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-snug font-[425]">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                  {item.tags?.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded-md bg-black/5 dark:bg-white/10 backdrop-blur-sm transition-all duration-200 hover:bg-black/10 dark:hover:bg-white/20"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="link"
                    className="hover:cursor-pointer"
                    onClick={() => {
                      setSelectedWorkout(item);
                      setExploreOpen(true);
                    }}
                  >
                    {item.cta || "Explore →"}
                  </Button>
                </span>
              </div>
            </div>

            <Modal open={exploreOpen} onOpenChange={setExploreOpen}>
              <ModalContent className="bg-neutral-900 text-white">
                {selectedWorkout && (
                  <>
                    {String(selectedWorkout.user_id) ===
                    String(session?.user?.id) ? (
                      <form onSubmit={handleEdit}>
                        <ModalHeader>
                          <ModalTitle>Edit Workout</ModalTitle>
                          <ModalDescription>
                            Update your workout details.
                          </ModalDescription>
                        </ModalHeader>
                        <ModalBody className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                              id="name"
                              name="name"
                              defaultValue={selectedWorkout.title}
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="duration">Duration</Label>
                            <Input
                              id="duration"
                              name="duration"
                              defaultValue={selectedWorkout.meta}
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="intensity">Intensity</Label>
                            <Input
                              id="intensity"
                              name="intensity"
                              defaultValue={selectedWorkout.status}
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <Input
                              id="description"
                              name="description"
                              defaultValue={selectedWorkout.description}
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="tags">Tags</Label>
                            <Input
                              id="tags"
                              name="tags"
                              defaultValue={selectedWorkout.tags?.join(", ")}
                            />
                          </div>
                        </ModalBody>
                        <ModalFooter>
                          <Button
                            type="button"
                            variant="destructive"
                            onClick={async () => {
                              if (!selectedWorkout) return;

                              const confirmDelete = confirm(
                                `Are you sure you want to delete "${selectedWorkout.title}"?`
                              );
                              if (!confirmDelete) return;

                              try {
                                const res = await fetch(
                                  `${baseUrl}/workouts/${selectedWorkout.id}`,
                                  {
                                    method: "DELETE",
                                    headers: {
                                      Authorization: `Bearer ${session?.access_token}`,
                                    },
                                  }
                                );
                                if (!res.ok)
                                  throw new Error("Failed to delete workout");

                                setItems((prev) =>
                                  prev.filter(
                                    (item) => item.id !== selectedWorkout.id
                                  )
                                );
                                setExploreOpen(false);

                                setAlert(
                                  <Alert
                                    layout="row"
                                    isNotification
                                    icon={
                                      <CheckCircle
                                        className="text-emerald-500"
                                        size={16}
                                        strokeWidth={2}
                                      />
                                    }
                                    action={
                                      <Button
                                        variant="ghost"
                                        className="group -my-1.5 -me-2 size-8 p-0 hover:bg-transparent"
                                        aria-label="Close notification"
                                        onClick={() => setAlert(null)}
                                      >
                                        <X
                                          size={16}
                                          strokeWidth={2}
                                          className="opacity-60 transition-opacity group-hover:opacity-100"
                                        />
                                      </Button>
                                    }
                                  >
                                    <p className="text-sm">
                                      Workout deleted successfully!
                                    </p>
                                  </Alert>
                                );
                              } catch (err: any) {
                                console.error("Delete failed:", err.message);
                                setAlert(
                                  <Alert
                                    layout="row"
                                    isNotification
                                    icon={
                                      <TriangleAlert
                                        className="text-red-500"
                                        size={16}
                                        strokeWidth={2}
                                      />
                                    }
                                    action={
                                      <Button
                                        variant="ghost"
                                        className="group -my-1.5 -me-2 size-8 p-0 hover:bg-transparent"
                                        aria-label="Close notification"
                                        onClick={() => setAlert(null)}
                                      >
                                        <X
                                          size={16}
                                          strokeWidth={2}
                                          className="opacity-60 transition-opacity group-hover:opacity-100"
                                        />
                                      </Button>
                                    }
                                  >
                                    <p className="text-sm">
                                      Failed to delete workout.
                                    </p>
                                  </Alert>
                                );
                              }
                            }}
                          >
                            Delete
                          </Button>
                          <Button type="submit">Save</Button>
                        </ModalFooter>
                      </form>
                    ) : (
                      <div>
                        <ModalHeader>
                          <ModalTitle>{selectedWorkout.title}</ModalTitle>
                          <ModalDescription>
                            Published by @{selectedWorkout.user_name}
                          </ModalDescription>
                        </ModalHeader>
                        <ModalBody className="grid gap-4 py-4">
                          <p>
                            <strong>Duration:</strong> {selectedWorkout.meta}
                          </p>
                          <p>
                            <strong>Intensity:</strong> {selectedWorkout.status}
                          </p>
                          <p>{selectedWorkout.description}</p>
                          <p>
                            {selectedWorkout.tags?.map((t) => (
                              <span key={t} className="mr-2">
                                #{t}
                              </span>
                            ))}
                          </p>
                        </ModalBody>
                        <ModalFooter>
                          <Button onClick={() => setExploreOpen(false)}>
                            Close
                          </Button>
                        </ModalFooter>
                      </div>
                    )}
                  </>
                )}
              </ModalContent>
            </Modal>

            <div
              className={`absolute inset-0 -z-10 rounded-xl p-px bg-gradient-to-br from-transparent via-gray-100/50 to-transparent dark:via-white/10 ${
                item.hasPersistentHover
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100"
              } transition-opacity duration-300`}
            />
          </div>
        ))}
      </div>
    </ThemeProvider>
  );
}

export { BentoGrid };
