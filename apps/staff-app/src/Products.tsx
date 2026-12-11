import { useEffect, useMemo, useState, type ReactNode } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { color, font, radius, shadow, chartTheme, type StatusTone } from "./design-system/tokens";
import { formatCurrency, formatNumber } from "./design-system/format";
import { Card, PageHeader, Badge, Button, Tabs, EmptyState, ExportButton, SegmentedControl, Tag } from "./design-system/primitives";
import { Table, type Column, SearchInput, FilterBar, FilterChip } from "./design-system/table";
import { Modal, Drawer } from "./design-system/overlay";
import { Select, TextInput, NumberInput, Textarea, Label } from "./design-system/inputs";
import { IconPlus, IconEdit, IconSupplier, IconInventory } from "./design-system/icons";
import { useToast } from "./design-system/toast";
import { PRODUCTS, CATEGORIES, SUPPLIERS, STATUSES, ENERGY_RATINGS, type Product, type Category, type ProductStatus } from "./data/products";
import { ProductVisual } from "./shop/ProductVisual";
import { fetchProducts, createProduct, updateProduct, createProducts, setProductsStatus } from "./data/productsApi";

// ─── Helpers ───────────────────────────────────────────────────────────

function statusTone(s: ProductStatus): StatusTone {
  if (s === "Active") return "green";
  if (s === "Draft") return "amber";
  return "neutral";
}

const num = (n: number) => (Number.isFinite(n) ? n : 0);

// Product photo with a graceful fallback (placeholder Unsplash URLs can fail
// to load offline or if a photo is removed).
function ProductImage({ product, height, width }: { product: Product; height: number; width?: number | string }) {
  return <ProductVisual product={product} height={height} width={width ?? "100%"} />;
}

// ─── Grid card ─────────────────────────────────────────────────────────

function GridCard({ product, selected, onSelect, onClick }: { product: Product; selected: boolean; onSelect: () => void; onClick: () => void }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: color.white,
        borderRadius: radius.card,
        border: `1.5px solid ${selected ? color.gfa500 : hover ? color.gfa300 : color.gfa100}`,
        boxShadow: selected ? `0 0 0 2px ${color.gfa200}` : shadow.rest,
        cursor: "pointer",
        overflow: "hidden",
        transition: "border-color 150ms ease",
      }}
    >
      <div style={{ height: 160, position: "relative", borderBottom: `1px solid ${color.gfa100}`, overflow: "hidden" }}>
        <ProductImage product={product} height={160} />
        <div style={{ position: "absolute", top: 10, left: 10, background: "rgba(255,255,255,0.9)", borderRadius: 4, padding: 3, display: "flex" }} onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={selected} onChange={onSelect} aria-label={`Select ${product.name}`} style={{ width: 15, height: 15, accentColor: color.gfa500, cursor: "pointer" }} />
        </div>
        <div style={{ position: "absolute", top: 10, right: 10 }}>
          <Badge label={product.status} tone={statusTone(product.status)} />
        </div>
      </div>
      <div style={{ padding: "14px 16px" }}>
        <Tag label={product.category} />
        <h3 style={{ fontFamily: font.serif, fontSize: 14.5, fontWeight: 600, color: color.gfa800, lineHeight: 1.3, margin: "7px 0 6px" }}>{product.name}</h3>
        <div style={{ fontFamily: font.sans, fontSize: 11.5, color: color.gfa300, marginBottom: 10 }}>
          {product.sku} · {product.model}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: font.serif, fontSize: 18, fontWeight: 700, color: color.gfa800, lineHeight: 1 }}>{formatCurrency(product.retailPrice)}</div>
            <div style={{ fontFamily: font.sans, fontSize: 10.5, color: color.gfa300, marginTop: 2 }}>Retail · Dealer: {formatCurrency(product.priceTiers[0]?.price ?? 0)}</div>
          </div>
          <div style={{ fontFamily: font.sans, fontSize: 11.5, fontWeight: product.stockCount < 20 ? 600 : 400, color: product.stockCount < 20 ? color.statusRed : color.gfa300 }}>
            {product.stockCount} in stock{product.stockCount < 20 ? " — low" : ""}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Product form (create / edit) — one plain object, insert/update-ready ─

