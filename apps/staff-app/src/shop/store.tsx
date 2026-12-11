import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SHOP_STORAGE_PREFIX, availableStock, publishOnlineOrder, readOnlineOrders, type CatalogProduct, type OnlineOrder } from "../../../../src/integration";
import { signInWithPassword, signUpCustomer, updateMyProfile, signOut, isStaffRole, type Profile } from "../lib/auth";
import { supabase } from "../lib/supabase";

type Customer = { name: string; email: string; phone: string; address: string };
type CartLine = { product: CatalogProduct; quantity: number };
type Store = {
  customer: Customer | null;
  cart: CartLine[];
  login: (email: string, password: string) => Promise<string>;
  register: (input: { name: string; email: string; phone: string; address: string; password: string }) => Promise<string>;
  updateProfile: (fields: { name: string; phone: string; address: string }) => Promise<string>;
  updateCustomer: (profile: Pick<Customer, "name" | "phone" | "address">) => void;
  logout: () => void;
  addToCart: (product: CatalogProduct, quantity?: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  placeOrder: (details: Pick<OnlineOrder, "address" | "phone">) => OnlineOrder;
  orders: OnlineOrder[];
};

const CUSTOMER_KEY = `${SHOP_STORAGE_PREFIX}customer`;
const CART_KEY = `${SHOP_STORAGE_PREFIX}cart`;
const ORDERS_KEY = `${SHOP_STORAGE_PREFIX}orders`;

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

  useEffect(() => {
    // If the Supabase session is gone (expired or signed out), forget the saved customer.
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        setCustomer(null);
        localStorage.removeItem(CUSTOMER_KEY);
      }
    });
  }, []);

  function rememberCustomer(profile: Profile) {
    const next = { name: profile.fullName || profile.email, email: profile.email, phone: profile.phone, address: profile.address };
    setCustomer(next);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(next));
  }

  async function login(email: string, password: string): Promise<string> {
    const { profile, error } = await signInWithPassword(email, password);
    if (!profile) return error;
    if (isStaffRole(profile.role)) {
      await signOut();
      return "This is a staff account. Please sign in from the main login page.";
    }
    rememberCustomer(profile);
    return "";
  }

  async function register(input: { name: string; email: string; phone: string; address: string; password: string }): Promise<string> {
    const { profile, error } = await signUpCustomer(input);
    if (!profile) return error;
    rememberCustomer(profile);
    return "";
  }

  async function updateProfile(fields: { name: string; phone: string; address: string }): Promise<string> {
    const error = await updateMyProfile(fields);
    if (error) return error;
    if (!customer) return "";
    const next = { ...customer, name: fields.name, phone: fields.phone, address: fields.address };
    setCustomer(next);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(next));
    return "";
  }

  function updateCustomer(profile: Pick<Customer, "name" | "phone" | "address">) {
    void updateProfile(profile);
  }

  function logout() {
    void signOut();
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
    customer, cart, login, register, updateProfile, updateCustomer, logout, addToCart, setQuantity, placeOrder,
    orders: orders.filter((order) => !customer || order.customerEmail.toLowerCase() === customer.email.toLowerCase()),
  }), [customer, cart, orders]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}
