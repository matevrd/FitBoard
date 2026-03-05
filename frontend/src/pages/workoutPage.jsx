import { BentoGridPrivate } from "../components/ui/BentoGridPrivate";
import { ThemeProvider } from "../components/ThemeProvider";
import { UserAuth } from "../components/auth/AuthContext";
import DigitalSerenity from "../components/ui/TextEffect";
import { AnimatePresence, motion } from "framer-motion";
import { BentoGrid } from "../components/ui/BentoGrid";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Alert } from "../components/ui/Alert";
import { useState, useEffect } from "react";
import { cn } from "../lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../components/ui/Command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../components/ui/Popover";
import {
  Modal,
  ModalClose,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "../components/Modal";
import {
  Check,
  ChevronsUpDown,
  TriangleAlert,
  CheckCircle,
  X,
} from "lucide-react";

/**
 * WorkoutPage-Komponente
 *
 * - Zeigt alle Workouts des Benutzers an (privat und Community).
 * - Ermöglicht das Erstellen neuer Workouts über ein Modal.
 * - Nutzt BentoGrid für die Darstellung der Workouts.
 * - Zeigt Alerts bei erfolgreichen oder fehlgeschlagenen Aktionen.
 * - Dynamische Begrüßung basierend auf dem Benutzerprofil.
 * - Unterstützt Dark/Light Mode via ThemeProvider.
 */
export default function WorkoutPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [privateOpen, setPrivateOpen] = useState(false);
  const [visibilityOpen, setVisibilityOpen] = useState(false);
  const [visibilityValue, setVisibilityValue] = useState("");
  const [name, setName] = useState("");
  const { session } = UserAuth();
  const [alert, setAlert] = useState(null);
  const [refreshWorkouts, setRefreshWorkouts] = useState(0);
  const [showWorkouts, setShowWorkouts] = useState(false);

  const baseUrl =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
      ? "http://localhost:3000"
      : "http://devstud.imn.htwk-leipzig.de/dev5/api";

  /**
   * Fetches user profile for display name.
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
        }
      }
    };

    fetchProfile();
  }, [session, baseUrl]);

  const visibility = [
    { value: "private", label: "Private" },
    { value: "community", label: "Community" },
  ];

  /**
   * Entfernt automatisch Alerts nach 3 Sekunden.
   */
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <div className="flex flex-col rounded-tl-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 w-full">
        {/* Alerts */}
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

        {/* Modals für private Workouts und Erstellung */}
        <div className="flex justify-between p-5">
          {/* Private Workouts Modal */}
          <Modal open={privateOpen} onOpenChange={setPrivateOpen}>
            <ModalTrigger asChild>
              <Button className="hover:cursor-pointer p-2">
                my private workouts
              </Button>
            </ModalTrigger>
            <ModalContent className="bg-neutral-900 text-white w-full lg:max-w-[1150px] h-[50vh] overflow-y-auto">
              <ModalHeader>
                <ModalTitle>{name}’s Private Workouts</ModalTitle>
                <ModalDescription>
                  Your Workouts, exactly how you like them.
                </ModalDescription>
              </ModalHeader>
              <BentoGridPrivate setAlert={setAlert} />
            </ModalContent>
          </Modal>

          {/* Create Workout Modal */}
          <Modal open={createOpen} onOpenChange={setCreateOpen}>
            <ModalTrigger asChild>
              <Button className="hover:cursor-pointer p-2">
                + create workout
              </Button>
            </ModalTrigger>
            <ModalContent className="bg-neutral-900 text-white">
              {/* Formular zur Erstellung eines neuen Workouts */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target);

                  const tagsInput = formData.get("tags");
                  const tagsArray = tagsInput
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter((tag) => tag.length > 0);

                  const workoutData = {
                    name: formData.get("name"),
                    duration: formData.get("duration"),
                    intensity: formData.get("intensity"),
                    description: formData.get("description"),
                    tags: tagsArray,
                    visibility: visibilityValue,
                  };

                  try {
                    const res = await fetch(`${baseUrl}/workouts`, {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${session.access_token}`,
                      },
                      body: JSON.stringify(workoutData),
                    });

                    if (!res.ok) throw new Error("Failed to save workout");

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
                        <p className="text-sm">Workout created successfully!</p>
                      </Alert>
                    );

                    setCreateOpen(false);
                    if (visibilityValue === "community") {
                      setRefreshWorkouts((prev) => prev + 1);
                    }
                  } catch (error) {
                    console.error(error);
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
                        <p className="text-sm">Error creating workout!</p>
                      </Alert>
                    );
                  }
                }}
              >
                <ModalHeader>
                  <ModalTitle>Create Workout</ModalTitle>
                  <ModalDescription>
                    Create your workout for yourself / our community.
                  </ModalDescription>
                </ModalHeader>

                <ModalBody className="grid gap-4 py-4">
                  {/* Név */}
                  <div className="grid gap-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      name="name"
                      defaultValue="Default Workout"
                    />
                  </div>

                  {/* Láthatóság */}
                  <div className="grid gap-2">
                    <Label htmlFor="visibility">Visibility</Label>
                    <Popover
                      open={visibilityOpen}
                      onOpenChange={setVisibilityOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={visibilityOpen}
                          className="w-full justify-between"
                        >
                          {visibilityValue
                            ? visibility.find(
                                (item) => item.value === visibilityValue
                              )?.label
                            : "Select visibility..."}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[200px] p-0">
                        <Command>
                          <CommandInput
                            placeholder="Search visibility..."
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>No option found.</CommandEmpty>
                            <CommandGroup>
                              {visibility.map((item) => (
                                <CommandItem
                                  key={item.value}
                                  value={item.value}
                                  onSelect={(currentValue) => {
                                    setVisibilityValue(
                                      currentValue === visibilityValue
                                        ? ""
                                        : currentValue
                                    );
                                    setVisibilityOpen(false);
                                  }}
                                >
                                  {item.label}
                                  <Check
                                    className={cn(
                                      "ml-auto",
                                      visibilityValue === item.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  {/* Duration */}
                  <div className="grid gap-2">
                    <Label htmlFor="duration">Duration</Label>
                    <Input
                      id="duration"
                      name="duration"
                      placeholder="e.g. 45 min"
                    />
                  </div>

                  {/* Intensity */}
                  <div className="grid gap-2">
                    <Label htmlFor="intensity">Intensity</Label>
                    <Input
                      id="intensity"
                      name="intensity"
                      placeholder="e.g. Medium"
                    />
                  </div>

                  {/* Description */}
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      name="description"
                      placeholder="Short description..."
                    />
                  </div>

                  {/* Tags */}
                  <div className="grid gap-2">
                    <Label htmlFor="tags">Tags</Label>
                    <Input
                      id="tags"
                      name="tags"
                      placeholder="e.g. cardio, strength"
                    />
                  </div>
                </ModalBody>

                <ModalFooter>
                  <ModalClose asChild>
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </ModalClose>
                  <Button type="submit">Create</Button>
                </ModalFooter>
              </form>
            </ModalContent>
          </Modal>
        </div>

        {/* Hauptinhalt */}
        <div className="flex flex-col items-center w-full gap-5">
          <DigitalSerenity onFinished={() => setShowWorkouts(true)} />
          {showWorkouts && <BentoGrid refreshWorkouts={refreshWorkouts} />}

          {/* Motivationaler Text unten */}
          <div className="fixed bottom-5 mt-2">
            <h2 className="text-xs sm:text-sm font-mono font-light text-slate-300 uppercase tracking-[0.2em] opacity-80 text-decoration-animate-top text-center">
              <span className="word-animate" data-delay="6500">
                Visualize,
              </span>{" "}
              <span className="word-animate" data-delay="7500">
                Sacrifice,
              </span>{" "}
              <span className="word-animate" data-delay="8500">
                Actualize
              </span>
            </h2>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}
