// Home Appliances procurement — mock seed data (stands in for future Supabase
// `suppliers`, `purchase_orders` and `purchase_order_lines` tables, §7).
import type { SupplierStatus, POStatus } from "../design-system/status";
export type { SupplierStatus, POStatus };

export const DIVISION = "home-appliances" as const;

export type Category = "Kitchen" | "Laundry & Cleaning" | "Cooling & Air Care" | "Small Appliances" | "Personal Care" | "Multi-category";

export interface Supplier {
  id: number;
  name: string;
  categories: Category[];
  contact: string;
  contactRole: string;
  email: string;
  phone: string;
  country: string;
  moq: number;
  leadDays: number;
  defectRate: number;
  qualityRating: number;
  status: SupplierStatus;
  paymentTerms: string;
  currency: string;
  contractExpiry: string;
  accountManager: string;
  contracts: { name: string; date: string; size: string }[];
  orderHistory: { po: string; date: string; items: number; value: number; status: POStatus }[];
  performance: { month: string; onTime: number; defect: number }[];
}

export interface POLineItem {
  productId: number;
  productName: string;
  sku: string;
  qty: number;
  unitCost: number;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  items: POLineItem[];
  totalValue: number;
  status: POStatus;
  expectedDelivery: string;
  createdDate: string;
  notes: string;
  createdBy: string;
}


