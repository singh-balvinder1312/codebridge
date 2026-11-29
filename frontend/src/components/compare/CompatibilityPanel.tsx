import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import type { CompatibilityComparisonResponse } from "@/types/api";

const ASSESSMENT = {
  REVIEW_REQUIRED: { label: "Review required", color: "warning", Icon: ReportProblemOutlinedIcon },
  NO_ISSUES_DETECTED: { label: "No issues detected", color: "success", Icon: CheckCircleOutlineIcon },
  INSUFFICIENT_DATA: { label: "Insufficient data", color: "default", Icon: HelpOutlineIcon },
} as const;

const COVERAGE: Record<CompatibilityComparisonResponse["coverage"], string> = {
  INSUFFICIENT: "Insufficient coverage",
  PARTIAL: "Partial coverage",
  SUPPORTED_CHECKS_COMPLETED: "All supported checks completed",
};

const PRIORITY_COLOR: Record<string, "error" | "warning" | "info" | "default"> = {
  HIGH: "error",
  MEDIUM: "warning",
  LOW: "info",
};

interface CompatibilityPanelProps {
  compatibility: CompatibilityComparisonResponse | null;
  error: string | null;
}

/** Iteration 3: integration assessment from POST /api/compatibility/compare. */
export function CompatibilityPanel({ compatibility, error }: CompatibilityPanelProps) {
  if (!compatibility) {
    return error ? (
      <Alert severity="info" variant="outlined">
        Integration assessment unavailable: {error}
      </Alert>
    ) : null;
  }

  const meta = ASSESSMENT[compatibility.assessment] ?? ASSESSMENT.INSUFFICIENT_DATA;
  const checks = [
    { label: "Maven conflicts", value: compatibility.maven?.potentialConflictCount ?? 0 },
    { label: "Config items to review", value: compatibility.configuration?.reviewCount ?? 0 },
    { label: "Java source collisions", value: compatibility.code?.potentialCollisionCount ?? 0 },
  ];

  return (
    <Card variant="outlined" component="section" aria-label="Integration assessment">
      <CardContent>
        <Stack spacing={2}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "center" } }}>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
              Integration assessment
            </Typography>
            <Chip icon={<meta.Icon />} label={meta.label} color={meta.color} />
            <Chip variant="outlined" size="small" label={COVERAGE[compatibility.coverage] ?? compatibility.coverage} />
          </Stack>

          <Typography variant="body2" color="text.secondary">
            {compatibility.explanation}
          </Typography>

          <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" } }}>
            {checks.map((check) => (
              <Box key={check.label} sx={{ p: 1.5, borderRadius: 2, bgcolor: "action.hover" }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {check.value}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {check.label}
                </Typography>
              </Box>
            ))}
          </Box>

          {compatibility.recommendations?.length > 0 && (
            <Stack spacing={1.25}>
              <Typography variant="subtitle2">Recommendations</Typography>
              {compatibility.recommendations.map((rec, index) => (
                <Stack key={index} direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
                  <Chip
                    size="small"
                    label={rec.priority}
                    color={PRIORITY_COLOR[rec.priority] ?? "default"}
                    sx={{ minWidth: 72, fontWeight: 700 }}
                  />
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {rec.finding}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {rec.recommendedAction}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