type FormData = {
  name: string;
  model: string;
  category: Category;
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
  dealerPrice: number;
  distributorPrice: number;
  keyAccountPrice: number;
  supplier: string;
  status: ProductStatus;
  image: string;
};

function emptyForm(p?: Product): FormData {
  return {
    name: p?.name ?? "",
    model: p?.model ?? "",
    category: p?.category ?? "Kitchen",
    description: p?.description ?? "",
    wattage: p?.wattage ?? "",
    voltage: p?.voltage ?? "",
    capacity: p?.capacity ?? "",
    dimensions: p?.dimensions ?? "",
    weight: p?.weight ?? "",
    energyRating: p?.energyRating ?? "A",
    warrantyMonths: p?.warrantyMonths ?? 12,
    warrantyTerms: p?.warrantyTerms ?? "",
    costPrice: p?.costPrice ?? NaN,
    retailPrice: p?.retailPrice ?? NaN,
    dealerPrice: p?.priceTiers[0]?.price ?? NaN,
    distributorPrice: p?.priceTiers[1]?.price ?? NaN,
    keyAccountPrice: p?.priceTiers[2]?.price ?? NaN,
    supplier: p?.supplier ?? SUPPLIERS[0],
    status: p?.status ?? "Active",
    image: p?.image ?? "",
  };
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h3 style={{ fontFamily: font.serif, fontSize: 14.5, fontWeight: 600, color: color.gfa800, margin: "0 0 12px", paddingBottom: 8, borderBottom: `1px solid ${color.gfa100}` }}>{title}</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>{children}</div>
    </div>
  );
}

function Field({ label, htmlFor, children, wide, error }: { label: string; htmlFor?: string; children: ReactNode; wide?: boolean; error?: string }) {
  return (
    <div style={{ gridColumn: wide ? "1 / -1" : undefined }}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && <div style={{ fontFamily: font.sans, fontSize: 11.5, color: color.statusRed, marginTop: 4 }}>{error}</div>}
    </div>
  );
}