/* ─── Seed data ──────────────────────────────────────────────── */
export const SUPPLIERS: Supplier[] = [
  {
    id: 1, name: "CoolTech Suppliers", categories: ["Kitchen", "Cooling & Air Care"],
    contact: "Carla Reyes", contactRole: "Senior Account Manager",
    email: "c.reyes@cooltech.com", phone: "+63 2 8812 4400", country: "Philippines",
    moq: 50, leadDays: 14, defectRate: 1.2, qualityRating: 4.6, status: "Active",
    paymentTerms: "Net 30", currency: "PHP", contractExpiry: "2027-06-30",
    accountManager: "Anika Kowalski",
    contracts: [
      { name: "Master Supply Agreement 2025", date: "2025-01-15", size: "2.4 MB" },
      { name: "Quality Assurance Addendum",   date: "2025-03-01", size: "0.9 MB" },
      { name: "Pricing Schedule FY2026",      date: "2026-01-01", size: "0.6 MB" },
    ],
    orderHistory: [
      { po: "PO-4388", date: "2026-09-03", items: 3, value: 1_450_000, status: "Received" },
      { po: "PO-4312", date: "2026-08-14", items: 2, value: 982_000,   status: "Closed"   },
      { po: "PO-4244", date: "2026-07-10", items: 4, value: 2_100_000, status: "Closed"   },
      { po: "PO-4180", date: "2026-06-05", items: 2, value: 768_000,   status: "Closed"   },
    ],
    performance: [
      { month: "Apr", onTime: 96, defect: 1.4 }, { month: "May", onTime: 97, defect: 1.1 },
      { month: "Jun", onTime: 94, defect: 1.3 }, { month: "Jul", onTime: 98, defect: 0.9 },
      { month: "Aug", onTime: 97, defect: 1.2 }, { month: "Sep", onTime: 99, defect: 1.0 },
    ],
  },
  {
    id: 2, name: "Reliable Wholesale", categories: ["Laundry & Cleaning", "Small Appliances"],
    contact: "James Mercado", contactRole: "Commercial Director",
    email: "j.mercado@reliablewhole.com", phone: "+63 32 254 8800", country: "Philippines",
    moq: 80, leadDays: 21, defectRate: 0.8, qualityRating: 4.8, status: "Active",
    paymentTerms: "Net 45", currency: "PHP", contractExpiry: "2026-12-31",
    accountManager: "David Osei",
    contracts: [
      { name: "Framework Supply Contract 2024", date: "2024-06-10", size: "3.1 MB" },
      { name: "Pricing & Volume Agreement 2026", date: "2026-01-10", size: "0.8 MB" },
    ],
    orderHistory: [
      { po: "PO-4418", date: "2026-09-05", items: 2, value: 612_000,   status: "Confirmed" },
      { po: "PO-4360", date: "2026-08-25", items: 1, value: 280_000,   status: "Received"  },
      { po: "PO-4292", date: "2026-07-30", items: 3, value: 1_050_000, status: "Closed"    },
      { po: "PO-4230", date: "2026-07-05", items: 4, value: 1_820_000, status: "Closed"    },
    ],
    performance: [
      { month: "Apr", onTime: 98, defect: 0.9 }, { month: "May", onTime: 99, defect: 0.7 },
      { month: "Jun", onTime: 100, defect: 0.8 }, { month: "Jul", onTime: 98, defect: 0.8 },
      { month: "Aug", onTime: 99, defect: 0.6 }, { month: "Sep", onTime: 100, defect: 0.8 },
    ],
  },
  {
    id: 3, name: "ArcticAir Ltd", categories: ["Cooling & Air Care"],
    contact: "Sofia Tan", contactRole: "Key Account Executive",
    email: "s.tan@arcticair.com.sg", phone: "+65 6284 7700", country: "Singapore",
    moq: 30, leadDays: 28, defectRate: 2.1, qualityRating: 3.9, status: "Under Review",
    paymentTerms: "Net 30", currency: "SGD", contractExpiry: "2026-10-31",
    accountManager: "Priya Nair",
    contracts: [
      { name: "Exclusive Distribution Agreement", date: "2024-11-01", size: "4.2 MB" },
      { name: "Defect Remediation Plan Q3 2026",  date: "2026-07-15", size: "1.1 MB" },
    ],
    orderHistory: [
      { po: "PO-4421", date: "2026-09-06", items: 1, value: 434_000, status: "Sent"     },
      { po: "PO-4380", date: "2026-09-01", items: 2, value: 288_000, status: "Received" },
      { po: "PO-4298", date: "2026-08-01", items: 1, value: 346_800, status: "Closed"   },
    ],
    performance: [
      { month: "Apr", onTime: 90, defect: 2.4 }, { month: "May", onTime: 88, defect: 2.6 },
      { month: "Jun", onTime: 91, defect: 2.3 }, { month: "Jul", onTime: 86, defect: 2.8 },
      { month: "Aug", onTime: 89, defect: 2.1 }, { month: "Sep", onTime: 92, defect: 1.9 },
    ],
  },
  {
    id: 4, name: "NovaTech Manufacturing", categories: ["Kitchen"],
    contact: "Lim Wei Kang", contactRole: "Export Sales Manager",
    email: "wk.lim@novatech-mfg.com", phone: "+86 21 6120 8800", country: "China",
    moq: 100, leadDays: 35, defectRate: 0.5, qualityRating: 4.9, status: "Active",
    paymentTerms: "Net 60", currency: "CNY", contractExpiry: "2028-03-31",
    accountManager: "Anika Kowalski",
    contracts: [
      { name: "OEM Manufacturing Agreement",  date: "2023-04-01", size: "5.8 MB" },
      { name: "IP & Branding Addendum",       date: "2023-04-01", size: "1.4 MB" },
      { name: "Annual Volume Commitment 2026", date: "2026-01-05", size: "0.7 MB" },
    ],
    orderHistory: [
      { po: "PO-4400", date: "2026-09-04", items: 2, value: 870_000,   status: "Confirmed" },
      { po: "PO-4320", date: "2026-08-12", items: 3, value: 1_240_000, status: "Received"  },
      { po: "PO-4244", date: "2026-07-10", items: 4, value: 2_900_000, status: "Closed"    },
    ],
    performance: [
      { month: "Apr", onTime: 99, defect: 0.5 }, { month: "May", onTime: 100, defect: 0.4 },
      { month: "Jun", onTime: 99, defect: 0.6 }, { month: "Jul", onTime: 100, defect: 0.5 },
      { month: "Aug", onTime: 99, defect: 0.5 }, { month: "Sep", onTime: 100, defect: 0.4 },
    ],
  },
  {
    id: 5, name: "PureTech Co.", categories: ["Cooling & Air Care", "Personal Care"],
    contact: "Ana Dela Cruz", contactRole: "Trade Relations Manager",
    email: "a.delacruz@puretech.ph", phone: "+63 2 8550 2200", country: "Philippines",
    moq: 60, leadDays: 18, defectRate: 0.3, qualityRating: 4.7, status: "Active",
    paymentTerms: "Net 30", currency: "PHP", contractExpiry: "2027-09-30",
    accountManager: "Maria Santos",
    contracts: [
      { name: "Supply & Licensing Agreement 2025", date: "2025-10-01", size: "3.3 MB" },
      { name: "Sustainability Compliance Cert.",   date: "2026-01-20", size: "0.5 MB" },
    ],
    orderHistory: [
      { po: "PO-4414", date: "2026-09-05", items: 2, value: 504_000, status: "Sent"     },
      { po: "PO-4360", date: "2026-08-25", items: 1, value: 252_000, status: "Received" },
      { po: "PO-4302", date: "2026-08-05", items: 2, value: 630_000, status: "Closed"   },
    ],
    performance: [
      { month: "Apr", onTime: 97, defect: 0.4 }, { month: "May", onTime: 98, defect: 0.3 },
      { month: "Jun", onTime: 96, defect: 0.4 }, { month: "Jul", onTime: 99, defect: 0.3 },
      { month: "Aug", onTime: 97, defect: 0.3 }, { month: "Sep", onTime: 98, defect: 0.3 },
    ],
  },
  {
    id: 6, name: "ElectroHome Supply", categories: ["Small Appliances", "Laundry & Cleaning"],
    contact: "Robert Aguilar", contactRole: "Regional Sales Lead",
    email: "r.aguilar@electrohome.com", phone: "+63 33 308 4400", country: "Philippines",
    moq: 120, leadDays: 10, defectRate: 3.8, qualityRating: 3.1, status: "Under Review",
    paymentTerms: "Net 15", currency: "PHP", contractExpiry: "2026-11-30",
    accountManager: "David Osei",
    contracts: [
      { name: "Preferred Supplier Agreement 2024", date: "2024-12-01", size: "2.1 MB" },
      { name: "Quality Improvement Plan 2026",     date: "2026-05-10", size: "0.8 MB" },
    ],
    orderHistory: [
      { po: "PO-4408", date: "2026-09-05", items: 3, value: 336_000,   status: "Draft"     },
      { po: "PO-4350", date: "2026-08-22", items: 2, value: 218_400,   status: "Confirmed" },
      { po: "PO-4292", date: "2026-07-30", items: 4, value: 1_020_000, status: "Closed"    },
    ],
    performance: [
      { month: "Apr", onTime: 84, defect: 4.2 }, { month: "May", onTime: 82, defect: 4.5 },
      { month: "Jun", onTime: 86, defect: 3.9 }, { month: "Jul", onTime: 80, defect: 4.6 },
      { month: "Aug", onTime: 85, defect: 3.8 }, { month: "Sep", onTime: 87, defect: 3.5 },
    ],
  },
  {
    id: 7, name: "VoltBrand Ltd", categories: ["Small Appliances"],
    contact: "Harpreet Singh", contactRole: "Business Development Manager",
    email: "h.singh@voltbrand.in", phone: "+91 80 4100 7700", country: "India",
    moq: 200, leadDays: 42, defectRate: 0.6, qualityRating: 4.4, status: "Active",
    paymentTerms: "Net 45", currency: "PHP", contractExpiry: "2027-12-31",
    accountManager: "Priya Nair",
    contracts: [
      { name: "Distribution License Agreement", date: "2024-02-14", size: "4.0 MB" },
      { name: "Pricing Schedule FY2026",        date: "2026-01-08", size: "0.6 MB" },
    ],
    orderHistory: [
      { po: "PO-4395", date: "2026-09-04", items: 1, value: 420_000, status: "Sent"    },
      { po: "PO-4314", date: "2026-08-10", items: 2, value: 630_000, status: "Closed"  },
      { po: "PO-4288", date: "2026-07-28", items: 2, value: 525_000, status: "Closed"  },
    ],
    performance: [
      { month: "Apr", onTime: 93, defect: 0.8 }, { month: "May", onTime: 94, defect: 0.7 },
      { month: "Jun", onTime: 91, defect: 0.9 }, { month: "Jul", onTime: 95, defect: 0.6 },
      { month: "Aug", onTime: 93, defect: 0.6 }, { month: "Sep", onTime: 96, defect: 0.6 },
    ],
  },
];

