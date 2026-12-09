import { useMemo, useState, type FormEvent } from "react";
import { color, font, type StatusTone } from "./design-system/tokens";
import { formatCurrency, formatNumber } from "./design-system/format";
import { Card, PageHeader, Badge, Button, Tabs, ExportButton } from "./design-system/primitives";
import { Table, type Column, SearchInput, FilterBar, FilterChip } from "./design-system/table";
import { Modal, Drawer } from "./design-system/overlay";
import { Select, TextInput, NumberInput, Textarea, Label } from "./design-system/inputs";
import { IconPlus, IconSerial } from "./design-system/icons";
import { useToast } from "./design-system/toast";

// ─── Types (base fields would map onto a shared `products`/`inventory`
// table later; serialStart/serialEnd/dimensions/weight/zone/bin are the
// Home Appliances-specific attributes called out in §5.2 & §7) ────────────

type Status = "In Stock" | "Low Stock" | "Out of Stock";
type Category = "Kitchen" | "Laundry & Cleaning" | "Cooling & Air Care" | "Small Appliances" | "Personal Care";
type Zone = "Zone A" | "Zone B" | "Zone C" | "Zone D" | "Zone E";
type MoveType = "Received" | "Sold" | "Adjusted" | "Returned" | "Damaged";

interface StockMove {
  id: number;
  type: MoveType;
  qty: number;
  date: string;
  user: string;
  note: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  model: string;
  category: Category;
  serialStart: string;
  serialEnd: string;
  zone: Zone;
  bin: string;
  qty: number;
  reorderLevel: number;
  dimensions: string;
  weight: string;
  status: Status;
  supplier: string;
  unitCost: number;
  retailPrice?: number;
  history: StockMove[];
}

// ─── Seed data ─────────────────────────────────────────────────────────

