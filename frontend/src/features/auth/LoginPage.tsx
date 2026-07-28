import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  IconButton,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, FlaskConical, Search, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { authApi } from "../../api/endpoints/auth";
import { tokenStorage } from "../../api/client";
import { Mono } from "../../components/ui/Mono";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

const HIGHLIGHTS = [
  { icon: Sparkles, title: "AI-guided intake", copy: "Extraction, triage, and risk scoring in one pass." },
  { icon: ShieldCheck, title: "Audit-ready by design", copy: "Every action traced for GxP compliance." },
  { icon: FlaskConical, title: "Built for API & FDF", copy: "Purpose-fit for pharmaceutical manufacturing QMS." },
] as const;

const DEMO_ACCOUNTS = [
  {
    email: "admin@aiventra.ai",
    password: "Admin@123",
    role: "Admin",
    icon: ShieldCheck,
    color: "#60a5fa",
  },
  {
    email: "qa.manager@aiventra.ai",
    password: "Password@123",
    role: "QA Manager",
    icon: FlaskConical,
    color: "#34d399",
  },
  {
    email: "investigator@aiventra.ai",
    password: "Password@123",
    role: "Investigator",
    icon: Search,
    color: "#fbbf24",
  },
] as const;

// Keyframes shared by the brand panel's entrance, the form's entrance, and the molecule motif's
// idle drift. Defined once via a <style> tag rather than per-component sx animations so the
// timing stays visually synced instead of drifting apart across re-renders.
const ENTRANCE_STYLES = `
  @keyframes loginFadeSlideUp {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes loginFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes motifDrift {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(-6px, 8px) rotate(1deg); }
  }
  @keyframes motifPulse {
    0%, 100% { opacity: 0.35; }
    50% { opacity: 0.65; }
  }
`;

// Line-art molecule / capsule / cross motif — deliberately sparse so it reads as texture, not
// decoration competing with the copy. Two groups drift/pulse at different speeds so the whole
// thing doesn't read as one mechanical loop.
function BrandMotif() {
  return (
    <Box
      component="svg"
      viewBox="0 0 480 480"
      aria-hidden
      sx={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity: 0.5,
      }}
    >
      <g
        fill="none"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.25"
        style={{ animation: "motifDrift 14s ease-in-out infinite", transformOrigin: "center" }}
      >
        <circle cx="120" cy="90" r="6" />
        <circle cx="168" cy="118" r="6" />
        <circle cx="168" cy="62" r="6" />
        <circle cx="216" cy="90" r="6" />
        <line x1="120" y1="90" x2="168" y2="118" />
        <line x1="120" y1="90" x2="168" y2="62" />
        <line x1="168" y1="118" x2="216" y2="90" />
        <line x1="168" y1="62" x2="216" y2="90" />

        <rect x="60" y="330" width="56" height="24" rx="12" transform="rotate(-24 88 342)" />
        <line x1="72" y1="336" x2="104" y2="348" transform="rotate(-24 88 342)" />
      </g>
      <g
        fill="none"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.25"
        style={{ animation: "motifDrift 18s ease-in-out infinite reverse", transformOrigin: "center" }}
      >
        <rect x="330" y="60" width="46" height="20" rx="10" transform="rotate(18 353 70)" />
        <line x1="341" y1="65" x2="365" y2="75" transform="rotate(18 353 70)" />

        <g transform="translate(390 300)">
          <line x1="-14" y1="0" x2="14" y2="0" />
          <line x1="0" y1="-14" x2="0" y2="14" />
        </g>
        <g transform="translate(60 210)">
          <line x1="-9" y1="0" x2="9" y2="0" />
          <line x1="0" y1="-9" x2="0" y2="9" />
        </g>
      </g>
      <circle
        cx="260"
        cy="380"
        r="34"
        fill="none"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.25"
        style={{ animation: "motifPulse 6s ease-in-out infinite" }}
      />
      <circle
        cx="410"
        cy="180"
        r="20"
        fill="none"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.25"
        style={{ animation: "motifPulse 8s ease-in-out infinite 1s" }}
      />
    </Box>
  );
}

