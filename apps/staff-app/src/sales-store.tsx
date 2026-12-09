import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { readOnlineOrders, updateOnlineOrderStatus, type OnlineOrderStatus } from "../../../src/integration";
import { HISTORICAL_ORDERS, INITIAL_ORDERS, type SalesOrder, type OrderStatus } from "./data/sales";

type SalesStore = {
  orders: SalesOrder[];
  addOrder: (order: SalesOrder) => void;
  updateOrderStatus: (id: number, status: OrderStatus) => void;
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
  return [...value].reduce((hash, char) => ((hash * 31 + char.charCodeAt(0)) | 0), 0) + 1_000_000_000;
}

function onlineSalesOrders(): SalesOrder[] {
  return readOnlineOrders().map((order) => ({
    id: numericId(order.id),
    orderNumber: order.orderNumber,
    customerId: numericId(order.customerEmail),
    customerName: order.customerName,
    date: order.createdAt.slice(0, 10),
    items: order.lines.map((line) => ({ productId: line.productId, productName: line.name, sku: line.sku, qty: line.quantity, unitPrice: line.unitPrice })),
    total: order.total,
    status: onlineStatus(order.status),
    installment: false,
    warrantyAddon: false,
    installation: "",
    notes: `Online shop · ${order.paymentMethod} · ${order.customerEmail} · ${order.phone} · ${order.address}`,
  }));
}

function mergeOnlineOrders(current: SalesOrder[]): SalesOrder[] {
  const online = onlineSalesOrders();
  return [...online, ...current.filter((order) => !order.orderNumber.startsWith("WEB-"))];
}

export function SalesStoreProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<SalesOrder[]>(() => mergeOnlineOrders([...INITIAL_ORDERS, ...HISTORICAL_ORDERS]));

  useEffect(() => {
    const sync = () => setOrders((current) => mergeOnlineOrders(current));
    window.addEventListener("focus", sync);
    const timer = window.setInterval(sync, 3000);
    return () => {
      window.removeEventListener("focus", sync);
      window.clearInterval(timer);
    };
  }, []);

  function updateOrderStatus(id: number, status: OrderStatus) {
    const order = orders.find((item) => item.id === id);
    if (order?.orderNumber.startsWith("WEB-")) {
      updateOnlineOrderStatus(order.orderNumber, customerOrderStatus(status));
    }
    setOrders((current) => current.map((item) => item.id === id ? { ...item, status } : item));
  }

  return (
    <SalesStoreContext.Provider value={{ orders, addOrder: (order) => setOrders((current) => [order, ...current]), updateOrderStatus }}>
      {children}
    </SalesStoreContext.Provider>
  );
}

export function useSalesStore() {
  const store = useContext(SalesStoreContext);
  if (!store) throw new Error("useSalesStore must be used inside SalesStoreProvider");
  return store;
}
