
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "./lib/supabase";
import {
  readOnlineOrders,
  updateOnlineOrderStatus,
  type OnlineOrderStatus,
} from "../../../src/integration";
import {
  HISTORICAL_ORDERS,
  INITIAL_ORDERS,
  type SalesOrder,
  type OrderStatus,
} from "./data/sales";

type SalesStore = {
  orders: SalesOrder[];
  addOrder: (order: SalesOrder) => void;
  updateOrderStatus: (id: number, status: OrderStatus) => void;
};

type DatabaseSale = {
  id: number;
  sale_number: string;
  channel: string;
  customer_id: string | null;
  customer_name: string;
  payment_method: string;
  payment_status: string;
  total: number | string;
  created_at: string;
};

type DatabaseSaleItem = {
  id: number;
  sale_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  quantity: number;
  unit_price: number | string;
  line_total: number | string;
};

const SalesStoreContext = createContext<SalesStore | null>(null);

function onlineStatus(status: OnlineOrderStatus): OrderStatus {
  if (status === "Cancelled") return "Cancelled";
  if (status === "Order placed") return "Pending";
  if (status === "Confirmed") return "Confirmed";
  if (status === "Delivered") return "Delivered";
  return "Fulfilled";
}

function customerOrderStatus(status: OrderStatus): OnlineOrderStatus {
  if (status === "Cancelled") return "Cancelled";
  if (status === "Pending") return "Order placed";
  if (status === "Confirmed") return "Confirmed";
  if (status === "Delivered" || status === "Paid") return "Delivered";
  return "Packed";
}

function numericId(value: string): number {
  return [...value].reduce(
    (hash, char) => ((hash * 31 + char.charCodeAt(0)) | 0),
    0,
  ) + 1_000_000_000;
}

function onlineSalesOrders(): SalesOrder[] {
  return readOnlineOrders().map((order) => ({
    id: numericId(order.id),
    orderNumber: order.orderNumber,
    customerId: numericId(order.customerEmail),
    customerName: order.customerName,
    date: order.createdAt.slice(0, 10),
    items: order.lines.map((line) => ({
      productId: line.productId,
      productName: line.name,
      sku: line.sku,
      qty: line.quantity,
      unitPrice: line.unitPrice,
    })),
    total: order.total,
    status: onlineStatus(order.status),
    installment: false,
    warrantyAddon: false,
    installation: "",
    notes: `Online shop · ${order.paymentMethod} · ${order.customerEmail} · ${order.phone} · ${order.address}`,
  }));
}

function databaseSalesOrders(
  sales: DatabaseSale[],
  items: DatabaseSaleItem[],
): SalesOrder[] {
  return sales.map((sale) => {
    const saleItems = items.filter((item) => item.sale_id === sale.id);

    const status: OrderStatus =
      sale.payment_status === "Paid"
        ? "Paid"
        : sale.payment_status === "Refunded"
          ? "Cancelled"
          : "Pending";

    return {
      id: Number(sale.id),
      orderNumber: sale.sale_number,
      customerId: sale.customer_id ? numericId(sale.customer_id) : 0,
      customerName: sale.customer_name || "Walk-in Customer",
      date: sale.created_at.slice(0, 10),
      items: saleItems.map((item) => ({
        productId: Number(item.product_id),
        productName: item.product_name,
        sku: item.sku,
        qty: Number(item.quantity),
        unitPrice: Number(item.unit_price),
      })),
      total: Number(sale.total),
      status,
      installment: false,
      warrantyAddon: false,
      installation: "",
      notes: `${sale.channel} · ${sale.payment_method} · ${sale.payment_status}`,
    };
  });
}

function mergeOrders(...groups: SalesOrder[][]): SalesOrder[] {
  const unique = new Map<string, SalesOrder>();

  for (const group of groups) {
    for (const order of group) {
      unique.set(order.orderNumber, order);
    }
  }

  return [...unique.values()].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
  );
}

export function SalesStoreProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<SalesOrder[]>(() =>
    mergeOrders(
      onlineSalesOrders(),
      [...INITIAL_ORDERS, ...HISTORICAL_ORDERS],
    ),
  );

  useEffect(() => {
    let active = true;

    async function refreshSales() {
      const { data: salesData, error: salesError } = await supabase
        .from("sales")
        .select(
          "id, sale_number, channel, customer_id, customer_name, payment_method, payment_status, total, created_at",
        )
        .order("created_at", { ascending: false });

      if (salesError) {
        console.error("Unable to load saved sales:", salesError.message);
        return;
      }

      const sales = (salesData ?? []) as DatabaseSale[];

      let databaseOrders: SalesOrder[] = [];

      if (sales.length > 0) {
        const saleIds = sales.map((sale) => sale.id);

        const { data: itemsData, error: itemsError } = await supabase
          .from("sale_items")
          .select(
            "id, sale_id, product_id, product_name, sku, quantity, unit_price, line_total",
          )
          .in("sale_id", saleIds);

        if (itemsError) {
          console.error("Unable to load sale items:", itemsError.message);
          return;
        }

        databaseOrders = databaseSalesOrders(
          sales,
          (itemsData ?? []) as DatabaseSaleItem[],
        );
      }

      if (!active) return;

      setOrders((current) =>
        mergeOrders(
          onlineSalesOrders(),
          databaseOrders,
          current.filter(
            (order) =>
              !order.orderNumber.startsWith("WEB-") &&
              !order.orderNumber.startsWith("POS-"),
          ),
        ),
      );
    }

    void refreshSales();

    const sync = () => {
      void refreshSales();
    };

    window.addEventListener("focus", sync);

    const timer = window.setInterval(sync, 10000);

    return () => {
      active = false;
      window.removeEventListener("focus", sync);
      window.clearInterval(timer);
    };
  }, []);

  function updateOrderStatus(id: number, status: OrderStatus) {
    const order = orders.find((item) => item.id === id);

    if (order?.orderNumber.startsWith("WEB-")) {
      updateOnlineOrderStatus(
        order.orderNumber,
        customerOrderStatus(status),
      );
    }

    setOrders((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status } : item,
      ),
    );
  }

  return (
    <SalesStoreContext.Provider
      value={{
        orders,
        addOrder: (order) =>
          setOrders((current) => mergeOrders([order], current)),
        updateOrderStatus,
      }}
    >
      {children}
    </SalesStoreContext.Provider>
  );
}

export function useSalesStore() {
  const store = useContext(SalesStoreContext);

  if (!store) {
    throw new Error("useSalesStore must be used inside SalesStoreProvider");
  }

  return store;
}