// Richer pharma scene for the mobile hero banner — a capped vial, tablet blister strip, and a
// molecule chain, drawn as flat line-art so it stays crisp on any screen density without ever
// shipping a raster asset. Distinct from BrandMotif (which is a sparse background texture): this
// one is meant to be the visual focus of the mobile banner, not a faint backdrop.
function MobileHeroArt() {
  return (
    <Box
      component="svg"
      viewBox="0 0 340 140"
      aria-hidden
      sx={{ position: "absolute", right: -10, bottom: -14, width: 200, height: "auto", opacity: 0.9 }}
    >
      <g fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeLinecap="round">
        {/* Vial */}
        <path d="M120 30 L120 20 L150 20 L150 30" />
        <rect x="118" y="30" width="34" height="70" rx="8" />
        <line x1="118" y1="55" x2="152" y2="55" />
        <line x1="126" y1="14" x2="144" y2="14" strokeWidth="3" />

        {/* Blister strip */}
        <rect x="20" y="70" width="70" height="30" rx="4" />
        <circle cx="35" cy="85" r="7" />
        <circle cx="55" cy="85" r="7" />
        <circle cx="75" cy="85" r="7" />

        {/* Molecule chain */}
        <circle cx="230" cy="40" r="7" />
        <circle cx="260" cy="55" r="7" />
        <circle cx="255" cy="85" r="7" />
        <circle cx="290" cy="30" r="7" />
        <line x1="230" y1="40" x2="260" y2="55" />
        <line x1="260" y1="55" x2="255" y2="85" />
        <line x1="260" y1="55" x2="290" y2="30" />
      </g>
    </Box>
  );
}

function MobileHero({ isDark }: { isDark: boolean }) {
  return (
    <Box
      sx={{
        display: { xs: "block", md: "none" },
        position: "relative",
        overflow: "hidden",
        px: 3,
        pt: 4,
        pb: 6,
        mb: -3,
        background: isDark
          ? "radial-gradient(circle at 12% 0%, #1e3a8a 0%, #0f172a 55%, #020617 100%)"
          : "radial-gradient(circle at 12% 0%, #1e40af 0%, #0f172a 60%, #020617 100%)",
        color: "#fff",
      }}
    >
      <MobileHeroArt />
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2, position: "relative", zIndex: 1 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.16)",
          }}
        >
          <ShieldCheck size={18} strokeWidth={2.25} color="#93c5fd" />
        </Box>
        <Typography sx={{ fontSize: "1.0625rem", fontWeight: 700, letterSpacing: "-0.01em" }}>
          Aiventra
        </Typography>
      </Stack>
      <Typography
        sx={{
          position: "relative",
          zIndex: 1,
          fontSize: "1.25rem",
          fontWeight: 700,
          letterSpacing: "-0.02em",
          lineHeight: 1.3,
          maxWidth: 200,
        }}
      >
        Complaint intelligence for pharma QA teams.
      </Typography>
    </Box>
  );
}