function ProductFormModal({ product, onClose, onSave }: { product?: Product; onClose: () => void; onSave: (f: FormData) => void }) {
  const [form, setForm] = useState<FormData>(emptyForm(product));
  const [showErrors, setShowErrors] = useState(false);
  const set = <K extends keyof FormData>(k: K) => (v: FormData[K]) => setForm((f) => ({ ...f, [k]: v }));

  const errors = {
    name: form.name.trim() ? "" : "Product name is required",
    model: form.model.trim() ? "" : "Model number is required",
    retailPrice: Number.isFinite(form.retailPrice) && form.retailPrice > 0 ? "" : "Enter a retail price above 0",
  };
  const valid = !errors.name && !errors.model && !errors.retailPrice;

  function submit(status?: ProductStatus) {
    setShowErrors(true);
    if (!valid) return;
    onSave(status ? { ...form, status } : form);
  }

  return (
    <Modal
      title={product ? "Edit Product" : "Add New Product"}
      onClose={onClose}
      width={560}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          {!product && <Button variant="secondary" onClick={() => submit("Draft")}>Save as Draft</Button>}
          <Button onClick={() => submit()}>{product ? "Save Changes" : "Create Product"}</Button>
        </>
      }
    >
      <FormSection title="Basic Information">
        <Field label="Product Name" htmlFor="pf-name" wide error={showErrors ? errors.name : ""}>
          <TextInput id="pf-name" value={form.name} onChange={set("name")} placeholder="e.g. ArcticPro 500L Refrigerator" />
        </Field>
        <Field label="Model Number" htmlFor="pf-model" error={showErrors ? errors.model : ""}>
          <TextInput id="pf-model" value={form.model} onChange={set("model")} placeholder="e.g. AP-R500-SS" />
        </Field>
        <Field label="Category" htmlFor="pf-cat">
          <Select id="pf-cat" value={form.category} onChange={(v) => set("category")(v as Category)} options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
        </Field>
        <Field label="Status" htmlFor="pf-status">
          <Select id="pf-status" value={form.status} onChange={(v) => set("status")(v as ProductStatus)} options={STATUSES.map((s) => ({ value: s, label: s }))} />
        </Field>
        <Field label="Linked Supplier" htmlFor="pf-sup">
          <Select id="pf-sup" value={form.supplier} onChange={set("supplier")} options={SUPPLIERS.map((s) => ({ value: s, label: s }))} />
        </Field>
        <Field label="Description" htmlFor="pf-desc" wide>
          <Textarea id="pf-desc" value={form.description} onChange={set("description")} rows={3} placeholder="Product description for catalog and dealer materials…" />
        </Field>
        <Field label="Image URL (optional)" htmlFor="pf-img" wide>
          <TextInput id="pf-img" value={form.image} onChange={set("image")} placeholder="/products/local-asset.svg" />
        </Field>
      </FormSection>

      <FormSection title="Specifications">
        <Field label="Wattage" htmlFor="pf-watt"><TextInput id="pf-watt" value={form.wattage} onChange={set("wattage")} placeholder="e.g. 120W (inverter)" /></Field>
        <Field label="Voltage" htmlFor="pf-volt"><TextInput id="pf-volt" value={form.voltage} onChange={set("voltage")} placeholder="e.g. 220–240V / 50Hz" /></Field>
        <Field label="Capacity" htmlFor="pf-cap"><TextInput id="pf-cap" value={form.capacity} onChange={set("capacity")} placeholder="e.g. 500L" /></Field>
        <Field label="Energy Rating" htmlFor="pf-energy">
          <Select id="pf-energy" value={form.energyRating} onChange={set("energyRating")} options={ENERGY_RATINGS.map((r) => ({ value: r, label: r }))} />
        </Field>
        <Field label="Dimensions (L×W×H)" htmlFor="pf-dim"><TextInput id="pf-dim" value={form.dimensions} onChange={set("dimensions")} placeholder="e.g. 178×90×70 cm" /></Field>
        <Field label="Weight" htmlFor="pf-wt"><TextInput id="pf-wt" value={form.weight} onChange={set("weight")} placeholder="e.g. 88 kg" /></Field>
      </FormSection>

      <FormSection title="Warranty">
        <Field label="Warranty Duration (months)" htmlFor="pf-wm"><NumberInput id="pf-wm" value={form.warrantyMonths} onChange={set("warrantyMonths")} min={0} /></Field>
        <div />
        <Field label="Warranty Terms" htmlFor="pf-wterms" wide>
          <Textarea id="pf-wterms" value={form.warrantyTerms} onChange={set("warrantyTerms")} rows={2} placeholder="Parts, labour, exclusions…" />
        </Field>
      </FormSection>

      <FormSection title="Pricing (₱)">
        <Field label="Cost Price" htmlFor="pf-cost"><NumberInput id="pf-cost" value={form.costPrice} onChange={set("costPrice")} min={0} placeholder="0" /></Field>
        <Field label="Retail Price" htmlFor="pf-retail" error={showErrors ? errors.retailPrice : ""}><NumberInput id="pf-retail" value={form.retailPrice} onChange={set("retailPrice")} min={0} placeholder="0" /></Field>
        <Field label="Dealer Price" htmlFor="pf-dealer"><NumberInput id="pf-dealer" value={form.dealerPrice} onChange={set("dealerPrice")} min={0} placeholder="0" /></Field>
        <Field label="Distributor Price" htmlFor="pf-dist"><NumberInput id="pf-dist" value={form.distributorPrice} onChange={set("distributorPrice")} min={0} placeholder="0" /></Field>
        <Field label="Key Account Price" htmlFor="pf-key"><NumberInput id="pf-key" value={form.keyAccountPrice} onChange={set("keyAccountPrice")} min={0} placeholder="0" /></Field>
      </FormSection>
    </Modal>
  );
}

// ─── CSV import modal ──────────────────────────────────────────────────

type ImportRow = { name: string; model: string; category: Category; costPrice: number; retailPrice: number };

function parseImport(text: string): { rows: ImportRow[]; skipped: number } {
  const rows: ImportRow[] = [];
  let skipped = 0;
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const [name, model, cat, cost, retail] = line.split(",").map((s) => s.trim());
    const category = CATEGORIES.find((c) => c.toLowerCase() === (cat ?? "").toLowerCase());
    const costPrice = Number(cost);
    const retailPrice = Number(retail);
    if (!name || !model || !category || !Number.isFinite(costPrice) || !Number.isFinite(retailPrice) || retailPrice <= 0) {
      skipped++;
      continue;
    }
    rows.push({ name, model, category, costPrice, retailPrice });
  }
  return { rows, skipped };
}

