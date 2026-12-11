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

import { PRODUCTS, deriveStatus, type Status, type Category, type Zone, type MoveType, type StockMove, type Product } from "./data/inventory";
import { useInventoryStore } from "./inventory-store";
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
  const { products, adjustStock } = useInventoryStore();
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
    adjustStock(id, delta, reason, note);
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
