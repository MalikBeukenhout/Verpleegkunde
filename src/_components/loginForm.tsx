import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import config, { providers, sessionLayout } from "../../config";
import tryCatch from "src/_functions/tryCatch";
import notify from "./notify";
import initializeRouter from "./router";

export default function LoginForm({ formType }: { formType: "login" | "register" }) {
  const isLogin = formType === "login";
  const title = isLogin ? "Log in op je account" : "Maak een nieuw account aan";
  const subtitleText = isLogin ? "Heb je nog geen account? " : "Heb je al een account? ";
  const subtitleLink = isLogin ? "Maak er nu een aan" : "Log in";
  const redirectURL = isLogin ? "/register" : "/login";
  const buttonText = isLogin ? "Inloggen" : "Aanmelden";

  const buttonRef = useRef<HTMLButtonElement>(null);
  const [loading, setLoading] = useState(false);
  const router = initializeRouter();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      buttonRef.current?.click();
    }
  };

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>, provider: string) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    if (provider !== "credentials") {
      window.location.href = `${config.backendUrl}/auth/api/${provider}`;
      return;
    }

    const form = (e.target as HTMLElement).closest("form");
    if (!form) {
      setLoading(false);
      return console.error("Form not found");
    }

    const getValue = (name: string) =>
      (form.querySelector(`input[name="${name}"]`) as HTMLInputElement)?.value || "";

    const name = getValue("name");
    const email = getValue("email");
    const password = getValue("password");
    const confirmPassword = getValue("confirmPassword");

    const fetchUser = async () => {
      const res = await fetch(`${config.backendUrl}/auth/api/credentials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, confirmPassword, provider }),
        credentials: "include",
      });
      return (await res.json()) as { status: boolean; reason: string, newToken: string | null, session: sessionLayout | undefined };
    };

    const [error, response] = await tryCatch(fetchUser);
    if (error || !response?.reason) {
      notify.error("Unexpected error occurred.");
      console.error(error || "No JSON response");
      return setLoading(false);
    }

    if (!response.status) {
      notify.error(response.reason);
      return setLoading(false);
    }

    notify.success(response.reason);
    setTimeout(() => {
      console.log(response);
      //* if newToken we are logged in
      if (response.newToken) {
        //* here we use window.location.href so we have a hard refresh so the socket instance gets the new token.
        //* this is cause the socket instance only send the token on connection so we need to hard refresh the page.
        if (response.session?.admin) {
          window.location.href = config.loginRedirectUrl.admin
        } else {
          if (response.session?.groupId) {
            window.location.href = config.loginRedirectUrl.dashboard;
          } else {
            window.location.href = config.loginRedirectUrl.joinGroup;
          }
        }

      } else { //* if no token given we created a new user account an we send the user to the login page
        router("/login");
      }
    }, 1000);
  };

  return (
    <div className="w-full h-full flex items-center justify-center">
      <form
        onKeyDown={handleKeyDown}
        className="p-8 bg-white rounded-md text-black flex flex-col gap-10 max-w-[400px] w-full"
      >
        <div className="flex flex-col gap-2">
          <h1 className="font-semibold text-lg">{title}</h1>
          <p className="font-medium text-sm text-gray-400">
            {subtitleText}
            <Link to={redirectURL} className="text-blue-500 cursor-pointer">
              {subtitleLink}
            </Link>
          </p>
        </div>

        {providers.includes("credentials") && (
          <>
            <div className="flex flex-col gap-4">
              {!isLogin && (
                <div className="flex flex-col gap-2">
                  <label className="font-medium text-sm">Naam</label>
                  <input
                    name="name"
                    type="text"
                    placeholder="John Doe"
                    className="rounded-md w-full h-8 border border-gray-300 focus:outline-blue-500 p-2"
                  />
                </div>
              )}
              <div className="flex flex-col gap-2">
                <label className="font-medium text-sm">Gilde email</label>
                <input
                  name="email"
                  type="email"
                  placeholder="johndoe@student.gildeopleidingen.nl"
                  className="rounded-md w-full h-8 border border-gray-300 focus:outline-blue-500 p-2"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-medium text-sm">Wachtwoord</label>
                <input
                  name="password"
                  type="password"
                  placeholder="********"
                  className="rounded-md w-full h-8 border border-gray-300 focus:outline-blue-500 p-2"
                />
              </div>
              {!isLogin && (
                <div className="flex flex-col gap-2">
                  <label className="font-medium text-sm">Herhaal wachtwoord</label>
                  <input
                    name="confirmPassword"
                    type="password"
                    placeholder="********"
                    className="rounded-md w-full h-8 border border-gray-300 focus:outline-blue-500 p-2"
                  />
                </div>
              )}

              {/* <div className="flex items-center justify-center">
                {isLogin && (
                  <button className="px-8 h-10 cursor-pointer rounded-md text-blue-500 hover:scale-105 transition-all duration-300">
                    Forgot wachtwoord?
                  </button>
                )}
              </div> */}

              <button
                ref={buttonRef}
                className="px-8 h-10 mt-4 rounded-md bg-blue-500 text-white hover:scale-105 transition-all duration-300 cursor-pointer"
                onClick={(e) => void handleSubmit(e, "credentials")}
              >
                {loading ? "Loading..." : buttonText}
              </button>
            </div>

            <div className="flex items-center w-full text-gray-500 text-sm before:flex-1 before:border-t before:border-gray-300 before:content-[''] after:flex-1 after:border-t after:border-gray-300 after:content-['']">
              <span className="px-4 bg-white text-black">Of gebruik</span>
            </div>
          </>
        )}

        <div className="grid gap-2">
        {/* <div className="grid grid-cols-2 gap-2"> */}
          {providers
            .filter((p) => p !== "credentials")
            .map((provider) => (
              <button
                key={provider}
                onClick={(e) => void handleSubmit(e, provider)}
                className="h-10 rounded-md cursor-pointer bg-white text-black border border-gray-300 flex gap-2 items-center justify-center hover:scale-105 transition-all duration-300"
              >
                <img src={`/${provider}.png`} alt={provider} className="w-5 h-5" />
                <span className="text-lg">{provider.charAt(0).toUpperCase() + provider.slice(1)}</span>
              </button>
            ))}
        </div>
      </form>
    </div>
  );
}
