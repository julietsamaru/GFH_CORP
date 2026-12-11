import { createContext, useContext, useState, type ReactNode } from "react";
import { PRODUCTS, deriveStatus, type Product } from "./data/inventory";

interface InventoryStore {
  products: Product[];
  deductStock: (items: { sku: string; qty: number }[], orderNumber: string) => { success: boolean; message?: string };
  adjustStock: (id: number, delta: number, reason: string, note: string) => void;
}

const InventoryStoreContext = createContext<InventoryStore | null>(null);

export function InventoryStoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);

  function deductStock(items: { sku: string; qty: number }[], orderNumber: string) {
    const current = products;

    for (const item of items) {
      const product = current.find((p) => p.sku === item.sku);
      if (!product) {
        return { success: false, message: `Product not found: ${item.sku}` };
      }
      if (!Number.isInteger(item.qty) || item.qty <= 0) {
        return { success: false, message: `Invalid quantity for ${product.name}.` };
      }
      if (product.qty < item.qty) {
        return { success: false, message: `Insufficient stock for ${product.name}. Available: ${product.qty}.` };
      }
    }

    const totals = new Map<string, number>();
    for (const item of items) {
      totals.set(item.sku, (totals.get(item.sku) ?? 0) + item.qty);
    }

    for (const [sku, qty] of totals) {
      const product = current.find((p) => p.sku === sku);
      if (!product || product.qty < qty) {
        return { success: false, message: `Insufficient stock for ${product?.name ?? sku}.` };
      }
    }

    setProducts((previous) =>
      previous.map((product) => {
        const qty = totals.get(product.sku) ?? 0;
        if (!qty) return product;

        const newQty = product.qty - qty;
        const movement = {
          id: product.history.length + 1,
          type: "Sold" as const,
          qty: -qty,
          date: new Date().toISOString().slice(0, 16).replace("T", " "),
          user: "POS",
          note: `Walk-in sale ${orderNumber}`,
        };

        return {
          ...product,
          qty: newQty,
          status: deriveStatus(newQty, product.reorderLevel),
          history: [...product.history, movement],
        };
      })
    );

    return { success: true };
  }

  function adjustStock(id: number, delta: number, reason: string, note: string) {
    setProducts((previous) =>
      previous.map((product) => {
        if (product.id !== id) return product;

        const newQty = Math.max(0, product.qty + delta);
        const movement = {
          id: product.history.length + 1,
          type: delta > 0 ? "Received" as const : reason as Product["history"][number]["type"],
          qty: delta,
          date: new Date().toISOString().slice(0, 16).replace("T", " "),
          user: "Anika Kowalski",
          note: note || reason,
        };

        return {
          ...product,
          qty: newQty,
          status: deriveStatus(newQty, product.reorderLevel),
          history: [...product.history, movement],
        };
      })
    );
  }

  return (
    <InventoryStoreContext.Provider value={{ products, deductStock, adjustStock }}>
      {children}
    </InventoryStoreContext.Provider>
  );
}

export function useInventoryStore() {
  const store = useContext(InventoryStoreContext);
  if (!store) throw new Error("useInventoryStore must be used inside InventoryStoreProvider");
  return store;
}
