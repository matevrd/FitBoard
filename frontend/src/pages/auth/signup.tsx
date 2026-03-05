import { ThemeProvider } from "../../components/ThemeProvider";
import { UserAuth } from "../../components/auth/AuthContext";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import DotGrid from "../../components/ui/DotGrid";
import { useNavigate } from "react-router";
import { useState } from "react";

/**
 * Props für die Signup-Komponente.
 *
 * @property buttonText - Text für den Signup-Button (default: "Sign up")
 * @property signinText - Hinweistext für Signin-Link (default: "Have already an account?")
 * @property signinUrl - URL für den Signin-Link (default: "./")
 */
interface SignupProps {
  buttonText?: string;
  signinText?: string;
  signinUrl?: string;
}

/**
 * Signup-Komponente für die Registrierung eines neuen Benutzers.
 *
 * - Zeigt ein Formular mit Name, E-Mail und Passwort.
 * - Unterstützt Theme via `ThemeProvider`.
 * - Zeigt DotGrid-Hintergrundanimation.
 * - Ruft `signUpUser` aus dem AuthContext auf.
 * - Navigiert bei erfolgreichem Signup auf `/dashboard`.
 * - Zeigt Fehlernachrichten bei fehlgeschlagenem Signup.
 */
const Signup = ({
  buttonText = "Sign up",
  signinText = "Have already an account?",
  signinUrl = "./",
}: SignupProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const { session, signUpUser } = UserAuth();
  const navigate = useNavigate();

  /**
   * Handler für das Signup-Formular.
   * - Ruft `signUpUser` aus dem AuthContext auf.
   * - Speichert Session und navigiert auf Dashboard bei Erfolg.
   * - Setzt Error-State bei Fehlschlag.
   */
  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signUpUser(name, email, password);

      if (result.success) {
        navigate("/dashboard");
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <section className="relative h-screen overflow-hidden bg-black">
        {/* Hintergrund mit DotGrid */}
        <div className="absolute inset-0 z-0">
          <DotGrid
            dotSize={2}
            gap={26}
            baseColor="#666666"
            activeColor="#ffffff"
            proximity={90}
            className="w-full h-full"
          />
        </div>

        {/* Signup Panel */}
        <div className="flex h-full items-center justify-center relative z-10">
          <div className="bg-neutral-900 text-white flex w-full max-w-sm flex-col items-center gap-y-8 rounded-md border border-neutral-700 px-6 py-12 shadow-md">
            {/* Header */}
            <div className="flex flex-col items-center gap-y-2">
              <h1
                className="text-3xl font-semibold"
                style={{ fontFamily: "Plutur" }}
              >
                Fitboard
              </h1>
            </div>

            {/* Formular */}
            <form
              onSubmit={handleSignUp}
              className="flex w-full flex-col gap-8"
            >
              {/* Name Eingabe */}
              <div className="flex flex-col gap-1">
                <Input
                  onChange={(e) => setName(e.target.value)}
                  className="bg-neutral-800 border-neutral-700 text-white"
                  type="text"
                  name="name"
                  id="name"
                  placeholder="Name"
                />
              </div>

              {/* E-Mail Eingabe */}
              <div className="flex flex-col gap-1">
                <Input
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  name="email"
                  id="email"
                  placeholder="Email"
                  className="bg-neutral-800 border-neutral-700 text-white"
                />
              </div>

              {/* Passwort Eingabe */}
              <div className="flex flex-col gap-1">
                <Input
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  name="password"
                  id="password"
                  placeholder="Password"
                  className="bg-neutral-800 border-neutral-700 text-white"
                />
              </div>

              {/* Signup Button */}
              <Button
                type="submit"
                disabled={loading}
                className="mt-2 w-full bg-primary hover:bg-primary/90"
              >
                {loading ? "Loading..." : buttonText}
              </Button>
            </form>

            {/* Signin Link */}
            <div className="text-neutral-400 flex justify-center gap-1 text-sm">
              <p>{signinText}</p>
              <a
                href={signinUrl}
                className="text-primary font-medium hover:underline"
              >
                Sign in
              </a>
            </div>

            {/* Fehleranzeige */}
            {error && <p className="text-red-600 text-center pt-4">{error}</p>}
          </div>
        </div>
      </section>
    </ThemeProvider>
  );
};

export { Signup };
