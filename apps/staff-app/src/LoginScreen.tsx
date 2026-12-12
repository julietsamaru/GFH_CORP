
import { useState, type FormEvent } from "react";
import { color, font, radius } from "./design-system/tokens";
import { IconDashboard, IconEye, IconEyeOff } from "./design-system/icons";
import { Button } from "./design-system/primitives";
import { TextInput, Label } from "./design-system/inputs";

export function LoginScreen({
  onLogin,
}: {
  onLogin: (email: string, password: string) => Promise<boolean>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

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
        setError("Incorrect email or password, or your account is not authorized for this portal.");
      }
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ height: "100%", display: "flex", background: color.gfa50 }}>
      <div
        style={{
          width: 480,
          flexShrink: 0,
          background: color.gfa800,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 40,
        }}
      >
        <div
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, overflow: "hidden" }}
        >
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                width: 80,
                height: 80,
                borderRadius: 12,
                left: `${(i % 4) * 120 - 20}px`,
                top: `${Math.floor(i / 4) * 110 - 10}px`,
                background:
                  i % 5 === 0
                    ? "rgba(107,174,214,0.18)"
                    : i % 3 === 0
                      ? "rgba(158,202,225,0.10)"
                      : "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            />
          ))}
        </div>

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 44 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "rgba(255,255,255,0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: color.gfa200,
              }}
            >
              <IconDashboard size={20} />
            </div>

            <div>
              <div style={{ fontFamily: font.serif, fontWeight: 700, fontSize: 20, color: color.white }}>
                GFH Corp
              </div>
              <div
                style={{
                  fontFamily: font.sans,
                  fontSize: 10,
                  color: color.gfa200,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                Home Appliances Division
              </div>
            </div>
          </div>

          <h1
            style={{
              fontFamily: font.serif,
              fontWeight: 600,
              fontSize: 32,
              color: color.white,
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              maxWidth: 340,
              margin: 0,
            }}
          >
            Home Appliances
            <br />
            Management System
          </h1>

          <p
            style={{
              fontFamily: font.sans,
              fontSize: 14.5,
              color: color.gfa200,
              marginTop: 14,
              lineHeight: 1.6,
              maxWidth: 320,
            }}
          >
            Secure access for authorized GFH Home Appliances personnel.
          </p>
        </div>

        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 16,
              marginBottom: 20,
            }}
          >
            {[
              { value: "4,820+", label: "SKUs Managed" },
              { value: "312", label: "Active Dealers" },
              { value: "98.4%", label: "Fulfilment Rate" },
            ].map((s) => (
              <div key={s.label}>
                <div style={{ fontFamily: font.serif, fontWeight: 600, fontSize: 22, color: color.white }}>
                  {s.value}
                </div>
                <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa200, marginTop: 2 }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          <p
            style={{
              fontFamily: font.sans,
              fontSize: 11,
              color: "rgba(158,202,225,0.5)",
              margin: 0,
            }}
          >
            GFH Home Appliances · Back-office Suite v3.2 · © 2026 GFH Corp
          </p>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 32,
        }}
      >
        <div style={{ width: "100%", maxWidth: 380 }}>
          <h2
            style={{
              fontFamily: font.serif,
              fontWeight: 600,
              fontSize: 27,
              color: color.gfa800,
              letterSpacing: "-0.02em",
              margin: "0 0 6px",
            }}
          >
            Welcome back
          </h2>

          <p
            style={{
              fontFamily: font.sans,
              fontSize: 13.5,
              color: color.gfa300,
              margin: "0 0 28px",
            }}
          >
            Sign in using your authorized staff or management account.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ marginBottom: 16 }}>
              <Label htmlFor="login-email">Email address</Label>
              <TextInput
                id="login-email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="you@gfa.com.ph"
              />
            </div>

            <div style={{ marginBottom: 8 }}>
              <Label htmlFor="login-password">Password</Label>

              <div style={{ position: "relative" }}>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{
                    width: "100%",
                    padding: "9px 44px 9px 12px",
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
                    color: color.gfa300,
                    display: "flex",
                  }}
                >
                  {showPassword ? <IconEyeOff /> : <IconEye />}
                </button>
              </div>
            </div>

            {error && (
              <div
                style={{
                  marginBottom: 16,
                  padding: "11px 14px",
                  borderRadius: radius.control,
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  fontFamily: font.sans,
                  fontSize: 12.5,
                  color: color.statusRed,
                }}
              >
                {error}
              </div>
            )}

            <Button type="submit" disabled={busy}>
              {busy ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 16,
              fontFamily: font.sans,
              fontSize: 12,
            }}
          >
            <a href="/forgot-password" style={{ color: color.gfa500 }}>
              Forgot password?
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
