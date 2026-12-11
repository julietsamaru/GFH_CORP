import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { LoginScreen } from "./LoginScreen";
import { AppShell } from "./AppShell";
import { Layout } from "./shop/pages";
import { StoreProvider } from "./shop/store";
import { SHOP_STORAGE_PREFIX } from "../../../src/integration";
import { getSessionProfile, signInWithPassword, signOut, isStaffRole, type Profile } from "./lib/auth";

// ─── User directory (mock — stands in for a future `users` table, §7) ────

export interface UserInfo {
  name: string;
  email: string;
  initials: string;
  role: string;
  accountType: "staff" | "customer";
  customerId?: number;
  companyType?: string;
}

function initialsOf(name: string): string {
  return name.split(" ").filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";
}

function userFromProfile(profile: Profile): UserInfo {
  const display = profile.fullName || profile.email;
  return {
    name: display,
    email: profile.email,
    initials: initialsOf(display),
    role: profile.role,
    accountType: isStaffRole(profile.role) ? "staff" : "customer",
  };
}

// The shop reads the signed-in customer from localStorage when it starts.
function rememberCustomer(profile: Profile) {
  localStorage.setItem(
    SHOP_STORAGE_PREFIX + "customer",
    JSON.stringify({ name: profile.fullName || profile.email, email: profile.email, phone: profile.phone, address: profile.address })
  );
}

export default function App() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [checking, setChecking] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // Restore the Supabase session after a page refresh.
  useEffect(() => {
    let active = true;
    getSessionProfile()
      .then((profile) => {
        if (!active) return;
        if (profile) {
          if (!isStaffRole(profile.role)) rememberCustomer(profile);
          setUser(userFromProfile(profile));
        }
        setChecking(false);
      })
      .catch(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogin(email: string, password: string): Promise<boolean> {
    const { profile } = await signInWithPassword(email, password);
    if (!profile) return false;
    if (!isStaffRole(profile.role)) rememberCustomer(profile);
    setUser(userFromProfile(profile));
    return true;
  }

  async function handleStaffLogout() {
    await signOut();
    setUser(null);
  }

  if (checking) {
    return <div style={{ padding: 32, fontFamily: "sans-serif" }}>Loading…</div>;
  }

  if (!user) {
    if (location.pathname !== "/") {
      return <StoreProvider onLogout={() => navigate("/")}><Layout /></StoreProvider>;
    }
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (user.accountType === "customer") {
    return <StoreProvider onLogout={() => {
      setUser(null);
      navigate("/");
    }}><Layout /></StoreProvider>;
  }

  return <AppShell user={user} onLogout={handleStaffLogout} />;
}