const HISTORY_BASE: StockMove[][] = [
  [
    { id: 1, type: "Received", qty: 200, date: "2026-08-14 09:12", user: "David Osei", note: "PO-4312 — CoolTech Suppliers" },
    { id: 2, type: "Sold", qty: 42, date: "2026-08-19 14:31", user: "Maria Santos", note: "ORD-28441 to 28483" },
    { id: 3, type: "Sold", qty: 31, date: "2026-08-25 11:04", user: "Maria Santos", note: "ORD-28680 to 28711" },
    { id: 4, type: "Adjusted", qty: -3, date: "2026-09-01 08:55", user: "David Osei", note: "Physical recount — 3 units unaccounted" },
    { id: 5, type: "Sold", qty: 22, date: "2026-09-06 16:20", user: "Priya Nair", note: "ORD-28798 to 28820" },
  ],
  [
    { id: 1, type: "Received", qty: 350, date: "2026-07-22 10:05", user: "David Osei", note: "PO-4280 — Reliable Wholesale" },
    { id: 2, type: "Sold", qty: 90, date: "2026-07-30 13:44", user: "Maria Santos", note: "ORD-28001 to 28091" },
    { id: 3, type: "Returned", qty: 4, date: "2026-08-04 09:15", user: "James Park", note: "Defective door seal — WC-1098" },
    { id: 4, type: "Sold", qty: 120, date: "2026-08-18 15:30", user: "Priya Nair", note: "ORD-28310 to 28430" },
    { id: 5, type: "Damaged", qty: 2, date: "2026-09-02 11:00", user: "David Osei", note: "Forklift incident — bin B-14" },
  ],
  [
    { id: 1, type: "Received", qty: 120, date: "2026-08-01 08:30", user: "David Osei", note: "PO-4298 — ArcticAir Ltd" },
    { id: 2, type: "Sold", qty: 55, date: "2026-08-12 12:10", user: "Maria Santos", note: "ORD-28200 to 28255" },
    { id: 3, type: "Sold", qty: 43, date: "2026-08-28 14:50", user: "Priya Nair", note: "ORD-28640 to 28683" },
    { id: 4, type: "Received", qty: 80, date: "2026-09-03 09:00", user: "David Osei", note: "PO-4388 — ArcticAir Ltd" },
  ],
  [
    { id: 1, type: "Received", qty: 500, date: "2026-07-10 07:55", user: "David Osei", note: "PO-4244 — NovaTech Manufacturing" },
    { id: 2, type: "Sold", qty: 210, date: "2026-07-25 15:00", user: "Maria Santos", note: "ORD-27800 to 28010" },
    { id: 3, type: "Sold", qty: 188, date: "2026-08-14 13:22", user: "Priya Nair", note: "ORD-28280 to 28468" },
    { id: 4, type: "Adjusted", qty: -5, date: "2026-08-31 10:00", user: "David Osei", note: "Recount variance" },
  ],
  [
    { id: 1, type: "Received", qty: 300, date: "2026-08-05 09:40", user: "David Osei", note: "PO-4302 — PureTech Co." },
    { id: 2, type: "Sold", qty: 82, date: "2026-08-16 11:55", user: "Maria Santos", note: "ORD-28340 to 28422" },
    { id: 3, type: "Returned", qty: 6, date: "2026-08-22 14:00", user: "James Park", note: "Filter compatibility issue" },
    { id: 4, type: "Sold", qty: 95, date: "2026-09-01 10:30", user: "Priya Nair", note: "ORD-28700 to 28795" },
  ],
  [
    { id: 1, type: "Received", qty: 400, date: "2026-06-18 08:00", user: "David Osei", note: "PO-4201 — ElectroHome Supply" },
    { id: 2, type: "Sold", qty: 180, date: "2026-07-01 14:20", user: "Maria Santos", note: "ORD-27500 to 27680" },
    { id: 3, type: "Sold", qty: 150, date: "2026-07-22 09:45", user: "Priya Nair", note: "ORD-27700 to 27850" },
    { id: 4, type: "Sold", qty: 62, date: "2026-08-10 11:30", user: "Maria Santos", note: "ORD-28140 to 28202" },
  ],
  [
    { id: 1, type: "Received", qty: 250, date: "2026-07-28 10:15", user: "David Osei", note: "PO-4288 — VoltBrand Ltd" },
    { id: 2, type: "Sold", qty: 110, date: "2026-08-08 13:00", user: "Maria Santos", note: "ORD-28100 to 28210" },
    { id: 3, type: "Damaged", qty: 3, date: "2026-08-20 08:30", user: "David Osei", note: "Water damage in Zone D" },
    { id: 4, type: "Sold", qty: 88, date: "2026-09-04 15:45", user: "Priya Nair", note: "ORD-28820 to 28908" },
  ],
  [
    { id: 1, type: "Received", qty: 180, date: "2026-08-10 09:00", user: "David Osei", note: "PO-4314 — CoolTech Suppliers" },
    { id: 2, type: "Sold", qty: 78, date: "2026-08-20 12:40", user: "Maria Santos", note: "ORD-28480 to 28558" },
    { id: 3, type: "Sold", qty: 60, date: "2026-09-05 10:00", user: "Priya Nair", note: "ORD-28840 to 28900" },
    { id: 4, type: "Returned", qty: 2, date: "2026-09-07 14:00", user: "James Park", note: "Incorrect model shipped" },
  ],
  [
    { id: 1, type: "Received", qty: 600, date: "2026-07-05 07:30", user: "David Osei", note: "PO-4230 — Reliable Wholesale" },
    { id: 2, type: "Sold", qty: 244, date: "2026-07-18 15:10", user: "Maria Santos", note: "ORD-27580 to 27824" },
    { id: 3, type: "Sold", qty: 198, date: "2026-08-06 13:30", user: "Priya Nair", note: "ORD-28060 to 28258" },
    { id: 4, type: "Sold", qty: 110, date: "2026-08-29 11:20", user: "Maria Santos", note: "ORD-28660 to 28770" },
  ],
  [
    { id: 1, type: "Received", qty: 80, date: "2026-08-25 10:30", user: "David Osei", note: "PO-4360 — ArcticAir Ltd" },
    { id: 2, type: "Sold", qty: 35, date: "2026-08-30 14:00", user: "Maria Santos", note: "ORD-28720 to 28755" },
    { id: 3, type: "Sold", qty: 33, date: "2026-09-08 09:30", user: "Priya Nair", note: "ORD-28920 to 28953" },
  ],
  [
    { id: 1, type: "Received", qty: 200, date: "2026-08-12 09:00", user: "David Osei", note: "PO-4320 — PureTech Co." },
    { id: 2, type: "Sold", qty: 88, date: "2026-08-22 12:00", user: "Maria Santos", note: "ORD-28550 to 28638" },
    { id: 3, type: "Damaged", qty: 1, date: "2026-09-01 09:00", user: "David Osei", note: "Packaging damage on arrival" },
    { id: 4, type: "Sold", qty: 68, date: "2026-09-07 15:00", user: "Priya Nair", note: "ORD-28900 to 28968" },
  ],
  [
    { id: 1, type: "Received", qty: 150, date: "2026-07-30 08:45", user: "David Osei", note: "PO-4292 — ElectroHome Supply" },
    { id: 2, type: "Sold", qty: 72, date: "2026-08-10 13:15", user: "Maria Santos", note: "ORD-28145 to 28217" },
    { id: 3, type: "Sold", qty: 60, date: "2026-08-28 11:30", user: "Priya Nair", note: "ORD-28640 to 28700" },
    { id: 4, type: "Returned", qty: 3, date: "2026-09-02 10:00", user: "James Park", note: "Cosmetic scratches — returned by dealer" },
  ],
];

