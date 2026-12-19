
import { useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "./data/products";
import { fetchProducts } from "./data/productsApi";
import type { SalesOrder } from "./data/sales";
import { useSalesStore } from "./sales-store";
import { formatCurrency } from "./design-system/format";
import { useToast } from "./design-system/toast";
import { supabase } from "./lib/supabase";

type CatalogProduct = Product;
type CartLine = { product: CatalogProduct; qty: number };

export default function POS() {
  const { addOrder } = useSalesStore();
  const toast = useToast();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cashReceived, setCashReceived] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<SalesOrder | null>(null);

  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const processingRef = useRef(false);

  async function loadProducts() {
    setProductsLoading(true);
    setProductsError("");

    try {
      const data = await fetchProducts();

      if (!data) {
        setProductsError("Unable to load products from the database.");
        return false;
      }

      setCatalogProducts(data);
      return true;
    } catch (error) {
      console.error("Unable to load POS products:", error);
      setProductsError("Unable to load products. Please try again.");
      return false;
    } finally {
      setProductsLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, []);

  const activeProducts = useMemo(
    () => catalogProducts.filter((product) => product.status === "Active"),
    [catalogProducts]
  );

  const getStock = (sku: string) =>
    Number(
      catalogProducts.find((product) => product.sku === sku)?.stockCount ?? 0
    );

  const visibleProducts = activeProducts.filter((product) => {
    const term = search.trim().toLowerCase();

    return (
      !term ||
      product.name.toLowerCase().includes(term) ||
      product.sku.toLowerCase().includes(term) ||
      product.category.toLowerCase().includes(term)
    );
  });

  const total = cart.reduce(
    (sum, line) => sum + line.product.retailPrice * line.qty,
    0
  );

  const cash = Number(cashReceived) || 0;
  const change = Math.max(0, cash - total);
  const units = cart.reduce((sum, line) => sum + line.qty, 0);

  function addToCart(product: CatalogProduct) {
    const stock = getStock(product.sku);

    if (stock <= 0) {
      toast("This product is out of stock.", "red");
      return;
    }

    setCart((current) => {
      const existing = current.find(
        (line) => line.product.sku === product.sku
      );

      if (existing) {
        if (existing.qty >= stock) {
          toast("Available stock limit reached.", "amber");
          return current;
        }

        return current.map((line) =>
          line.product.sku === product.sku
            ? { ...line, qty: line.qty + 1 }
            : line
        );
      }

      return [...current, { product, qty: 1 }];
    });

    toast("Product added to cart.", "green");
  }

  function changeQuantity(sku: string, delta: number) {
    const stock = getStock(sku);

    setCart((current) =>
      current
        .map((line) => {
          if (line.product.sku !== sku) return line;

          const nextQty = line.qty + delta;

          if (nextQty > stock) {
            toast("Quantity exceeds available stock.", "amber");
            return line;
          }

          return { ...line, qty: nextQty };
        })
        .filter((line) => line.qty > 0)
    );
  }

  function removeFromCart(sku: string) {
    setCart((current) =>
      current.filter((line) => line.product.sku !== sku)
    );
  }

  async function completeSale() {
    if (processingRef.current) return;

    if (cart.length === 0) {
      toast("Please add products to the cart first.", "amber");
      return;
    }

    if (cash < total) {
      toast("Cash received is not enough to complete payment.", "red");
      return;
    }

    const orderNumber = `POS-${Date.now()}`;

    processingRef.current = true;
    setProcessing(true);

    try {
      const { data, error } = await supabase.rpc("complete_pos_sale", {
        p_sale_number: orderNumber,
        p_items: cart.map((line) => ({
          sku: line.product.sku,
          qty: line.qty,
        })),
        p_customer_name: customerName.trim() || "Walk-in Customer",
        p_cash_received: cash,
      });

      if (error) {
        throw error;
      }

      const sale = data as {
        success: boolean;
        message?: string;
        sale_id: number;
        sale_number: string;
        total: number;
        cash_received: number;
        change_due: number;
        items: {
          productName: string;
          sku: string;
          qty: number;
          unitPrice: number;
        }[];
      };

      if (!sale?.success) {
        toast(sale?.message || "Unable to complete sale.", "red");
        return;
      }

      const savedOrder: SalesOrder = {
        id: Number(sale.sale_id),
        orderNumber: sale.sale_number,
        customerId: 0,
        customerName: customerName.trim() || "Walk-in Customer",
        date: new Date().toISOString().slice(0, 10),
        items: (sale.items ?? []).map((item) => ({
          productId:
            catalogProducts.find((product) => product.sku === item.sku)?.id ??
            0,
          productName: item.productName,
          sku: item.sku,
          qty: Number(item.qty),
          unitPrice: Number(item.unitPrice),
        })),
        total: Number(sale.total),
        status: "Paid",
        installment: false,
        warrantyAddon: false,
        installation: "",
        notes: `Walk-in POS sale. Cash received: ${formatCurrency(
          Number(sale.cash_received)
        )}. Change: ${formatCurrency(Number(sale.change_due))}.`,
      };

      addOrder(savedOrder);
      setReceipt(savedOrder);
      setCart([]);
      setCashReceived("");
      setCustomerName("");
      setSearch("");

      const refreshed = await loadProducts();

      if (!refreshed) {
        toast(
          "Sale saved, but the product stock display could not refresh. Please refresh the page.",
          "amber"
        );
      } else {
        toast("Sale completed and saved successfully.", "green");
      }
    } catch (error) {
      toast(
        error instanceof Error
          ? error.message
          : "Unable to complete sale. Please try again.",
        "red"
      );
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  }

  const pageStyle = {
    fontFamily: "Arial, sans-serif",
    color: "#243247",
  } as const;

  const panelStyle = {
    background: "#ffffff",
    border: "1px solid #e3e9f0",
    borderRadius: 12,
    padding: 18,
  } as const;

  const buttonStyle = {
    border: "none",
    borderRadius: 8,
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 600,
  } as const;

  return (
    <div style={pageStyle}>
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          .pos-receipt, .pos-receipt * { visibility: visible !important; }
          .pos-receipt {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            border: none !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="no-print" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 25, color: "#123b67" }}>
              Point of Sale
            </h1>
            <p style={{ margin: "6px 0 0", color: "#738196", fontSize: 13 }}>
              Walk-in customer transactions and cash payments
            </p>
          </div>

          <div
            style={{
              background: "#eaf2fb",
              color: "#174b7c",
              padding: "10px 15px",
              borderRadius: 9,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Walk-in POS
          </div>
        </div>
      </div>

      <div
        className="no-print"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.5fr) minmax(320px, 0.9fr)",
          gap: 18,
          alignItems: "start",
        }}
      >
        <section style={panelStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 14,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 17 }}>Product Catalog</h2>
            <span style={{ color: "#738196", fontSize: 12 }}>
              {productsLoading ? "Loading..." : `${visibleProducts.length} products`}
            </span>
          </div>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search product name, SKU, or category..."
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: 12,
              border: "1px solid #d8e0e9",
              borderRadius: 8,
              marginBottom: 16,
              fontSize: 13,
            }}
          />

          {productsLoading ? (
            <p style={{ color: "#778599", textAlign: "center", padding: 25 }}>
              Loading products from GFH...
            </p>
          ) : productsError ? (
            <div style={{ textAlign: "center", padding: 25 }}>
              <p style={{ color: "#b42318" }}>{productsError}</p>
              <button
                onClick={() => void loadProducts()}
                style={{
                  ...buttonStyle,
                  background: "#174b7c",
                  color: "#ffffff",
                }}
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(205px, 1fr))",
                  gap: 12,
                }}
              >
                {visibleProducts.map((product) => {
                  const stock = getStock(product.sku);
                  const unavailable = stock <= 0;

                  return (
                    <div
                      key={product.id}
                      style={{
                        border: "1px solid #e4eaf1",
                        borderRadius: 10,
                        padding: 14,
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <div style={{ fontSize: 11, color: "#7b899b" }}>
                        {product.category}
                      </div>

                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          lineHeight: 1.4,
                          minHeight: 40,
                        }}
                      >
                        {product.name}
                      </div>

                      <div style={{ fontSize: 11, color: "#8290a1" }}>
                        SKU: {product.sku}
                      </div>

                      <div
                        style={{
                          fontSize: 17,
                          fontWeight: 700,
                          color: "#174b7c",
                        }}
                      >
                        {formatCurrency(product.retailPrice)}
                      </div>

                      <div
                        style={{
                          fontSize: 12,
                          color: unavailable
                            ? "#b42318"
                            : stock <= 10
                              ? "#a15c00"
                              : "#39734d",
                        }}
                      >
                        {unavailable
                          ? "Out of stock"
                          : `${stock} units available`}
                      </div>

                      <button
                        onClick={() => addToCart(product)}
                        disabled={unavailable}
                        style={{
                          ...buttonStyle,
                          background: unavailable ? "#e6e9ed" : "#174b7c",
                          color: unavailable ? "#77808b" : "#ffffff",
                          marginTop: "auto",
                        }}
                      >
                        {unavailable ? "Unavailable" : "Add to Cart"}
                      </button>
                    </div>
                  );
                })}
              </div>

              {visibleProducts.length === 0 && (
                <p
                  style={{
                    color: "#778599",
                    textAlign: "center",
                    padding: 25,
                  }}
                >
                  No matching active products found.
                </p>
              )}
            </>
          )}
        </section>

        <section style={{ ...panelStyle, position: "sticky", top: 12 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 17 }}>Current Transaction</h2>
            <span style={{ fontSize: 12, color: "#738196" }}>
              {units} units
            </span>
          </div>

          <label
            style={{
              display: "block",
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Customer name (optional)
          </label>

          <input
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            placeholder="Walk-in Customer"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: 10,
              border: "1px solid #d8e0e9",
              borderRadius: 8,
              marginBottom: 16,
            }}
          />

          {cart.length === 0 ? (
            <div
              style={{
                padding: "35px 10px",
                textAlign: "center",
                color: "#8290a1",
                fontSize: 13,
              }}
            >
              Your cart is empty. Add products from the catalog.
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                marginBottom: 16,
              }}
            >
              {cart.map((line) => (
                <div
                  key={line.product.sku}
                  style={{
                    borderBottom: "1px solid #edf0f4",
                    paddingBottom: 12,
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 13 }}>
                    {line.product.name}
                  </div>

                  <div
                    style={{
                      fontSize: 12,
                      color: "#738196",
                      marginTop: 4,
                    }}
                  >
                    {formatCurrency(line.product.retailPrice)} each
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 9,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 9,
                      }}
                    >
                      <button
                        onClick={() => changeQuantity(line.product.sku, -1)}
                        style={{
                          ...buttonStyle,
                          padding: "5px 10px",
                          background: "#edf2f7",
                        }}
                      >
                        −
                      </button>

                      <strong>{line.qty}</strong>

                      <button
                        onClick={() => changeQuantity(line.product.sku, 1)}
                        style={{
                          ...buttonStyle,
                          padding: "5px 10px",
                          background: "#edf2f7",
                        }}
                      >
                        +
                      </button>
                    </div>

                    <strong style={{ fontSize: 13 }}>
                      {formatCurrency(line.product.retailPrice * line.qty)}
                    </strong>

                    <button
                      onClick={() => removeFromCart(line.product.sku)}
                      style={{
                        ...buttonStyle,
                        padding: "5px 8px",
                        background: "#fff0ef",
                        color: "#b42318",
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ borderTop: "1px solid #e5eaf0", paddingTop: 14 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 14,
                fontSize: 15,
              }}
            >
              <strong>Total Amount</strong>
              <strong style={{ color: "#174b7c", fontSize: 20 }}>
                {formatCurrency(total)}
              </strong>
            </div>

            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              Cash Received (₱)
            </label>

            <input
              type="number"
              min="0"
              value={cashReceived}
              onChange={(event) => setCashReceived(event.target.value)}
              placeholder="Enter amount received"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: 11,
                border: "1px solid #d8e0e9",
                borderRadius: 8,
                marginBottom: 12,
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: 12,
                background: "#f0f6fc",
                borderRadius: 8,
                marginBottom: 14,
              }}
            >
              <strong style={{ fontSize: 13 }}>Change</strong>
              <strong style={{ fontSize: 17, color: "#237447" }}>
                {formatCurrency(change)}
              </strong>
            </div>

            <button
              onClick={completeSale}
              disabled={
                processing ||
                productsLoading ||
                cart.length === 0 ||
                cash < total ||
                total <= 0
              }
              style={{
                ...buttonStyle,
                width: "100%",
                padding: 14,
                background:
                  processing ||
                  productsLoading ||
                  cart.length === 0 ||
                  cash < total ||
                  total <= 0
                    ? "#aebbc9"
                    : "#167344",
                color: "#ffffff",
                fontSize: 14,
              }}
            >
              {processing ? "Processing..." : "Complete Sale"}
            </button>

            <button
              onClick={() => {
                setCart([]);
                setCashReceived("");
                setCustomerName("");
              }}
              style={{
                ...buttonStyle,
                width: "100%",
                marginTop: 8,
                background: "#f0f2f5",
                color: "#526174",
              }}
            >
              Clear Transaction
            </button>
          </div>
        </section>
      </div>

      {receipt && (
        <section
          className="pos-receipt"
          style={{
            ...panelStyle,
            maxWidth: 520,
            margin: "24px auto",
            padding: 26,
          }}
        >
          <div
            style={{
              textAlign: "center",
              borderBottom: "1px dashed #aeb8c4",
              paddingBottom: 16,
            }}
          >
            <h2 style={{ margin: 0, color: "#123b67" }}>GFH CORP</h2>
            <p style={{ margin: "5px 0", fontSize: 12 }}>Home Appliances</p>
            <strong style={{ fontSize: 16 }}>SALES RECEIPT</strong>

            <p style={{ margin: "8px 0 0", fontSize: 12 }}>
              Transaction: {receipt.orderNumber}
            </p>

            <p style={{ margin: "4px 0 0", fontSize: 12 }}>
              Date: {receipt.date}
            </p>
          </div>

          <div style={{ padding: "14px 0", fontSize: 13 }}>
            <div>Customer: {receipt.customerName}</div>
            <div style={{ marginTop: 5 }}>Payment: Cash</div>
          </div>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 12,
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid #aeb8c4",
                  textAlign: "left",
                }}
              >
                <th style={{ padding: "8px 4px" }}>Item</th>
                <th style={{ padding: "8px 4px", textAlign: "center" }}>
                  Qty
                </th>
                <th style={{ padding: "8px 4px", textAlign: "right" }}>
                  Amount
                </th>
              </tr>
            </thead>

            <tbody>
              {receipt.items.map((item) => (
                <tr
                  key={item.sku}
                  style={{ borderBottom: "1px solid #edf0f4" }}
                >
                  <td style={{ padding: "9px 4px" }}>
                    {item.productName}
                  </td>
                  <td style={{ padding: "9px 4px", textAlign: "center" }}>
                    {item.qty}
                  </td>
                  <td style={{ padding: "9px 4px", textAlign: "right" }}>
                    {formatCurrency(item.qty * item.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div
            style={{
              borderTop: "1px dashed #aeb8c4",
              marginTop: 12,
              paddingTop: 12,
              fontSize: 13,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 7,
              }}
            >
              <strong>Total</strong>
              <strong>{formatCurrency(receipt.total)}</strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 7,
              }}
            >
              <span>Cash received</span>
              <span>
                {formatCurrency(
                  Number(
                    receipt.notes
                      .match(/Cash received: ₱([\d,]+)/)?.[1]
                      ?.replace(/,/g, "") || 0
                  )
                )}
              </span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>Change</strong>
              <strong>{receipt.notes.split("Change: ")[1] || "—"}</strong>
            </div>
          </div>

          <p style={{ textAlign: "center", fontSize: 12, marginTop: 22 }}>
            Thank you for shopping with GFH Corp!
          </p>

          <div
            className="no-print"
            style={{ display: "flex", gap: 10, marginTop: 18 }}
          >
            <button
              onClick={() => window.print()}
              style={{
                ...buttonStyle,
                flex: 1,
                background: "#174b7c",
                color: "#fff",
              }}
            >
              Print Receipt
            </button>

            <button
              onClick={() => setReceipt(null)}
              style={{
                ...buttonStyle,
                background: "#edf0f4",
                color: "#526174",
              }}
            >
              Close
            </button>
          </div>
        </section>
      )}

      <div
        className="no-print"
        style={{ marginTop: 18, color: "#7b899b", fontSize: 11 }}
      >
        POS transactions are saved in the database. Product information and
        stock quantities are loaded from Supabase.
      </div>
    </div>
  );
}