function ImportModal({ onClose, onImport }: { onClose: () => void; onImport: (rows: ImportRow[]) => void }) {
  const [text, setText] = useState("");
  const { rows, skipped } = useMemo(() => parseImport(text), [text]);
  return (
    <Modal
      title="Import Products from CSV"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button disabled={rows.length === 0} onClick={() => onImport(rows)}>
            Import {rows.length > 0 ? `${rows.length} product${rows.length > 1 ? "s" : ""}` : ""}
          </Button>
        </>
      }
    >
      <p style={{ fontFamily: font.sans, fontSize: 13, color: color.gfa300, lineHeight: 1.6, margin: "0 0 12px" }}>
        Paste one product per line as <strong style={{ color: color.gfa800 }}>name, model, category, cost price, retail price</strong>. Imported products are added as drafts.
      </p>
      <Textarea
        value={text}
        onChange={setText}
        rows={7}
        placeholder={"AeroFry 5L Air Fryer, AF-5L-BK, Small Appliances, 2400, 3990\nCoolStream Tower Fan, CS-TF40, Cooling & Air Care, 1900, 2990"}
      />
      <div style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300, marginTop: 8 }}>
        {rows.length} valid row{rows.length !== 1 ? "s" : ""}
        {skipped > 0 && <span style={{ color: color.statusAmber, fontWeight: 600 }}> · {skipped} skipped (check category and prices)</span>}
      </div>
    </Modal>
  );
}

// ─── Product detail drawer ───────────────────────────────────────────────

type DetailTab = "overview" | "pricing" | "warranty" | "suppliers";

function StatBox({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <div style={{ background: color.gfa50, borderRadius: 8, padding: "12px 14px", border: `1px solid ${color.gfa100}` }}>
      <div style={{ fontFamily: font.serif, fontSize: 18, fontWeight: 700, color: danger ? color.statusRed : color.gfa800, lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300, marginTop: 3 }}>{label}</div>
    </div>
  );
}

