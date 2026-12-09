import { useMemo, useState, type ReactNode } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { color, font, radius, shadow, chartTheme } from "./design-system/tokens";
import { formatCurrency, formatNumber, formatDate } from "./design-system/format";
import { Card, PageHeader, Badge, Button, Tabs, Stars, StatusPipeline, SegmentedControl, InfoTooltip, EmptyState, ExportButton } from "./design-system/primitives";
import { Table, type Column, SearchInput, FilterBar } from "./design-system/table";
import { Modal, Drawer } from "./design-system/overlay";
import { Select, NumberInput, DateInput, Textarea, Checkbox, Label } from "./design-system/inputs";
import { IconPlus, IconTrash, IconSupplier, IconReports, IconMail, IconPhone, IconWarning, IconCheck } from "./design-system/icons";
import { Avatar } from "./design-system/account";
import { useToast } from "./design-system/toast";
import { PO_STEPS, SUPPLIER_STATUSES, poStatusTone, supplierStatusTone } from "./design-system/status";
import { SUPPLIERS, INITIAL_POS, REORDER_SUGGESTIONS, ALL_PRODUCTS, SUPPLIER_CERTIFICATIONS, type Supplier, type PurchaseOrder, type POLineItem, type POStatus, type SupplierStatus } from "./data/procurement";

// ─── Derived values (selector layer — a DB view would take these over) ────

const poTotal = (po: PurchaseOrder) => po.items.reduce((s, l) => s + l.qty * l.unitCost, 0);
const poUnits = (po: PurchaseOrder) => po.items.reduce((s, l) => s + l.qty, 0);
const num = (n: number) => (Number.isFinite(n) ? n : 0);

function ordersForSupplier(supplier: Supplier, pos: PurchaseOrder[]) {
  const live = pos
    .filter((p) => p.supplierId === supplier.id)
    .map((p) => ({ po: p.poNumber, date: p.createdDate, items: p.items.length, value: poTotal(p), status: p.status }));
  const older = supplier.orderHistory.filter((h) => !live.some((l) => l.po === h.po));
  return [...live, ...older].sort((a, b) => (a.date < b.date ? 1 : -1));
}

function defectTone(rate: number): string {
  return rate > 2 ? color.statusRed : rate > 1 ? color.statusAmber : color.statusGreen;
}

// ─── Small shared bits ──────────────────────────────────────────────────

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: color.gfa50, borderRadius: 8, padding: "12px 14px", border: `1px solid ${color.gfa100}` }}>
      <div style={{ fontFamily: font.serif, fontSize: 18, fontWeight: 700, color: color.gfa800, lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300, marginTop: 3 }}>{label}</div>
    </div>
  );
}

function InfoRows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <>
      {rows.map(([k, v]) => (
        <div key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderTop: `1px solid ${color.gfa100}` }}>
          <span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300 }}>{k}</span>
          <span style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa800, fontWeight: 500, textAlign: "right" }}>{v}</span>
        </div>
      ))}
    </>
  );
}

function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: color.gfa800, marginBottom: 8 }}>
      {children}
      {hint && <InfoTooltip text={hint} />}
    </div>
  );
}

// ─── Supplier card ──────────────────────────────────────────────────────

