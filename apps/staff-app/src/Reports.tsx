import { useEffect, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, Cell, LabelList, PieChart, Pie } from "recharts";
import { color, font, chartTheme } from "./design-system/tokens";
import { formatCurrency, formatCurrencyCompact, formatNumber, formatDate } from "./design-system/format";
import { Card, CardHeader, KPICard, PageHeader, Badge, Tabs, SegmentedControl, InfoTooltip, Sparkline, ExportButton, EmptyState } from "./design-system/primitives";
import { Table, type Column, SearchInput, FilterBar } from "./design-system/table";
import { Select } from "./design-system/inputs";
import { AdministrationTab, type AdminRole } from "./design-system/admin";
import { IconMoney, IconInventory, IconReports, IconShieldCheck, IconTrendUp, IconTrendDown } from "./design-system/icons";
import { PRODUCTS, CATEGORIES, type Category } from "./data/products";
import { buildLedger, dateKey, CHANNELS, type Channel, type LedgerRow } from "./data/ledger";
import { ADMIN_USERS, AUDIT_SEED, NOTIFICATION_OPTIONS } from "./data/admin";
import { useSalesStore } from "./sales-store";
import { supabase } from "./lib/supabase";

// Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡ Period arithmetic (selector layer) Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡

type DateRange = "7D" | "30D" | "90D" | "YTD" | "YEAR";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const RANGE_LABEL: Record<DateRange, string> = { "7D": "Last 7 days", "30D": "Last 30 days", "90D": "Last 90 days", YTD: "Year to date", YEAR: "Full year" };

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function boundsFor(range: DateRange, today: Date, selectedYear: number) {
  if (range === "YEAR") {
    return {
      start: new Date(selectedYear, 0, 1),
      end: new Date(selectedYear, 11, 31),
      prevStart: new Date(selectedYear - 1, 0, 1),
      prevEnd: new Date(selectedYear - 1, 11, 31),
    };
  }
  if (range === "YTD") {
    return {
      start: new Date(today.getFullYear(), 0, 1),
      end: today,
      prevStart: new Date(today.getFullYear() - 1, 0, 1),
      prevEnd: new Date(today.getFullYear() - 1, today.getMonth(), today.getDate()),
    };
  }
  const n = range === "7D" ? 7 : range === "30D" ? 30 : 90;
  const start = addDays(today, -(n - 1));
  const prevEnd = addDays(start, -1);
  return { start, end: today, prevStart: addDays(prevEnd, -(n - 1)), prevEnd };
}

type Bucket = { label: string; from: string; to: string };

function bucketsFor(range: DateRange, start: Date, end: Date): Bucket[] {
  const out: Bucket[] = [];
  if (range === "YEAR") {
    for (let m = 0; m < 12; m++) {
      const monthStart = new Date(start.getFullYear(), m, 1);
      const monthEnd = new Date(start.getFullYear(), m + 1, 0);
      out.push({ label: MONTHS[m], from: dateKey(monthStart), to: dateKey(monthEnd) });
    }
    return out;
  }
  if (range === "YTD") {
    for (let m = start.getMonth(); m <= end.getMonth(); m++) {
      const monthStart = new Date(start.getFullYear(), m, 1);
      const monthEnd = new Date(start.getFullYear(), m + 1, 0);
      const from = monthStart < start ? start : monthStart;
      const to = monthEnd > end ? end : monthEnd;
      out.push({ label: MONTHS[m], from: dateKey(from), to: dateKey(to) });
    }
    return out;
  }
  const n = range === "7D" ? 7 : range === "30D" ? 30 : 90;
  const size = range === "90D" ? 9 : 1;
  for (let i = 0; i < n / size; i++) {
    const from = addDays(start, i * size);
    const to = addDays(from, size - 1);
    out.push({ label: `${from.getDate()} ${MONTHS[from.getMonth()]}`, from: dateKey(from), to: dateKey(to) });
  }
  return out;
}

type Agg = { units: number; revenue: number; cost: number; returns: number };
const zero = (): Agg => ({ units: 0, revenue: 0, cost: 0, returns: 0 });

