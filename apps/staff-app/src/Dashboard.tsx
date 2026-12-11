import { useMemo, useState, type ReactNode } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, Cell,
  PieChart, Pie,
} from "recharts";
import { color, font } from "./design-system/tokens";
import { formatCurrency, formatNumber, formatDateLong } from "./design-system/format";
import { Card, CardHeader, KPICard, Badge, PageHeader, SegmentedControl } from "./design-system/primitives";
import { IconInventory, IconWarning, IconMoney, IconReports, IconShieldCheck, IconNetwork } from "./design-system/icons";
import { Avatar } from "./design-system/account";
import { useSalesStore } from "./sales-store";
import type { SalesOrder } from "./data/sales";

// ─── Mock data (stands in for future Supabase views, §7) ─────────────────

type Range = "1D" | "7D" | "30D" | "YEAR";

const SALES_YEAR = 2026;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const orderRevenue = (order: SalesOrder) => order.items.reduce((sum, line) => sum + line.qty * line.unitPrice, 0);
const countedOrders = (orders: SalesOrder[]) => orders.filter((order) => order.status !== "Cancelled");

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

function periodEnd(orders: SalesOrder[]) {
  const dates = countedOrders(orders).map((order) => order.date).filter((date) => date.startsWith(`${SALES_YEAR}-`)).sort();
  const value = dates.at(-1) ?? `${SALES_YEAR}-12-31`;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function sumBetween(orders: SalesOrder[], start: Date, end: Date) {
  const from = dayKey(start);
  const to = dayKey(end);
  const included = countedOrders(orders).filter((order) => order.date >= from && order.date <= to);
  return { sales: included.reduce((sum, order) => sum + orderRevenue(order), 0), orders: included.length };
}

function rangeStats(orders: SalesOrder[], range: Range) {
  if (range === "YEAR") {
    const current = countedOrders(orders).filter((order) => order.date.startsWith(`${SALES_YEAR}-`));
    const prior = countedOrders(orders).filter((order) => order.date.startsWith(`${SALES_YEAR - 1}-`));
    return {
      sales: current.reduce((sum, order) => sum + orderRevenue(order), 0),
      orders: current.length,
      priorSales: prior.reduce((sum, order) => sum + orderRevenue(order), 0),
    };
  }
  const days = range === "1D" ? 1 : range === "7D" ? 7 : 30;
  const end = periodEnd(orders);
  const start = addDays(end, -(days - 1));
  const priorEnd = addDays(start, -1);
  const current = sumBetween(orders, start, end);
  return { ...current, priorSales: sumBetween(orders, addDays(priorEnd, -(days - 1)), priorEnd).sales };
}

function buildSalesData(orders: SalesOrder[], range: Exclude<Range, "YEAR">) {
  const days = range === "1D" ? 1 : range === "7D" ? 7 : 30;
  const end = periodEnd(orders);
  const start = addDays(end, -(days - 1));
  const byDate = new Map<string, number>();
  for (const order of countedOrders(orders)) byDate.set(order.date, (byDate.get(order.date) ?? 0) + orderRevenue(order));
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(start, index);
    const prior = addDays(date, -days);
    return {
      d: range === "1D" ? "Latest day" : `${MONTHS[date.getMonth()]} ${date.getDate()}`,
      cur: byDate.get(dayKey(date)) ?? 0,
      prev: byDate.get(dayKey(prior)) ?? 0,
    };
  });
}

function buildYearData(orders: SalesOrder[]) {
  const validOrders = countedOrders(orders);
  return MONTHS.map((month, index) => {
    const monthKey = `-${String(index + 1).padStart(2, "0")}`;
    const salesForYear = (year: number) =>
      validOrders
        .filter((order) => order.date.startsWith(`${year}${monthKey}`))
        .reduce((sum, order) => sum + orderRevenue(order), 0);

    return {
      month,
      sales2024: salesForYear(2024),
      sales2025: salesForYear(2025),
      sales2026: salesForYear(2026),
    };
  });
}

const TOP_MODELS = [
  { model: "ArcticPro 500L Refrigerator", units: 842, revenue: 3_284_000 },
  { model: "FreshWave 9kg Washer", units: 714, revenue: 2_142_000 },
  { model: "ClearAir 24000 BTU Inverter", units: 631, revenue: 1_893_000 },
  { model: "NovaCook Pro Induction Hob", units: 598, revenue: 958_000 },
  { model: "BrewMaster 1500W Kettle", units: 487, revenue: 388_000 },
];

