import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { AppHeader } from "@/components/layout/AppHeader";
import { LoginScreen } from "@/components/auth/LoginScreen";
import { CompareForm } from "@/components/compare/CompareForm";
import { ComparisonResults } from "@/components/compare/ComparisonResults";
import { EmptyState } from "@/components/compare/EmptyState";
import { LoadingState } from "@/components/compare/LoadingState";
import { useRepoComparison } from "@/hooks/useRepoComparison";
import { useAuth } from "@/hooks/useAuth";
import type { AuthStatus } from "@/types/api";

export default function App() {
  const { state, signIn, signOut } = useAuth();

  if (state.phase === "loading") {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <CircularProgress aria-label="Checking sign-in" />
      </Box>
    );
  }

  // Iteration 3: GitHub OAuth 2.0 gate. Only shown when the backend has OAuth configured.
  if (state.phase === "ready" && state.auth.oauth2Enabled && !state.auth.authenticated && state.auth.loginUrl) {
    return <LoginScreen loginUrl={state.auth.loginUrl} onSignIn={signIn} />;
  }

  // Backend unreachable: still render the dashboard; the header shows "Backend offline".
  const auth = state.phase === "ready" ? state.auth : null;
  return <Dashboard auth={auth} onSignOut={signOut} />;
}

function Dashboard({ auth, onSignOut }: { auth: AuthStatus | null; onSignOut: () => Promise<void> }) {
  const { status, result, error, compare, cancel, reset } = useRepoComparison();

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppHeader auth={auth} onSignOut={onSignOut} />

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        <Stack spacing={3}>
          <CompareForm loading={status === "loading"} onCompare={compare} onCancel={cancel} />

          {status === "error" && error && (
            <Alert
              severity="error"
              variant="outlined"
              action={
                <Button color="inherit" size="small" startIcon={<RestartAltIcon />} onClick={reset}>
                  Start over
                </Button>
              }
            >
              <AlertTitle>Comparison failed</AlertTitle>
              {error}
            </Alert>
          )}

          {status === "loading" && <LoadingState />}
          {status === "success" && result && (
            <ComparisonResults key={result.completedAt.getTime()} result={result} />
          )}
          {status === "idle" && <EmptyState />}
        </Stack>
      </Container>
    </Box>
  );
}
