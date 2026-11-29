import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load ALL variables from .env files (not just VITE_*), so the backend
  // credentials stay on the dev server and are never bundled into the browser.
  const env = loadEnv(mode, process.cwd(), "");

  const backendUrl = env.BACKEND_URL || "http://localhost:8080";

  // Iteration 3: `npm run dev:oauth` (or BACKEND_AUTH=oauth2) signs users in with
  // GitHub OAuth 2.0. The proxy then stops injecting the shared demo login so
  // every API call is made as the signed-in GitHub user (session cookie).
  const useOAuth = mode === "oauth" || env.BACKEND_AUTH === "oauth2";

  const username = env.BACKEND_USERNAME || "demo";
  const password = env.BACKEND_PASSWORD || "demo123";
  const basicAuth = Buffer.from(`${username}:${password}`).toString("base64");

  // OAuth redirects must keep the browser's Host (localhost:5173) so Spring builds
  // callback URLs and session cookies for the frontend origin.
  const oauthRoute: ProxyOptions = { target: backendUrl, changeOrigin: false };

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        // Every request to /api/* is forwarded to Spring Boot.
        "/api": {
          target: backendUrl,
          changeOrigin: true,
          // Basic mode: the proxy adds the HTTP Basic header the backend requires.
          ...(useOAuth ? {} : { headers: { Authorization: `Basic ${basicAuth}` } }),
        },
        // GitHub OAuth 2.0: start of login and the callback from GitHub.
        "/oauth2": oauthRoute,
        "/login/oauth2": oauthRoute,
      },
    },
  };
});