const DONUT_DATA = [
  { name: "Kitchen", value: 1842, pct: 31 },
  { name: "Laundry & Cleaning", value: 1241, pct: 21 },
  { name: "Cooling & Air Care", value: 1124, pct: 19 },
  { name: "Small Appliances", value: 982, pct: 16 },
  { name: "Personal Care", value: 631, pct: 11 },
];
const DONUT_COLORS = [color.gfa800, color.gfa500, color.gfa300, color.gfa200, color.gfa100];

const ALERTS = [
  { id: 1, product: "ArcticPro 500L Refrigerator", model: "AP-R500-SS", note: "12 units remaining — reorder threshold breached", severity: "red" as const, serials: "SN-2024-8841 to 8853" },
  { id: 2, product: "BrewMaster 1500W Kettle", model: "BM-K1500-BK", note: "Warranty recall: heating element batch defect", severity: "red" as const, serials: "SN-2023-4410 to 4480" },
  { id: 3, product: "FreshWave 9kg Washer", model: "FW-W9-WH", note: "28 units remaining — approaching low threshold", severity: "amber" as const, serials: "–" },
  { id: 4, product: "ClearAir 24000 BTU", model: "CA-AC24-IN", note: "Firmware OTA required — 64 units pending update", severity: "amber" as const, serials: "SN-2024-1100 to 1164" },
  { id: 5, product: "NovaCook Pro Induction Hob", model: "NC-IH3-BK", note: "8 units remaining — reorder now", severity: "red" as const, serials: "–" },
  { id: 6, product: "SlimFlow Air Purifier", model: "SF-AP360-WH", note: "34 units remaining — monitoring", severity: "amber" as const, serials: "–" },
  { id: 7, product: "IceCraft 650L Chest Freezer", model: "IC-CF650-GR", note: "Warranty claim spike: compressor noise, 17 open claims", severity: "red" as const, serials: "SN-2023-7700 to 7717" },
];

const ACTIVITY = [
  { id: 1, type: "order", text: "New order #ORD-28841 — 14 units FreshWave 9kg Washer", user: "Maria Santos", initials: "MS", ts: "2 min ago" },
  { id: 2, type: "stock", text: "Stock received — 200 units BrewMaster 1500W Kettle (PO-4412)", user: "David Osei", initials: "DO", ts: "18 min ago" },
  { id: 3, type: "po", text: "PO-4421 sent to CoolTech Suppliers — 50× ArcticPro 500L", user: "Anika Kowalski", initials: "AK", ts: "41 min ago" },
  { id: 4, type: "warranty", text: "Warranty claim WC-1142 filed — IceCraft 650L, compressor fault", user: "James Park", initials: "JP", ts: "1h 05m ago" },
  { id: 5, type: "order", text: "New order #ORD-28840 — 6 units ClearAir 24000 BTU Inverter", user: "Priya Nair", initials: "PN", ts: "1h 22m ago" },
  { id: 6, type: "stock", text: "Stock adjustment — 3 units damaged (NovaCook Pro Induction Hob)", user: "David Osei", initials: "DO", ts: "2h 14m ago" },
  { id: 7, type: "po", text: "PO-4420 approved — Reliable Wholesale, 120× SlimFlow Air Purifier", user: "Anika Kowalski", initials: "AK", ts: "3h 02m ago" },
  { id: 8, type: "order", text: "New order #ORD-28839 — 22 units BrewMaster 1500W Kettle", user: "Maria Santos", initials: "MS", ts: "3h 48m ago" },
  { id: 9, type: "warranty", text: "Warranty claim WC-1141 resolved — FreshWave 9kg, PCB replaced", user: "James Park", initials: "JP", ts: "5h 10m ago" },
  { id: 10, type: "stock", text: "Stock received — 400 units SlimFlow Air Purifier (PO-4418)", user: "David Osei", initials: "DO", ts: "6h 33m ago" },
];

const TYPE_LABEL: Record<string, string> = { order: "Order", stock: "Stock", po: "Purchase Order", warranty: "Warranty" };
const TYPE_TONE: Record<string, "green" | "amber" | "red" | "neutral"> = { order: "neutral", stock: "green", po: "neutral", warranty: "red" };

// ─── Tooltips ──────────────────────────────────────────────────────────

function tooltipBox(children: ReactNode) {
  return (
    <div style={{ background: color.white, border: `1px solid ${color.gfa100}`, borderRadius: 8, padding: "10px 14px", fontFamily: font.sans, fontSize: 12, boxShadow: "0 4px 12px rgba(8,81,156,0.12)" }}>
      {children}
    </div>
  );
}

function SalesTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return tooltipBox(
    <>
      <div style={{ fontWeight: 600, color: color.gfa800, marginBottom: 6 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, display: "inline-block" }} />
          <span style={{ color: "#666" }}>{p.name === "cur" ? "This period" : "Prior period"}:</span>
          <span style={{ fontWeight: 600, color: color.gfa800 }}>{formatCurrency(p.value)}</span>
        </div>
      ))}
    </>
  );
}

function BarTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: (typeof TOP_MODELS)[0] }> }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return tooltipBox(
    <div style={{ maxWidth: 220 }}>
      <div style={{ fontWeight: 600, color: color.gfa800, marginBottom: 4, lineHeight: 1.4 }}>{d.model}</div>
      <div style={{ color: "#666" }}>
        Units sold: <b style={{ color: color.gfa800 }}>{formatNumber(d.units)}</b>
      </div>
      <div style={{ color: "#666" }}>
        Revenue: <b style={{ color: color.gfa800 }}>{formatCurrency(d.revenue)}</b>
      </div>
    </div>
  );
}

function DonutTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: (typeof DONUT_DATA)[0] }> }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return tooltipBox(
    <>
      <div style={{ fontWeight: 600, color: color.gfa800 }}>{d.name}</div>
      <div style={{ color: "#666" }}>
        {formatNumber(d.value)} SKUs ({d.pct}%)
      </div>
    </>
  );
}

// ─── KPI row ───────────────────────────────────────────────────────────

function KPIRow({ orders }: { orders: SalesOrder[] }) {
  const year = rangeStats(orders, "YEAR");
  const delta = year.priorSales > 0 ? ((year.sales - year.priorSales) / year.priorSales) * 100 : undefined;
  return (
    <div className="grid-kpi" style={{ display: "grid", gap: 16, marginBottom: 24 }}>
      <KPICard label="Total SKUs" value={formatNumber(4820)} deltaPct={2.4} caption="Across 5 categories" icon={<IconInventory size={18} />} />
      <KPICard label="Low Stock Items" value="38" deltaPct={14.8} caption="Require reorder soon" icon={<IconWarning size={18} />} alertLabel="Requires attention" />
      <KPICard label="Total Sales" value={formatCurrency(year.sales)} deltaPct={delta} caption={`${formatNumber(year.orders)} orders · vs 2025`} icon={<IconMoney size={18} />} />
      <KPICard label="Pending Purchase Orders" value="12" deltaPct={-3.1} caption="Awaiting supplier confirm" icon={<IconReports size={18} />} />
      <KPICard label="Open Warranty Claims" value="47" deltaPct={8.2} caption="17 critical, 30 standard" icon={<IconShieldCheck size={18} />} alertLabel="Requires attention" />
      <KPICard label="Active Dealers" value="312" deltaPct={1.9} caption="Across 8 distribution zones" icon={<IconNetwork size={18} />} />
    </div>
  );
}

// ─── Charts ────────────────────────────────────────────────────────────