function SpecRows({ rows }: { rows: [string, string][] }) {
  return (
    <>
      {rows.map(([k, v]) => (
        <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${color.gfa50}` }}>
          <span style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa300, minWidth: 120, flexShrink: 0 }}>{k}</span>
          <span style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa800, textAlign: "right" }}>{v}</span>
        </div>
      ))}
    </>
  );
}

function ProductDetailDrawer({ product, onClose, onEdit }: { product: Product; onClose: () => void; onEdit: () => void }) {
  const [tab, setTab] = useState<DetailTab>("overview");
  const margin = product.retailPrice > 0 ? Math.round(((product.retailPrice - product.costPrice) / product.retailPrice) * 100) : 0;
  const highReturn = product.returnRate > 2;

  return (
    <Drawer title={product.name} subtitle={`${product.sku} · ${product.model}`} onClose={onClose} width={520}>
      <div style={{ borderRadius: 8, overflow: "hidden", border: `1px solid ${color.gfa100}`, marginBottom: 14 }}>
        <ProductImage product={product} height={150} />
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Tag label={product.category} />
          <Badge label={product.status} tone={statusTone(product.status)} />
        </div>
        <Button size="small" icon={<IconEdit size={13} />} onClick={onEdit}>Edit</Button>
      </div>

      <Tabs
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "pricing", label: "Pricing History" },
          { id: "warranty", label: "Warranty & Returns" },
          { id: "suppliers", label: "Suppliers" },
        ]}
        active={tab}
        onChange={setTab}
      />

      <div style={{ marginTop: 18 }}>
        {tab === "overview" && (
          <div>
            <p style={{ fontFamily: font.sans, fontSize: 13.5, color: color.ink, lineHeight: 1.7, margin: "0 0 18px" }}>{product.description}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 18 }}>
              <StatBox label="Retail Price" value={formatCurrency(product.retailPrice)} />
              <StatBox label="Stock on Hand" value={formatNumber(product.stockCount)} />
              <StatBox label="Energy Rating" value={product.energyRating} />
            </div>
            <SpecRows
              rows={[
                ["Wattage", product.wattage],
                ["Voltage", product.voltage],
                ["Capacity", product.capacity],
                ["Dimensions", product.dimensions],
                ["Weight", product.weight],
                ["Supplier", product.supplier],
              ]}
            />
          </div>
        )}

        {tab === "pricing" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 18 }}>
              <StatBox label="Cost Price" value={formatCurrency(product.costPrice)} />
              <StatBox label="Retail Price" value={formatCurrency(product.retailPrice)} />
              <StatBox label="Gross Margin" value={`${margin}%`} />
            </div>
            <div style={{ fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: color.gfa800, marginBottom: 2 }}>Retail vs Dealer price — 2026</div>
            <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300, marginBottom: 8 }}>Monthly list price in ₱, January to September</div>
            <div style={{ height: 190, marginBottom: 18 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={product.priceHistory} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} vertical={false} />
                  <XAxis dataKey="date" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v: number) => `₱${(v / 1000).toFixed(0)}k`} tick={chartTheme.axisTick} axisLine={false} tickLine={false} width={44} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={chartTheme.tooltipContentStyle} />
                  <Line type="monotone" dataKey="retail" name="Retail" stroke={color.gfa800} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
                  <Line type="monotone" dataKey="dealer" name="Dealer" stroke={color.gfa300} strokeWidth={1.8} strokeDasharray="4 3" dot={false} activeDot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div style={{ fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: color.gfa800, marginBottom: 10 }}>Price tiers</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {product.priceTiers.map((t) => (
                <div key={t.label} style={{ background: color.gfa50, borderRadius: 8, padding: "10px 12px", border: `1px solid ${color.gfa100}`, textAlign: "center" }}>
                  <div style={{ fontFamily: font.serif, fontSize: 16, fontWeight: 700, color: color.gfa800 }}>{formatCurrency(t.price)}</div>
                  <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300, marginTop: 2 }}>{t.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "warranty" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 18 }}>
              <StatBox label="Warranty Period" value={`${product.warrantyMonths} mo.`} />
              <StatBox label="Open Claims" value={String(product.claimCount)} danger={product.claimCount > 10} />
              <StatBox label="Return Rate" value={`${product.returnRate}%`} />
            </div>
            <div style={{ background: color.gfa50, borderRadius: 10, padding: "16px 18px", border: `1px solid ${color.gfa100}`, marginBottom: 18 }}>
              <div style={{ fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: color.gfa800, marginBottom: 8 }}>Warranty Terms</div>
              <p style={{ fontFamily: font.sans, fontSize: 13, color: color.ink, lineHeight: 1.7, margin: 0 }}>{product.warrantyTerms || "No warranty terms recorded."}</p>
            </div>
            <div style={{ fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: color.gfa800, marginBottom: 10 }}>Claim severity breakdown</div>
            {[
              { label: "Critical (compressor, board)", pct: highReturn ? 40 : 20, tone: color.statusRed },
              { label: "Standard (mechanical)", pct: 45, tone: color.statusAmber },
              { label: "Cosmetic / minor", pct: highReturn ? 15 : 35, tone: color.statusGreen },
            ].map((r) => (
              <div key={r.label} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa800 }}>{r.label}</span>
                  <span style={{ fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: r.tone }}>{r.pct}%</span>
                </div>
                <div style={{ height: 6, background: color.gfa100, borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${r.pct}%`, background: r.tone, borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "suppliers" && (
          <div>
            <div style={{ background: color.gfa50, borderRadius: 10, padding: "18px 20px", border: `1px solid ${color.gfa100}`, marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 8, background: color.gfa100, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: color.gfa500 }}>
                  <IconSupplier size={20} />
                </div>
                <div>
                  <div style={{ fontFamily: font.serif, fontSize: 16, fontWeight: 700, color: color.gfa800, marginBottom: 4 }}>{product.supplier}</div>
                  <div style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa300 }}>Primary manufacturer &amp; supplier</div>
                </div>
              </div>
              <div style={{ marginTop: 14, paddingTop: 6, borderTop: `1px solid ${color.gfa100}` }}>
                <SpecRows
                  rows={[
                    ["Lead Time", "14–21 business days"],
                    ["MOQ", "50 units"],
                    ["Payment Terms", "Net 30"],
                    ["Contract currency", "PHP (₱)"],
                    ["Account Manager", "Carla Reyes"],
                    ["Last PO", "PO-4388 · 3 Sep 2026"],
                  ]}
                />
              </div>
            </div>
            <div style={{ background: color.statusAmberBg, borderRadius: 10, padding: "14px 16px", border: "1px solid #FDE68A" }}>
              <div style={{ fontFamily: font.sans, fontSize: 12.5, fontWeight: 600, color: color.statusAmber, marginBottom: 6 }}>Alternative suppliers on file</div>
              <div style={{ fontFamily: font.sans, fontSize: 12.5, color: color.ink }}>
                {SUPPLIERS.filter((s) => s !== product.supplier).slice(0, 2).join(", ")} — contact Procurement to activate.
              </div>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}

// ─── Main component ─────────────────────────────────────────────────────

type SortChoice = "name" | "retailPrice" | "stockCount";

export default function Products() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  useEffect(() => {
    fetchProducts().then((rows) => { if (rows) setProducts(rows); });
  }, []);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<Category | "">("");
  const [filterStatus, setFilterStatus] = useState<ProductStatus | "">("");
  const [gridSort, setGridSort] = useState<SortChoice>("name");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [detailId, setDetailId] = useState<number | null>(null);
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [showImport, setShowImport] = useState(false);
  const toast = useToast();

  const displayed = useMemo(() => {
    const q = search.toLowerCase();
    const list = products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q) && !p.model.toLowerCase().includes(q)) return false;
      if (filterCat && p.category !== filterCat) return false;
      if (filterStatus && p.status !== filterStatus) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (gridSort === "name") return a.name.localeCompare(b.name);
      if (gridSort === "retailPrice") return b.retailPrice - a.retailPrice;
      return a.stockCount - b.stockCount;
    });
  }, [products, search, filterCat, filterStatus, gridSort]);

  const detailProduct = detailId !== null ? products.find((p) => p.id === detailId) ?? null : null;

  function toggleSelect(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function tiersFrom(f: FormData) {
    return [
      { label: "Dealer", price: num(f.dealerPrice) },
      { label: "Distributor", price: num(f.distributorPrice) },
      { label: "Key Account", price: num(f.keyAccountPrice) },
    ];
  }

  async function handleSave(form: FormData) {
    if (editing === "new") {
      const skuCore = form.model.replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase() || "NEW";
      const draft: Omit<Product, "id"> = {
        name: form.name.trim(),
        sku: `GFA-${form.category.charAt(0)}-${skuCore}`,
        model: form.model.trim(),
        category: form.category,
        status: form.status,
        description: form.description,
        wattage: form.wattage,
        voltage: form.voltage,
        capacity: form.capacity,
        dimensions: form.dimensions,
        weight: form.weight,
        energyRating: form.energyRating,
        warrantyMonths: num(form.warrantyMonths),
        warrantyTerms: form.warrantyTerms,
        costPrice: num(form.costPrice),
        retailPrice: num(form.retailPrice),
        priceTiers: tiersFrom(form),
        supplier: form.supplier,
        stockCount: 0,
        claimCount: 0,
        returnRate: 0,
        priceHistory: [{ date: "Sep", retail: num(form.retailPrice), dealer: num(form.dealerPrice) }],
        hue: color.gfa50,
        image: form.image.trim() || undefined,
      };
      const { product, error } = await createProduct(draft);
      if (error || !product) {
        toast(`Could not save: ${error || "unknown error"}`);
        return;
      }
      setProducts((ps) => [...ps, product]);
      toast(form.status === "Draft" ? "✓ Draft saved" : "✓ Product created");
    } else if (editing) {
      const id = editing.id;
      const current = products.find((p) => p.id === id);
      if (!current) return;
      const updated: Product = {
        ...current,
        name: form.name.trim(),
        model: form.model.trim(),
        category: form.category,
        status: form.status,
        description: form.description,
        wattage: form.wattage,
        voltage: form.voltage,
        capacity: form.capacity,
        dimensions: form.dimensions,
        weight: form.weight,
        energyRating: form.energyRating,
        warrantyMonths: num(form.warrantyMonths),
        warrantyTerms: form.warrantyTerms,
        costPrice: num(form.costPrice),
        retailPrice: num(form.retailPrice),
        priceTiers: tiersFrom(form),
        supplier: form.supplier,
        image: form.image.trim() || undefined,
      };
      const error = await updateProduct(updated);
      if (error) {
        toast(`Could not save: ${error}`);
        return;
      }
      setProducts((ps) => ps.map((p) => (p.id === id ? updated : p)));
      toast("✓ Changes saved");
    }
    setEditing(null);
  }

  async function handleImport(rows: ImportRow[]) {
    const drafts: Omit<Product, "id">[] = rows.map((r) => ({
      name: r.name,
      sku: `GFA-${r.category.charAt(0)}-${r.model.replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase() || "NEW"}`,
      model: r.model,
      category: r.category,
      status: "Draft" as const,
      description: "",
      wattage: "",
      voltage: "",
      capacity: "",
      dimensions: "",
      weight: "",
      energyRating: "A",
      warrantyMonths: 12,
      warrantyTerms: "",
      costPrice: r.costPrice,
      retailPrice: r.retailPrice,
      priceTiers: [
        { label: "Dealer", price: 0 },
        { label: "Distributor", price: 0 },
        { label: "Key Account", price: 0 },
      ],
      supplier: SUPPLIERS[0],
      stockCount: 0,
      claimCount: 0,
      returnRate: 0,
      priceHistory: [{ date: "Sep", retail: r.retailPrice, dealer: 0 }],
      hue: color.gfa50,
    }));
    const { products: created, error } = await createProducts(drafts);
    if (error) {
      toast(`Could not import: ${error}`);
      return;
    }
    setProducts((ps) => [...ps, ...created]);
    toast(`✓ Imported ${created.length} product${created.length > 1 ? "s" : ""} as drafts`);
    setShowImport(false);
  }

  async function bulkSetStatus(status: ProductStatus) {
    const ids = Array.from(selected);
    const error = await setProductsStatus(ids, status);
    if (error) {
      toast(`Could not update: ${error}`);
      return;
    }
    setProducts((ps) => ps.map((p) => (selected.has(p.id) ? { ...p, status } : p)));
    setSelected(new Set());
    toast(`✓ ${ids.length} product${ids.length > 1 ? "s" : ""} set to ${status}`);
  }

  const listColumns: Column<Product>[] = [
    {
      key: "name",
      label: "Product",
      sortable: true,
      sortValue: (p) => p.name.toLowerCase(),
      render: (p) => (
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 8, overflow: "hidden", flexShrink: 0, border: `1px solid ${color.gfa100}` }}>
            <ProductImage product={p} height={44} width={44} />
          </div>
          <div>
            <div style={{ fontFamily: font.sans, fontSize: 13.5, fontWeight: 500, color: color.gfa800 }}>{p.name}</div>
            <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{p.sku} · {p.model}</div>
          </div>
        </div>
      ),
    },
    { key: "category", label: "Category", sortable: true, sortValue: (p) => p.category, render: (p) => <Tag label={p.category} /> },
    { key: "retail", label: "Retail Price", sortable: true, sortValue: (p) => p.retailPrice, render: (p) => <span style={{ fontFamily: font.serif, fontWeight: 700, color: color.gfa800 }}>{formatCurrency(p.retailPrice)}</span> },
    { key: "dealer", label: "Dealer Price", render: (p) => <span style={{ color: color.gfa300 }}>{formatCurrency(p.priceTiers[0]?.price ?? 0)}</span> },
    {
      key: "stock",
      label: "Stock",
      sortable: true,
      sortValue: (p) => p.stockCount,
      render: (p) => <span style={{ color: p.stockCount < 20 ? color.statusRed : color.ink, fontWeight: p.stockCount < 20 ? 600 : 400 }}>{formatNumber(p.stockCount)}</span>,
    },
    { key: "status", label: "Status", sortable: true, sortValue: (p) => p.status, render: (p) => <Badge label={p.status} tone={statusTone(p.status)} /> },
  ];

  const anyFilter = filterCat || filterStatus;

  return (
    <div>
      <PageHeader
        title="Products"
        description={`${displayed.length} product${displayed.length !== 1 ? "s" : ""} · ${products.filter((p) => p.status === "Active").length} active, ${products.filter((p) => p.status === "Discontinued").length} discontinued, ${products.filter((p) => p.status === "Draft").length} draft`}
        action={
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Button variant="secondary" size="small" onClick={() => setShowImport(true)}>Import CSV</Button>
            <ExportButton label="Export CSV" what="product catalog" />
            <Button icon={<IconPlus size={13} />} onClick={() => setEditing("new")}>Add Product</Button>
          </div>
        }
      />

      <Card>
        <FilterBar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name, SKU, model…" />
          <Select value={filterCat} onChange={(v) => setFilterCat(v as Category | "")} options={[{ value: "", label: "All Categories" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]} />
          <Select value={filterStatus} onChange={(v) => setFilterStatus(v as ProductStatus | "")} options={[{ value: "", label: "All Statuses" }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
          {viewMode === "grid" && (
            <Select
              value={gridSort}
              onChange={(v) => setGridSort(v as SortChoice)}
              options={[
                { value: "name", label: "Sort: Name A–Z" },
                { value: "retailPrice", label: "Sort: Price, high to low" },
                { value: "stockCount", label: "Sort: Stock, low to high" },
              ]}
            />
          )}
          <div style={{ marginLeft: "auto" }}>
            <SegmentedControl value={viewMode} onChange={setViewMode} options={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]} />
          </div>
        </FilterBar>
        {anyFilter && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: -6, marginBottom: 16 }}>
            {filterCat && <FilterChip label={filterCat} onRemove={() => setFilterCat("")} />}
            {filterStatus && <FilterChip label={filterStatus} onRemove={() => setFilterStatus("")} />}
          </div>
        )}

        {viewMode === "list" ? (
          <Table
            columns={listColumns}
            rows={displayed}
            selectable
            selectedIds={selected}
            onSelectionChange={setSelected}
            onRowClick={(p) => setDetailId(p.id)}
            pageSize={8}
            emptyMessage="No products match your filters."
            bulkActions={
              <>
                <Button variant="secondary" size="small" onClick={() => toast(`✓ Exported ${selected.size} product${selected.size > 1 ? "s" : ""}`)}>Export selected</Button>
                <Button variant="secondary" size="small" onClick={() => bulkSetStatus("Active")}>Set active</Button>
                <Button variant="secondary" size="small" onClick={() => bulkSetStatus("Discontinued")}>Discontinue</Button>
                <Button variant="destructive" size="small" onClick={() => setSelected(new Set())}>Clear</Button>
              </>
            }
          />
        ) : (
          <>
            {selected.size > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", padding: "8px 14px", background: color.gfa50, borderRadius: radius.control, marginBottom: 14 }}>
                <span style={{ fontFamily: font.sans, fontSize: 12.5, fontWeight: 600, color: color.gfa800 }}>{selected.size} selected</span>
                <Button variant="secondary" size="small" onClick={() => toast(`✓ Exported ${selected.size} product${selected.size > 1 ? "s" : ""}`)}>Export selected</Button>
                <Button variant="secondary" size="small" onClick={() => bulkSetStatus("Active")}>Set active</Button>
                <Button variant="secondary" size="small" onClick={() => bulkSetStatus("Discontinued")}>Discontinue</Button>
                <Button variant="destructive" size="small" onClick={() => setSelected(new Set())}>Clear</Button>
              </div>
            )}
            {displayed.length === 0 ? (
              <EmptyState icon={<IconInventory size={28} />} message="No products match your filters." />
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 16 }}>
                {displayed.map((p) => (
                  <GridCard key={p.id} product={p} selected={selected.has(p.id)} onSelect={() => toggleSelect(p.id)} onClick={() => setDetailId(p.id)} />
                ))}
              </div>
            )}
          </>
        )}
      </Card>

      {detailProduct && !editing && <ProductDetailDrawer product={detailProduct} onClose={() => setDetailId(null)} onEdit={() => setEditing(detailProduct)} />}
      {editing && <ProductFormModal product={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} onSave={handleSave} />}
      {showImport && <ImportModal onClose={() => setShowImport(false)} onImport={handleImport} />}
    </div>
  );
}
