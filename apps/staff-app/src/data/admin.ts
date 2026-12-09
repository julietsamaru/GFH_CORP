// Home Appliances administration — mock seed data (stands in for future
// Supabase `users`, `audit_log` and `settings` tables, §7). The User/Role and
// AuditLogEntry shapes come from the shared design system so all three apps
// (and a future Super Admin layer) use one model.
import type { AdminUser, AuditEntry, NotificationOption } from "../design-system/admin";

export const DIVISION = "home-appliances" as const;

export const ADMIN_USERS: AdminUser[] = [
  { id: 1, name: "Juliet Samaru", role: "Admin", email: "julietsamaru@gmail.com", status: "Active", lastActive: "2026-09-27 09:12" },
  { id: 2, name: "Maria Santos", role: "Manager", email: "m.santos@gfa.com.ph", status: "Active", lastActive: "2026-09-27 08:55" },
  { id: 3, name: "Priya Nair", role: "Manager", email: "p.nair@gfa.com.ph", status: "Active", lastActive: "2026-09-26 17:30" },
  { id: 4, name: "James Park", role: "Staff", email: "j.park@gfa.com.ph", status: "Active", lastActive: "2026-09-27 07:42" },
  { id: 5, name: "Lena Müller", role: "Staff", email: "l.muller@gfa.com.ph", status: "Active", lastActive: "2026-09-25 16:20" },
  { id: 6, name: "Carlos Reyes", role: "Staff", email: "c.reyes@gfa.com.ph", status: "Inactive", lastActive: "2026-08-22 14:00" },
  { id: 7, name: "Hina Tanaka", role: "Manager", email: "h.tanaka@gfa.com.ph", status: "Active", lastActive: "2026-09-27 08:10" },
  { id: 8, name: "David Osei", role: "Staff", email: "d.osei@gfa.com.ph", status: "Active", lastActive: "2026-09-27 07:05" },
  { id: 9, name: "Rico Dela Cruz", role: "Staff", email: "r.delacruz@gfa.com.ph", status: "Pending", lastActive: "—" },
];

export const AUDIT_SEED: AuditEntry[] = [
  { id: 1, user: "Anika Kowalski", role: "Admin", action: "User invited", module: "Administration", timestamp: "2026-09-27 09:12:44", detail: "Invited r.delacruz@gfa.com.ph as Staff" },
  { id: 2, user: "Maria Santos", role: "Manager", action: "Order confirmed", module: "Sales", timestamp: "2026-09-27 08:58:11", detail: "ORD-28900 confirmed — Metro Appliance Hub" },
  { id: 3, user: "Anika Kowalski", role: "Admin", action: "PO sent to supplier", module: "Procurement", timestamp: "2026-09-27 08:44:02", detail: "PO-4421 sent to CoolTech Suppliers" },
  { id: 4, user: "Priya Nair", role: "Manager", action: "Order fulfilled", module: "Sales", timestamp: "2026-09-26 17:30:55", detail: "ORD-28838 fulfilled — Southern Home Center" },
  { id: 5, user: "James Park", role: "Staff", action: "Stock adjusted", module: "Inventory", timestamp: "2026-09-26 15:12:33", detail: "ArcticPro 500L Refrigerator +40 units — Zone A, Bin A-04" },
  { id: 6, user: "Hina Tanaka", role: "Manager", action: "Product updated", module: "Products", timestamp: "2026-09-26 14:08:20", detail: "NovaCook Pro Induction Hob retail price ₱8,690 → ₱8,490" },
  { id: 7, user: "Maria Santos", role: "Manager", action: "Customer note added", module: "Sales", timestamp: "2026-09-26 12:00:10", detail: "Visayas Retail Group — Q4 volume commitment note" },
  { id: 8, user: "Anika Kowalski", role: "Admin", action: "Role permission changed", module: "Administration", timestamp: "2026-09-25 16:30:00", detail: "Staff: Supplier & Procurement view enabled" },
  { id: 9, user: "Priya Nair", role: "Manager", action: "Service request updated", module: "Sales", timestamp: "2026-09-25 14:20:48", detail: "SR-1140 assigned to James Park" },
  { id: 10, user: "James Park", role: "Staff", action: "Reorder actioned", module: "Procurement", timestamp: "2026-09-25 11:05:37", detail: "IceCraft 650L reorder suggestion converted to PO-4414" },
  { id: 11, user: "Hina Tanaka", role: "Manager", action: "Bulk CSV exported", module: "Products", timestamp: "2026-09-24 17:00:00", detail: "12 products exported to products-export-0924.csv" },
  { id: 12, user: "Anika Kowalski", role: "Admin", action: "System setting changed", module: "Administration", timestamp: "2026-09-24 10:14:22", detail: "Low stock alerts enabled" },
  { id: 13, user: "David Osei", role: "Staff", action: "Stock adjusted", module: "Inventory", timestamp: "2026-09-23 15:48:30", detail: "SlimFlow 360° Air Purifier +60 units — Zone B, Bin B-08" },
  { id: 14, user: "Maria Santos", role: "Manager", action: "Order status advanced", module: "Sales", timestamp: "2026-09-23 14:10:00", detail: "ORD-28799 Confirmed → Fulfilled" },
  { id: 15, user: "Anika Kowalski", role: "Admin", action: "User deactivated", module: "Administration", timestamp: "2026-09-22 09:00:00", detail: "Carlos Reyes set to Inactive" },
];

// Notification options are the one part of Administration that is
// vertical-specific: warranty / service-request alerts belong to Appliances.
export const NOTIFICATION_OPTIONS: NotificationOption[] = [
  { key: "lowStock", label: "Low stock alerts", desc: "When any SKU falls below its reorder threshold.", channel: "Email + In-app", defaultOn: true },
  { key: "poApproval", label: "PO approval required", desc: "Notify managers when a purchase order is waiting for approval.", channel: "Email", defaultOn: true },
  { key: "warrantyAlert", label: "Warranty claim filed", desc: "Notify the assigned technician when a new service request is raised.", channel: "Email + In-app", defaultOn: true },
  { key: "newOrder", label: "New sales order", desc: "When an order is created or confirmed by a customer.", channel: "In-app", defaultOn: true },
  { key: "srEscalation", label: "Service request escalation (> 5 days)", desc: "Escalate open service requests that haven't been updated in 5 days.", channel: "Email", defaultOn: false },
  { key: "weeklyDigest", label: "Weekly summary digest", desc: "A KPI snapshot emailed every Monday morning.", channel: "Email", defaultOn: true },
];
