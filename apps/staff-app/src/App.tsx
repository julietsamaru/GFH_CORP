
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { LoginScreen } from "./LoginScreen";
import { AppShell } from "./AppShell";
import {
  signInWithPassword,
  signOut,
  getSessionProfile,
  type Profile,
} from "./lib/auth";
import { supabase } from "./lib/supabase";

export interface UserInfo {
  name: string;
  email: string;
  initials: string;
  role: string;
  accountType: "staff";
  customerId?: number;
  companyType?: string;
}

const PORTAL = import.meta.env.VITE_PORTAL;
const IS_ADMIN_PORTAL = PORTAL === "admin";

function isAuthorizedForPortal(role: Profile["role"]): boolean {
  if (IS_ADMIN_PORTAL) {
    return role === "Admin" || role === "Manager";
  }

  return role === "Staff";
}

function initialsOf(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?"
  );
}

function userFromProfile(profile: Profile): UserInfo {
  const display = profile.fullName || profile.email;

  return {
    name: display,
    email: profile.email,
    initials: initialsOf(display),
    role: profile.role,
    accountType: "staff",
  };
}

export default function App() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  // Test the historical Supabase reporting function.
  useEffect(() => {
    if (
      !IS_ADMIN_PORTAL ||
      !user ||
      (user.role !== "Admin" && user.role !== "Manager")
    ) {
      return;
    }

    let active = true;

    async function testHistoricalReport() {
      console.log("Testing historical Supabase report...");

      const { data, error } = await supabase.rpc(
        "get_admin_historical_report",
      );

      if (!active) return;

      if (error) {
        console.error("Historical report test failed:", error);
        return;
      }

      console.log("Historical report test successful:", data);
    }

    testHistoricalReport();

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const profile = await getSessionProfile();

        if (!active) return;

        if (profile) {
          if (isAuthorizedForPortal(profile.role)) {
            setUser(userFromProfile(profile));
          } else {
            await signOut();
            setUser(null);
          }
        }
      } catch (error) {
        console.error("Unable to restore session:", error);
      } finally {
        if (active) setChecking(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  async function handleLogin(
    email: string,
    password: string,
  ): Promise<boolean> {
    const { profile } = await signInWithPassword(email, password);

    if (!profile) return false;

    if (!isAuthorizedForPortal(profile.role)) {
      await signOut();
      return false;
    }

    setUser(userFromProfile(profile));
    return true;
  }

  async function handleLogout() {
    await signOut();
    setUser(null);
    navigate("/");
  }

  if (checking) {
    return (
      <div style={{ padding: 32, fontFamily: "sans-serif" }}>
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        portal={IS_ADMIN_PORTAL ? "admin" : "staff"}
      />
    );
  }

  return <AppShell user={user} onLogout={handleLogout} />;
}
