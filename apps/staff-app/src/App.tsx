import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { LoginScreen } from "./LoginScreen";
import { AppShell } from "./AppShell";
import { Layout } from "./shop/pages";
import { StoreProvider } from "./shop/store";
import { SHOP_STORAGE_PREFIX } from "../../../src/integration";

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

const STAFF_USERS: Record<string, UserInfo> = {
  "julietsamaru@gmail.com": { name: "Juliet Samaru", initials: "JS", role: "Admin", email: "julietsamaru@gmail.com", accountType: "staff" },
  "m.santos@gfa.com.ph": { name: "Maria Santos", initials: "MS", role: "Manager", email: "m.santos@gfa.com.ph", accountType: "staff" },
  "p.nair@gfa.com.ph": { name: "Priya Nair", initials: "PN", role: "Manager", email: "p.nair@gfa.com.ph", accountType: "staff" },
  "j.park@gfa.com.ph": { name: "James Park", initials: "JP", role: "Staff", email: "j.park@gfa.com.ph", accountType: "staff" },
  "l.muller@gfa.com.ph": { name: "Lena Müller", initials: "LM", role: "Staff", email: "l.muller@gfa.com.ph", accountType: "staff" },
  "h.tanaka@gfa.com.ph": { name: "Hina Tanaka", initials: "HT", role: "Manager", email: "h.tanaka@gfa.com.ph", accountType: "staff" },
};

function findStaffUser(email: string): UserInfo | null {
  const key = email.toLowerCase().trim();
  return STAFF_USERS[key] ?? null;
}

type ShopCustomer = { name: string; email: string; phone: string; address: string };

function customerName(email: string): string {
  return email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function findCustomer(email: string, password: string): ShopCustomer | null {
  const key = email.toLowerCase().trim();
  const seeded = key === "anna.reyes@gmail.com" && password === "1234"
    ? { name: "Anna Reyes", email: key, phone: "0917 812 4488", address: "Las Piñas City" }
    : null;
  if (seeded) return seeded;

  try {
    const registered = JSON.parse(localStorage.getItem(`${SHOP_STORAGE_PREFIX}users`) ?? "[]") as Array<ShopCustomer & { password: string }>;
    const match = registered.find((account) => account.email.toLowerCase() === key && account.password === password);
    if (match) return { name: match.name, email: match.email, phone: match.phone, address: match.address };
  } catch {
    // Ignore malformed local prototype data and continue with Gmail customer access.
  }

  if (key.endsWith("@gmail.com") && password === "1234") {
    return { name: customerName(key), email: key, phone: "", address: "" };
  }
  return null;
}

export default function App() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) {
    if (location.pathname !== "/") {
      return <StoreProvider onLogout={() => navigate("/")}><Layout /></StoreProvider>;
    }
    return <LoginScreen onLogin={(email, password) => {
      const staff = findStaffUser(email);
      if (staff && password === "1234") {
        setUser(staff);
        return true;
      }

      const customer = findCustomer(email, password);
      if (!customer) return false;
      localStorage.setItem(`${SHOP_STORAGE_PREFIX}customer`, JSON.stringify(customer));
      setUser({
        name: customer.name,
        email: customer.email,
        initials: customer.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
        role: "Customer",
        accountType: "customer",
      });
      return true;
    }} />;
  }

  if (user.accountType === "customer") {
    return <StoreProvider onLogout={() => {
      setUser(null);
      navigate("/");
    }}><Layout /></StoreProvider>;
  }

  return <AppShell user={user} onLogout={() => setUser(null)} />;
}
