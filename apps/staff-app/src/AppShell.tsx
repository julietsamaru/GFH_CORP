
// Home Appliances staff application shell.
import { useRef, useState, type ReactNode } from "react";
import { color } from "./design-system/tokens";
import { ToastProvider } from "./design-system/toast";
import type { GfaUser, NotificationItem } from "./design-system/account";
import { Sidebar, type NavKey } from "./Sidebar";
import { TopBar } from "./TopBar";
import Dashboard from "./Dashboard";
import Inventory from "./Inventory";
import Products from "./Products";
import Procurement from "./Procurement";
import Sales from "./Sales";
import POS from "./POS";
import Reports from "./Reports";
import { SalesStoreProvider } from "./sales-store";
import { InventoryStoreProvider } from "./inventory-store";

const SEED_NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", category: "Stock", text: "FrostPoint 18000 BTU Window AC is below reorder level at Warehouse A.", time: "2026-09-27T08:40:00", read: false },
  { id: "n2", category: "Order", text: "New order #ORD-8831 placed by Horizon Electronics.", time: "2026-09-27T07:15:00", read: false },
  { id: "n3", category: "Service", text: "3 new warranty claims filed for GFA-CB15 serial range.", time: "2026-09-26T16:02:00", read: false },
  { id: "n4", category: "PO", text: "PO #PO-2847 approved and dispatched to supplier.", time: "2026-09-26T11:30:00", read: true },
];

const ROLE_MODULES: Record<string, NavKey[]> = {
  Admin: [
    "dashboard",
    "inventory",
    "products",
    "procurement",
    "sales",
    "pos",
    "reports",
  ],
  Manager: [
    "dashboard",
    "inventory",
    "products",
    "procurement",
    "sales",
    "pos",
  ],
  Staff: [
    "dashboard",
    "pos",
  ],
};

export function AppShell({
  user,
  onLogout,
}: {
  user: {
    name: string;
    email: string;
    role: string;
    initials: string;
  };
  onLogout: () => void;
}) {
  const allowedModules = ROLE_MODULES[user.role] ?? [];
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState<NavKey>("dashboard");
  const [visited, setVisited] = useState<Set<NavKey>>(
    new Set(["dashboard"]),
  );
  const mainRef = useRef<HTMLElement>(null);

  function navigate(key: NavKey) {
    if (!allowedModules.includes(key)) return;

    setActiveNav(key);
    setVisited((previous) =>
      previous.has(key) ? previous : new Set(previous).add(key),
    );
    mainRef.current?.scrollTo({ top: 0 });
  }

  const MODULES: Record<NavKey, () => ReactNode> = {
    dashboard: () => <Dashboard />,
    inventory: () => <Inventory />,
    products: () => <Products />,
    procurement: () => <Procurement />,
    sales: () => <Sales />,
    pos: () => <POS />,
    reports: () => <Reports user={user} />,
  };

  const [notifications, setNotifications] = useState(SEED_NOTIFICATIONS);
  const [profile, setProfile] = useState({
    name: user.name,
    email: user.email,
  });

  const gfaUser: GfaUser = {
    name: profile.name,
    email: profile.email,
    role: user.role,
    org: "GFH Corp — Home Appliances",
    initials: user.initials,
    lastSignIn: "Today, 8:12 AM",
  };

  return (
    <ToastProvider>
      <SalesStoreProvider>
        <InventoryStoreProvider>
          <div
            style={{
              display: "flex",
              height: "100%",
              overflow: "hidden",
            }}
          >
            <Sidebar
              collapsed={sidebarCollapsed}
              onToggle={() => setSidebarCollapsed((value) => !value)}
              activeNav={activeNav}
              onNavChange={navigate}
              division="Home Appliances"
              userName={gfaUser.name}
              userInitials={gfaUser.initials}
              userRole={gfaUser.role}
            />

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minWidth: 0,
                overflow: "hidden",
              }}
            >
              <TopBar
                activeNav={activeNav}
                user={gfaUser}
                onLogout={onLogout}
                onSaveProfile={(patch) => setProfile(patch)}
                notifications={notifications}
                onMarkAllRead={() =>
                  setNotifications((previous) =>
                    previous.map((notification) => ({
                      ...notification,
                      read: true,
                    })),
                  )
                }
                onDismissNotification={(id) =>
                  setNotifications((previous) =>
                    previous.filter((notification) => notification.id !== id),
                  )
                }
              />

              <main
                ref={mainRef}
                style={{
                  flex: 1,
                  overflowY: "auto",
                  background: color.gfa50,
                  padding: 24,
                }}
              >
                {allowedModules.map((key) => {
                  if (!visited.has(key)) return null;

                  return (
                    <div
                      key={key}
                      style={{
                        display: key === activeNav ? "block" : "none",
                      }}
                    >
                      {MODULES[key]()}
                    </div>
                  );
                })}
              </main>
            </div>
          </div>
        </InventoryStoreProvider>
      </SalesStoreProvider>
    </ToastProvider>
  );
}
