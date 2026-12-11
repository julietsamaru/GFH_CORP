import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  SHOP_STORAGE_PREFIX,
  availableStock,
  publishOnlineOrder,
  readOnlineOrders,
  type CatalogProduct,
  type OnlineOrder,
} from "../../../../src/integration";

type Customer = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

type CartLine = {
  product: CatalogProduct;
  quantity: number;
};

type Store = {
  customer: Customer | null;
  cart: CartLine[];
  login: (email: string, password: string) => Promise<string>;
  register: (input: {
    name: string;
    email: string;
    phone: string;
    address: string;
    password: string;
  }) => Promise<string>;
  updateProfile: (fields: {
    name: string;
    phone: string;
    address: string;
  }) => Promise<string>;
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
const PROFILES_KEY = `${SHOP_STORAGE_PREFIX}demo-profiles`;

function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode; onLogout?: () => void }) {
  const [customer, setCustomer] = useState<Customer | null>(() =>
    read<Customer | null>(CUSTOMER_KEY, null)
  );

  const [cart, setCart] = useState<CartLine[]>(() =>
    read<CartLine[]>(CART_KEY, [])
  );

  const [orders, setOrders] = useState<OnlineOrder[]>(() => {
    const saved = read<OnlineOrder[]>(ORDERS_KEY, []);
    const bridged = readOnlineOrders();

    return saved.map((order) => {
      const current = bridged.find(
        (candidate) => candidate.orderNumber === order.orderNumber
      );
      return current ? { ...order, status: current.status } : order;
    });
  });

  function saveCart(next: CartLine[]) {
    setCart(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  function saveCustomer(next: Customer | null) {
    setCustomer(next);

    if (next) {
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify(next));
    } else {
      localStorage.removeItem(CUSTOMER_KEY);
    }
  }

  async function login(email: string, password: string): Promise<string> {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password.trim()) {
      return "Please enter your email address and password.";
    }

    const profiles = read<Customer[]>(PROFILES_KEY, []);
    const existing = profiles.find(
      (profile) => profile.email.toLowerCase() === normalizedEmail
    );

    const nextCustomer: Customer = existing ?? {
      name: normalizedEmail.split("@")[0],
      email: normalizedEmail,
      phone: "",
      address: "",
    };

    saveCustomer(nextCustomer);
    return "";
  }

  async function register(input: {
    name: string;
    email: string;
    phone: string;
    address: string;
    password: string;
  }): Promise<string> {
    const normalizedEmail = input.email.trim().toLowerCase();

    if (!input.name.trim() || !normalizedEmail || !input.password.trim()) {
      return "Please complete the required fields.";
    }

    const profiles = read<Customer[]>(PROFILES_KEY, []);

    if (profiles.some((profile) => profile.email.toLowerCase() === normalizedEmail)) {
      return "An account with this email already exists. Please sign in.";
    }

    const nextCustomer: Customer = {
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      address: input.address.trim(),
    };

    const nextProfiles = [...profiles, nextCustomer];
    localStorage.setItem(PROFILES_KEY, JSON.stringify(nextProfiles));
    saveCustomer(nextCustomer);

    return "";
  }

  async function updateProfile(fields: {
    name: string;
    phone: string;
    address: string;
  }): Promise<string> {
    if (!customer) return "Please sign in first.";

    const nextCustomer: Customer = {
      ...customer,
      name: fields.name.trim(),
      phone: fields.phone.trim(),
      address: fields.address.trim(),
    };

    saveCustomer(nextCustomer);

    const profiles = read<Customer[]>(PROFILES_KEY, []);
    const nextProfiles = profiles.map((profile) =>
      profile.email.toLowerCase() === customer.email.toLowerCase()
        ? nextCustomer
        : profile
    );

    localStorage.setItem(PROFILES_KEY, JSON.stringify(nextProfiles));
    return "";
  }

  function updateCustomer(profile: Pick<Customer, "name" | "phone" | "address">) {
    void updateProfile(profile);
  }

  function logout() {
    saveCustomer(null);
  }

  function addToCart(product: CatalogProduct, quantity = 1) {
    const stock = availableStock(product.id);
    if (stock <= 0) return;

    const existing = cart.find((line) => line.product.id === product.id);
    const nextQuantity = Math.min(
      stock,
      (existing?.quantity ?? 0) + quantity
    );

    saveCart(
      existing
        ? cart.map((line) =>
            line.product.id === product.id
              ? { ...line, quantity: nextQuantity }
              : line
          )
        : [...cart, { product, quantity: nextQuantity }]
    );
  }

  function setQuantity(id: number, quantity: number) {
    if (quantity <= 0) {
      saveCart(cart.filter((line) => line.product.id !== id));
      return;
    }

    saveCart(
      cart.map((line) =>
        line.product.id === id
          ? { ...line, quantity: Math.min(availableStock(id), quantity) }
          : line
      )
    );
  }

  function placeOrder(details: Pick<OnlineOrder, "address" | "phone">) {
    if (!customer || cart.length === 0) {
      throw new Error("Customer and cart are required.");
    }

    const now = new Date();

    const order: OnlineOrder = {
      id: crypto.randomUUID(),
      orderNumber: `WEB-${String(now.getTime()).slice(-8)}`,
      customerName: customer.name,
      customerEmail: customer.email,
      ...details,
      paymentMethod: "Cash on Delivery",
      lines: cart.map(({ product, quantity }) => ({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        quantity,
        unitPrice: product.price,
      })),
      total: cart.reduce(
        (sum, line) => sum + line.product.price * line.quantity,
        0
      ),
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

  const value = useMemo<Store>(
    () => ({
      customer,
      cart,
      login,
      register,
      updateProfile,
      updateCustomer,
      logout,
      addToCart,
      setQuantity,
      placeOrder,
      orders: orders.filter(
        (order) =>
          !customer ||
          order.customerEmail.toLowerCase() === customer.email.toLowerCase()
      ),
    }),
    [customer, cart, orders]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const value = useContext(StoreContext);

  if (!value) {
    throw new Error("useStore must be used inside StoreProvider");
  }

  return value;
}