export const INITIAL_POS: PurchaseOrder[] = [
  { id: 1, poNumber: "PO-4421", supplierId: 3, supplierName: "ArcticAir Ltd",      items: [{ productId: 3, productName: "ClearAir 24000 BTU Inverter AC", sku: "GFA-C-AC24", qty: 50, unitCost: 28900 }], totalValue: 1_445_000, status: "Sent",      expectedDelivery: "2026-10-04", createdDate: "2026-09-06", notes: "Urgent restock — Q4 cooling season.", createdBy: "Anika Kowalski" },
  { id: 2, poNumber: "PO-4418", supplierId: 2, supplierName: "Reliable Wholesale",  items: [{ productId: 5, productName: "SlimFlow 360° Air Purifier", sku: "GFA-C-AP360", qty: 120, unitCost: 4200 }, { productId: 7, productName: "VoltBlend Pro 2L Blender", sku: "GFA-S-BL2P", qty: 100, unitCost: 2100 }], totalValue: 714_000, status: "Confirmed", expectedDelivery: "2026-09-30", createdDate: "2026-09-05", notes: "Combined order for Sept stock run.", createdBy: "David Osei" },
  { id: 3, poNumber: "PO-4414", supplierId: 5, supplierName: "PureTech Co.",        items: [{ productId: 5, productName: "SlimFlow 360° Air Purifier", sku: "GFA-C-AP360", qty: 60, unitCost: 4200 }, { productId: 9, productName: "GlowSkin IPL Hair Removal", sku: "GFA-P-IPL1", qty: 60, unitCost: 3400 }], totalValue: 456_000, status: "Sent",      expectedDelivery: "2026-09-27", createdDate: "2026-09-05", notes: "",              createdBy: "Maria Santos" },
  { id: 4, poNumber: "PO-4408", supplierId: 6, supplierName: "ElectroHome Supply",  items: [{ productId: 6, productName: "BrewMaster 1500W Rapid Kettle", sku: "GFA-S-K1500", qty: 200, unitCost: 780 }, { productId: 11, productName: "AquaWash 6kg Twin Tub", sku: "GFA-L-W6TT", qty: 80, unitCost: 6800 }, { productId: 7, productName: "VoltBlend Pro 2L Blender", sku: "GFA-S-BL2P", qty: 50, unitCost: 2100 }], totalValue: 802_000, status: "Draft",     expectedDelivery: "2026-09-22", createdDate: "2026-09-05", notes: "Pending quality review sign-off.", createdBy: "David Osei" },
  { id: 5, poNumber: "PO-4400", supplierId: 4, supplierName: "NovaTech Manufacturing", items: [{ productId: 4, productName: "NovaCook Pro Induction Hob", sku: "GFA-K-IH3", qty: 100, unitCost: 5800 }, { productId: 8, productName: "IceCraft 650L Chest Freezer", sku: "GFA-K-CF650", qty: 20, unitCost: 22400 }], totalValue: 1_028_000, status: "Confirmed", expectedDelivery: "2026-10-12", createdDate: "2026-09-04", notes: "Monthly kitchen appliance run.", createdBy: "Anika Kowalski" },
  { id: 6, poNumber: "PO-4395", supplierId: 7, supplierName: "VoltBrand Ltd",       items: [{ productId: 7, productName: "VoltBlend Pro 2L Blender", sku: "GFA-S-BL2P", qty: 200, unitCost: 2100 }], totalValue: 420_000, status: "Sent",      expectedDelivery: "2026-10-25", createdDate: "2026-09-04", notes: "Seasonal replenishment — Christmas season push.", createdBy: "Priya Nair" },
  { id: 7, poNumber: "PO-4388", supplierId: 1, supplierName: "CoolTech Suppliers",  items: [{ productId: 1, productName: "ArcticPro 500L Refrigerator", sku: "GFA-K-R500", qty: 50, unitCost: 32800 }], totalValue: 1_640_000, status: "Received",  expectedDelivery: "2026-09-17", createdDate: "2026-09-03", notes: "",              createdBy: "Anika Kowalski" },
  { id: 8, poNumber: "PO-4380", supplierId: 3, supplierName: "ArcticAir Ltd",       items: [{ productId: 3, productName: "ClearAir 24000 BTU Inverter AC", sku: "GFA-C-AC24", qty: 80, unitCost: 28900 }, { productId: 10, productName: "FrostPoint 18000 BTU Window AC", sku: "GFA-C-WA18", qty: 30, unitCost: 18200 }], totalValue: 2_858_000, status: "Received",  expectedDelivery: "2026-09-01", createdDate: "2026-09-01", notes: "Rush order — Q3 closing.", createdBy: "Priya Nair" },
  { id: 9, poNumber: "PO-4360", supplierId: 2, supplierName: "Reliable Wholesale",  items: [{ productId: 9, productName: "GlowSkin IPL Hair Removal", sku: "GFA-P-IPL1", qty: 80, unitCost: 3400 }], totalValue: 272_000,   status: "Received",  expectedDelivery: "2026-08-30", createdDate: "2026-08-25", notes: "",              createdBy: "David Osei" },
  { id: 10, poNumber: "PO-4350", supplierId: 6, supplierName: "ElectroHome Supply", items: [{ productId: 6, productName: "BrewMaster 1500W Rapid Kettle", sku: "GFA-S-K1500", qty: 140, unitCost: 780 }, { productId: 11, productName: "AquaWash 6kg Twin Tub", sku: "GFA-L-W6TT", qty: 60, unitCost: 6800 }], totalValue: 517_200,   status: "Closed",    expectedDelivery: "2026-08-22", createdDate: "2026-08-22", notes: "",              createdBy: "David Osei" },
];

