import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import GitHubIcon from "@mui/icons-material/GitHub";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import logoMark from "@/assets/codebridge-mark.png";

interface LoginScreenProps {
  loginUrl: string;
  onSignIn: (loginUrl: string) => void;
}

/** Iteration 3: shown when the backend has GitHub OAuth 2.0 enabled and nobody is signed in. */
export function LoginScreen({ loginUrl, onSignIn }: LoginScreenProps) {
  const authError = new URLSearchParams(window.location.search).has("authError");

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: "background.default", p: 2 }}>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 }, maxWidth: 420, width: "100%", textAlign: "center" }}>
        <Stack spacing={2.5} sx={{ alignItems: "center" }}>
          <Box component="img" src={logoMark} alt="CodeBridge logo" sx={{ height: 48 }} />
          <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
            Sign in to CodeBridge
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Compare two GitHub repositories for dependency, configuration and code conflicts.
          </Typography>

          {authError && (
            <Alert severity="error" sx={{ width: "100%", textAlign: "left" }}>
              GitHub sign-in did not complete. Please try again.
            </Alert>
          )}

          <Button
            variant="contained"
            size="large"
            fullWidth
            startIcon={<GitHubIcon />}
            onClick={() => onSignIn(loginUrl)}
            sx={{ bgcolor: "#24292f", "&:hover": { bgcolor: "#32383f" } }}
          >
            Sign in with GitHub
          </Button>

          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", color: "text.secondary" }}>
            <LockOutlinedIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption">
              OAuth 2.0 · CodeBridge only reads your public profile (read:user)
            </Typography>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