const RAW_PRODUCTS: Omit<Product, "status">[] = [
  { id: 1, name: "ArcticPro 500L Refrigerator", sku: "GFA-K-R500", model: "AP-R500-SS", category: "Kitchen", serialStart: "SN-2024-8800", serialEnd: "SN-2024-9001", zone: "Zone A", bin: "A-04", qty: 102, reorderLevel: 120, dimensions: "178×90×70 cm", weight: "88 kg", supplier: "CoolTech Suppliers", unitCost: 32_800, history: HISTORY_BASE[0] },
  { id: 2, name: "FreshWave 9kg Front-Load Washer", sku: "GFA-L-W9FL", model: "FW-W9-WH", category: "Laundry & Cleaning", serialStart: "SN-2024-5100", serialEnd: "SN-2024-5450", zone: "Zone B", bin: "B-14", qty: 142, reorderLevel: 80, dimensions: "85×60×58 cm", weight: "68 kg", supplier: "Reliable Wholesale", unitCost: 18_500, history: HISTORY_BASE[1] },
  { id: 3, name: "ClearAir 24000 BTU Inverter AC", sku: "GFA-C-AC24", model: "CA-AC24-IN", category: "Cooling & Air Care", serialStart: "SN-2024-1100", serialEnd: "SN-2024-1282", zone: "Zone A", bin: "A-11", qty: 102, reorderLevel: 60, dimensions: "98×35×22 cm", weight: "34 kg", supplier: "ArcticAir Ltd", unitCost: 28_900, history: HISTORY_BASE[2] },
  { id: 4, name: "NovaCook Pro Induction Hob", sku: "GFA-K-IH3", model: "NC-IH3-BK", category: "Kitchen", serialStart: "SN-2024-2200", serialEnd: "SN-2024-2702", zone: "Zone C", bin: "C-02", qty: 97, reorderLevel: 100, dimensions: "72×42×8 cm", weight: "6.5 kg", supplier: "NovaTech Manufacturing", unitCost: 5_800, history: HISTORY_BASE[3] },
  { id: 5, name: "SlimFlow 360° Air Purifier", sku: "GFA-C-AP360", model: "SF-AP360-WH", category: "Cooling & Air Care", serialStart: "SN-2024-3300", serialEnd: "SN-2024-3629", zone: "Zone B", bin: "B-08", qty: 129, reorderLevel: 80, dimensions: "30×30×62 cm", weight: "7 kg", supplier: "PureTech Co.", unitCost: 4_200, history: HISTORY_BASE[4] },
  { id: 6, name: "BrewMaster 1500W Rapid Kettle", sku: "GFA-S-K1500", model: "BM-K1500-BK", category: "Small Appliances", serialStart: "SN-2023-4400", serialEnd: "SN-2023-4800", zone: "Zone D", bin: "D-22", qty: 8, reorderLevel: 50, dimensions: "26×18×24 cm", weight: "1.4 kg", supplier: "ElectroHome Supply", unitCost: 780, history: HISTORY_BASE[5] },
  { id: 7, name: "VoltBlend Pro 2L Blender", sku: "GFA-S-BL2P", model: "VB-BL2-SL", category: "Small Appliances", serialStart: "SN-2024-6100", serialEnd: "SN-2024-6349", zone: "Zone D", bin: "D-07", qty: 49, reorderLevel: 60, dimensions: "22×18×42 cm", weight: "3.2 kg", supplier: "VoltBrand Ltd", unitCost: 2_100, history: HISTORY_BASE[6] },
  { id: 8, name: "IceCraft 650L Chest Freezer", sku: "GFA-K-CF650", model: "IC-CF650-GR", category: "Kitchen", serialStart: "SN-2024-7700", serialEnd: "SN-2024-7880", zone: "Zone A", bin: "A-18", qty: 42, reorderLevel: 30, dimensions: "168×75×85 cm", weight: "74 kg", supplier: "CoolTech Suppliers", unitCost: 22_400, history: HISTORY_BASE[7] },
  { id: 9, name: "DryBreeze 8kg Heat Pump Dryer", sku: "GFA-L-D8HP", model: "DB-D8-WH", category: "Laundry & Cleaning", serialStart: "SN-2024-9100", serialEnd: "SN-2024-9548", zone: "Zone B", bin: "B-20", qty: 48, reorderLevel: 40, dimensions: "85×60×62 cm", weight: "52 kg", supplier: "Reliable Wholesale", unitCost: 24_600, history: HISTORY_BASE[8] },
  { id: 10, name: "FrostPoint 18000 BTU Window AC", sku: "GFA-C-WA18", model: "FP-WA18-WH", category: "Cooling & Air Care", serialStart: "SN-2024-0400", serialEnd: "SN-2024-0412", zone: "Zone A", bin: "A-22", qty: 12, reorderLevel: 25, dimensions: "60×65×38 cm", weight: "28 kg", supplier: "ArcticAir Ltd", unitCost: 18_200, history: HISTORY_BASE[9] },
  { id: 11, name: "GlowSkin IPL Hair Removal Device", sku: "GFA-P-IPL1", model: "GS-IPL-WH", category: "Personal Care", serialStart: "SN-2024-1500", serialEnd: "SN-2024-1699", zone: "Zone E", bin: "E-03", qty: 43, reorderLevel: 40, dimensions: "24×8×6 cm", weight: "0.6 kg", supplier: "PureTech Co.", unitCost: 3_400, history: HISTORY_BASE[10] },
  { id: 12, name: "AquaWash 6kg Twin Tub Washer", sku: "GFA-L-W6TT", model: "AW-W6-WH", category: "Laundry & Cleaning", serialStart: "SN-2024-3900", serialEnd: "SN-2024-4050", zone: "Zone B", bin: "B-30", qty: 15, reorderLevel: 30, dimensions: "74×43×80 cm", weight: "36 kg", supplier: "ElectroHome Supply", unitCost: 6_800, history: HISTORY_BASE[11] },
  { id: 13, name: "CycloneVac 2200W Bagless Vacuum Cleaner", sku: "GFA-L-VC22", model: "CV-VC22-BL", category: "Laundry & Cleaning", serialStart: "SN-2026-5100", serialEnd: "SN-2026-5157", zone: "Zone B", bin: "B-34", qty: 58, reorderLevel: 25, dimensions: "42×28×32 cm", weight: "6.2 kg", supplier: "Reliable Wholesale", unitCost: 4_100, retailPrice: 6_490, history: [] },
  { id: 14, name: "SilkAir 2200W Ionic Hair Dryer", sku: "GFA-P-HD22", model: "SA-HD22-BL", category: "Personal Care", serialStart: "SN-2026-6200", serialEnd: "SN-2026-6289", zone: "Zone E", bin: "E-08", qty: 90, reorderLevel: 35, dimensions: "28×10×24 cm", weight: "0.8 kg", supplier: "PureTech Co.", unitCost: 1_400, retailPrice: 2_190, history: [] },
  { id: 15, name: "ChefMate 25L Digital Microwave Oven", sku: "GFA-K-MW25", model: "CM-MW25-BK", category: "Kitchen", serialStart: "SN-2026-7300", serialEnd: "SN-2026-7333", zone: "Zone C", bin: "C-09", qty: 34, reorderLevel: 20, dimensions: "48×39×29 cm", weight: "13.5 kg", supplier: "NovaTech Manufacturing", unitCost: 5_000, retailPrice: 7_490, history: [] },
];

