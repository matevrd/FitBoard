import { Button } from "../ui/Button";

/**
 * Basis-URL für den OAuth Callback, abhängig von der Umgebung.
 */
const redirectUri =
  window.location.hostname === "localhost"
    ? "http://localhost:3000/oauth/callback"
    : "http://devstud.imn.htwk-leipzig.de/dev5/api/oauth/callback";

/**
 * WebEngOauth25-Komponente
 *
 * Stellt einen Button zur Verfügung, über den sich Benutzer über GitLab anmelden können.
 * Bei Klick wird der Benutzer zur GitLab OAuth-Autorisierungsseite weitergeleitet.
 *
 * @component
 * @returns {JSX.Element} Ein Button, der den OAuth-Login auslöst.
 */
function WebEngOauth25() {
  /**
   * Handler für den Login-Button.
   * Baut die OAuth-URL zusammen und leitet den Benutzer weiter.
   */
  const handleLogin = () => {
    const loginUrl = `https://git.imn.htwk-leipzig.de/oauth/authorize?client_id=${
      import.meta.env.VITE_CLIENT_ID
    }&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=read_user`;

    console.log("[OAuth Callback] Sending token request with:", {
      client_id: import.meta.env.VITE_CLIENT_ID,
      redirect_uri: redirectUri,
    });

    console.log("Redirecting to:", loginUrl);
    window.location.href = loginUrl;
  };

  return (
    <Button
      type="button"
      onClick={handleLogin}
      className="w-full bg-orange-400 hover:bg-orange-400"
    >
      Login with GitLab
    </Button>
  );
}

export default WebEngOauth25;
