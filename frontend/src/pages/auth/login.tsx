import WebEngOauth25 from "../../components/auth/WebEngOauth25";
import { ThemeProvider } from "../../components/ThemeProvider";
import { UserAuth } from "../../components/auth/AuthContext";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import DotGrid from "../../components/ui/DotGrid";
import { useNavigate } from "react-router";
import { useState } from "react";

/**
 * Props für die Login-Komponente.
 *
 * @property buttonText - Text für den Login-Button (default: "Login")
 * @property signupText - Hinweistext für Signup-Link (default: "Don't have an account?")
 * @property signupUrl - URL für den Signup-Link (default: "./signup")
 */
interface LoginProps {
  buttonText?: string;
  signupText?: string;
  signupUrl?: string;
}

/**
 * Login-Komponente für die Authentifizierung.
 *
 * - Zeigt ein Login-Formular mit E-Mail und Passwort.
 * - Unterstützt OAuth Login über `WebEngOauth25`.
 * - Verwendet `ThemeProvider` für Theme-Unterstützung.
 * - Zeigt DotGrid-Hintergrundanimation.
 * - Leitet bei erfolgreichem Login auf `/dashboard` weiter.
 */
const Login = ({
  buttonText = "Login",
  signupText = "Don't have an account?",
  signupUrl = "./signup",
}: LoginProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { signInUser } = UserAuth();
  const navigate = useNavigate();

  /**
   * Handler für das Login-Formular.
   * - Ruft `signInUser` aus dem AuthContext auf.
   * - Speichert Session und navigiert auf Dashboard bei Erfolg.
   * - Setzt Error-State bei Fehlschlag.
   */
  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signInUser(email, password);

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

        {/* Login Panel */}
        <div className="flex h-full items-center justify-center relative z-10">
          <div className="bg-neutral-900 text-white flex w-full max-w-sm flex-col items-center gap-y-6 rounded-md border border-neutral-700 px-6 py-12 shadow-md">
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
              onSubmit={handleSignIn}
              className="flex w-full flex-col gap-6"
            >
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

              {/* Buttons */}
              <div className="flex flex-col gap-4">
                <Button
                  type="submit"
                  disabled={loading}
                  className="mt-2 w-full bg-primary hover:bg-primary/90"
                >
                  {loading ? "Loading..." : buttonText}
                </Button>

                {/* OAuth Login */}
                <WebEngOauth25 />
              </div>
            </form>

            {/* Signup Link */}
            <div className="text-neutral-400 flex justify-center gap-1 text-sm">
              <p>{signupText}</p>
              <a
                href={signupUrl}
                className="text-primary font-medium hover:underline"
              >
                Sign up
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

export { Login };