/* Low-stock reorder suggestions (from Inventory) */
export const REORDER_SUGGESTIONS = [
  { productId: 6,  name: "BrewMaster 1500W Rapid Kettle",   sku: "GFA-S-K1500", qty: 8,  reorderLevel: 50,  suggestedQty: 150, supplier: "ElectroHome Supply", supplierId: 6, unitCost: 780    },
  { productId: 4,  name: "NovaCook Pro Induction Hob",       sku: "GFA-K-IH3",   qty: 97, reorderLevel: 100, suggestedQty: 100, supplier: "NovaTech Manufacturing", supplierId: 4, unitCost: 5800 },
  { productId: 10, name: "FrostPoint 18000 BTU Window AC",   sku: "GFA-C-WA18",  qty: 12, reorderLevel: 25,  suggestedQty: 40,  supplier: "ArcticAir Ltd",    supplierId: 3, unitCost: 18200 },
  { productId: 12, name: "AquaWash 6kg Twin Tub Washer",     sku: "GFA-L-W6TT",  qty: 15, reorderLevel: 30,  suggestedQty: 80,  supplier: "ElectroHome Supply", supplierId: 6, unitCost: 6800 },
  { productId: 1,  name: "ArcticPro 500L Refrigerator",      sku: "GFA-K-R500",  qty: 102, reorderLevel: 120, suggestedQty: 60,  supplier: "CoolTech Suppliers", supplierId: 1, unitCost: 32800 },
];

