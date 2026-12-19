
import { useEffect, useRef, useState } from "react";
import { color, font } from "./design-system/tokens";
import { IconSearch } from "./design-system/icons";
import {
  NotificationBell,
  AccountMenu,
  type GfaUser,
  type NotificationItem,
} from "./design-system/account";
import { NAV_ITEMS, type NavKey } from "./Sidebar";

export function TopBar({
  activeNav,
  user,
  onLogout,
  onSaveProfile,
  notifications,
  onMarkAllRead,
  onDismissNotification,
}: {
  activeNav: NavKey;
  user: GfaUser;
  onLogout: () => void;
  onSaveProfile: (patch: { name: string; email: string }) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onDismissNotification: (id: string) => void;
}) {
  const isAdmin = import.meta.env.VITE_PORTAL === "admin";
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const activeLabel = NAV_ITEMS.find((n) => n.key === activeNav)?.label ?? "";

  const theme = isAdmin
    ? {
        accent: "#233D60",
        muted: "#64748B",
        border: "#DCE3EC",
        background: "#FFFFFF",
        eyebrow: "ADMINISTRATION",
        title: "Management workspace",
        searchBackground: "#F3F5F8",
      }
    : {
        accent: "#1765A5",
        muted: "#64819C",
        border: "#D8E7F4",
        background: "#FFFFFF",
        eyebrow: "STAFF OPERATIONS",
        title: "Daily operations workspace",
        searchBackground: "#F0F7FD",
      };

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <header
      style={{
        minHeight: 72,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: "10px 24px",
        boxSizing: "border-box",
        background: theme.background,
        borderBottom: `1px solid ${theme.border}`,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontFamily: font.sans,
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: "0.13em",
            color: theme.muted,
            marginBottom: 5,
          }}
        >
          {theme.eyebrow}
        </div>

        <div
          style={{
            fontFamily: font.serif,
            fontSize: 18,
            fontWeight: 700,
            color: theme.accent,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {activeLabel}
        </div>

        <div
          style={{
            fontFamily: font.sans,
            fontSize: 10,
            color: theme.muted,
            marginTop: 3,
          }}
        >
          {theme.title}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          flexShrink: 0,
        }}
      >
        <div style={{ position: "relative", width: 230 }}>
          <span
            style={{
              position: "absolute",
              left: 11,
              top: "50%",
              transform: "translateY(-50%)",
              color: theme.muted,
            }}
          >
            <IconSearch size={15} />
          </span>

          <input
            ref={searchRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, orders..."
            aria-label="Search"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "9px 35px 9px 33px",
              fontFamily: font.sans,
              fontSize: 12,
              border: `1px solid ${theme.border}`,
              borderRadius: 8,
              outline: "none",
              color: color.ink,
              background: theme.searchBackground,
            }}
          />

          <span
            style={{
              position: "absolute",
              right: 8,
              top: "50%",
              transform: "translateY(-50%)",
              fontFamily: font.sans,
              fontSize: 9,
              color: theme.muted,
              border: `1px solid ${theme.border}`,
              borderRadius: 4,
              padding: "2px 5px",
            }}
          >
            Ctrl K
          </span>
        </div>

        <NotificationBell
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          onDismiss={onDismissNotification}
        />

        <AccountMenu
          user={user}
          onLogout={onLogout}
          onSaveProfile={onSaveProfile}
        />
      </div>
    </header>
  );
}
