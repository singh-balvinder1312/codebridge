# Iteration 3 – GitHub OAuth 2.0 sign-in and GitHub API token

CodeBridge runs in two modes. Nothing changes for a fresh clone: without the
steps below it keeps using the shared HTTP Basic demo login (demo / demo123).

| Mode  | Start backend      | Start frontend                                   | Who calls the API          |
|-------|--------------------|--------------------------------------------------|----------------------------|
| Basic | `run-backend.cmd`  | `run-frontend.cmd` (`npm run dev`)               | Vite proxy as `demo`       |
| OAuth | `run-backend.cmd`  | `run-frontend-oauth.cmd` (`npm run dev:oauth`)   | The signed-in GitHub user  |

## 1. Register a GitHub OAuth App (once per developer, ~2 minutes)

1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**
2. Application name: `CodeBridge (local)`
3. Homepage URL: `http://localhost:5173`
4. Authorization callback URL: `http://localhost:5173/login/oauth2/code/github`
5. **Register application**, then **Generate a new client secret**.

## 2. Give the backend the client id and secret

```
copy backend\application-local.properties.example backend\application-local.properties
```

Edit `backend/application-local.properties` and paste the Client ID and the
secret. The file is git-ignored – never commit it or paste the secret in chat.

## 3. Run

1. `run-backend.cmd` – the log should show `Tomcat started on port 8080`.
2. `run-frontend-oauth.cmd`
3. Open http://localhost:5173 → **Sign in with GitHub** → approve → you land on the
   dashboard with your avatar in the header. **Sign out** ends the session.

## How it works (BFF pattern)

```
Browser ──/oauth2/authorization/github──► Vite :5173 ──► Spring Boot :8080 ──302──► github.com/login/oauth/authorize
github.com ──302 /login/oauth2/code/github?code=…──► Vite ──► Spring Boot
Spring Boot ──code + client secret──► GitHub token endpoint ──► access token (kept server-side)
Spring Boot ──302──► http://localhost:5173/  (JSESSIONID cookie, HttpOnly)
React ──GET /api/auth/me──► { authenticated: true, method: "oauth2", login, avatarUrl }
```

* The GitHub access token and client secret never reach the browser; the SPA only
  holds an HttpOnly session cookie plus the XSRF-TOKEN cookie for CSRF.
* `/api/**` returns a plain 401 (no Basic pop-up) so the React app can show its login screen.
* `POST /api/auth/logout` (CSRF-protected) ends the session and returns 204.
* OAuth is switched on only when a client registration exists, so tests and fresh
  clones keep working with HTTP Basic.

Backend pieces: `config/SecurityConfig.java`, `controller/AuthController.java`,
`dto/AuthStatusResponse.java`, `AuthControllerTest` (4 tests).
Frontend pieces: `hooks/useAuth.ts`, `components/auth/LoginScreen.tsx`,
`components/layout/AppHeader.tsx`, `vite.config.ts` (`/oauth2`, `/login/oauth2` proxy routes).

## Optional: GitHub API token (recommended before the demo)

Anonymous GitHub API calls are limited to 60 per hour, and one compatibility
analysis can use dozens. Set a token before starting the backend to raise the
limit to 5,000 per hour:

1. GitHub → Settings → Developer settings → **Personal access tokens → Fine-grained tokens**
   → Generate (public repositories, read-only, short expiry).
2. In the terminal that starts the backend: `set GITHUB_TOKEN=<your token>` then `run-backend.cmd`
   (or add it as a user environment variable).

The token is read by `github/GitHubAuth.java`, sent only to api.github.com as a
Bearer header, and never logged or returned by the API.
