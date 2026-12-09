import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { SHOP_STORAGE_PREFIX, availableStock, publishOnlineOrder, readOnlineOrders, type CatalogProduct, type OnlineOrder } from "../../../../src/integration";

type Customer = { name: string; email: string; phone: string; address: string };
type CartLine = { product: CatalogProduct; quantity: number };
type Store = {
  customer: Customer | null;
  cart: CartLine[];
  login: (email: string, password: string) => boolean;
  register: (customer: Customer, password: string) => void;
  updateCustomer: (profile: Pick<Customer, "name" | "phone" | "address">) => void;
  logout: () => void;
  addToCart: (product: CatalogProduct, quantity?: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  placeOrder: (details: Pick<OnlineOrder, "address" | "phone">) => OnlineOrder;
  orders: OnlineOrder[];
};

const CUSTOMER_KEY = `${SHOP_STORAGE_PREFIX}customer`;
const USERS_KEY = `${SHOP_STORAGE_PREFIX}users`;
const CART_KEY = `${SHOP_STORAGE_PREFIX}cart`;
const ORDERS_KEY = `${SHOP_STORAGE_PREFIX}orders`;
const SEEDED = [{ name: "Anna Reyes", email: "anna.reyes@gmail.com", phone: "0917 812 4488", address: "Las Piñas City", password: "1234" }];

function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children, onLogout }: { children: ReactNode; onLogout?: () => void }) {
  const [customer, setCustomer] = useState<Customer | null>(() => read(CUSTOMER_KEY, null));
  const [cart, setCart] = useState<CartLine[]>(() => read(CART_KEY, []));
  const [orders, setOrders] = useState<OnlineOrder[]>(() => {
    const saved = read<OnlineOrder[]>(ORDERS_KEY, []);
    const bridged = readOnlineOrders();
    return saved.map((order) => {
      const current = bridged.find((candidate) => candidate.orderNumber === order.orderNumber);
      return current ? { ...order, status: current.status } : order;
    });
  });

  function saveCart(next: CartLine[]) {
    setCart(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  function login(email: string, password: string) {
    const users = [...read<Array<Customer & { password: string }>>(USERS_KEY, []), ...SEEDED];
    const match = users.find((user) => user.email.toLowerCase() === email.trim().toLowerCase() && user.password === password);
    if (!match) return false;
    const next = { name: match.name, email: match.email, phone: match.phone, address: match.address };
    setCustomer(next);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(next));
    return true;
  }

  function register(next: Customer, password: string) {
    const users = read<Array<Customer & { password: string }>>(USERS_KEY, []);
    localStorage.setItem(USERS_KEY, JSON.stringify([...users.filter((user) => user.email.toLowerCase() !== next.email.toLowerCase()), { ...next, password }]));
    setCustomer(next);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(next));
  }

  function updateCustomer(profile: Pick<Customer, "name" | "phone" | "address">) {
    if (!customer) return;
    const next = { ...customer, ...profile };
    const users = read<Array<Customer & { password: string }>>(USERS_KEY, []);
    const credentials = [...users, ...SEEDED].find((user) => user.email.toLowerCase() === customer.email.toLowerCase());
    setCustomer(next);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(next));
    if (credentials) {
      localStorage.setItem(USERS_KEY, JSON.stringify([
        ...users.filter((user) => user.email.toLowerCase() !== customer.email.toLowerCase()),
        { ...next, password: credentials.password },
      ]));
    }
  }

  function logout() {
    setCustomer(null);
    localStorage.removeItem(CUSTOMER_KEY);
    onLogout?.();
  }

  function addToCart(product: CatalogProduct, quantity = 1) {
    const existing = cart.find((line) => line.product.id === product.id);
    const nextQuantity = Math.min(availableStock(product.id), (existing?.quantity ?? 0) + quantity);
    saveCart(existing
      ? cart.map((line) => line.product.id === product.id ? { ...line, quantity: nextQuantity } : line)
      : [...cart, { product, quantity: nextQuantity }]);
  }

  function setQuantity(id: number, quantity: number) {
    if (quantity <= 0) return saveCart(cart.filter((line) => line.product.id !== id));
    saveCart(cart.map((line) => line.product.id === id ? { ...line, quantity: Math.min(availableStock(id), quantity) } : line));
  }

  function placeOrder(details: Pick<OnlineOrder, "address" | "phone">) {
    if (!customer || cart.length === 0) throw new Error("Customer and cart are required");
    const now = new Date();
    const order: OnlineOrder = {
      id: crypto.randomUUID(),
      orderNumber: `WEB-${String(now.getTime()).slice(-8)}`,
      customerName: customer.name,
      customerEmail: customer.email,
      ...details,
      paymentMethod: "Cash on Delivery",
      lines: cart.map(({ product, quantity }) => ({ productId: product.id, sku: product.sku, name: product.name, quantity, unitPrice: product.price })),
      total: cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0),
      status: "Order placed",
      createdAt: now.toISOString(),
    };
    publishOnlineOrder(order);
    const nextOrders = [order, ...orders];
    setOrders(nextOrders);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(nextOrders));
    saveCart([]);
    return order;
  }

  const value = useMemo<Store>(() => ({
    customer, cart, login, register, updateCustomer, logout, addToCart, setQuantity, placeOrder,
    orders: orders.filter((order) => !customer || order.customerEmail.toLowerCase() === customer.email.toLowerCase()),
  }), [customer, cart, orders]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}
