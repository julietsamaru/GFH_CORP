
import { useState, type FormEvent } from "react";
import { color, font, radius } from "./design-system/tokens";
import { IconDashboard, IconEye, IconEyeOff } from "./design-system/icons";
import { Button } from "./design-system/primitives";
import { TextInput, Label } from "./design-system/inputs";

type Portal = "admin" | "staff";

export function LoginScreen({
  onLogin,
  portal,
}: {
  onLogin: (email: string, password: string) => Promise<boolean>;
  portal: Portal;
}) {
  const isAdmin = portal === "admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const theme = isAdmin
    ? {
        background: "#F1F4F8",
        panel: "#101E35",
        panelAccent: "#253B5C",
        accent: "#C5D2E4",
        button: "#172B49",
        heading: "#14243D",
        muted: "#65758C",
        label: "ADMINISTRATION PORTAL",
        title: "Management starts with a clear view.",
        description:
          "A secure workspace for GFH Corp administrators and managers to oversee the Home Appliances business.",
        welcome: "Administrator sign in",
        subtitle: "Access the management and administration workspace.",
        badge: "MANAGEMENT ACCESS",
        footer: "GFH CORP  â€¢  ADMINISTRATION",
        features: [
          "Business performance oversight",
          "Inventory and procurement control",
          "Sales reports and management insights",
        ],
      }
    : {
        background: "#EAF3FC",
        panel: "#1765A5",
        panelAccent: "#3185C4",
        accent: "#D8ECFF",
        button: "#1765A5",
        heading: "#164B78",
        muted: "#607F9D",
        label: "STAFF OPERATIONS PORTAL",
        title: "Your workday, all in one place.",
        description:
          "A dedicated workspace for GFH Home Appliances staff to handle daily store operations and customer transactions.",
        welcome: "Welcome to your workspace",
        subtitle: "Sign in with your authorized staff account to continue.",
        badge: "STAFF ACCESS",
        footer: "GFH CORP  â€¢  STAFF OPERATIONS",
        features: [
          "Process walk-in customer sales",
          "Check product and stock information",
          "Manage assigned daily activities",
        ],
      };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!email || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    setError("");
    setBusy(true);

    try {
      const ok = await onLogin(email, password);

      if (!ok) {
        setError(
          "Incorrect email or password, or your account is not authorized for this portal.",
        );
      }
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: theme.background,
        fontFamily: font.sans,
      }}
    >
      {/* Branding panel */}
      <aside
        style={{
          width: "48%",
          minHeight: "100vh",
          flexShrink: 0,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "clamp(28px, 5vw, 64px)",
          boxSizing: "border-box",
          background: theme.panel,
          color: "#FFFFFF",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 420,
            height: 420,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.12)",
            right: -190,
            top: "15%",
            boxShadow:
              "0 0 0 45px rgba(255,255,255,0.025), 0 0 0 95px rgba(255,255,255,0.02)",
          }}
        />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 13,
                background: "rgba(255,255,255,0.13)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: theme.accent,
              }}
            >
              <IconDashboard size={24} />
            </div>
            <div>
              <div
                style={{
                  fontFamily: font.serif,
                  fontSize: 23,
                  fontWeight: 700,
                }}
              >
                GFH Corp
              </div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: "0.15em",
                  color: theme.accent,
                  marginTop: 3,
                }}
              >
                HOME APPLIANCES
              </div>
            </div>
          </div>

          <div style={{ marginTop: "clamp(70px, 13vh, 145px)" }}>
            <div
              style={{
                display: "inline-block",
                padding: "8px 12px",
                border: "1px solid rgba(255,255,255,0.24)",
                borderRadius: 6,
                color: theme.accent,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.13em",
              }}
            >
              {theme.label}
            </div>

            <h1
              style={{
                fontFamily: font.serif,
                color: "#FFFFFF",
                fontSize: "clamp(32px, 4vw, 49px)",
                lineHeight: 1.13,
                letterSpacing: "-0.035em",
                fontWeight: 600,
                maxWidth: 480,
                margin: "25px 0 16px",
              }}
            >
              {theme.title}
            </h1>

            <p
              style={{
                maxWidth: 430,
                color: theme.accent,
                opacity: 0.9,
                fontSize: 14,
                lineHeight: 1.8,
                margin: 0,
              }}
            >
              {theme.description}
            </p>

            <div
              style={{
                marginTop: 38,
                display: "grid",
                gap: 17,
              }}
            >
              {theme.features.map((feature, index) => (
                <div
                  key={feature}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 13,
                    fontSize: 13,
                    color: "#FFFFFF",
                  }}
                >
                  <span
                    style={{
                      width: 25,
                      height: 25,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "rgba(255,255,255,0.13)",
                      color: theme.accent,
                      fontSize: 12,
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {feature}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 1,
            color: theme.accent,
            fontSize: 10,
            letterSpacing: "0.09em",
          }}
        >
          {theme.footer}  â€¢  Â© 2026
        </div>
      </aside>

      {/* Sign-in panel */}
      <main
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "clamp(24px, 5vw, 64px)",
          boxSizing: "border-box",
        }}
      >
        <div style={{ width: "100%", maxWidth: 410 }}>
          <div
            style={{
              display: "inline-block",
              padding: "7px 11px",
              borderRadius: 5,
              background: isAdmin ? "#E0E7F0" : "#D6EAFB",
              color: theme.heading,
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.1em",
              marginBottom: 22,
            }}
          >
            {theme.badge}
          </div>

          <h2
            style={{
              fontFamily: font.serif,
              fontWeight: 700,
              fontSize: 31,
              color: theme.heading,
              letterSpacing: "-0.03em",
              margin: "0 0 9px",
            }}
          >
            {theme.welcome}
          </h2>

          <p
            style={{
              fontSize: 13.5,
              color: theme.muted,
              lineHeight: 1.7,
              margin: "0 0 34px",
            }}
          >
            {theme.subtitle}
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ marginBottom: 19 }}>
              <Label htmlFor="login-email">Email address</Label>
              <TextInput
                id="login-email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="you@gfa.com.ph"
              />
            </div>

            <div style={{ marginBottom: 10 }}>
              <Label htmlFor="login-password">Password</Label>
              <div style={{ position: "relative" }}>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "11px 44px 11px 12px",
                    fontFamily: font.sans,
                    fontSize: 13,
                    border: `1.5px solid ${color.gfa100}`,
                    borderRadius: radius.control,
                    outline: "none",
                    color: color.ink,
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: theme.muted,
                    display: "flex",
                  }}
                >
                  {showPassword ? <IconEyeOff /> : <IconEye />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  marginBottom: 16,
                  padding: "11px 14px",
                  borderRadius: radius.control,
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  fontSize: 12.5,
                  color: color.statusRed,
                }}
              >
                {error}
              </div>
            )}

            <div style={{ marginTop: 25 }}>
              <Button type="submit" disabled={busy}>
                {busy ? "Signing in..." : `Sign in to ${isAdmin ? "Admin" : "Staff"} Portal`}
              </Button>
            </div>
          </form>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 17,
              fontSize: 12,
            }}
          >
            <a href="/forgot-password" style={{ color: theme.button }}>
              Forgot password?
            </a>
          </div>

          <div
            style={{
              borderTop: `1px solid ${isAdmin ? "#D9E0E9" : "#D2E2F0"}`,
              marginTop: 38,
              paddingTop: 18,
              color: theme.muted,
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            Authorized {isAdmin ? "administrators and managers" : "staff members"} only.
            Your portal access is determined by your GFH Corp account role.
          </div>
        </div>
      </main>
    </div>
  );
}
