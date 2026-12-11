// Shared inventory data used by Inventory and POS.
export type Status = "In Stock" | "Low Stock" | "Out of Stock";
export type Category = "Kitchen" | "Laundry & Cleaning" | "Cooling & Air Care" | "Small Appliances" | "Personal Care";
export type Zone = "Zone A" | "Zone B" | "Zone C" | "Zone D" | "Zone E";
export type MoveType = "Received" | "Sold" | "Adjusted" | "Returned" | "Damaged";

export interface StockMove {
  id: number;
  type: MoveType;
  qty: number;
  date: string;
  user: string;
  note: string;
}

export interface Product {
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

export const RAW_PRODUCTS: Omit<Product, "status">[] = [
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

export function deriveStatus(qty: number, reorder: number): Status {
  if (qty === 0) return "Out of Stock";
  if (qty < reorder) return "Low Stock";
  return "In Stock";
}

export const PRODUCTS: Product[] = RAW_PRODUCTS.map((p) => ({ ...p, status: deriveStatus(p.qty, p.reorderLevel) }));

