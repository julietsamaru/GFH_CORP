// Home Appliances product catalog — mock seed data (stands in for a future
// Supabase `products` table, §7). Kept separate from the JSX that renders it.
export const DIVISION = "home-appliances" as const;

export type ProductStatus = "Active" | "Discontinued" | "Draft";
export type Category = "Kitchen" | "Laundry & Cleaning" | "Cooling & Air Care" | "Small Appliances" | "Personal Care";

export interface PriceTier {
  label: string;
  price: number;
}

export interface PriceHistoryPoint {
  date: string;
  retail: number;
  dealer: number;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  model: string;
  category: Category;
  status: ProductStatus;
  description: string;
  wattage: string;
  voltage: string;
  capacity: string;
  dimensions: string;
  weight: string;
  energyRating: string;
  warrantyMonths: number;
  warrantyTerms: string;
  costPrice: number;
  retailPrice: number;
  priceTiers: PriceTier[];
  supplier: string;
  stockCount: number;
  claimCount: number;
  returnRate: number;
  priceHistory: PriceHistoryPoint[];
  hue: string;
  image?: string;
}

/* ─── Seed data ──────────────────────────────────────────────── */
export const PRODUCTS: Product[] = [
  {
    id: 1, name: "ArcticPro 500L Refrigerator", sku: "GFA-K-R500", model: "AP-R500-SS",
    category: "Kitchen", status: "Active",
    description: "Double-door inverter refrigerator with VarioFresh humidity control and twin cooling compartments. Ideal for medium-to-large households and commercial cold storage.",
    wattage: "120W (inverter)", voltage: "220–240V / 50Hz", capacity: "500L (360L fridge + 140L freezer)",
    dimensions: "178×90×70 cm", weight: "88 kg", energyRating: "A++",
    warrantyMonths: 24, warrantyTerms: "2-year parts & labour. Compressor covered 5 years. Excludes cosmetic damage and third-party installations.",
    costPrice: 32_800, retailPrice: 48_990,
    priceTiers: [{ label: "Dealer", price: 42_500 }, { label: "Distributor", price: 38_200 }, { label: "Key Account", price: 35_000 }],
    supplier: "CoolTech Suppliers", stockCount: 102, claimCount: 14, returnRate: 1.2,
    priceHistory: [
      { date: "Jan", retail: 44900, dealer: 38000 }, { date: "Feb", retail: 44900, dealer: 38000 },
      { date: "Mar", retail: 46500, dealer: 39800 }, { date: "Apr", retail: 46500, dealer: 39800 },
      { date: "May", retail: 48000, dealer: 41500 }, { date: "Jun", retail: 48000, dealer: 41500 },
      { date: "Jul", retail: 48990, dealer: 42500 }, { date: "Aug", retail: 48990, dealer: 42500 },
      { date: "Sep", retail: 48990, dealer: 42500 },
    ],
    hue: "#EFF3FF",
  },
  {
    id: 2, name: "FreshWave 9kg Front-Load Washer", sku: "GFA-L-W9FL", model: "FW-W9-WH",
    category: "Laundry & Cleaning", status: "Active",
    description: "Inverter direct-drive front-load washer with 14 wash programs, steam sanitise, and auto-balance technology. Energy Star certified.",
    wattage: "2000W", voltage: "220V / 60Hz", capacity: "9 kg", dimensions: "85×60×58 cm", weight: "68 kg", energyRating: "A+++",
    warrantyMonths: 24, warrantyTerms: "2-year comprehensive warranty. Motor and drum covered for 10 years. Excludes drum cleaning negligence.",
    costPrice: 18_500, retailPrice: 26_990,
    priceTiers: [{ label: "Dealer", price: 23_400 }, { label: "Distributor", price: 21_000 }, { label: "Key Account", price: 19_500 }],
    supplier: "Reliable Wholesale", stockCount: 142, claimCount: 8, returnRate: 0.8,
    priceHistory: [
      { date: "Jan", retail: 24500, dealer: 21000 }, { date: "Feb", retail: 24500, dealer: 21000 },
      { date: "Mar", retail: 25900, dealer: 22300 }, { date: "Apr", retail: 25900, dealer: 22300 },
      { date: "May", retail: 26500, dealer: 23000 }, { date: "Jun", retail: 26990, dealer: 23400 },
      { date: "Jul", retail: 26990, dealer: 23400 }, { date: "Aug", retail: 26990, dealer: 23400 },
      { date: "Sep", retail: 26990, dealer: 23400 },
    ],
    hue: "#f0fff4",
  },
  {
    id: 3, name: "ClearAir 24000 BTU Inverter AC", sku: "GFA-C-AC24", model: "CA-AC24-IN",
    category: "Cooling & Air Care", status: "Active",
    description: "Split-type inverter air conditioner with Wi-Fi control, PM2.5 filter, and auto-clean evaporator. Suitable for rooms 28–35 m².",
    wattage: "2200W (cooling)", voltage: "220V / 60Hz", capacity: "24000 BTU / 7.0 kW", dimensions: "98×35×22 cm (indoor)", weight: "34 kg", energyRating: "A+",
    warrantyMonths: 12, warrantyTerms: "1-year parts & labour. Compressor covered 5 years. Installation must be performed by GFA-certified technician.",
    costPrice: 28_900, retailPrice: 42_500,
    priceTiers: [{ label: "Dealer", price: 37_800 }, { label: "Distributor", price: 34_000 }, { label: "Key Account", price: 31_500 }],
    supplier: "ArcticAir Ltd", stockCount: 102, claimCount: 22, returnRate: 2.1,
    priceHistory: [
      { date: "Jan", retail: 38000, dealer: 33500 }, { date: "Feb", retail: 39500, dealer: 34800 },
      { date: "Mar", retail: 40000, dealer: 35200 }, { date: "Apr", retail: 40000, dealer: 35200 },
      { date: "May", retail: 42000, dealer: 37200 }, { date: "Jun", retail: 42500, dealer: 37800 },
      { date: "Jul", retail: 42500, dealer: 37800 }, { date: "Aug", retail: 42500, dealer: 37800 },
      { date: "Sep", retail: 42500, dealer: 37800 },
    ],
    hue: "#ebf8ff",
  },
  {
    id: 4, name: "NovaCook Pro Induction Hob", sku: "GFA-K-IH3", model: "NC-IH3-BK",
    category: "Kitchen", status: "Active",
    description: "3-zone induction hob with child lock, boost mode, timer, and heat-residual indicator. Schott Ceran glass surface.",
    wattage: "6600W (combined)", voltage: "220–240V", capacity: "3 cooking zones", dimensions: "72×42×8 cm", weight: "6.5 kg", energyRating: "A",
    warrantyMonths: 12, warrantyTerms: "1-year parts & labour on manufacturing defects. Glass surface excluded from impact damage.",
    costPrice: 5_800, retailPrice: 8_490,
    priceTiers: [{ label: "Dealer", price: 7_400 }, { label: "Distributor", price: 6_700 }, { label: "Key Account", price: 6_200 }],
    supplier: "NovaTech Manufacturing", stockCount: 97, claimCount: 5, returnRate: 0.5,
    priceHistory: [
      { date: "Jan", retail: 7900, dealer: 6900 }, { date: "Feb", retail: 7900, dealer: 6900 },
      { date: "Mar", retail: 8200, dealer: 7100 }, { date: "Apr", retail: 8200, dealer: 7100 },
      { date: "May", retail: 8490, dealer: 7400 }, { date: "Jun", retail: 8490, dealer: 7400 },
      { date: "Jul", retail: 8490, dealer: 7400 }, { date: "Aug", retail: 8490, dealer: 7400 },
      { date: "Sep", retail: 8490, dealer: 7400 },
    ],
    hue: "#fffbeb",
  },
  {
    id: 5, name: "SlimFlow 360° Air Purifier", sku: "GFA-C-AP360", model: "SF-AP360-WH",
    category: "Cooling & Air Care", status: "Active",
    description: "360° air intake purifier with H13 HEPA, activated carbon, and UV-C sterilisation. Covers up to 50 m². Auto mode and PM2.5 sensor.",
    wattage: "55W", voltage: "220V", capacity: "360° / 50 m²", dimensions: "30×30×62 cm", weight: "7 kg", energyRating: "A+",
    warrantyMonths: 12, warrantyTerms: "1-year comprehensive. Filter replacement not covered. UV-C lamp: 6 months.",
    costPrice: 4_200, retailPrice: 6_290,
    priceTiers: [{ label: "Dealer", price: 5_600 }, { label: "Distributor", price: 5_000 }, { label: "Key Account", price: 4_600 }],
    supplier: "PureTech Co.", stockCount: 129, claimCount: 3, returnRate: 0.3,
    priceHistory: [
      { date: "Jan", retail: 5800, dealer: 5100 }, { date: "Feb", retail: 5800, dealer: 5100 },
      { date: "Mar", retail: 5800, dealer: 5100 }, { date: "Apr", retail: 6100, dealer: 5400 },
      { date: "May", retail: 6100, dealer: 5400 }, { date: "Jun", retail: 6290, dealer: 5600 },
      { date: "Jul", retail: 6290, dealer: 5600 }, { date: "Aug", retail: 6290, dealer: 5600 },
      { date: "Sep", retail: 6290, dealer: 5600 },
    ],
    hue: "#f0f4ff",
  },
  {
    id: 6, name: "BrewMaster 1500W Rapid Kettle", sku: "GFA-S-K1500", model: "BM-K1500-BK",
    category: "Small Appliances", status: "Active",
    description: "Stainless-steel interior kettle with 5 temperature presets, keep-warm function, and 360° cordless base. Boils 1.7L in under 3 minutes.",
    wattage: "1500W", voltage: "220–240V", capacity: "1.7L", dimensions: "26×18×24 cm", weight: "1.4 kg", energyRating: "A",
    warrantyMonths: 12, warrantyTerms: "1-year parts & labour. Scale damage voided if not cleaned per manual.",
    costPrice: 780, retailPrice: 1_290,
    priceTiers: [{ label: "Dealer", price: 1_100 }, { label: "Distributor", price: 980 }, { label: "Key Account", price: 900 }],
    supplier: "ElectroHome Supply", stockCount: 8, claimCount: 31, returnRate: 3.8,
    priceHistory: [
      { date: "Jan", retail: 1190, dealer: 1020 }, { date: "Feb", retail: 1190, dealer: 1020 },
      { date: "Mar", retail: 1290, dealer: 1100 }, { date: "Apr", retail: 1290, dealer: 1100 },
      { date: "May", retail: 1290, dealer: 1100 }, { date: "Jun", retail: 1290, dealer: 1100 },
      { date: "Jul", retail: 1290, dealer: 1100 }, { date: "Aug", retail: 1290, dealer: 1100 },
      { date: "Sep", retail: 1290, dealer: 1100 },
    ],
    hue: "#fff5f5",
  },
  {
    id: 7, name: "VoltBlend Pro 2L Blender", sku: "GFA-S-BL2P", model: "VB-BL2-SL",
    category: "Small Appliances", status: "Active",
    description: "High-performance blender with 6-blade hardened steel assembly, pulse mode, and pre-set smoothie/soup programs. BPA-free Tritan jar.",
    wattage: "1200W", voltage: "220V", capacity: "2L", dimensions: "22×18×42 cm", weight: "3.2 kg", energyRating: "B",
    warrantyMonths: 12, warrantyTerms: "1-year parts & labour. Motor covered 2 years. Blade assembly excluded after 12 months.",
    costPrice: 2_100, retailPrice: 3_490,
    priceTiers: [{ label: "Dealer", price: 3_000 }, { label: "Distributor", price: 2_700 }, { label: "Key Account", price: 2_500 }],
    supplier: "VoltBrand Ltd", stockCount: 49, claimCount: 4, returnRate: 0.6,
    priceHistory: [
      { date: "Jan", retail: 3200, dealer: 2800 }, { date: "Feb", retail: 3200, dealer: 2800 },
      { date: "Mar", retail: 3490, dealer: 3000 }, { date: "Apr", retail: 3490, dealer: 3000 },
      { date: "May", retail: 3490, dealer: 3000 }, { date: "Jun", retail: 3490, dealer: 3000 },
      { date: "Jul", retail: 3490, dealer: 3000 }, { date: "Aug", retail: 3490, dealer: 3000 },
      { date: "Sep", retail: 3490, dealer: 3000 },
    ],
    hue: "#f0fff4",
  },
  {
    id: 8, name: "IceCraft 650L Chest Freezer", sku: "GFA-K-CF650", model: "IC-CF650-GR",
    category: "Kitchen", status: "Active",
    description: "Commercial-grade chest freezer with static cooling, adjustable thermostat −18°C to −24°C, and fast-freeze compartment. Lockable lid.",
    wattage: "180W", voltage: "220V", capacity: "650L", dimensions: "168×75×85 cm", weight: "74 kg", energyRating: "A+",
    warrantyMonths: 24, warrantyTerms: "2-year comprehensive. Compressor 5 years. Commercial use accepted.",
    costPrice: 22_400, retailPrice: 32_990,
    priceTiers: [{ label: "Dealer", price: 28_800 }, { label: "Distributor", price: 26_000 }, { label: "Key Account", price: 24_000 }],
    supplier: "CoolTech Suppliers", stockCount: 42, claimCount: 17, returnRate: 2.6,
    priceHistory: [
      { date: "Jan", retail: 30500, dealer: 26500 }, { date: "Feb", retail: 30500, dealer: 26500 },
      { date: "Mar", retail: 31500, dealer: 27400 }, { date: "Apr", retail: 32000, dealer: 27900 },
      { date: "May", retail: 32990, dealer: 28800 }, { date: "Jun", retail: 32990, dealer: 28800 },
      { date: "Jul", retail: 32990, dealer: 28800 }, { date: "Aug", retail: 32990, dealer: 28800 },
      { date: "Sep", retail: 32990, dealer: 28800 },
    ],
    hue: "#EFF3FF",
  },
  {
    id: 9, name: "GlowSkin IPL Hair Removal", sku: "GFA-P-IPL1", model: "GS-IPL-WH",
    category: "Personal Care", status: "Active",
    description: "Home-use IPL device with 5 intensity levels, skin-tone sensor, and UV filter lens. Covers full-body treatment in 30 minutes.",
    wattage: "28W", voltage: "100–240V (global)", capacity: "300,000 flashes lifetime", dimensions: "24×8×6 cm", weight: "0.6 kg", energyRating: "A",
    warrantyMonths: 12, warrantyTerms: "1-year manufacturing defect warranty. Lamp flash count excluded after 12 months.",
    costPrice: 3_400, retailPrice: 5_690,
    priceTiers: [{ label: "Dealer", price: 4_900 }, { label: "Distributor", price: 4_400 }, { label: "Key Account", price: 4_000 }],
    supplier: "PureTech Co.", stockCount: 43, claimCount: 2, returnRate: 0.4,
    priceHistory: [
      { date: "Jan", retail: 4990, dealer: 4300 }, { date: "Feb", retail: 4990, dealer: 4300 },
      { date: "Mar", retail: 5290, dealer: 4600 }, { date: "Apr", retail: 5290, dealer: 4600 },
      { date: "May", retail: 5690, dealer: 4900 }, { date: "Jun", retail: 5690, dealer: 4900 },
      { date: "Jul", retail: 5690, dealer: 4900 }, { date: "Aug", retail: 5690, dealer: 4900 },
      { date: "Sep", retail: 5690, dealer: 4900 },
    ],
    hue: "#fdf4ff",
  },
  {
    id: 10, name: "DryBreeze 8kg Heat Pump Dryer", sku: "GFA-L-D8HP", model: "DB-D8-WH",
    category: "Laundry & Cleaning", status: "Discontinued",
    description: "Heat pump condenser dryer with humidity sensor, 12 drying programs, and wool-safe mode. Low-temperature drying preserves fabric integrity. [DISCONTINUED — replaced by DB-D8-WH v2]",
    wattage: "800W", voltage: "220V", capacity: "8 kg", dimensions: "85×60×62 cm", weight: "52 kg", energyRating: "A+++",
    warrantyMonths: 24, warrantyTerms: "2-year parts & labour. Active warranty honoured for existing units until Oct 2028.",
    costPrice: 24_600, retailPrice: 35_990,
    priceTiers: [{ label: "Dealer", price: 30_000 }, { label: "Distributor", price: 27_000 }, { label: "Key Account", price: 25_500 }],
    supplier: "Reliable Wholesale", stockCount: 48, claimCount: 12, returnRate: 1.9,
    priceHistory: [
      { date: "Jan", retail: 35990, dealer: 30000 }, { date: "Feb", retail: 35990, dealer: 30000 },
      { date: "Mar", retail: 35990, dealer: 30000 }, { date: "Apr", retail: 32000, dealer: 27500 },
      { date: "May", retail: 30000, dealer: 26000 }, { date: "Jun", retail: 28500, dealer: 24500 },
      { date: "Jul", retail: 28500, dealer: 24500 }, { date: "Aug", retail: 28500, dealer: 24500 },
      { date: "Sep", retail: 28500, dealer: 24500 },
    ],
    hue: "#f5f5f5",
  },
  {
    id: 11, name: "AquaWash 6kg Twin Tub", sku: "GFA-L-W6TT", model: "AW-W6-WH",
    category: "Laundry & Cleaning", status: "Active",
    description: "Semi-automatic twin tub washer with separate wash (6 kg) and spin (4.5 kg) drums. Manual fill, suitable for areas with intermittent water supply.",
    wattage: "1300W", voltage: "220V", capacity: "6 kg wash / 4.5 kg spin", dimensions: "74×43×80 cm", weight: "36 kg", energyRating: "B",
    warrantyMonths: 12, warrantyTerms: "1-year parts & labour. Motor covered 2 years.",
    costPrice: 6_800, retailPrice: 9_990,
    priceTiers: [{ label: "Dealer", price: 8_600 }, { label: "Distributor", price: 7_800 }, { label: "Key Account", price: 7_200 }],
    supplier: "ElectroHome Supply", stockCount: 15, claimCount: 6, returnRate: 1.1,
    priceHistory: [
      { date: "Jan", retail: 9500, dealer: 8100 }, { date: "Feb", retail: 9500, dealer: 8100 },
      { date: "Mar", retail: 9990, dealer: 8600 }, { date: "Apr", retail: 9990, dealer: 8600 },
      { date: "May", retail: 9990, dealer: 8600 }, { date: "Jun", retail: 9990, dealer: 8600 },
      { date: "Jul", retail: 9990, dealer: 8600 }, { date: "Aug", retail: 9990, dealer: 8600 },
      { date: "Sep", retail: 9990, dealer: 8600 },
    ],
    hue: "#f0fff4",
  },
  {
    id: 12, name: "FrostPoint 18000 BTU Window AC", sku: "GFA-C-WA18", model: "FP-WA18-WH",
    category: "Cooling & Air Care", status: "Draft",
    description: "Window-type air conditioner with EER 11.8, 3-speed fan, auto restart, and 24-hour timer. Designed for window-mount in rooms up to 22 m². [DRAFT — pending pricing approval]",
    wattage: "1750W", voltage: "220V", capacity: "18000 BTU / 5.3 kW", dimensions: "60×65×38 cm", weight: "28 kg", energyRating: "A",
    warrantyMonths: 12, warrantyTerms: "1-year parts & labour. TBC.",
    costPrice: 18_200, retailPrice: 27_500,
    priceTiers: [{ label: "Dealer", price: 24_000 }, { label: "Distributor", price: 21_500 }, { label: "Key Account", price: 20_000 }],
    supplier: "ArcticAir Ltd", stockCount: 12, claimCount: 0, returnRate: 0,
    priceHistory: [
      { date: "Jun", retail: 27500, dealer: 24000 }, { date: "Jul", retail: 27500, dealer: 24000 },
      { date: "Aug", retail: 27500, dealer: 24000 }, { date: "Sep", retail: 27500, dealer: 24000 },
    ],
    hue: "#ebf8ff",
  },
  {
    id: 13, name: "CycloneVac 2200W Bagless Vacuum Cleaner", sku: "GFA-L-VC22", model: "CV-VC22-BL",
    category: "Laundry & Cleaning", status: "Active",
    description: "High-suction bagless vacuum cleaner with cyclonic separation, washable HEPA filter, telescopic tube, and multi-surface floor head.",
    wattage: "2200W", voltage: "220V / 60Hz", capacity: "2.5L dust bin", dimensions: "42×28×32 cm", weight: "6.2 kg", energyRating: "B",
    warrantyMonths: 12, warrantyTerms: "1-year parts & labour. Filters and accessories excluded after 6 months.",
    costPrice: 4_100, retailPrice: 6_490,
    priceTiers: [{ label: "Dealer", price: 5_600 }, { label: "Distributor", price: 5_000 }, { label: "Key Account", price: 4_600 }],
    supplier: "Reliable Wholesale", stockCount: 58, claimCount: 1, returnRate: 0.3,
    priceHistory: [{ date: "Sep", retail: 6490, dealer: 5600 }],
    hue: "#EFF3FF",
  },
  {
    id: 14, name: "SilkAir 2200W Ionic Hair Dryer", sku: "GFA-P-HD22", model: "SA-HD22-BL",
    category: "Personal Care", status: "Active",
    description: "Salon-power ionic hair dryer with three heat settings, two speed settings, cool shot, diffuser, and overheat protection.",
    wattage: "2200W", voltage: "220V / 60Hz", capacity: "3 heat / 2 speed settings", dimensions: "28×10×24 cm", weight: "0.8 kg", energyRating: "B",
    warrantyMonths: 12, warrantyTerms: "1-year replacement warranty for manufacturing defects.",
    costPrice: 1_400, retailPrice: 2_190,
    priceTiers: [{ label: "Dealer", price: 1_890 }, { label: "Distributor", price: 1_700 }, { label: "Key Account", price: 1_560 }],
    supplier: "PureTech Co.", stockCount: 90, claimCount: 2, returnRate: 0.4,
    priceHistory: [{ date: "Sep", retail: 2190, dealer: 1890 }],
    hue: "#fdf4ff",
  },
  {
    id: 15, name: "ChefMate 25L Digital Microwave Oven", sku: "GFA-K-MW25", model: "CM-MW25-BK",
    category: "Kitchen", status: "Active",
    description: "25-litre digital microwave oven with eight auto menus, weight and time defrost, child lock, and eco standby mode.",
    wattage: "1400W input / 900W output", voltage: "220V / 60Hz", capacity: "25L", dimensions: "48×39×29 cm", weight: "13.5 kg", energyRating: "A",
    warrantyMonths: 12, warrantyTerms: "1-year parts & labour. Magnetron covered for 2 years.",
    costPrice: 5_000, retailPrice: 7_490,
    priceTiers: [{ label: "Dealer", price: 6_500 }, { label: "Distributor", price: 5_850 }, { label: "Key Account", price: 5_400 }],
    supplier: "NovaTech Manufacturing", stockCount: 34, claimCount: 1, returnRate: 0.2,
    priceHistory: [{ date: "Sep", retail: 7490, dealer: 6500 }],
    hue: "#EFF3FF",
  },
];

export const CATEGORIES: Category[] = ["Kitchen", "Laundry & Cleaning", "Cooling & Air Care", "Small Appliances", "Personal Care"];
export const SUPPLIERS = ["CoolTech Suppliers", "Reliable Wholesale", "ArcticAir Ltd", "NovaTech Manufacturing", "PureTech Co.", "ElectroHome Supply", "VoltBrand Ltd"];
export const STATUSES: ProductStatus[] = ["Active", "Discontinued", "Draft"];
export const ENERGY_RATINGS = ["A+++", "A++", "A+", "A", "B", "C"];
