import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router";
import { availableStock, catalog, type CatalogProduct } from "../../../../src/integration";
import { useStore } from "./store";
import { ProductVisual } from "./ProductVisual";

const money = (value: number) => `₱${value.toLocaleString("en-PH")}`;
const date = (value: string) => new Intl.DateTimeFormat("en-PH", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));

function Icon({ name, size = 21 }: { name: "home" | "search" | "cart" | "orders" | "user" | "menu" | "check"; size?: number }) {
  const paths = {
    home: "M3 11.5 12 4l9 7.5V21h-6v-6H9v6H3z",
    search: "m21 21-4.4-4.4m2.4-5.1a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
    cart: "M3 3h2l2.4 11.3a2 2 0 0 0 2 1.7h7.7a2 2 0 0 0 2-1.6L21 7H6m4 13h.01M17 20h.01",
    orders: "M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6M9 12h6",
    user: "M20 21a8 8 0 0 0-16 0m8-9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    menu: "M4 7h16M4 12h16M4 17h16",
    check: "m5 12 4 4L19 6",
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function Button({ children, kind = "primary", onClick, type = "button", disabled }: { children: ReactNode; kind?: "primary" | "secondary" | "quiet"; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean }) {
  return <button className={`button ${kind}`} type={type} onClick={onClick} disabled={disabled}>{children}</button>;
}

export function Layout() {
  const { cart } = useStore();
  const location = useLocation();
  return (
    <div className="shop-shell">
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="shop-header">
        <Link to="/" className="brand" aria-label="GFH Home Appliances shop home"><span className="brand-mark">GFH</span><span>Home Appliances<small>Official Store</small></span></Link>
        <form className="header-search" action="/" role="search"><Icon name="search" size={18} /><input name="q" aria-label="Search products" placeholder="Search appliances, brands and models" /></form>
        <nav className="desktop-actions" aria-label="Shop actions">
          <Link to="/orders"><Icon name="orders" />My Orders</Link>
          <Link to="/cart"><Icon name="cart" />Cart {cart.length > 0 && <strong>{cart.reduce((sum, line) => sum + line.quantity, 0)}</strong>}</Link>
          <Link to="/account"><Icon name="user" />Account</Link>
        </nav>
      </header>
      {location.pathname !== "/" && (
        <div className="home-return">
          <Link to="/" aria-label="Back to customer home"><Icon name="home" size={18} />Back to Home</Link>
        </div>
      )}
      <main id="main"><Outlet /></main>
      <nav className="mobile-nav" aria-label="Primary">
        {[["/", "home", "Home"], ["/orders", "orders", "Orders"], ["/cart", "cart", "Cart"], ["/account", "user", "Account"]].map(([to, icon, label]) => (
          <NavLink key={to} to={to}><Icon name={icon as Parameters<typeof Icon>[0]["name"]} /><span>{label}</span>{to === "/cart" && cart.length > 0 && <b>{cart.length}</b>}</NavLink>
        ))}
      </nav>
    </div>
  );
}

function ProductCard({ product }: { product: CatalogProduct }) {
  const { addToCart } = useStore();
  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-link"><ProductVisual product={product} /><div className="product-copy"><span className="eyebrow">{product.brand}</span><h3>{product.name}</h3><div className="rating"><span aria-label={`${product.rating} out of 5 stars`}>★ {product.rating}</span> <small>{product.sold} sold</small></div><strong className="price">{money(product.price)}</strong><small>{availableStock(product.id)} available</small></div></Link>
      <button className="quick-cart" onClick={() => addToCart(product)} aria-label={`Add ${product.name} to cart`}><Icon name="cart" size={18} />Add</button>
    </article>
  );
}

export function HomePage() {
  const query = new URLSearchParams(useLocation().search).get("q") ?? "";
  const [category, setCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const [spec, setSpec] = useState("All");
  const products = useMemo(() => catalog.filter((product) =>
    (!query || `${product.name} ${product.brand} ${product.sku}`.toLowerCase().includes(query.toLowerCase())) &&
    (category === "All" || product.category === category) &&
    (brand === "All" || product.brand === brand) &&
    (spec === "All" || `capacity:${product.capacity}` === spec || `energy:${product.energyRating}` === spec)
  ), [query, category, brand, spec]);
  const categories = ["All", ...new Set(catalog.map((product) => product.category))];
  const specifications = useMemo(() => {
    const options = new Map<string, { label: string; count: number }>();
    catalog.forEach((product) => {
      [
        [`capacity:${product.capacity}`, product.capacity],
        [`energy:${product.energyRating}`, product.energyRating],
      ].forEach(([value, label]) => {
        const current = options.get(value);
        options.set(value, { label, count: (current?.count ?? 0) + 1 });
      });
    });
    return [...options.entries()].map(([value, option]) => ({ value, ...option }));
  }, []);
  return (
    <>
      <section className="hero"><div><span className="hero-kicker">GFH HOME APPLIANCES OFFICIAL STORE</span><h1>Better living, delivered to your door.</h1><p>Energy-smart appliances, nationwide delivery and authorised GFH warranty.</p><a href="#catalog" className="button primary">Shop best sellers</a></div><div className="hero-art" aria-hidden="true"><div className="hero-orbit" /><span>5-year<br />compressor<br />warranty</span></div></section>
      <section className="trust-strip" aria-label="Store benefits"><span><b>Authorised warranty</b>Service centres nationwide</span><span><b>Simple checkout</b>Review before placing your order</span><span><b>Metro Manila delivery</b>From 2–5 working days</span></section>
      <section className="catalog-section" id="catalog">
        <div className="section-heading"><div><span className="eyebrow">FIND YOUR APPLIANCE</span><h2>{query ? `Results for “${query}”` : "Popular for Filipino homes"}</h2></div><span>{products.length} products</span></div>
        <div className="filters" aria-label="Product filters">
          <label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
          <label>Brand<select value={brand} onChange={(e) => setBrand(e.target.value)}><option>All</option>{catalog.map((product) => product.brand).filter((value, index, values) => values.indexOf(value) === index).map((value) => <option key={value}>{value}</option>)}</select></label>
          <label>Specification<select value={spec} onChange={(e) => setSpec(e.target.value)}><option value="All">All ({catalog.length})</option>{specifications.map((option) => <option key={option.value} value={option.value}>{option.label} ({option.count})</option>)}</select></label>
        </div>
        {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <Empty title="No appliances found" body="Try changing one or more filters." />}
      </section>
    </>
  );
}

export function ProductPage() {
  const product = catalog.find((item) => item.id === Number(useParams().productId));
  const { addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);
  if (!product) return <NotFoundPage />;
  return <div className="page-wrap"><section className="product-detail"><ProductVisual product={product} /><div className="detail-copy"><span className="eyebrow">{product.brand} · {product.sku}</span><h1>{product.name}</h1><div className="rating"><span>★ {product.rating}</span> <small>{product.sold} sold</small></div><div className="detail-price">{money(product.price)}</div><p>{product.description}</p><dl className="spec-grid"><div><dt>Capacity</dt><dd>{product.capacity}</dd></div><div><dt>Power</dt><dd>{product.power}</dd></div><div><dt>Energy</dt><dd>{product.energyRating}</dd></div><div><dt>Stock</dt><dd>{availableStock(product.id)} units</dd></div></dl><div className="buy-row"><label>Qty<input type="number" min="1" max={availableStock(product.id)} value={quantity} onChange={(e) => setQuantity(Math.max(1, e.target.valueAsNumber || 1))} /></label><Button onClick={() => addToCart(product, quantity)}><Icon name="cart" size={18} />Add to cart</Button></div></div></section><section className="detail-panels"><article><h2>Warranty</h2><p>{product.warranty}</p></article><article><h2>Power & energy</h2><p>{product.power} · {product.energyRating}</p></article><article><h2>What’s in the box</h2><ul>{product.inTheBox.map((item) => <li key={item}>{item}</li>)}</ul></article></section></div>;
}

export function CartPage() {
  const { cart, setQuantity } = useStore();
  const total = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  if (!cart.length) return <Empty title="Your cart is empty" body="Explore reliable appliances for every room." action={<Link className="button primary" to="/">Shop appliances</Link>} />;
  return <div className="page-wrap narrow"><div className="page-title"><h1>Your cart</h1><span>{cart.length} item types</span></div><div className="checkout-layout"><section className="line-list">{cart.map((line) => <article className="cart-line" key={line.product.id}><ProductVisual product={line.product} compact /><div><Link to={`/product/${line.product.id}`}>{line.product.name}</Link><small>{line.product.sku}</small><strong>{money(line.product.price)}</strong></div><label>Quantity<input type="number" min="0" max={availableStock(line.product.id)} value={line.quantity} onChange={(e) => setQuantity(line.product.id, e.target.valueAsNumber || 0)} /></label><b>{money(line.product.price * line.quantity)}</b></article>)}</section><aside className="order-summary"><h2>Order summary</h2><p><span>Subtotal</span><b>{money(total)}</b></p><p><span>Delivery</span><b>Calculated at checkout</b></p><hr /><p className="summary-total"><span>Total</span><b>{money(total)}</b></p><Link className="button primary full" to="/checkout">Proceed to checkout</Link></aside></div></div>;
}

export function CheckoutPage() {
  const { customer, cart, placeOrder } = useStore();
  const navigate = useNavigate();
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [address, setAddress] = useState(customer?.address ?? "");
  if (!customer) return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  if (!cart.length) return <Navigate to="/cart" replace />;
  function submit(event: FormEvent) { event.preventDefault(); const order = placeOrder({ phone, address }); navigate(`/order/${order.orderNumber}`); }
  return <div className="page-wrap narrow"><div className="page-title"><h1>Checkout</h1><span>Confirm order</span></div><form className="checkout-layout" onSubmit={submit}><section className="checkout-form"><fieldset><legend>Delivery details</legend><label>Recipient<input value={customer.name} disabled /></label><label>Mobile number<input required inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label><label>Complete Philippine address<textarea required rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House/unit, street, barangay, city, province, postal code" /></label></fieldset></section><aside className="order-summary"><h2>Review order</h2>{cart.map((line) => <p key={line.product.id}><span>{line.quantity}× {line.product.name}</span><b>{money(line.product.price * line.quantity)}</b></p>)}<hr /><p className="summary-total"><span>Total</span><b>{money(cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0))}</b></p><Button type="submit">Place order</Button><small>By placing this order, you confirm the delivery details above.</small></aside></form></div>;
}

export function OrderSuccessPage() {
  const order = useStore().orders.find((item) => item.orderNumber === useParams().orderNumber);
  if (!order) return <NotFoundPage />;
  return <div className="success-card"><span className="success-icon"><Icon name="check" size={32} /></span><span className="eyebrow">ORDER CONFIRMED</span><h1>Thank you, {order.customerName.split(" ")[0]}.</h1><p>Your order <b>{order.orderNumber}</b> was placed on {date(order.createdAt)} and is now visible to GFH Sales & Customers.</p><div><span>Total</span><b>{money(order.total)}</b></div><Link className="button primary" to={`/receipt/${order.orderNumber}`}>View receipt</Link><Link className="button secondary" to="/orders">View my orders</Link><Link className="button quiet" to="/">Continue shopping</Link></div>;
}

export function OrderHistoryPage() {
  const { customer, orders } = useStore();
  if (!customer) return <AuthPrompt title="Sign in to view your orders" />;
  return <div className="page-wrap narrow"><div className="page-title"><h1>My Orders</h1><span>{orders.length} order{orders.length === 1 ? "" : "s"}</span></div>{orders.length ? <div className="order-history">{orders.map((order) => <article className="history-card" key={order.id}><div><span className="eyebrow">{order.orderNumber}</span><h2>{order.lines.map((line) => line.name).join(", ")}</h2><p>Ordered {date(order.createdAt)}</p></div><div><span className="order-status">{order.status}</span><strong>{money(order.total)}</strong><Link className="receipt-link" to={`/receipt/${order.orderNumber}`}>View receipt</Link></div><ul>{order.lines.map((line) => <li key={line.sku}>{line.quantity} × {line.name} <span>{money(line.quantity * line.unitPrice)}</span></li>)}</ul></article>)}</div> : <Empty title="No orders yet" body="Completed checkouts will appear in your order history." action={<Link className="button primary" to="/">Shop appliances</Link>} />}</div>;
}

export function ReceiptPage() {
  const order = useStore().orders.find((item) => item.orderNumber === useParams().orderNumber);
  if (!order) return <NotFoundPage />;
  return <div className="receipt-page"><div className="receipt-actions"><Link className="button secondary" to="/orders">Back to My Orders</Link><Button onClick={() => window.print()}>Print receipt</Button></div><article className="receipt"><header><div><span className="receipt-logo">GFH</span><div><h1>GFH Home Appliances</h1><p>Official Store · Sales Receipt</p></div></div><div><span>Receipt number</span><strong>{order.orderNumber}</strong><span>Order date</span><strong>{date(order.createdAt)}</strong></div></header><section className="receipt-details"><div><h2>Customer</h2><p>{order.customerName}</p><p>{order.customerEmail}</p><p>{order.phone || "No phone provided"}</p></div><div><h2>Delivery address</h2><p>{order.address}</p><p>Status: {order.status}</p></div></section><div className="receipt-lines"><div className="receipt-row receipt-head"><span>Item</span><span>Qty</span><span>Unit price</span><span>Amount</span></div>{order.lines.map((line) => <div className="receipt-row" key={line.sku}><span><b>{line.name}</b><small>{line.sku}</small></span><span>{line.quantity}</span><span>{money(line.unitPrice)}</span><span>{money(line.quantity * line.unitPrice)}</span></div>)}</div><footer><div><span>Subtotal</span><strong>{money(order.total)}</strong><span>Delivery fee</span><strong>₱0</strong><span className="receipt-total">Total</span><strong className="receipt-total">{money(order.total)}</strong></div><p>This receipt confirms your online order with GFH Home Appliances. Keep it for warranty and service reference.</p></footer></article></div>;
}

export function AccountPage() {
  const { customer, logout, orders, updateProfile } = useStore();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  if (!customer) return <AuthPrompt title="Your GFH account" />;
  function startEdit() {
    setForm({ name: customer?.name ?? "", phone: customer?.phone ?? "", address: customer?.address ?? "" });
    setMessage("");
    setEditing(true);
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const error = await updateProfile({ name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() });
    setSaving(false);
    if (error) return setMessage(error);
    setEditing(false);
    setMessage("Profile updated.");
  }
  return <div className="page-wrap narrow"><div className="account-card"><div className="account-avatar">{customer.name.split(" ").map((word) => word[0]).slice(0, 2).join("")}</div><div><span className="eyebrow">CUSTOMER ACCOUNT</span><h1>{customer.name}</h1><p>{customer.email}</p></div><Button kind="secondary" onClick={logout}>Sign out</Button></div><div className="account-grid"><article><h2>Delivery profile</h2>{editing ? <form onSubmit={save}><label>Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Mobile number<input required inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label><label>Delivery address<textarea required rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House/unit, street, barangay, city, province, postal code" /></label>{message && <p className="form-error" role="alert">{message}</p>}<Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button><Button kind="secondary" onClick={() => setEditing(false)}>Cancel</Button></form> : <><p>{customer.phone || "No saved phone number"}</p><p>{customer.address || "No saved address"}</p>{message && <p>{message}</p>}<Button kind="secondary" onClick={startEdit}>Edit profile</Button></>}</article><article><h2>Order history</h2><strong>{orders.length}</strong><p>online orders on this account</p><Link className="account-link" to="/orders">View my orders</Link></article></div></div>;
}

function AuthPrompt({ title }: { title: string }) {
  return <div className="auth-prompt"><Icon name="user" size={34} /><h1>{title}</h1><p>Access your orders and saved delivery details.</p><Link className="button primary" to="/login">Sign in</Link><Link className="button secondary" to="/register">Create account</Link></div>;
}

export function LoginPage() {
  const { customer, login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (customer) return <Navigate to="/account" replace />;
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const message = await login(email, password);
    setBusy(false);
    if (message) return setError(message);
    navigate((location.state as { from?: string } | null)?.from ?? "/account");
  }
  return <AuthShell title="Welcome back" subtitle="Sign in to your GFH Home Appliances account."><form onSubmit={submit}><label>Email address<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label><label>Password<input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>{error && <p className="form-error" role="alert">{error}</p>}<Button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button><Link to="/forgot-password">Forgot password?</Link><p>New to GFH? <Link to="/register">Create an account</Link></p></form></AuthShell>;
}

export function RegisterPage() {
  const { customer, register } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", password: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  if (customer) return <Navigate to="/account" replace />;
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await register({ name: form.name, email: form.email, phone: form.phone, address: form.address, password: form.password });
    setBusy(false);
    if (result) return setMessage(result);
    navigate("/account");
  }
  return <AuthShell title="Create your account" subtitle="Faster checkout and saved delivery details."><form onSubmit={submit}>{[["Full name", "name"], ["Email address", "email"], ["Mobile number", "phone"], ["Delivery address", "address"], ["Password", "password"]].map(([label, key]) => <label key={key}>{label}<input required type={key === "email" ? "email" : key === "password" ? "password" : "text"} autoComplete={key} value={form[key as keyof typeof form]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>)}{message && <p className="form-error" role="alert">{message}</p>}<Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create account"}</Button><p>Already registered? <Link to="/login">Sign in</Link></p></form></AuthShell>;
}

export function ForgotPage() {
  const [sent, setSent] = useState(false);
  return <AuthShell title="Reset your password" subtitle="We’ll send reset instructions if the address matches an account.">{sent ? <div className="reset-sent"><Icon name="check" size={28} /><h2>Check your inbox</h2><p>If an account exists, reset instructions are on the way.</p><Link to="/login">Return to sign in</Link></div> : <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}><label>Email address<input required type="email" autoComplete="email" /></label><Button type="submit">Send reset instructions</Button><Link to="/login">Back to sign in</Link></form>}</AuthShell>;
}

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <div className="auth-page"><section><Link to="/" className="brand"><span className="brand-mark">GFH</span><span>Home Appliances<small>Official Store</small></span></Link><div><span className="eyebrow">SECURE CUSTOMER ACCESS</span><h1>{title}</h1><p>{subtitle}</p>{children}</div></section><aside><span>Built for everyday Filipino homes.</span><h2>Shop confidently with authorised warranty and nationwide support.</h2></aside></div>;
}

function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return <div className="empty-state"><span><Icon name="menu" size={28} /></span><h2>{title}</h2><p>{body}</p>{action}</div>;
}

export function NotFoundPage() {
  return <Empty title="Page not found" body="The page may have moved or is no longer available." action={<Link className="button primary" to="/">Return home</Link>} />;
}