function SalesLineChart({ range, orders }: { range: Exclude<Range, "YEAR">; orders: SalesOrder[] }) {
  const data = useMemo(() => buildSalesData(orders, range), [orders, range]);
  return (
    <div style={{ height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={color.gfa50} vertical={false} />
          <XAxis dataKey="d" tick={{ fontFamily: font.sans, fontSize: 11, fill: color.gfa200 }} axisLine={false} tickLine={false} interval={range === "30D" ? 5 : 0} />
          <YAxis tickFormatter={(v: number) => `₱${(v / 1000).toFixed(0)}k`} tick={{ fontFamily: font.sans, fontSize: 11, fill: color.gfa200 }} axisLine={false} tickLine={false} width={44} />
          <Tooltip content={<SalesTooltip />} />
          <Legend wrapperStyle={{ fontFamily: font.sans, fontSize: 12, paddingTop: 8 }} formatter={(v: string) => <span style={{ color: color.gfa800 }}>{v === "cur" ? "This period" : "Prior period"}</span>} />
          <Line type="monotone" dataKey="cur" name="cur" stroke={color.gfa800} strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: color.gfa800, strokeWidth: 0 }} />
          <Line type="monotone" dataKey="prev" name="prev" stroke={color.gfa300} strokeWidth={1.8} strokeDasharray="4 3" dot={false} activeDot={{ r: 4, fill: color.gfa300, strokeWidth: 0 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function YearSalesChart({ orders }: { orders: SalesOrder[] }) {
  const data = useMemo(() => buildYearData(orders), [orders]);
  return (
    <div style={{ height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 12, left: 4, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke={color.gfa50} vertical={false} />
          <XAxis dataKey="month" tick={{ fontFamily: font.sans, fontSize: 11, fill: color.gfa200 }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={(value: number) => `₱${(value / 1_000_000).toFixed(1)}M`} tick={{ fontFamily: font.sans, fontSize: 11, fill: color.gfa200 }} axisLine={false} tickLine={false} width={52} />
          <Tooltip formatter={(value) => formatCurrency(Number(value))} contentStyle={{ border: `1px solid ${color.gfa100}`, borderRadius: 8, fontFamily: font.sans, fontSize: 12 }} />
          <Legend wrapperStyle={{ fontFamily: font.sans, fontSize: 12 }} />
          <Bar dataKey="sales2024" name="2024" fill={color.gfa200} radius={[3, 3, 0, 0]} />
          <Bar dataKey="sales2025" name="2025" fill={color.gfa500} radius={[3, 3, 0, 0]} />
          <Bar dataKey="sales2026" name="2026" fill={color.gfa800} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function TopModelsChart() {
  return (
    <div style={{ height: 224 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={TOP_MODELS} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barSize={16}>
          <CartesianGrid strokeDasharray="3 3" stroke={color.gfa50} horizontal={false} />
          <XAxis type="number" tick={{ fontFamily: font.sans, fontSize: 11, fill: color.gfa200 }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="model"
            width={160}
            tick={{ fontFamily: font.sans, fontSize: 11, fill: color.gfa800 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: string) => (v.length > 22 ? v.slice(0, 21) + "…" : v)}
          />
          <Tooltip content={<BarTooltip />} />
          <Bar dataKey="units" radius={[0, 4, 4, 0]}>
            {TOP_MODELS.map((_, i) => (
              <Cell key={i} fill={DONUT_COLORS[i]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function InventoryDonut() {
  const [active, setActive] = useState<number | null>(null);
  const total = DONUT_DATA.reduce((s, d) => s + d.value, 0);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ position: "relative", width: 180, height: 180, flexShrink: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={DONUT_DATA} cx="50%" cy="50%" innerRadius={54} outerRadius={82} dataKey="value" onMouseEnter={(_, i) => setActive(i)} onMouseLeave={() => setActive(null)} strokeWidth={2} stroke={color.white}>
              {DONUT_DATA.map((_, i) => (
                <Cell key={i} fill={DONUT_COLORS[i]} opacity={active === null || active === i ? 1 : 0.45} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <span style={{ fontFamily: font.serif, fontSize: 22, fontWeight: 700, color: color.gfa800, lineHeight: 1 }}>{active !== null ? DONUT_DATA[active].pct + "%" : (total / 1000).toFixed(1) + "k"}</span>
          <span style={{ fontFamily: font.sans, fontSize: 10, color: color.gfa300, marginTop: 2 }}>{active !== null ? DONUT_DATA[active].name.split(" ")[0] : "Total SKUs"}</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, minWidth: 0 }}>
        {DONUT_DATA.map((d, i) => (
          <div
            key={d.name}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", borderRadius: 6, padding: "4px 8px", background: active === i ? color.gfa50 : "transparent" }}
          >
            <span style={{ width: 10, height: 10, borderRadius: 2, background: DONUT_COLORS[i], flexShrink: 0 }} />
            <span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa800, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</span>
            <span style={{ fontFamily: font.serif, fontSize: 13, fontWeight: 600, color: color.gfa800, flexShrink: 0 }}>{d.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Alerts + Activity ───────────────────────────────────────────────────

function AlertsPanel() {
  return (
    <div style={{ maxHeight: 340, overflowY: "auto" }}>
      {ALERTS.map((a, i) => (
        <div
          key={a.id}
          style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "13px 20px", borderBottom: i < ALERTS.length - 1 ? `1px solid ${color.gfa50}` : "none" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = color.gfa50)}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <span style={{ width: 8, height: 8, borderRadius: "50%", marginTop: 5, flexShrink: 0, background: a.severity === "red" ? color.statusRed : color.statusAmber }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 2 }}>
              <span style={{ fontFamily: font.sans, fontSize: 13, fontWeight: 500, color: color.gfa800 }}>{a.product}</span>
              <span style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{a.model}</span>
            </div>
            <p style={{ fontFamily: font.sans, fontSize: 12, color: "#555", lineHeight: 1.5, margin: 0 }}>{a.note}</p>
            {a.serials !== "–" && <p style={{ fontFamily: font.sans, fontSize: 10.5, color: color.gfa300, marginTop: 2 }}>Serials: {a.serials}</p>}
          </div>
          <Badge label={a.severity === "red" ? "Critical" : "Low Stock"} tone={a.severity} />
        </div>
      ))}
    </div>
  );
}

function ActivityFeed() {
  return (
    <div style={{ maxHeight: 400, overflowY: "auto" }}>
      {ACTIVITY.map((a, i) => (
        <div
          key={a.id}
          style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "12px 20px", borderBottom: i < ACTIVITY.length - 1 ? `1px solid ${color.gfa50}` : "none" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = color.gfa50)}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <Avatar initials={a.initials} size={28} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ marginBottom: 3 }}>
              <Badge label={TYPE_LABEL[a.type]} tone={TYPE_TONE[a.type]} />
            </div>
            <p style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa800, lineHeight: 1.5, margin: 0 }}>{a.text}</p>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3 }}>
              <span style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{a.user}</span>
              <span style={{ color: color.gfa100 }}>·</span>
              <span style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa200 }}>{a.ts}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main ──────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { orders } = useSalesStore();
  const [range, setRange] = useState<Range>("30D");
  const stats = useMemo(() => rangeStats(orders, range), [orders, range]);
  const delta = stats.priorSales > 0 ? ((stats.sales - stats.priorSales) / stats.priorSales) * 100 : 0;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`${formatDateLong(new Date())} — Home Appliances Division overview`}
        action={
          <SegmentedControl
            value={range}
            onChange={setRange}
            options={[
              { value: "1D", label: "1D" },
              { value: "7D", label: "7D" },
              { value: "30D", label: "30D" },
              { value: "YEAR", label: "This Year" },
            ]}
          />
        }
      />

      <KPIRow orders={orders} />

      <div className="charts-row" style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: 16, marginBottom: 16 }}>
        <Card padded={false}>
          <div style={{ padding: "20px 20px 0" }}>
            <CardHeader
              title={`Total Sales — ${range === "1D" ? "Latest Day" : range === "7D" ? "Last 7 Days" : range === "30D" ? "Last 30 Days" : "2024–2026 Sales History"}`}
              action={<span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300 }}>{formatCurrency(stats.sales)} · {stats.orders} orders · <strong style={{ color: delta >= 0 ? color.statusGreen : color.statusRed }}>{delta >= 0 ? "+" : ""}{delta.toFixed(1)}%</strong> vs {range === "YEAR" ? "last year" : "prior period"}</span>}
            />
          </div>
          <div style={{ padding: "0 20px 20px" }}>
            {range === "YEAR" ? <YearSalesChart orders={orders} /> : <SalesLineChart range={range} orders={orders} />}
            {range === "YEAR" && (
              <div style={{ marginTop: 10, fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>
                2024-2026 historical sales figures are simulated for academic demonstration and do not represent actual company transactions.
              </div>
            )}
          </div>
        </Card>
        <Card padded={false}>
          <div style={{ padding: "20px 20px 0" }}>
            <CardHeader title="Inventory by Category" />
          </div>
          <div style={{ padding: "0 20px 20px" }}>
            <InventoryDonut />
          </div>
        </Card>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Card padded={false}>
          <div style={{ padding: "20px 20px 0" }}>
            <CardHeader title="Top 5 Selling Appliance Models This Month" action={<span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300 }}>by units sold</span>} />
          </div>
          <div style={{ padding: "0 20px 20px" }}>
            <TopModelsChart />
          </div>
        </Card>
      </div>

      <div className="bottom-row" style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)", gap: 16 }}>
        <Card padded={false}>
          <div style={{ padding: "20px 20px 0" }}>
            <CardHeader title="Stock & Warranty Alerts" action={<Badge label={`${ALERTS.filter((a) => a.severity === "red").length} Critical`} tone="red" />} />
          </div>
          <AlertsPanel />
        </Card>
        <Card padded={false}>
          <div style={{ padding: "20px 20px 0" }}>
            <CardHeader title="Recent Activity" action={<span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300 }}>Last 10 actions</span>} />
          </div>
          <ActivityFeed />
        </Card>
      </div>
    </div>
  );
}
