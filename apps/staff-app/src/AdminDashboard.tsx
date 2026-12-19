import { useEffect, useState } from "react";
import { color, font } from "./design-system/tokens";
import { formatDateLong, formatNumber } from "./design-system/format";
import { Card, PageHeader, Badge } from "./design-system/primitives";
import { useSalesStore } from "./sales-store";
import { fetchProducts } from "./data/productsApi";
import type { Product } from "./data/products";

function Metric({
  label,
  value,
  description,
  accent,
}: {
  label: string;
  value: string | number;
  description: string;
  accent: string;
}) {
  return (
    <Card>
      <div style={{ borderLeft: `4px solid ${accent}`, paddingLeft: 14 }}>
        <div style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300 }}>
          {label}
        </div>
        <div style={{ fontFamily: font.serif, fontSize: 30, fontWeight: 700, color: color.gfa800, marginTop: 8 }}>
          {value}
        </div>
        <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300, marginTop: 5 }}>
          {description}
        </div>
      </div>
    </Card>
  );
}

export default function AdminDashboard() {
  const { orders } = useSalesStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      const result = await fetchProducts();

      if (!active) return;

      if (result === null) {
        setError("Unable to retrieve products from Supabase.");
      } else {
        setProducts(result);
      }

      setLoading(false);
    }

    void loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const activeProducts = products.filter((p) => p.status === "Active");
  const lowStock = products.filter(
    (p) => p.status === "Active" && p.stockCount > 0 && p.stockCount <= 10,
  );
  const outOfStock = products.filter(
    (p) => p.status === "Active" && p.stockCount <= 0,
  );

  const recentOrders = [...orders].slice(0, 6);

  return (
    <div>
      <PageHeader
        title="Management Overview"
        description={`${formatDateLong(new Date())} � Home Appliances Division`}
      />

      <div style={{ background: color.gfa50, border: `1px solid ${color.gfa100}`, borderRadius: 10, padding: 18, marginBottom: 20 }}>
        <div style={{ fontFamily: font.sans, fontSize: 12, fontWeight: 700, color: color.gfa500, letterSpacing: 1 }}>
          ADMINISTRATION
        </div>
        <h2 style={{ fontFamily: font.serif, fontSize: 23, color: color.gfa800, margin: "8px 0" }}>
          Business and Inventory Overview
        </h2>
        <p style={{ fontFamily: font.sans, fontSize: 13, lineHeight: 1.6, color: color.gfa300, margin: 0 }}>
          Monitor product availability, review order activity, and oversee the Home Appliances division.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14, marginBottom: 20 }}>
        <Metric
          label="Total Products"
          value={loading ? "�" : formatNumber(products.length)}
          description="Products recorded in Supabase"
          accent={color.gfa500}
        />
        <Metric
          label="Active Products"
          value={loading ? "�" : formatNumber(activeProducts.length)}
          description="Available product listings"
          accent="#23865B"
        />
        <Metric
          label="Low Stock"
          value={loading ? "�" : formatNumber(lowStock.length)}
          description="Active products with 1�10 units"
          accent="#D58B25"
        />
        <Metric
          label="Out of Stock"
          value={loading ? "�" : formatNumber(outOfStock.length)}
          description="Active products with zero units"
          accent="#C94B4B"
        />
      </div>

      {error && (
        <Card>
          <Badge label="Data loading error" tone="red" />
          <p style={{ fontFamily: font.sans, fontSize: 13, color: color.gfa800 }}>
            {error}
          </p>
        </Card>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 20 }}>
        <Card>
          <h3 style={{ fontFamily: font.serif, color: color.gfa800, margin: "0 0 8px" }}>
            Order Activity
          </h3>
          <div style={{ fontFamily: font.serif, fontSize: 32, fontWeight: 700, color: color.gfa800 }}>
            {orders.length}
          </div>
          <p style={{ fontFamily: font.sans, fontSize: 12, color: color.gfa300, marginBottom: 0 }}>
            Orders currently available in the sales system, including historical records.
          </p>
        </Card>

        <Card>
          <h3 style={{ fontFamily: font.serif, color: color.gfa800, margin: "0 0 8px" }}>
            Management Priorities
          </h3>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${color.gfa100}` }}>
            <span style={{ fontFamily: font.sans, fontSize: 13, color: color.gfa800 }}>Low-stock products</span>
            <Badge label={String(lowStock.length)} tone="amber" />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
            <span style={{ fontFamily: font.sans, fontSize: 13, color: color.gfa800 }}>Out-of-stock products</span>
            <Badge label={String(outOfStock.length)} tone="red" />
          </div>
        </Card>
      </div>

      <Card>
        <h3 style={{ fontFamily: font.serif, fontSize: 18, color: color.gfa800, margin: "0 0 16px" }}>
          Inventory Management Overview
        </h3>

        {loading ? (
          <p style={{ fontFamily: font.sans, color: color.gfa300 }}>Loading products from Supabase...</p>
        ) : products.length === 0 ? (
          <p style={{ fontFamily: font.sans, color: color.gfa300 }}>No products found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: font.sans, fontSize: 12 }}>
              <thead>
                <tr style={{ textAlign: "left", color: color.gfa300, borderBottom: `1px solid ${color.gfa100}` }}>
                  <th style={{ padding: 12 }}>Product</th>
                  <th style={{ padding: 12 }}>SKU</th>
                  <th style={{ padding: 12 }}>Category</th>
                  <th style={{ padding: 12 }}>Stock</th>
                  <th style={{ padding: 12 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 8).map((product) => (
                  <tr key={product.id} style={{ borderBottom: `1px solid ${color.gfa50}` }}>
                    <td style={{ padding: 12, color: color.gfa800, fontWeight: 600 }}>{product.name}</td>
                    <td style={{ padding: 12, color: color.gfa300 }}>{product.sku}</td>
                    <td style={{ padding: 12, color: color.gfa300 }}>{product.category}</td>
                    <td style={{ padding: 12, color: color.gfa800 }}>{formatNumber(product.stockCount)}</td>
                    <td style={{ padding: 12 }}>
                      {product.status === "Active" ? (
                        product.stockCount <= 0 ? <Badge label="Out of Stock" tone="red" /> :
                        product.stockCount <= 10 ? <Badge label="Low Stock" tone="amber" /> :
                        <Badge label="Active" tone="green" />
                      ) : (
                        <Badge label={product.status} tone="neutral" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300, marginBottom: 0 }}>
          Showing up to 8 products. Stock information is retrieved from the Supabase products table.
        </p>
      </Card>

      <Card>
        <h3 style={{ fontFamily: font.serif, fontSize: 18, color: color.gfa800, margin: "0 0 14px" }}>
          Recent Order Records
        </h3>
        {recentOrders.length === 0 ? (
          <p style={{ fontFamily: font.sans, fontSize: 13, color: color.gfa300 }}>No order records available.</p>
        ) : recentOrders.map((order) => (
          <div key={order.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: `1px solid ${color.gfa50}` }}>
            <div>
              <div style={{ fontFamily: font.sans, fontSize: 13, fontWeight: 600, color: color.gfa800 }}>{order.orderNumber}</div>
              <div style={{ fontFamily: font.sans, fontSize: 11, color: color.gfa300 }}>{order.customerName} � {order.date}</div>
            </div>
            <Badge label={order.status} tone={order.status === "Cancelled" ? "red" : order.status === "Paid" || order.status === "Delivered" ? "green" : "amber"} />
          </div>
        ))}
      </Card>
    </div>
  );
}
