// Home Appliances reporting ledger. Every row is derived from the shared
// Sales order store so Dashboard, Sales and Reports always reconcile.
import { PRODUCTS, type Category } from "./products";
import { CUSTOMERS, type SalesOrder } from "./sales";

export const DIVISION = "home-appliances" as const;

export type Channel = "Dealer" | "Distributor" | "Retail Buyer" | "Direct Consumer" | "Walk-in POS";
export const CHANNELS: Channel[] = ["Dealer", "Distributor", "Retail Buyer", "Direct Consumer", "Walk-in POS"];

export interface LedgerRow {
  date: string; // YYYY-MM-DD
  productId: number;
  category: Category;
  channel: Channel;
  units: number;
  revenue: number;
  cost: number;
  returns: number; // units returned / claimed under warranty (fractional expectation)
}

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** A reporting ledger derived only from non-cancelled Sales module orders. */
export function buildLedger(orders: SalesOrder[]): LedgerRow[] {
  const rows: LedgerRow[] = [];
  for (const order of orders) {
    if (order.status === "Cancelled") continue;
    const customer = CUSTOMERS.find((item) => item.id === order.customerId);
    const channel: Channel = order.orderNumber.startsWith("POS-") ? "Walk-in POS" : order.orderNumber.startsWith("WEB-") ? "Direct Consumer" : customer?.type ?? "Direct Consumer";
    for (const line of order.items) {
      const product = PRODUCTS.find((item) => item.id === line.productId);
      if (!product) continue;
      rows.push({
        date: order.date,
        productId: product.id,
        category: product.category,
        channel,
        units: line.qty,
        revenue: line.qty * line.unitPrice,
        cost: line.qty * product.costPrice,
        returns: (line.qty * product.returnRate) / 100,
      });
    }
  }
  return rows;
}