function BrandPanel() {
  return (
    <Box
      sx={{
        position: "relative",
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        justifyContent: "space-between",
        width: "44%",
        minWidth: 380,
        p: 5,
        overflow: "hidden",
        background: "radial-gradient(circle at 15% 8%, #1e3a8a 0%, #0f172a 45%, #020617 100%)",
        color: "#fff",
        animation: "loginFadeIn 500ms ease-out",
      }}
    >
      <BrandMotif />

      <Box sx={{ position: "relative", zIndex: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            <ShieldCheck size={19} strokeWidth={2.25} color="#93c5fd" />
          </Box>
          <Typography sx={{ fontSize: "1.0625rem", fontWeight: 700, letterSpacing: "-0.01em" }}>
            Aiventra
          </Typography>
        </Stack>
      </Box>

      <Box sx={{ position: "relative", zIndex: 1 }}>
        <Typography
          sx={{
            fontSize: "1.75rem",
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1.25,
            mb: 1.5,
            maxWidth: 320,
          }}
        >
          Complaint intelligence for pharmaceutical quality teams.
        </Typography>
        <Typography sx={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.6)", maxWidth: 300, mb: 2.5 }}>
          One workspace to log, triage, investigate, and close the loop on every customer complaint.
        </Typography>

        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{
            mb: 3.5,
            px: 1.25,
            py: 0.75,
            borderRadius: 1.5,
            bgcolor: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            width: "fit-content",
          }}
        >
          <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#34d399", flexShrink: 0 }} />
          <Typography sx={{ fontSize: "0.6875rem", color: "rgba(255,255,255,0.65)" }}>
            Trusted by pharmaceutical QA teams — <b style={{ color: "#fff" }}>2,400+</b> complaints processed
          </Typography>
        </Stack>

        <Stack spacing={2}>
          {HIGHLIGHTS.map(({ icon: Icon, title, copy }) => (
            <Stack key={title} direction="row" spacing={1.5} alignItems="flex-start">
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  flexShrink: 0,
                  mt: 0.125,
                }}
              >
                <Icon size={14} strokeWidth={2} color="#93c5fd" />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "0.8125rem", fontWeight: 600, lineHeight: 1.4 }}>{title}</Typography>
                <Typography sx={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.5 }}>
                  {copy}
                </Typography>
              </Box>
            </Stack>
          ))}
        </Stack>
      </Box>

      <Typography sx={{ position: "relative", zIndex: 1, fontSize: "0.6875rem", color: "rgba(255,255,255,0.35)" }}>
        Built for API &amp; FDF manufacturing QMS
      </Typography>
    </Box>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [showPassword, setShowPassword] = useState(false);
  const [activeDemoRole, setActiveDemoRole] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (tokens) => {
      tokenStorage.set(tokens);
      navigate("/dashboard", { replace: true });
    },
    onSettled: () => setActiveDemoRole(null),
  });

  const onSubmit = (values: FormValues) => mutation.mutate(values);

  function loginAsDemo(account: (typeof DEMO_ACCOUNTS)[number]) {
    setValue("email", account.email);
    setValue("password", account.password);
    setActiveDemoRole(account.role);
    mutation.mutate({ email: account.email, password: account.password });
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        bgcolor: isDark ? "#020617" : "#f8fafc",
      }}
    >
      <style>{ENTRANCE_STYLES}</style>
      <BrandPanel />
      <MobileHero isDark={isDark} />

      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "center",
          px: 3,
          py: { xs: 0, md: 6 },
          position: "relative",
          background: isDark
            ? "radial-gradient(circle at 80% 15%, rgba(37,99,235,0.10), transparent 55%)"
            : "radial-gradient(circle at 80% 15%, rgba(37,99,235,0.05), transparent 55%)",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: 380,
            animation: "loginFadeSlideUp 450ms ease-out 80ms both",
            position: "relative",
            zIndex: 1,
            bgcolor: { xs: "background.paper", md: "transparent" },
            borderRadius: { xs: 3, md: 0 },
            boxShadow: {
              xs: isDark ? "0 -4px 24px rgba(0,0,0,0.4)" : "0 -4px 24px rgba(15,23,42,0.08)",
              md: "none",
            },
            p: { xs: 3, md: 0 },
            pt: { xs: 3.5, md: 0 },
          }}
        >
          <Stack spacing={0.75} sx={{ mb: 4 }}>
            <Typography sx={{ fontSize: "1.375rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
              Welcome back
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to continue to your workspace.
            </Typography>
          </Stack>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2.25}>
              {mutation.isError && (
                <Alert severity="error" variant="outlined" sx={{ borderRadius: 1.5 }}>
                  Invalid email or password.
                </Alert>
              )}
              <Box>
                <FieldLabel>Email</FieldLabel>
                <TextField
                  size="small"
                  fullWidth
                  autoFocus
                  placeholder="you@company.com"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  sx={focusAccentSx}
                  {...register("email")}
                />
              </Box>
              <Box>
                <FieldLabel>Password</FieldLabel>
                <TextField
                  type={showPassword ? "text" : "password"}
                  size="small"
                  fullWidth
                  placeholder="••••••••"
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  sx={focusAccentSx}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <IconButton
                          size="small"
                          tabIndex={-1}
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          sx={{ mr: -0.5 }}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </IconButton>
                      ),
                    },
                  }}
                  {...register("password")}
                />
              </Box>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={mutation.isPending}
                sx={{
                  mt: 0.5,
                  py: 1.125,
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                  transition: "background 150ms ease-out, transform 100ms ease-out, box-shadow 150ms ease-out",
                  "&:hover": {
                    background: "linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)",
                    boxShadow: "0 4px 14px rgba(37,99,235,0.35)",
                  },
                  "&:active": { transform: "scale(0.99)" },
                }}
              >
                {mutation.isPending ? "Signing in…" : "Sign in"}
              </Button>
            </Stack>
          </form>

          <Box sx={{ mt: 3.5 }}>
            <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1.25 }}>
              <Box sx={{ flex: 1, height: "1px", bgcolor: "divider" }} />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontSize: "0.6875rem", fontWeight: 600, whiteSpace: "nowrap" }}
              >
                Or try a demo account
              </Typography>
              <Box sx={{ flex: 1, height: "1px", bgcolor: "divider" }} />
            </Stack>

            <Stack spacing={0.75}>
              {DEMO_ACCOUNTS.map((account) => {
                const isActive = activeDemoRole === account.role && mutation.isPending;
                return (
                  <Box
                    key={account.role}
                    component="button"
                    type="button"
                    onClick={() => loginAsDemo(account)}
                    disabled={mutation.isPending}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.25,
                      width: "100%",
                      p: 1,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 1.5,
                      bgcolor: "background.paper",
                      cursor: mutation.isPending ? "default" : "pointer",
                      textAlign: "left",
                      font: "inherit",
                      color: "inherit",
                      opacity: mutation.isPending && !isActive ? 0.5 : 1,
                      transition: "border-color 100ms ease-out, background-color 100ms ease-out",
                      "&:hover": mutation.isPending
                        ? {}
                        : { borderColor: account.color, bgcolor: "action.hover" },
                      "&:focus-visible": { outline: "2px solid", outlineColor: account.color, outlineOffset: 2 },
                    }}
                  >
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        bgcolor: `${account.color}1a`,
                      }}
                    >
                      <account.icon size={15} strokeWidth={2} color={account.color} />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: "0.75rem", fontWeight: 600 }}>{account.role}</Typography>
                      <Mono color="text.secondary" sx={{ fontSize: "0.6875rem" }}>
                        {account.email}
                      </Mono>
                    </Box>
                    {isActive && (
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.6875rem", flexShrink: 0 }}>
                        Signing in…
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// Focus state gets a colored left-border accent instead of the default all-around outline glow —
// reads as more deliberate/branded than MUI's stock focus ring.
const focusAccentSx = {
  "& .MuiOutlinedInput-root": {
    transition: "border-color 120ms ease-out, box-shadow 120ms ease-out",
    "&.Mui-focused": {
      boxShadow: "inset 3px 0 0 0 #2563eb",
    },
  },
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      variant="caption"
      sx={{ display: "block", mb: 0.5, fontWeight: 600, fontSize: "0.75rem", color: "text.secondary" }}
    >
      {children}
    </Typography>
  );
}