function SupplierCard({ supplier, onClick }: { supplier: Supplier; onClick: () => void }) {
  const [hover, setHover] = useState(false);
  const review = supplier.status === "Under Review";
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: color.white,
        borderRadius: radius.card,
        border: `1.5px solid ${hover ? color.gfa300 : review ? "#FDE68A" : color.gfa100}`,
        boxShadow: shadow.rest,
        cursor: "pointer",
        padding: "18px 20px",
        transition: "border-color 150ms ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: color.gfa50, display: "flex", alignItems: "center", justifyContent: "center", color: color.gfa500 }}>
          <IconSupplier size={20} />
        </div>
        <Badge label={supplier.status} tone={supplierStatusTone(supplier.status)} />
      </div>
      <h3 style={{ fontFamily: font.serif, fontSize: 15, fontWeight: 600, color: color.gfa800, margin: "0 0 4px" }}>{supplier.name}</h3>
      <p style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300, margin: "0 0 12px" }}>
        {supplier.categories.join(" · ")} · {supplier.country}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
        {[
          { label: "MOQ", value: `${supplier.moq} units` },
          { label: "Lead time", value: `${supplier.leadDays} days` },
          { label: "Defect rate", value: `${supplier.defectRate}%` },
          { label: "Payment", value: supplier.paymentTerms },
        ].map((k) => (
          <div key={k.label} style={{ background: color.gfa50, borderRadius: 6, padding: "7px 10px" }}>
            <div style={{ fontFamily: font.sans, fontSize: 10.5, color: color.gfa300 }}>{k.label}</div>
            <div style={{ fontFamily: font.sans, fontSize: 12.5, fontWeight: 500, color: color.gfa800 }}>{k.value}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Stars rating={supplier.qualityRating} />
        <span style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{supplier.contact}</span>
      </div>
    </div>
  );
}

// ─── Supplier detail (4 tabs: Overview / Performance / Orders / Documents) ─

type SupplierTab = "overview" | "performance" | "orders" | "documents";

function SupplierDrawer({ supplier, purchaseOrders, onClose, onCreatePO }: { supplier: Supplier; purchaseOrders: PurchaseOrder[]; onClose: () => void; onCreatePO: (s: Supplier) => void }) {
  const [tab, setTab] = useState<SupplierTab>("overview");
  const toast = useToast();
  const orders = ordersForSupplier(supplier, purchaseOrders);
  const avgOnTime = supplier.performance.reduce((s, p) => s + p.onTime, 0) / supplier.performance.length;
  const avgDefect = supplier.performance.reduce((s, p) => s + p.defect, 0) / supplier.performance.length;
  const certs = SUPPLIER_CERTIFICATIONS[supplier.id] ?? [];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <Drawer title={supplier.name} subtitle={`${supplier.categories.join(", ")} · ${supplier.country}`} onClose={onClose} width={520}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Badge label={supplier.status} tone={supplierStatusTone(supplier.status)} />
          <Stars rating={supplier.qualityRating} />
        </div>
        <Button size="small" icon={<IconPlus size={13} />} onClick={() => onCreatePO(supplier)}>Create PO</Button>
      </div>

      <Tabs
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "performance", label: "Performance" },
          { id: "orders", label: "Orders", count: orders.length },
          { id: "documents", label: "Documents" },
        ]}
        active={tab}
        onChange={setTab}
      />

      <div style={{ marginTop: 18 }}>
        {tab === "overview" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 18 }}>
              <StatBox label="MOQ" value={`${supplier.moq} units`} />
              <StatBox label="Lead time" value={`${supplier.leadDays} days`} />
              <StatBox label="Defect rate" value={`${supplier.defectRate}%`} />
            </div>
            <div style={{ background: color.gfa50, borderRadius: 10, padding: "14px 16px", border: `1px solid ${color.gfa100}` }}>
              <div style={{ fontFamily: font.sans, fontSize: 11, fontWeight: 600, letterSpacing: 0.6, textTransform: "uppercase", color: color.gfa800, marginBottom: 10 }}>Contact</div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <Avatar initials={supplier.contact.split(" ").map((n) => n[0]).join("")} size={36} />
                <div>
                  <div style={{ fontFamily: font.sans, fontSize: 13.5, fontWeight: 500, color: color.gfa800 }}>{supplier.contact}</div>
                  <div style={{ fontFamily: font.sans, fontSize: 11.5, color: color.gfa300 }}>{supplier.contactRole}</div>
                </div>
              </div>
              <InfoRows
                rows={[
                  ["Email", <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><IconMail size={13} />{supplier.email}</span>],
                  ["Phone", <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><IconPhone size={13} />{supplier.phone}</span>],
                  ["Payment terms", supplier.paymentTerms],
                  ["Contract currency", supplier.currency],
                  ["Contract expiry", formatDate(supplier.contractExpiry)],
                  ["GFH account manager", supplier.accountManager],
                ]}
              />
            </div>
          </div>
        )}

        {tab === "performance" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
              <StatBox label="Avg on-time delivery" value={`${avgOnTime.toFixed(1)}%`} />
              <StatBox label="Avg defect rate" value={`${avgDefect.toFixed(1)}%`} />
            </div>
            <SectionTitle hint="On-time % = purchase orders received by the promised date ÷ purchase orders due that month.">On-time delivery % — Apr to Sep 2026</SectionTitle>
            <div style={{ height: 180, marginBottom: 22 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={supplier.performance} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} vertical={false} />
                  <XAxis dataKey="month" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
                  <YAxis domain={[70, 100]} tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v: number) => `${v}%`} />
                  <Tooltip formatter={(v) => `${v}%`} contentStyle={chartTheme.tooltipContentStyle} />
                  <Bar dataKey="onTime" name="On-time" fill={color.gfa500} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <SectionTitle hint="Defect rate = units rejected at goods-in inspection ÷ units received that month. Lower is better.">Quality: defect rate trend % — Apr to Sep 2026</SectionTitle>
            <div style={{ height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={supplier.performance} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} vertical={false} />
                  <XAxis dataKey="month" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
                  <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v: number) => `${v}%`} />
                  <Tooltip formatter={(v) => `${v}%`} contentStyle={chartTheme.tooltipContentStyle} />
                  <Line type="monotone" dataKey="defect" name="Defect rate" stroke={color.gfa800} strokeWidth={2.2} dot={{ r: 3, fill: color.gfa800, strokeWidth: 0 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div>
            <div style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa300, marginBottom: 12 }}>{orders.length} purchase orders on record</div>
            {orders.map((o) => (
              <div key={o.po} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "12px 14px", marginBottom: 8, background: color.gfa50, border: `1px solid ${color.gfa100}`, borderRadius: 8 }}>
                <div>
                  <div style={{ fontFamily: font.sans, fontSize: 13, fontWeight: 600, color: color.gfa800 }}>{o.po}</div>
                  <div style={{ fontFamily: font.sans, fontSize: 11.5, color: color.gfa300 }}>
                    {formatDate(o.date)} · {o.items} line item{o.items > 1 ? "s" : ""}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontFamily: font.serif, fontSize: 15, fontWeight: 700, color: color.gfa800 }}>{formatCurrency(o.value)}</span>
                  <Badge label={o.status} tone={poStatusTone(o.status)} />
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "documents" && (
          <div>
            <SectionTitle>Certifications</SectionTitle>
            {certs.length === 0 ? (
              <div style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa300, marginBottom: 18 }}>No certifications on file.</div>
            ) : (
              <div style={{ marginBottom: 20 }}>
                {certs.map((c) => {
                  const expired = c.validUntil < today;
                  const soon = !expired && c.validUntil < new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
                  return (
                    <div key={c.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "10px 14px", marginBottom: 6, border: `1px solid ${color.gfa100}`, borderRadius: 8 }}>
                      <div>
                        <div style={{ fontFamily: font.sans, fontSize: 12.5, fontWeight: 600, color: color.gfa800 }}>{c.name}</div>
                        <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>
                          {c.issuer} · valid until {formatDate(c.validUntil)}
                        </div>
                      </div>
                      <Badge label={expired ? "Expired" : soon ? "Expiring soon" : "Valid"} tone={expired ? "red" : soon ? "amber" : "green"} />
                    </div>
                  );
                })}
              </div>
            )}
            <SectionTitle>Contract documents</SectionTitle>
            {supplier.contracts.map((c) => (
              <div key={c.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "10px 12px", marginBottom: 6, background: color.gfa50, border: `1px solid ${color.gfa100}`, borderRadius: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ color: color.gfa500, display: "flex" }}><IconReports size={16} /></span>
                  <div>
                    <div style={{ fontFamily: font.sans, fontSize: 12.5, fontWeight: 500, color: color.gfa800 }}>{c.name}</div>
                    <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>
                      {formatDate(c.date)} · {c.size}
                    </div>
                  </div>
                </div>
                <Button variant="secondary" size="small" onClick={() => toast(`✓ Downloading ${c.name}`)}>Download</Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
}

// ─── PO detail drawer ───────────────────────────────────────────────────

function PODrawer({ po, onClose, onAdvance }: { po: PurchaseOrder; onClose: () => void; onAdvance: (id: number, status: POStatus) => void }) {
  const next = PO_STEPS[PO_STEPS.indexOf(po.status) + 1];
  return (
    <Drawer title={po.poNumber} subtitle={`${po.supplierName} · created ${formatDate(po.createdDate)} by ${po.createdBy}`} onClose={onClose} width={480}>
      <div style={{ marginBottom: 20 }}>
        <StatusPipeline steps={PO_STEPS} current={po.status} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 18 }}>
        <StatBox label="Total value" value={formatCurrency(poTotal(po))} />
        <StatBox label="Expected delivery" value={po.expectedDelivery ? formatDate(po.expectedDelivery) : "Not set"} />
        <StatBox label="Units" value={formatNumber(poUnits(po))} />
      </div>

      <SectionTitle>Line items</SectionTitle>
      <div style={{ border: `1px solid ${color.gfa100}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", background: color.gfa50, padding: "8px 14px", borderBottom: `1px solid ${color.gfa100}` }}>
          {["Product", "Qty", "Unit cost", "Subtotal"].map((h) => (
            <div key={h} style={{ fontFamily: font.sans, fontSize: 11, fontWeight: 600, color: color.gfa300, textTransform: "uppercase", letterSpacing: 0.4 }}>{h}</div>
          ))}
        </div>
        {po.items.map((l, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", padding: "10px 14px", borderBottom: i < po.items.length - 1 ? `1px solid ${color.gfa50}` : "none", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa800, fontWeight: 500 }}>{l.productName}</div>
              <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{l.sku}</div>
            </div>
            <div style={{ fontFamily: font.sans, fontSize: 12.5, color: color.ink }}>{formatNumber(l.qty)}</div>
            <div style={{ fontFamily: font.sans, fontSize: 12.5, color: color.ink }}>{formatCurrency(l.unitCost)}</div>
            <div style={{ fontFamily: font.serif, fontSize: 14, fontWeight: 700, color: color.gfa800 }}>{formatCurrency(l.qty * l.unitCost)}</div>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "flex-end", padding: "10px 14px", background: color.gfa50, borderTop: `1px solid ${color.gfa100}` }}>
          <span style={{ fontFamily: font.serif, fontSize: 18, fontWeight: 700, color: color.gfa800 }}>{formatCurrency(poTotal(po))}</span>
        </div>
      </div>

      {po.notes && (
        <div style={{ background: color.gfa50, borderRadius: 8, padding: "12px 14px", border: `1px solid ${color.gfa100}`, marginBottom: 16 }}>
          <div style={{ fontFamily: font.sans, fontSize: 11.5, fontWeight: 600, color: color.gfa800, marginBottom: 4 }}>Notes</div>
          <div style={{ fontFamily: font.sans, fontSize: 13, color: color.ink, lineHeight: 1.6 }}>{po.notes}</div>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 14, borderTop: `1px solid ${color.gfa100}` }}>
        <span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300 }}>Status: {po.status}</span>
        {next ? (
          <Button icon={<IconCheck size={13} />} onClick={() => onAdvance(po.id, next)}>Mark as {next}</Button>
        ) : (
          <span style={{ fontFamily: font.sans, fontSize: 12, fontWeight: 600, color: color.gfa300 }}>Order complete</span>
        )}
      </div>
    </Drawer>
  );
}

// ─── Create PO modal ────────────────────────────────────────────────────

type Line = { productId: number; qty: number; unitCost: number };

function CreatePOModal({ initialSupplier, initialLines, nextNumber, onClose, onSave }: { initialSupplier?: Supplier; initialLines?: Line[]; nextNumber: string; onClose: () => void; onSave: (po: PurchaseOrder) => void }) {
  const [supplierId, setSupplierId] = useState<number>(initialSupplier?.id ?? SUPPLIERS[0].id);
  const [lines, setLines] = useState<Line[]>(initialLines?.length ? initialLines : [{ productId: 0, qty: 1, unitCost: 0 }]);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [notes, setNotes] = useState("");
  const [sendNow, setSendNow] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const supplier = SUPPLIERS.find((s) => s.id === supplierId) ?? SUPPLIERS[0];
  const validLines = lines.filter((l) => l.productId > 0 && num(l.qty) > 0);
  const total = validLines.reduce((s, l) => s + num(l.qty) * num(l.unitCost), 0);
  const units = validLines.reduce((s, l) => s + num(l.qty), 0);
  const belowMoq = validLines.length > 0 && units < supplier.moq;
  const errors = { lines: validLines.length === 0 ? "Add at least one product with a quantity" : "", date: deliveryDate ? "" : "Choose an expected delivery date" };

  function setLine(i: number, patch: Partial<Line>) {
    setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }

  function pickProduct(i: number, productId: number) {
    const p = ALL_PRODUCTS.find((x) => x.id === productId);
    setLine(i, p ? { productId: p.id, unitCost: p.unitCost } : { productId: 0, unitCost: 0 });
  }

  function save() {
    setShowErrors(true);
    if (errors.lines || errors.date) return;
    const items: POLineItem[] = validLines.map((l) => {
      const p = ALL_PRODUCTS.find((x) => x.id === l.productId)!;
      return { productId: p.id, productName: p.name, sku: p.sku, qty: num(l.qty), unitCost: num(l.unitCost) };
    });
    onSave({
      id: Date.now(),
      poNumber: nextNumber,
      supplierId,
      supplierName: supplier.name,
      items,
      totalValue: total,
      status: sendNow ? "Sent" : "Draft",
      expectedDelivery: deliveryDate,
      createdDate: new Date().toISOString().slice(0, 10),
      notes,
      createdBy: "Anika Kowalski",
    });
  }

  return (
    <Modal
      title={`Create Purchase Order · ${nextNumber}`}
      onClose={onClose}
      width={620}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button icon={<IconCheck size={13} />} onClick={save}>{sendNow ? "Send PO" : "Save as Draft"}</Button>
        </>
      }
    >
      <div style={{ marginBottom: 18 }}>
        <Label htmlFor="po-supplier">Supplier</Label>
        <Select id="po-supplier" value={String(supplierId)} onChange={(v) => setSupplierId(Number(v))} options={SUPPLIERS.map((s) => ({ value: String(s.id), label: s.name }))} />
        <div style={{ fontFamily: font.sans, fontSize: 11.5, color: color.gfa300, marginTop: 5 }}>
          Lead time {supplier.leadDays} days · MOQ {supplier.moq} units · {supplier.paymentTerms}
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <Label>Line items</Label>
          <Button variant="secondary" size="small" icon={<IconPlus size={12} />} onClick={() => setLines((ls) => [...ls, { productId: 0, qty: 1, unitCost: 0 }])}>Add line</Button>
        </div>
        <div style={{ border: `1px solid ${color.gfa100}`, borderRadius: 10, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,2.2fr) 84px 120px 40px", background: color.gfa50, borderBottom: `1px solid ${color.gfa100}`, padding: "8px 12px", gap: 8 }}>
            {["Product", "Qty", "Unit cost (₱)", ""].map((h) => (
              <div key={h} style={{ fontFamily: font.sans, fontSize: 11, fontWeight: 600, color: color.gfa300, textTransform: "uppercase", letterSpacing: 0.4 }}>{h}</div>
            ))}
          </div>
          {lines.map((l, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "minmax(0,2.2fr) 84px 120px 40px", gap: 8, padding: "10px 12px", borderBottom: i < lines.length - 1 ? `1px solid ${color.gfa50}` : "none", alignItems: "center" }}>
              <Select value={String(l.productId)} onChange={(v) => pickProduct(i, Number(v))} options={[{ value: "0", label: "Select product…" }, ...ALL_PRODUCTS.map((p) => ({ value: String(p.id), label: p.name }))]} />
              <NumberInput value={l.qty} onChange={(v) => setLine(i, { qty: v })} min={1} />
              <NumberInput value={l.unitCost} onChange={(v) => setLine(i, { unitCost: v })} min={0} />
              <button
                onClick={() => setLines((ls) => ls.filter((_, idx) => idx !== i))}
                disabled={lines.length === 1}
                aria-label="Remove line"
                style={{ background: "none", border: "none", cursor: lines.length === 1 ? "not-allowed" : "pointer", color: lines.length === 1 ? color.gfa100 : color.statusRed, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 36 }}
              >
                <IconTrash size={15} />
              </button>
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: color.gfa50, borderTop: `1px solid ${color.gfa100}` }}>
            <span style={{ fontFamily: font.sans, fontSize: 12.5, color: color.gfa300 }}>
              {formatNumber(units)} units · {validLines.length} product{validLines.length !== 1 ? "s" : ""}
            </span>
            <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300 }}>Total</span>
              <span style={{ fontFamily: font.serif, fontSize: 20, fontWeight: 700, color: color.gfa800 }}>{formatCurrency(total)}</span>
            </span>
          </div>
        </div>
        {showErrors && errors.lines && <div style={{ fontFamily: font.sans, fontSize: 11.5, color: color.statusRed, marginTop: 5 }}>{errors.lines}</div>}
        {belowMoq && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: font.sans, fontSize: 11.5, color: color.statusAmber, marginTop: 6, fontWeight: 600 }}>
            <IconWarning size={13} /> Below this supplier's minimum order of {supplier.moq} units
          </div>
        )}
      </div>

      <div style={{ marginBottom: 14 }}>
        <Label htmlFor="po-date">Expected delivery date</Label>
        <DateInput id="po-date" value={deliveryDate} onChange={setDeliveryDate} />
        {showErrors && errors.date && <div style={{ fontFamily: font.sans, fontSize: 11.5, color: color.statusRed, marginTop: 5 }}>{errors.date}</div>}
      </div>
      <div style={{ marginBottom: 16 }}>
        <Label htmlFor="po-notes">Notes</Label>
        <Textarea id="po-notes" value={notes} onChange={setNotes} rows={2} placeholder="Special instructions, references, urgency…" />
      </div>
      <div style={{ padding: "12px 14px", background: color.gfa50, borderRadius: 8, border: `1px solid ${color.gfa100}` }}>
        <Checkbox checked={sendNow} onChange={setSendNow} label="Send to supplier immediately (unchecked = saved as Draft)" />
      </div>
    </Modal>
  );
}

// ─── Main module ────────────────────────────────────────────────────────

type SubView = "suppliers" | "pos" | "reorder";

export default function Procurement() {
  const [subView, setSubView] = useState<SubView>("suppliers");
  const [suppView, setSuppView] = useState<"grid" | "table">("grid");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<SupplierStatus | "">("");
  const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(null);
  const [purchaseOrders, setPOs] = useState<PurchaseOrder[]>(INITIAL_POS);
  const [poSearch, setPOSearch] = useState("");
  const [poFilter, setPOFilter] = useState<POStatus | "all">("all");
  const [selectedPOId, setSelectedPOId] = useState<number | null>(null);
  const [creating, setCreating] = useState<{ supplier?: Supplier; lines?: Line[] } | null>(null);
  const toast = useToast();

  const filteredSuppliers = useMemo(() => {
    const q = search.toLowerCase();
    return SUPPLIERS.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q) && !s.contact.toLowerCase().includes(q)) return false;
      if (filterStatus && s.status !== filterStatus) return false;
      return true;
    });
  }, [search, filterStatus]);

  const filteredPOs = useMemo(() => {
    const q = poSearch.toLowerCase();
    return purchaseOrders.filter((po) => {
      if (q && !po.poNumber.toLowerCase().includes(q) && !po.supplierName.toLowerCase().includes(q)) return false;
      if (poFilter !== "all" && po.status !== poFilter) return false;
      return true;
    });
  }, [purchaseOrders, poSearch, poFilter]);

  const nextNumber = useMemo(() => {
    const max = purchaseOrders.reduce((m, p) => Math.max(m, parseInt(p.poNumber.replace(/\D/g, ""), 10) || 0), 4400);
    return `PO-${max + 1}`;
  }, [purchaseOrders]);

  const selectedSupplier = selectedSupplierId !== null ? SUPPLIERS.find((s) => s.id === selectedSupplierId) ?? null : null;
  const selectedPO = selectedPOId !== null ? purchaseOrders.find((p) => p.id === selectedPOId) ?? null : null;

  function startPO(supplier?: Supplier, lines?: Line[]) {
    setSelectedSupplierId(null);
    setCreating({ supplier, lines });
  }

  function savePO(po: PurchaseOrder) {
    setPOs((prev) => [po, ...prev]);
    setCreating(null);
    setSubView("pos");
    toast(`✓ ${po.poNumber} ${po.status === "Sent" ? "sent to supplier" : "saved as draft"}`);
  }

  function advancePO(id: number, status: POStatus) {
    setPOs((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    toast(`✓ Marked as ${status}`);
  }

  const supplierColumns: Column<Supplier>[] = [
    { key: "name", label: "Supplier", sortable: true, sortValue: (s) => s.name.toLowerCase(), render: (s) => (<div><div style={{ fontFamily: font.sans, fontSize: 13.5, fontWeight: 500, color: color.gfa800 }}>{s.name}</div><div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{s.country}</div></div>) },
    { key: "cats", label: "Categories", render: (s) => <span style={{ fontSize: 12 }}>{s.categories.join(", ")}</span> },
    { key: "contact", label: "Contact", render: (s) => (<div><div style={{ fontSize: 12.5 }}>{s.contact}</div><div style={{ fontSize: 11, color: color.gfa300 }}>{s.contactRole}</div></div>) },
    { key: "moq", label: "MOQ", sortable: true, sortValue: (s) => s.moq, render: (s) => s.moq },
    { key: "lead", label: "Lead time", sortable: true, sortValue: (s) => s.leadDays, render: (s) => `${s.leadDays} days` },
    { key: "defect", label: "Defect %", sortable: true, sortValue: (s) => s.defectRate, render: (s) => <span style={{ fontWeight: 600, color: defectTone(s.defectRate) }}>{s.defectRate}%</span> },
    { key: "rating", label: "Rating", sortable: true, sortValue: (s) => s.qualityRating, render: (s) => <Stars rating={s.qualityRating} /> },
    { key: "status", label: "Status", sortable: true, sortValue: (s) => s.status, render: (s) => <Badge label={s.status} tone={supplierStatusTone(s.status)} /> },
  ];

  const poColumns: Column<PurchaseOrder>[] = [
    { key: "po", label: "PO number", sortable: true, sortValue: (p) => p.poNumber, render: (p) => (<div><div style={{ fontFamily: font.sans, fontSize: 13.5, fontWeight: 600, color: color.gfa800 }}>{p.poNumber}</div><div style={{ fontSize: 11, color: color.gfa300 }}>{formatDate(p.createdDate)}</div></div>) },
    { key: "supplier", label: "Supplier", sortable: true, sortValue: (p) => p.supplierName.toLowerCase(), render: (p) => p.supplierName },
    { key: "items", label: "Items", render: (p) => (<div><div style={{ fontSize: 12.5 }}>{p.items.length} product{p.items.length > 1 ? "s" : ""}</div><div style={{ fontSize: 11, color: color.gfa300 }}>{formatNumber(poUnits(p))} units</div></div>) },
    { key: "value", label: "Total value", sortable: true, sortValue: (p) => poTotal(p), render: (p) => <span style={{ fontFamily: font.serif, fontSize: 15, fontWeight: 700, color: color.gfa800 }}>{formatCurrency(poTotal(p))}</span> },
    { key: "status", label: "Status", sortable: true, sortValue: (p) => PO_STEPS.indexOf(p.status), render: (p) => <Badge label={p.status} tone={poStatusTone(p.status)} /> },
    { key: "delivery", label: "Expected delivery", sortable: true, sortValue: (p) => p.expectedDelivery, render: (p) => (p.expectedDelivery ? formatDate(p.expectedDelivery) : "—") },
    { key: "by", label: "Created by", render: (p) => <span style={{ color: color.gfa300 }}>{p.createdBy}</span> },
  ];

  const openPOs = purchaseOrders.filter((p) => p.status !== "Closed").length;

  return (
    <div>
      <PageHeader
        title="Supplier & Procurement"
        description={`${SUPPLIERS.filter((s) => s.status === "Active").length} active suppliers · ${openPOs} open purchase orders`}
        action={<Button icon={<IconPlus size={13} />} onClick={() => startPO()}>Create PO</Button>}
      />

      <div style={{ marginBottom: 20 }}>
        <Tabs
          tabs={[
            { id: "suppliers", label: "Supplier Directory", count: SUPPLIERS.length },
            { id: "pos", label: "Purchase Orders", count: purchaseOrders.length },
            { id: "reorder", label: "Reorder Suggestions", count: REORDER_SUGGESTIONS.length },
          ]}
          active={subView}
          onChange={setSubView}
        />
      </div>

      {subView === "suppliers" && (
        <div>
          <Card style={{ marginBottom: 16, padding: "14px 16px" }}>
            <FilterBar>
              <SearchInput value={search} onChange={setSearch} placeholder="Search suppliers or contacts…" />
              <Select value={filterStatus} onChange={(v) => setFilterStatus(v as SupplierStatus | "")} options={[{ value: "", label: "All Statuses" }, ...SUPPLIER_STATUSES.map((s) => ({ value: s, label: s }))]} />
              <div style={{ marginLeft: "auto" }}>
                <SegmentedControl value={suppView} onChange={setSuppView} options={[{ value: "grid", label: "Grid" }, { value: "table", label: "Table" }]} />
              </div>
            </FilterBar>
          </Card>
          {filteredSuppliers.length === 0 ? (
            <Card><EmptyState icon={<IconSupplier size={28} />} message="No suppliers match your filters." /></Card>
          ) : suppView === "grid" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
              {filteredSuppliers.map((s) => (
                <SupplierCard key={s.id} supplier={s} onClick={() => setSelectedSupplierId(s.id)} />
              ))}
            </div>
          ) : (
            <Card>
              <Table columns={supplierColumns} rows={filteredSuppliers} onRowClick={(s) => setSelectedSupplierId(s.id)} pageSize={8} />
            </Card>
          )}
        </div>
      )}

      {subView === "pos" && (
        <div>
          <Card style={{ marginBottom: 16, padding: "14px 16px" }}>
            <FilterBar>
              <SearchInput value={poSearch} onChange={setPOSearch} placeholder="Search by PO number or supplier…" />
              <SegmentedControl
                value={poFilter}
                onChange={setPOFilter}
                options={[{ value: "all" as const, label: `All (${purchaseOrders.length})` }, ...PO_STEPS.map((s) => ({ value: s, label: `${s} (${purchaseOrders.filter((p) => p.status === s).length})` }))]}
              />
              <div style={{ marginLeft: "auto" }}>
                <ExportButton what="purchase orders" />
              </div>
            </FilterBar>
          </Card>
          <Card>
            <Table columns={poColumns} rows={filteredPOs} onRowClick={(p) => setSelectedPOId(p.id)} pageSize={8} emptyMessage="No purchase orders match." />
          </Card>
        </div>
      )}

      {subView === "reorder" && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: color.statusAmberBg, border: "1px solid #FDE68A", borderRadius: radius.card, padding: "14px 18px", marginBottom: 18 }}>
            <span style={{ color: color.statusAmber, display: "flex" }}><IconWarning size={20} /></span>
            <div>
              <div style={{ fontFamily: font.sans, fontSize: 13.5, fontWeight: 600, color: "#92400E" }}>{REORDER_SUGGESTIONS.length} products are at or below reorder threshold</div>
              <div style={{ fontFamily: font.sans, fontSize: 12.5, color: "#92400E", marginTop: 2 }}>Suggested quantities are based on 30-day average sales velocity. Create an order per product.</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {REORDER_SUGGESTIONS.map((r) => {
              const supplier = SUPPLIERS.find((s) => s.id === r.supplierId)!;
              const critical = r.qty < r.reorderLevel * 0.3;
              return (
                <Card key={r.productId}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 3 }}>
                        <span style={{ fontFamily: font.serif, fontSize: 15.5, fontWeight: 600, color: color.gfa800 }}>{r.name}</span>
                        <Badge label={critical ? "Critical" : "Low stock"} tone={critical ? "red" : "amber"} />
                      </div>
                      <div style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300, marginBottom: 12 }}>{r.sku} · Supplier: {r.supplier}</div>
                      <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
                        {[
                          { label: "Current stock", value: String(r.qty), tone: critical ? color.statusRed : color.statusAmber },
                          { label: "Reorder level", value: String(r.reorderLevel), tone: color.gfa800 },
                          { label: "Suggested qty", value: String(r.suggestedQty), tone: color.gfa500 },
                          { label: "Est. PO value", value: formatCurrency(r.suggestedQty * r.unitCost), tone: color.gfa800 },
                        ].map((k) => (
                          <div key={k.label}>
                            <div style={{ fontFamily: font.sans, fontSize: 10.5, color: color.gfa300, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 2 }}>{k.label}</div>
                            <div style={{ fontFamily: font.serif, fontSize: 17, fontWeight: 700, color: k.tone }}>{k.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ fontFamily: font.sans, fontSize: 11.5, color: color.gfa300, textAlign: "right" }}>
                        Lead time {supplier.leadDays} days
                        <br />
                        MOQ {supplier.moq} units
                      </div>
                      <Button size="small" icon={<IconPlus size={12} />} onClick={() => startPO(supplier, [{ productId: r.productId, qty: r.suggestedQty, unitCost: r.unitCost }])}>Create PO</Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {selectedSupplier && <SupplierDrawer supplier={selectedSupplier} purchaseOrders={purchaseOrders} onClose={() => setSelectedSupplierId(null)} onCreatePO={(s) => startPO(s)} />}
      {selectedPO && <PODrawer po={selectedPO} onClose={() => setSelectedPOId(null)} onAdvance={advancePO} />}
      {creating && <CreatePOModal initialSupplier={creating.supplier} initialLines={creating.lines} nextNumber={nextNumber} onClose={() => setCreating(null)} onSave={savePO} />}
    </div>
  );
}