function addTo(a: Agg, r: { units: number; revenue: number; cost: number; returns: number }) {
  a.units += r.units;
  a.revenue += r.revenue;
  a.cost += r.cost;
  a.returns += r.returns;
}

function byDay(rows: LedgerRow[]): Map<string, Agg> {
  const m = new Map<string, Agg>();
  for (const r of rows) {
    let a = m.get(r.date);
    if (!a) {
      a = zero();
      m.set(r.date, a);
    }
    addTo(a, r);
  }
  return m;
}

function sumBuckets(days: Map<string, Agg>, buckets: Bucket[]): Agg[] {
  return buckets.map((b) => {
    const acc = zero();
    const [fy, fm, fd] = b.from.split("-").map(Number);
    for (let d = new Date(fy, fm - 1, fd); dateKey(d) <= b.to; d = addDays(d, 1)) {
      const a = days.get(dateKey(d));
      if (a) addTo(acc, a);
    }
    return acc;
  });
}

const total = (aggs: Agg[]): Agg => aggs.reduce((t, a) => (addTo(t, a), t), zero());
const pct = (n: number, d: number) => (d > 0 ? (n / d) * 100 : 0);
const round1 = (n: number) => Math.round(n * 10) / 10;
const change = (cur: number, prev: number) => (prev > 0 ? round1(((cur - prev) / prev) * 100) : undefined);

// Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡ Chart tooltips Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡

type TrendPoint = { label: string; prevLabel: string; cur: number; prev: number };

function TrendTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: TrendPoint }> }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div style={{ ...chartTheme.tooltipContentStyle, background: color.white, padding: "10px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: color.gfa800 }} />
        <span style={{ color: color.gfa300 }}>{p.label}:</span>
        <b style={{ color: color.gfa800 }}>{formatCurrency(p.cur)}</b>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: color.gfa300 }} />
        <span style={{ color: color.gfa300 }}>{p.prevLabel} (prior):</span>
        <b style={{ color: color.gfa800 }}>{formatCurrency(p.prev)}</b>
      </div>
    </div>
  );
}

const RAMP = [color.gfa800, color.gfa500, color.gfa300, color.gfa200, color.gfa100];

// Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡ Reports tab Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡

type ReportView = "overview" | "products";

type HistoricalReport = {
  monthly_sales: Array<{
    year_month: string;
    net_sales: number;
    quantity: number;
    gross_profit: number;
  }>;
  sales_summary?: {
    net_sales: number;
    gross_profit: number;
    quantity: number;
    records: number;
    earliest_date: string;
    latest_date: string;
  };
};