function deriveStatus(qty: number, reorder: number): Status {
  if (qty === 0) return "Out of Stock";
  if (qty < reorder) return "Low Stock";
  return "In Stock";
}

const PRODUCTS: Product[] = RAW_PRODUCTS.map((p) => ({ ...p, status: deriveStatus(p.qty, p.reorderLevel) }));

const ZONES: Zone[] = ["Zone A", "Zone B", "Zone C", "Zone D", "Zone E"];
const CATEGORIES: Category[] = ["Kitchen", "Laundry & Cleaning", "Cooling & Air Care", "Small Appliances", "Personal Care"];
const STATUSES: Status[] = ["In Stock", "Low Stock", "Out of Stock"];
const ADJUST_REASONS = ["Sold", "Returned", "Damaged", "Recount", "Transfer"];

function statusTone(s: Status): StatusTone {
  if (s === "In Stock") return "green";
  if (s === "Low Stock") return "amber";
  return "red";
}

function moveTone(t: MoveType): StatusTone {
  if (t === "Received") return "green";
  if (t === "Damaged") return "red";
  if (t === "Adjusted" || t === "Returned") return "amber";
  return "neutral";
}

// ─── Product drawer (Details / Stock History / Adjust Qty) ────────────────

function ProductDrawer({
  product,
  onClose,
  onAdjust,
}: {
  product: Product;
  onClose: () => void;
  onAdjust: (id: number, delta: number, reason: string, note: string) => void;
}) {
  const [tab, setTab] = useState<"details" | "history" | "adjust">("details");
  const [adjustQty, setAdjustQty] = useState(0);
  const [adjustReason, setAdjustReason] = useState(ADJUST_REASONS[0]);
  const [adjustNote, setAdjustNote] = useState("");
  const [adjustDir, setAdjustDir] = useState<"add" | "remove">("remove");
  const toast = useToast();

  function submitAdjust() {
    if (!adjustQty || adjustQty <= 0) return;
    const delta = adjustDir === "add" ? adjustQty : -adjustQty;
    onAdjust(product.id, delta, adjustReason, adjustNote);
    toast(delta > 0 ? "✓ Stock received" : "✓ Stock adjusted");
    setAdjustQty(0);
    setAdjustNote("");
    setTab("history");
  }

  return (
    <Drawer title={product.name} subtitle={`${product.sku} · ${product.model}`} onClose={onClose} width={480}>
      <div style={{ marginBottom: 16 }}>
        <Badge label={product.status} tone={statusTone(product.status)} />
      </div>
      <Tabs
        tabs={[
          { id: "details", label: "Details" },
          { id: "history", label: "Stock History" },
          { id: "adjust", label: "Adjust Qty" },
        ]}
        active={tab}
        onChange={setTab}
      />

      <div style={{ marginTop: 18 }}>
        {tab === "details" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
              {[
                { label: "On Hand", value: formatNumber(product.qty) },
                { label: "Reorder Level", value: formatNumber(product.reorderLevel) },
                { label: "Unit Cost", value: formatCurrency(product.unitCost) },
              ].map((k) => (
                <div key={k.label} style={{ background: color.gfa50, borderRadius: 8, padding: "12px 14px", border: `1px solid ${color.gfa100}` }}>
                  <div style={{ fontFamily: font.serif, fontSize: 19, fontWeight: 700, color: color.gfa800, lineHeight: 1 }}>{k.value}</div>
                  <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300, marginTop: 3 }}>{k.label}</div>
                </div>
              ))}
            </div>

            {[
              ["Category", product.category],
              ["SKU", product.sku],
              ["Model Number", product.model],
              ["Warehouse Zone", product.zone],
              ["Bin Location", product.bin],
              ["Serial Range", `${product.serialStart} → ${product.serialEnd}`],
              ["Dimensions", product.dimensions],
              ["Weight", product.weight],
              ["Supplier", product.supplier],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${color.gfa50}` }}>
                <span style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa300, minWidth: 120, flexShrink: 0 }}>{k}</span>
                <span style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa800, textAlign: "right" }}>{v}</span>
              </div>
            ))}

            <div style={{ marginTop: 16, background: color.gfa50, borderRadius: 8, padding: "12px 14px", border: `1px solid ${color.gfa100}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: color.gfa800, marginBottom: 8 }}>
                <IconSerial size={14} /> Serial Numbers (first 8)
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {Array.from({ length: 8 }, (_, i) => {
                  const base = parseInt(product.serialStart.split("-")[2] ?? "0") + i;
                  return `SN-2024-${base}`;
                }).map((sn) => (
                  <span key={sn} style={{ fontFamily: font.sans, fontSize: 11, background: color.white, border: `1px solid ${color.gfa100}`, borderRadius: 4, padding: "2px 7px", color: color.gfa800 }}>
                    {sn}
                  </span>
                ))}
              </div>
              <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300, marginTop: 8 }}>
                Full range: {product.serialStart} → {product.serialEnd}
              </div>
            </div>
          </div>
        )}

        {tab === "history" && (
          <div>
            <div style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300, marginBottom: 14 }}>{product.history.length} movement records for this SKU</div>
            <div style={{ position: "relative", paddingLeft: 20 }}>
              <div style={{ position: "absolute", left: 7, top: 8, bottom: 8, width: 1, background: color.gfa100 }} />
              {[...product.history].reverse().map((m, i, arr) => (
                <div key={m.id} style={{ position: "relative", marginBottom: i < arr.length - 1 ? 16 : 0 }}>
                  <div style={{ position: "absolute", left: -16, top: 3, width: 9, height: 9, borderRadius: "50%", background: color.white, border: `2px solid ${color.gfa500}` }} />
                  <div style={{ background: color.gfa50, borderRadius: 8, padding: "10px 12px", border: `1px solid ${color.gfa100}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <Badge label={m.type} tone={moveTone(m.type)} />
                      <span style={{ fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: color.gfa800 }}>
                        {m.qty > 0 ? "+" : ""}
                        {m.qty} units
                      </span>
                    </div>
                    <p style={{ fontFamily: font.sans, fontSize: 12, color: "#444", margin: 0, lineHeight: 1.5 }}>{m.note}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                      <span style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{m.user}</span>
                      <span style={{ color: color.gfa100 }}>·</span>
                      <span style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa200 }}>{m.date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "adjust" && (
          <div>
            <p style={{ fontFamily: font.sans, fontSize: 13, color: color.gfa300, marginBottom: 18, lineHeight: 1.6 }}>
              Adjust the quantity on hand for <strong style={{ color: color.gfa800 }}>{product.name}</strong>. Current stock: <strong style={{ color: color.gfa800 }}>{product.qty} units</strong>.
            </p>
            <div style={{ marginBottom: 14 }}>
              <Label>Direction</Label>
              <div style={{ display: "flex", borderRadius: 8, overflow: "hidden", border: `1px solid ${color.gfa100}` }}>
                {(["add", "remove"] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setAdjustDir(d)}
                    style={{
                      flex: 1,
                      fontFamily: font.sans,
                      fontSize: 13,
                      fontWeight: adjustDir === d ? 600 : 400,
                      padding: 8,
                      background: adjustDir === d ? color.gfa500 : color.white,
                      color: adjustDir === d ? color.white : color.gfa300,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    {d === "add" ? "+ Add units" : "− Remove units"}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <Label htmlFor="adj-qty">Quantity</Label>
              <NumberInput id="adj-qty" value={adjustQty} onChange={setAdjustQty} min={1} placeholder="e.g. 20" />
            </div>
            <div style={{ marginBottom: 14 }}>
              <Label htmlFor="adj-reason">Reason</Label>
              <Select id="adj-reason" value={adjustReason} onChange={setAdjustReason} options={ADJUST_REASONS.map((r) => ({ value: r, label: r }))} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <Label htmlFor="adj-note">Notes (optional)</Label>
              <Textarea id="adj-note" value={adjustNote} onChange={setAdjustNote} rows={3} placeholder="Reference number, PO, or context…" />
            </div>
            <Button onClick={submitAdjust} disabled={!adjustQty || adjustQty <= 0}>
              Confirm Adjustment
            </Button>
          </div>
        )}
      </div>
    </Drawer>
  );
}

// ─── Add / Receive Stock modal ─────────────────────────────────────────

function AddStockModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (data: { productId: number; qty: number; zone: Zone; bin: string; serialStart: string; serialEnd: string; supplierRef: string }) => void;
}) {
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const [qty, setQty] = useState(0);
  const [zone, setZone] = useState<Zone>("Zone A");
  const [bin, setBin] = useState("");
  const [serStart, setSerStart] = useState("");
  const [serEnd, setSerEnd] = useState("");
  const [supRef, setSupRef] = useState("");

  function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!qty || !bin) return;
    onAdd({ productId, qty, zone, bin, serialStart: serStart, serialEnd: serEnd, supplierRef: supRef });
  }

  const selectedProduct = PRODUCTS.find((p) => p.id === productId);

  return (
    <Modal
      title="Receive / Add Stock"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => handleSubmit()} icon={<IconPlus size={13} />} disabled={!qty || !bin}>Receive Stock</Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 14 }}>
          <Label htmlFor="add-product">Product / Model</Label>
          <Select id="add-product" value={String(productId)} onChange={(v) => setProductId(Number(v))} options={PRODUCTS.map((p) => ({ value: String(p.id), label: p.name }))} />
          <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300, marginTop: 4 }}>Selected: {selectedProduct?.name}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div>
            <Label htmlFor="add-qty">Quantity Received</Label>
            <NumberInput id="add-qty" value={qty} onChange={setQty} min={1} placeholder="e.g. 100" />
          </div>
          <div>
            <Label htmlFor="add-zone">Warehouse Zone</Label>
            <Select id="add-zone" value={zone} onChange={(v) => setZone(v as Zone)} options={ZONES.map((z) => ({ value: z, label: z }))} />
          </div>
        </div>
        <div style={{ marginBottom: 14 }}>
          <Label htmlFor="add-bin">Bin Location</Label>
          <TextInput id="add-bin" value={bin} onChange={setBin} placeholder="e.g. A-04" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div>
            <Label htmlFor="add-serstart">Serial Start</Label>
            <TextInput id="add-serstart" value={serStart} onChange={setSerStart} placeholder="SN-2024-9000" />
          </div>
          <div>
            <Label htmlFor="add-serend">Serial End</Label>
            <TextInput id="add-serend" value={serEnd} onChange={setSerEnd} placeholder="SN-2024-9099" />
          </div>
        </div>
        <div>
          <Label htmlFor="add-supref">Supplier Reference / PO #</Label>
          <TextInput id="add-supref" value={supRef} onChange={setSupRef} placeholder="e.g. PO-4422" />
        </div>
      </form>
    </Modal>
  );
}

// ─── Main component ─────────────────────────────────────────────────────

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<Category | "">("");
  const [filterZone, setFilterZone] = useState<Zone | "">("");
  const [filterStatus, setFilterStatus] = useState<Status | "">("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [activeRow, setActiveRow] = useState<Product | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const toast = useToast();

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q) && !p.model.toLowerCase().includes(q)) return false;
      if (filterCat && p.category !== filterCat) return false;
      if (filterZone && p.zone !== filterZone) return false;
      if (filterStatus && p.status !== filterStatus) return false;
      return true;
    });
  }, [products, search, filterCat, filterZone, filterStatus]);

  const needAttention = products.filter((p) => p.status !== "In Stock").length;

  function handleAdjust(id: number, delta: number, reason: string, note: string) {
    setProducts((ps) =>
      ps.map((p) => {
        if (p.id !== id) return p;
        const newQty = Math.max(0, p.qty + delta);
        const newHistory: StockMove = {
          id: p.history.length + 1,
          type: delta > 0 ? "Received" : (reason as MoveType),
          qty: delta,
          date: new Date().toISOString().slice(0, 16).replace("T", " "),
          user: "Anika Kowalski",
          note: note || reason,
        };
        return { ...p, qty: newQty, status: deriveStatus(newQty, p.reorderLevel), history: [...p.history, newHistory] };
      })
    );
  }

  function handleAddStock(data: { productId: number; qty: number; zone: Zone; bin: string; serialStart: string; serialEnd: string; supplierRef: string }) {
    handleAdjust(data.productId, data.qty, "Received", data.supplierRef || "Stock received");
    setShowAddModal(false);
    toast("✓ Stock received");
  }

  const columns: Column<Product>[] = [
    {
      key: "name",
      label: "Product Name",
      sortable: true,
      sortValue: (p) => p.name.toLowerCase(),
      render: (p) => (
        <div>
          <div style={{ fontFamily: font.sans, fontSize: 13.5, fontWeight: 500, color: color.gfa800 }}>{p.name}</div>
          <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{p.supplier}</div>
          {flagged.has(p.id) && <div style={{ fontFamily: font.sans, fontSize: 11, fontWeight: 600, color: color.statusAmber, marginTop: 2 }}>Flagged for reorder</div>}
        </div>
      ),
    },
    {
      key: "skumodel",
      label: "SKU / Model",
      render: (p) => (
        <div>
          <div style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa800 }}>{p.sku}</div>
          <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{p.model}</div>
        </div>
      ),
    },
    { key: "category", label: "Category", sortable: true, sortValue: (p) => p.category, render: (p) => p.category },
    {
      key: "zone",
      label: "Zone / Bin",
      sortable: true,
      sortValue: (p) => p.zone,
      render: (p) => (
        <div>
          <div style={{ fontFamily: font.sans, fontSize: 12.5, fontWeight: 500, color: color.gfa800 }}>{p.zone}</div>
          <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>Bin {p.bin}</div>
        </div>
      ),
    },
    {
      key: "qty",
      label: "Qty on Hand",
      sortable: true,
      sortValue: (p) => p.qty,
      render: (p) => (
        <span style={{ fontFamily: font.serif, fontSize: 16, fontWeight: 700, color: p.status === "Out of Stock" ? color.statusRed : p.status === "Low Stock" ? color.statusAmber : color.gfa800 }}>
          {formatNumber(p.qty)}
        </span>
      ),
    },
    { key: "reorder", label: "Reorder Level", render: (p) => <span style={{ color: color.gfa300 }}>{p.reorderLevel}</span> },
    { key: "dimensions", label: "Dimensions", render: (p) => <span style={{ color: color.gfa300, whiteSpace: "nowrap" }}>{p.dimensions}</span> },
    { key: "status", label: "Status", sortable: true, sortValue: (p) => p.status, render: (p) => <Badge label={p.status} tone={statusTone(p.status)} /> },
  ];

  const anyFilter = filterCat || filterZone || filterStatus;

  return (
    <div>
      <PageHeader
        title="Inventory"
        description={`${filtered.length} product${filtered.length !== 1 ? "s" : ""} across 5 categories · ${needAttention} require attention`}
        action={
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ExportButton what="inventory" />
            <Button icon={<IconPlus size={13} />} onClick={() => setShowAddModal(true)}>Add Stock</Button>
          </div>
        }
      />

      <Card>
        <FilterBar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name, SKU, model…" />
          <Select value={filterCat} onChange={(v) => setFilterCat(v as Category | "")} options={[{ value: "", label: "All Categories" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]} />
          <Select value={filterZone} onChange={(v) => setFilterZone(v as Zone | "")} options={[{ value: "", label: "All Zones" }, ...ZONES.map((z) => ({ value: z, label: z }))]} />
          <Select value={filterStatus} onChange={(v) => setFilterStatus(v as Status | "")} options={[{ value: "", label: "All Statuses" }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
          {anyFilter && (
            <button onClick={() => { setFilterCat(""); setFilterZone(""); setFilterStatus(""); }} style={{ fontFamily: font.sans, fontSize: 12, color: color.statusRed, background: "none", border: "none", cursor: "pointer" }}>
              Clear all
            </button>
          )}
        </FilterBar>
        {anyFilter && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: -6, marginBottom: 16 }}>
            {filterCat && <FilterChip label={filterCat} onRemove={() => setFilterCat("")} />}
            {filterZone && <FilterChip label={filterZone} onRemove={() => setFilterZone("")} />}
            {filterStatus && <FilterChip label={filterStatus} onRemove={() => setFilterStatus("")} />}
          </div>
        )}

        <Table
          columns={columns}
          rows={filtered}
          selectable
          selectedIds={selected}
          onSelectionChange={setSelected}
          onRowClick={setActiveRow}
          pageSize={8}
          emptyMessage="No products match your filters."
          bulkActions={
            <>
              <Button variant="secondary" size="small" onClick={() => toast(`✓ Exported ${selected.size} item${selected.size > 1 ? "s" : ""}`)}>Export selected</Button>
              <Button
                variant="secondary"
                size="small"
                onClick={() => {
                  setFlagged((prev) => new Set([...prev, ...selected]));
                  toast(`✓ ${selected.size} item${selected.size > 1 ? "s" : ""} flagged for reorder`);
                  setSelected(new Set());
                }}
              >
                Flag for reorder
              </Button>
              <Button variant="destructive" size="small" onClick={() => setSelected(new Set())}>Clear selection</Button>
            </>
          }
        />
      </Card>

      {activeRow && <ProductDrawer product={products.find((p) => p.id === activeRow.id) ?? activeRow} onClose={() => setActiveRow(null)} onAdjust={handleAdjust} />}
      {showAddModal && <AddStockModal onClose={() => setShowAddModal(false)} onAdd={handleAddStock} />}
    </div>
  );
}