export const ALL_PRODUCTS = [
  { id: 1,  name: "ArcticPro 500L Refrigerator",         sku: "GFA-K-R500",   unitCost: 32800, supplierId: 1 },
  { id: 2,  name: "FreshWave 9kg Front-Load Washer",      sku: "GFA-L-W9FL",   unitCost: 18500, supplierId: 2 },
  { id: 3,  name: "ClearAir 24000 BTU Inverter AC",       sku: "GFA-C-AC24",   unitCost: 28900, supplierId: 3 },
  { id: 4,  name: "NovaCook Pro Induction Hob",           sku: "GFA-K-IH3",    unitCost: 5800,  supplierId: 4 },
  { id: 5,  name: "SlimFlow 360° Air Purifier",           sku: "GFA-C-AP360",  unitCost: 4200,  supplierId: 5 },
  { id: 6,  name: "BrewMaster 1500W Rapid Kettle",        sku: "GFA-S-K1500",  unitCost: 780,   supplierId: 6 },
  { id: 7,  name: "VoltBlend Pro 2L Blender",             sku: "GFA-S-BL2P",   unitCost: 2100,  supplierId: 7 },
  { id: 8,  name: "IceCraft 650L Chest Freezer",          sku: "GFA-K-CF650",  unitCost: 22400, supplierId: 1 },
  { id: 9,  name: "GlowSkin IPL Hair Removal",            sku: "GFA-P-IPL1",   unitCost: 3400,  supplierId: 5 },
  { id: 10, name: "DryBreeze 8kg Heat Pump Dryer",        sku: "GFA-L-D8HP",   unitCost: 24600, supplierId: 2 },
  { id: 11, name: "AquaWash 6kg Twin Tub Washer",         sku: "GFA-L-W6TT",   unitCost: 6800,  supplierId: 6 },
  { id: 12, name: "FrostPoint 18000 BTU Window AC",       sku: "GFA-C-WA18",   unitCost: 18200, supplierId: 3 },
  { id: 13, name: "CycloneVac 2200W Bagless Vacuum Cleaner", sku: "GFA-L-VC22", unitCost: 4100, supplierId: 2, retailPrice: 6490, stock: 58 },
  { id: 14, name: "SilkAir 2200W Ionic Hair Dryer",       sku: "GFA-P-HD22",   unitCost: 1400, supplierId: 5, retailPrice: 2190, stock: 90 },
  { id: 15, name: "ChefMate 25L Digital Microwave Oven",  sku: "GFA-K-MW25",   unitCost: 5000, supplierId: 4, retailPrice: 7490, stock: 34 },
];

