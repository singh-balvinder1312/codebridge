import { useCallback, useEffect, useState } from "react";
import { codebridgeApi } from "@/api/codebridge";
import type { AuthStatus } from "@/types/api";

export type AuthState =
  | { phase: "loading" }
  | { phase: "ready"; auth: AuthStatus }
  | { phase: "error"; message: string };

/**
 * Iteration 3: reads GET /api/auth/me once on load.
 * - OAuth configured + signed out  -> show the "Sign in with GitHub" screen.
 * - Signed in (GitHub or Basic)     -> show the dashboard.
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>({ phase: "loading" });

  const refresh = useCallback(async () => {
    try {
      const auth = await codebridgeApi.me();
      setState({ phase: "ready", auth });
    } catch {
      setState({ phase: "error", message: "Cannot reach the backend. Is Spring Boot running on http://localhost:8080?" });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  /** Full-page navigation: the Vite proxy forwards it to Spring, which redirects to GitHub. */
  const signIn = useCallback((loginUrl: string) => {
    window.location.assign(loginUrl);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await codebridgeApi.logout();
    } finally {
      await refresh();
    }
  }, [refresh]);

  return { state, refresh, signIn, signOut };
}