function ReportsTab() {
  const today = useMemo(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }, []);
  const { orders } = useSalesStore();
  const ledger = useMemo(() => buildLedger(orders), [orders]);

  const [range, setRange] = useState<DateRange>("30D");
  const [selectedYear, setSelectedYear] = useState(2026);
  const [category, setCategory] = useState<Category | "">("");
  const [channel, setChannel] = useState<Channel | "">("");
  const [view, setView] = useState<ReportView>("overview");
  const [productSearch, setProductSearch] = useState("");
  const [historicalReport, setHistoricalReport] = useState<HistoricalReport | null>(null);

  useEffect(() => {
    let active = true;

    async function loadHistoricalReport() {
      const { data, error } = await supabase.rpc("get_admin_historical_report");

      if (error) {
        console.error("Unable to load Supabase historical report:", error);
        return;
      }

      if (active && data) {
        setHistoricalReport(data as HistoricalReport);
      }
    }

    void loadHistoricalReport();

    return () => {
      active = false;
    };
  }, []);

  const b = useMemo(() => boundsFor(range, today, selectedYear), [range, today, selectedYear]);
  const curBuckets = useMemo(() => bucketsFor(range, b.start, b.end), [range, b]);
  const prevBuckets = useMemo(() => bucketsFor(range, b.prevStart, b.prevEnd), [range, b]);

  const filtered = useMemo(() => ledger.filter((r) => (!category || r.category === category) && (!channel || r.channel === channel)), [ledger, category, channel]);
  // Four-year Total Sales history from Supabase.
  // These annual totals are overall historical figures, not category/channel-filtered totals.
  const salesHistory = useMemo(() => {
    const years = [2023, 2024, 2025, 2026];

    const monthly = MONTHS.map((month, index) => {
      const result: Record<string, string | number> = { month };

      for (const year of years) {
        result[`sales${year}`] = 0;
        result[`units${year}`] = 0;
      }

      for (const row of historicalReport?.monthly_sales ?? []) {
        const year = Number(row.year_month.slice(0, 4));
        const monthIndex = Number(row.year_month.slice(5, 7)) - 1;

        if (years.includes(year) && monthIndex === index) {
          result[`sales${year}`] =
            Number(result[`sales${year}`]) + Number(row.net_sales ?? 0);

          result[`units${year}`] =
            Number(result[`units${year}`]) + Number(row.quantity ?? 0);
        }
      }

      return result;
    });

    const annual = years.map((year) => ({
      year,
      revenue: monthly.reduce(
        (sum, row) => sum + Number(row[`sales${year}`] ?? 0),
        0
      ),
      units: monthly.reduce(
        (sum, row) => sum + Number(row[`units${year}`] ?? 0),
        0
      ),
    }));

    return { monthly, annual };
  }, [historicalReport]);

  const days = useMemo(() => byDay(filtered), [filtered]);
  const cur = useMemo(() => sumBuckets(days, curBuckets), [days, curBuckets]);
  const prev = useMemo(() => sumBuckets(days, prevBuckets), [days, prevBuckets]);
  const curT = useMemo(() => total(cur), [cur]);
  const prevT = useMemo(() => total(prev), [prev]);

  // All-time net sales are independent of the currently selected date/category/channel filters.
  // Fall back to the sum of monthly historical sales while retaining compatibility with the RPC summary.
  const allTimeSales = Number(
    historicalReport?.sales_summary?.net_sales ??
      salesHistory.annual.reduce((sum, item) => sum + item.revenue, 0)
  );

  const totalSalesCard = (
    <div style={{ marginBottom: 20 }}>
      <KPICard
        label="Total Sales"
        value={formatCurrency(allTimeSales)}
        caption={
          historicalReport
            ? "All-time historical net sales (2023–2026)"
            : "Loading historical sales from Supabase..."
        }
        icon={<IconMoney size={18} />}
        info="Total net sales from Supabase historical sales records. This figure is not changed by the date, category, or sales channel filters."
      />
    </div>
  );

  // Rows inside each period, for category / product breakdowns
  const curRows = useMemo(() => filtered.filter((r) => r.date >= dateKey(b.start) && r.date <= dateKey(b.end)), [filtered, b]);
  const prevRows = useMemo(() => filtered.filter((r) => r.date >= dateKey(b.prevStart) && r.date <= dateKey(b.prevEnd)), [filtered, b]);

  const trend: TrendPoint[] = cur.map((a, i) => ({ label: curBuckets[i].label, prevLabel: prevBuckets[i]?.label ?? "", cur: a.revenue, prev: prev[i]?.revenue ?? 0 }));

  // KPI definitions Î“Ã‡Ã¶ each metric knows how to compute itself from an Agg
  const metrics = [
    { key: "rev", label: "Revenue", icon: <IconMoney size={18} />, val: (a: Agg) => a.revenue, fmt: (n: number) => formatCurrencyCompact(n), info: "Units sold â”œÃ¹ selling price for the period, using the price tier for each sales channel (dealer, distributor, retail).", lowerIsBetter: false },
    { key: "units", label: "Units sold", icon: <IconInventory size={18} />, val: (a: Agg) => a.units, fmt: (n: number) => formatNumber(n), info: "Units invoiced in the period, before returns.", lowerIsBetter: false },
    { key: "profit", label: "Gross profit", icon: <IconReports size={18} />, val: (a: Agg) => a.revenue - a.cost, fmt: (n: number) => formatCurrencyCompact(n), info: "Revenue minus cost of goods sold (units â”œÃ¹ unit cost).", lowerIsBetter: false },
    { key: "margin", label: "Gross margin", icon: <IconTrendUp size={16} />, val: (a: Agg) => pct(a.revenue - a.cost, a.revenue), fmt: (n: number) => `${round1(n)}%`, info: "Gross profit â”œâ•– revenue.", lowerIsBetter: false },
    { key: "ret", label: "Return rate", icon: <IconShieldCheck size={18} />, val: (a: Agg) => pct(a.returns, a.units), fmt: (n: number) => `${round1(n)}%`, info: "Units returned or claimed under warranty â”œâ•– units sold. Lower is better.", lowerIsBetter: true },
    { key: "asp", label: "Avg selling price", icon: <IconMoney size={18} />, val: (a: Agg) => (a.units > 0 ? a.revenue / a.units : 0), fmt: (n: number) => formatCurrencyCompact(n), info: "Revenue â”œâ•– units sold.", lowerIsBetter: false },
  ];

  // Category breakdown (current period)
  const catRows = useMemo(() => {
    const m = new Map<string, { name: string; revenue: number; returns: number }>();
    for (const r of curRows) {
      const e = m.get(r.category) ?? { name: r.category, revenue: 0, returns: 0 };
      e.revenue += r.revenue;
      e.returns += r.returns;
      m.set(r.category, e);
    }
    return [...m.values()].sort((a, c) => c.revenue - a.revenue);
  }, [curRows]);

  // Product performance rows
  const productRows = useMemo(() => {
    const curMap = new Map<number, Agg>();
    const prevMap = new Map<number, number>();
    for (const r of curRows) {
      const a = curMap.get(r.productId) ?? zero();
      addTo(a, r);
      curMap.set(r.productId, a);
    }
    for (const r of prevRows) prevMap.set(r.productId, (prevMap.get(r.productId) ?? 0) + r.revenue);
    return PRODUCTS.filter((p) => !category || p.category === category)
      .map((p) => {
        const a = curMap.get(p.id) ?? zero();
        const pd = byDay(filtered.filter((r) => r.productId === p.id));
        const spark = sumBuckets(pd, curBuckets).map((x) => x.units);
        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          category: p.category,
          units: a.units,
          revenue: a.revenue,
          margin: round1(pct(a.revenue - a.cost, a.revenue)),
          returnRate: p.returnRate,
          growth: change(a.revenue, prevMap.get(p.id) ?? 0),
          spark,
        };
      })
      .filter((r) => r.units > 0);
  }, [curRows, prevRows, filtered, category, curBuckets]);

  const insights = useMemo(() => {
    const out: string[] = [];
    if (catRows.length > 0 && curT.revenue > 0) out.push(`${catRows[0].name} is the largest category, at ${Math.round(pct(catRows[0].revenue, curT.revenue))}% of revenue.`);
    const movers = productRows.filter((r) => r.growth !== undefined).sort((a, c) => (c.growth ?? 0) - (a.growth ?? 0));
    if (movers.length > 0 && (movers[0].growth ?? 0) > 0) out.push(`${movers[0].name} grew fastest: revenue is up ${movers[0].growth}% on the prior period.`);
    const worstReturns = [...productRows].sort((a, c) => c.returnRate - a.returnRate)[0];
    if (worstReturns && worstReturns.returnRate > 4) out.push(`${worstReturns.name} has the highest return rate (${worstReturns.returnRate}%), so it's worth a quality check with its supplier.`);
    return out;
  }, [catRows, curT, productRows]);

  const returnsDonut = catRows.map((c) => ({ name: c.name, value: Math.round(c.returns) })).filter((c) => c.value > 0);
  const returnsTotal = returnsDonut.reduce((s, c) => s + c.value, 0);
  const hasPriorYearData = range !== "YEAR" || selectedYear > 2024;
  const periodText = !hasPriorYearData
    ? `${formatDate(b.start)} - ${formatDate(b.end)}; no prior-year data available`
    : `${formatDate(b.start)} - ${formatDate(b.end)}, compared with ${formatDate(b.prevStart)} - ${formatDate(b.prevEnd)}`;

  const productColumns: Column<(typeof productRows)[number]>[] = [
    { key: "name", label: "Product", sortable: true, sortValue: (r) => r.name.toLowerCase(), render: (r) => (<div><div style={{ fontFamily: font.sans, fontSize: 13.5, fontWeight: 500, color: color.gfa800 }}>{r.name}</div><div style={{ fontSize: 11, color: color.gfa300 }}>{r.sku} â”¬â•– {r.category}</div></div>) },
    { key: "units", label: "Units", sortable: true, sortValue: (r) => r.units, render: (r) => formatNumber(r.units) },
    { key: "revenue", label: "Revenue", sortable: true, sortValue: (r) => r.revenue, render: (r) => <span style={{ fontFamily: font.serif, fontWeight: 700, color: color.gfa800 }}>{formatCurrency(r.revenue)}</span> },
    {
      key: "growth",
      label: "vs prior",
      sortable: true,
      sortValue: (r) => r.growth ?? -999,
      render: (r) =>
        r.growth === undefined ? (
          <span style={{ color: color.gfa200 }}>Î“Ã‡Ã¶</span>
        ) : (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 600, color: r.growth >= 0 ? color.statusGreen : color.statusRed }}>
            {r.growth >= 0 ? <IconTrendUp /> : <IconTrendDown />}
            {Math.abs(r.growth)}%
          </span>
        ),
    },
    { key: "margin", label: "Margin", sortable: true, sortValue: (r) => r.margin, render: (r) => `${r.margin}%` },
    {
      key: "returns",
      label: "Return rate",
      sortable: true,
      sortValue: (r) => r.returnRate,
      render: (r) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span>{r.returnRate}%</span>
          {r.returnRate > 4 && <Badge label="High returns" tone="red" />}
        </div>
      ),
    },
    { key: "trend", label: "Units trend", render: (r) => <Sparkline data={r.spark} width={90} height={24} /> },
  ];

  const shownProducts = productRows.filter((r) => !productSearch || r.name.toLowerCase().includes(productSearch.toLowerCase()) || r.sku.toLowerCase().includes(productSearch.toLowerCase()));

  const noData = curT.units === 0 && range !== "YEAR";

  return (
    <div>
      <Card style={{ marginBottom: 16, padding: "14px 16px" }}>
        <FilterBar>
          <SegmentedControl value={range} onChange={setRange} options={(["7D", "30D", "90D", "YTD", "YEAR"] as const).map((r) => ({ value: r, label: r }))} />
          {range === "YEAR" && <Select value={String(selectedYear)} onChange={(v) => setSelectedYear(Number(v))} options={[2023, 2024, 2025, 2026].map((year) => ({ value: String(year), label: String(year) }))} />}
          <Select value={category} onChange={(v) => setCategory(v as Category | "")} options={[{ value: "", label: "All Categories" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]} />
          <Select value={channel} onChange={(v) => setChannel(v as Channel | "")} options={[{ value: "", label: "All Sales Channels" }, ...CHANNELS.map((c) => ({ value: c, label: c }))]} />
          <div style={{ marginLeft: "auto" }}>
            <ExportButton what="report" />
          </div>
        </FilterBar>
        <div style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300 }}>
          <strong style={{ color: color.gfa800 }}>{RANGE_LABEL[range]}</strong> â”¬â•– {periodText} â”¬â•– figures in Î“Ã©â–’
        </div>
      </Card>



      <div style={{ marginBottom: 18 }}>
        <Tabs tabs={[{ id: "overview", label: "Overview" }, { id: "products", label: "Product Performance", count: productRows.length }]} active={view} onChange={setView} />
      </div>

      {noData && view === "products" ? (
        <Card><EmptyState icon={<IconReports size={28} />} message="No sales in this period for the selected filters." /></Card>
      ) : view === "overview" && noData ? (
        <div>
          {totalSalesCard}
          <Card><EmptyState icon={<IconReports size={28} />} message="No sales in this period for the selected filters." /></Card>
        </div>
      ) : view === "overview" ? (
        <div>
          {totalSalesCard}
          <div className="grid-kpi" style={{ display: "grid", gap: 16, marginBottom: 20 }}>
            {metrics.map((m) => {
              const c = m.val(curT);
              const p = m.val(prevT);
              return (
                <KPICard
                  key={m.key}
                  label={m.label}
                  value={m.fmt(c)}
                  deltaPct={hasPriorYearData ? change(c, p) : undefined}
                  caption={hasPriorYearData ? `vs ${m.fmt(p)} prior` : "No prior-year data available"}
                  icon={m.icon}
                  info={m.info}
                  lowerIsBetter={m.lowerIsBetter}
                  spark={cur.map((a) => m.val(a))}
                />
              );
            })}
          </div>

          {range === "YEAR" && (
            <div style={{ marginBottom: 20 }}>
              <Card padded={false}>
                <div style={{ padding: "20px 20px 12px" }}>
                  <CardHeader
                    title="Total Sales Summary"
                    subtitle="Annual revenue and units sold from Supabase historical sales records (2023â€“2026)"
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, padding: "0 20px 20px" }}>
                  {salesHistory.annual.map((item) => (
                    <div key={item.year} style={{ padding: 16, border: `1px solid ${color.gfa100}`, borderRadius: 8, background: color.gfa50 }}>
                      <div style={{ fontFamily: font.sans, fontSize: 13, color: color.gfa500 }}>{item.year} Total Sales</div>
                      <div style={{ fontFamily: font.serif, fontSize: 23, fontWeight: 700, color: color.gfa800, marginTop: 6 }}>{formatCurrency(item.revenue)}</div>
                      <div style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa500, marginTop: 5 }}>{formatNumber(item.units)} units sold</div>
                    </div>
                  ))}
                </div>

                <div style={{ padding: "0 20px 20px" }}>
                  <CardHeader title="Monthly Sales Breakdown" subtitle="Monthly revenue comparison in Philippine pesos (Î“Ã©â–’)" />
                  <div style={{ overflowX: "auto", marginTop: 12 }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: font.sans, fontSize: 12, textAlign: "right" }}>
                      <thead>
                        <tr style={{ background: color.gfa50, color: color.gfa800 }}>
                          <th style={{ padding: "11px 12px", textAlign: "left" }}>Month</th>
                          <th style={{ padding: "11px 12px" }}>2023</th>
                          <th style={{ padding: "11px 12px" }}>2024</th>
                          <th style={{ padding: "11px 12px" }}>2025</th>
                          <th style={{ padding: "11px 12px" }}>2026</th>
                        </tr>
                      </thead>
                      <tbody>
                        {salesHistory.monthly.map((row) => (
                          <tr key={String(row.month)} style={{ borderBottom: `1px solid ${color.gfa100}`, color: color.gfa800 }}>
                            <td style={{ padding: "10px 12px", textAlign: "left", fontWeight: 600 }}>{row.month}</td>
                            <td style={{ padding: "10px 12px" }}>{formatCurrency(Number(row.sales2023))}</td>
                            <td style={{ padding: "10px 12px" }}>{formatCurrency(Number(row.sales2024))}</td>
                            <td style={{ padding: "10px 12px" }}>{formatCurrency(Number(row.sales2025))}</td>
                            <td style={{ padding: "10px 12px" }}>{formatCurrency(Number(row.sales2026))}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr style={{ background: color.gfa50, fontWeight: 700, color: color.gfa800 }}>
                          <td style={{ padding: "12px", textAlign: "left" }}>Annual Total</td>
                          {salesHistory.annual.map((item) => (
                            <td key={item.year} style={{ padding: "12px" }}>{formatCurrency(item.revenue)}</td>
                          ))}
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                <div style={{ padding: "0 20px 20px" }}>
                  <CardHeader title="Four-Year Sales Comparison" subtitle="Monthly net sales revenue for 2023, 2024, 2025, and 2026" />
                  <div style={{ height: 300, marginTop: 12 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={salesHistory.monthly} margin={{ top: 8, right: 12, left: 8, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} vertical={false} />
                        <XAxis dataKey="month" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
                        <YAxis tickFormatter={(value: number) => formatCurrencyCompact(value)} tick={chartTheme.axisTick} axisLine={false} tickLine={false} width={65} />
                        <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} contentStyle={chartTheme.tooltipContentStyle} />
                        <Legend wrapperStyle={chartTheme.legendStyle} />
                        <Bar dataKey="sales2023" name="2023" fill={color.gfa200} radius={[3, 3, 0, 0]} />
                        <Bar dataKey="sales2024" name="2024" fill={color.gfa300} radius={[3, 3, 0, 0]} />
                        <Bar dataKey="sales2025" name="2025" fill={color.gfa500} radius={[3, 3, 0, 0]} />
                        <Bar dataKey="sales2026" name="2026" fill={color.gfa800} radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </Card>
            </div>
          )}

          <div className="charts-row" style={{ display: "grid", gap: 16, marginBottom: 16 }}>
            <Card padded={false}>
              <div style={{ padding: "20px 20px 0" }}>
                <CardHeader title="Revenue trend" subtitle={`${range === "YTD" ? "Monthly" : range === "90D" ? "Every 9 days" : "Daily"} revenue in Î“Ã©â–’, this period vs prior period`} action={<ExportButton what="revenue trend" />} />
              </div>
              <div style={{ padding: "0 20px 20px", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} vertical={false} />
                    <XAxis dataKey="label" tick={chartTheme.axisTick} axisLine={false} tickLine={false} interval={range === "30D" ? 4 : 0} />
                    <YAxis tickFormatter={(v: number) => formatCurrencyCompact(v)} tick={chartTheme.axisTick} axisLine={false} tickLine={false} width={56} />
                    <Tooltip content={<TrendTooltip />} />
                    <Legend wrapperStyle={chartTheme.legendStyle} formatter={(v: string) => (v === "cur" ? "This period" : "Prior period")} />
                    <Line type="monotone" dataKey="cur" name="cur" stroke={color.gfa800} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                    <Line type="monotone" dataKey="prev" name="prev" stroke={color.gfa300} strokeWidth={1.8} strokeDasharray="4 3" dot={false} activeDot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card padded={false}>
              <div style={{ padding: "20px 20px 0" }}>
                <CardHeader title="Returns by category" subtitle="Units returned or claimed under warranty" action={<InfoTooltip text="Returned units = units sold â”œÃ¹ each product's return rate. Shows where quality problems concentrate." />} />
              </div>
              <div style={{ padding: "0 20px 20px" }}>
                {returnsDonut.length === 0 ? (
                  <EmptyState message="No returns in this period." />
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 150, height: 150, flexShrink: 0, position: "relative" }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={returnsDonut} dataKey="value" innerRadius={44} outerRadius={70} strokeWidth={2} stroke={color.white}>
                            {returnsDonut.map((_, i) => (
                              <Cell key={i} fill={RAMP[i % RAMP.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={chartTheme.tooltipContentStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                        <span style={{ fontFamily: font.serif, fontSize: 20, fontWeight: 700, color: color.gfa800, lineHeight: 1 }}>{formatNumber(returnsTotal)}</span>
                        <span style={{ fontFamily: font.sans, fontSize: 10, color: color.gfa300 }}>units</span>
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 7 }}>
                      {returnsDonut.map((d, i) => (
                        <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 10, height: 10, borderRadius: 2, background: RAMP[i % RAMP.length], flexShrink: 0 }} />
                          <span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa800, flex: 1 }}>{d.name}</span>
                          <span style={{ fontFamily: font.serif, fontSize: 13, fontWeight: 600, color: color.gfa800 }}>{d.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="charts-row" style={{ display: "grid", gap: 16 }}>
            <Card padded={false}>
              <div style={{ padding: "20px 20px 0" }}>
                <CardHeader title="Revenue by category" subtitle={`Î“Ã©â–’, ${RANGE_LABEL[range].toLowerCase()}`} action={<ExportButton what="category breakdown" />} />
              </div>
              <div style={{ padding: "0 20px 20px", height: Math.max(180, catRows.length * 46 + 30) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={catRows} layout="vertical" margin={{ top: 0, right: 64, left: 0, bottom: 0 }} barSize={20}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" width={130} tick={{ ...chartTheme.axisTick, fill: color.gfa800 }} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={chartTheme.tooltipContentStyle} />
                    <Bar dataKey="revenue" name="Revenue" radius={[0, 4, 4, 0]}>
                      {catRows.map((_, i) => (
                        <Cell key={i} fill={RAMP[i % RAMP.length]} />
                      ))}
                      <LabelList dataKey="revenue" position="right" formatter={(v) => formatCurrencyCompact(Number(v))} style={{ fontFamily: font.sans, fontSize: 11, fill: color.gfa800 }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <CardHeader title="What stands out" subtitle="Generated from the filters above" />
              {insights.length === 0 ? (
                <EmptyState message="Not enough data for insights." />
              ) : (
                <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                  {insights.map((t) => (
                    <li key={t} style={{ fontFamily: font.sans, fontSize: 13, color: color.ink, lineHeight: 1.6 }}>{t}</li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <CardHeader
            title="Product performance"
            subtitle={`Units, revenue, margin and returns per product, ${RANGE_LABEL[range].toLowerCase()}. Click a column to sort.`}
            action={<ExportButton what="product performance" />}
          />
          <FilterBar>
            <SearchInput value={productSearch} onChange={setProductSearch} placeholder="Search products or SKUsÎ“Ã‡Âª" />
            <span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300, display: "inline-flex", alignItems: "center", gap: 6 }}>
              Margin = (revenue Î“ÃªÃ† cost) â”œâ•– revenue <InfoTooltip text="'vs prior' compares each product's revenue with the same-length prior period. Products with a return rate above 4% are flagged." />
            </span>
          </FilterBar>
          <Table columns={productColumns} rows={shownProducts} pageSize={8} emptyMessage="No products match your search." />
        </Card>
      )}
    </div>
  );
}

// Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡ Module root Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡Î“Ã¶Ã‡

type TopTab = "reports" | "admin";

export default function Reports({ user }: { user?: { name: string; email: string; role: string } }) {
  const role: AdminRole = user?.role === "Admin" || user?.role === "Manager" || user?.role === "Staff"
  ? user.role
  : "Staff";
  const isAdmin = role === "Admin";
  const [tab, setTab] = useState<TopTab>("reports");
  const current = { name: user?.name ?? "Juliet Samaru", email: user?.email ?? "julietsamaru@gmail.com", role };

  return (
    <div>
      <PageHeader
        title="Reports & Administration"
        description={tab === "reports" ? "Sales performance, margins and returns Î“Ã‡Ã¶ change the filters and everything recalculates." : "Users, roles, audit trail and system settings."}
      />
      {isAdmin && (
        <div style={{ marginBottom: 20 }}>
          <Tabs tabs={[{ id: "reports", label: "Reports" }, { id: "admin", label: "Administration" }]} active={tab} onChange={setTab} />
        </div>
      )}
      {/* Both tabs stay mounted so filters, users and audit entries persist for the session. */}
      <div style={{ display: tab === "reports" || !isAdmin ? "block" : "none" }}>
        <ReportsTab />
      </div>
      {isAdmin && (
        <div style={{ display: tab === "admin" ? "block" : "none" }}>
          <AdministrationTab appName="Home Appliances" currentUser={current} initialUsers={ADMIN_USERS} initialAudit={AUDIT_SEED} notificationOptions={NOTIFICATION_OPTIONS} />
        </div>
      )}
    </div>
  );
}