// Trade / safety certifications per supplier (shown on the supplier Documents
// tab). Standard appliance-trade certifications for this division.
export const SUPPLIER_CERTIFICATIONS: Record<number, { name: string; issuer: string; validUntil: string }[]> = {
  1: [
    { name: "ISO 9001:2015", issuer: "TÜV SÜD", validUntil: "2027-03-14" },
    { name: "PS Mark (Philippine Standard)", issuer: "BPS-DTI", validUntil: "2027-01-31" },
    { name: "Energy Star", issuer: "EPA", validUntil: "2026-12-31" },
  ],
  2: [
    { name: "ISO 9001:2015", issuer: "Bureau Veritas", validUntil: "2027-08-20" },
    { name: "PS Mark (Philippine Standard)", issuer: "BPS-DTI", validUntil: "2026-11-30" },
  ],
  3: [
    { name: "ISO 14001:2015", issuer: "SGS", validUntil: "2027-05-09" },
    { name: "CE Marking", issuer: "Intertek", validUntil: "2027-02-28" },
    { name: "RoHS", issuer: "Intertek", validUntil: "2027-02-28" },
  ],
  4: [
    { name: "ISO 9001:2015", issuer: "TÜV Rheinland", validUntil: "2026-10-31" },
    { name: "UL Listed", issuer: "UL Solutions", validUntil: "2027-06-15" },
  ],
  5: [
    { name: "ISO 9001:2015", issuer: "SGS", validUntil: "2027-09-01" },
    { name: "CE Marking", issuer: "TÜV SÜD", validUntil: "2027-04-12" },
  ],
  6: [
    { name: "PS Mark (Philippine Standard)", issuer: "BPS-DTI", validUntil: "2026-12-15" },
    { name: "RoHS", issuer: "Intertek", validUntil: "2026-10-20" },
  ],
  7: [
    { name: "ISO 9001:2015", issuer: "Bureau Veritas", validUntil: "2027-07-07" },
    { name: "CE Marking", issuer: "SGS", validUntil: "2027-01-19" },
  ],
};
