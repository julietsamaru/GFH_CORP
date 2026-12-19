
import { supabase } from "../lib/supabase";
import type { Product, ProductStatus } from "./products";

// Convert Supabase database rows into the format used by the app.
function rowToProduct(r: Record<string, any>): Product {
  return {
    id: Number(r.id),
    name: r.name,
    sku: r.sku,
    model: r.model ?? "",
    category: r.category,
    status: r.status,
    description: r.description ?? "",
    wattage: r.wattage ?? "",
    voltage: r.voltage ?? "",
    capacity: r.capacity ?? "",
    dimensions: r.dimensions ?? "",
    weight: r.weight ?? "",
    energyRating: r.energy_rating ?? "",
    warrantyMonths: r.warranty_months ?? 12,
    warrantyTerms: r.warranty_terms ?? "",
    costPrice: Number(r.cost_price),
    retailPrice: Number(r.retail_price),
    priceTiers: r.price_tiers ?? [],
    supplier: r.supplier ?? "",
    stockCount: r.stock_count ?? 0,
    claimCount: r.claim_count ?? 0,
    returnRate: Number(r.return_rate ?? 0),
    priceHistory: r.price_history ?? [],
    hue: r.hue ?? "#eff6ff",
    image: r.image || undefined,
  } as Product;
}

// Convert app product data into Supabase database columns.
function productToRow(p: Omit<Product, "id">) {
  return {
    name: p.name,
    sku: p.sku,
    model: p.model,
    category: p.category,
    status: p.status,
    description: p.description,
    wattage: p.wattage,
    voltage: p.voltage,
    capacity: p.capacity,
    dimensions: p.dimensions,
    weight: p.weight,
    energy_rating: p.energyRating,
    warranty_months: p.warrantyMonths,
    warranty_terms: p.warrantyTerms,
    cost_price: p.costPrice,
    retail_price: p.retailPrice,
    price_tiers: p.priceTiers,
    price_history: p.priceHistory,
    supplier: p.supplier,
    stock_count: p.stockCount,
    claim_count: p.claimCount,
    return_rate: p.returnRate,
    hue: p.hue,
    image: p.image ?? null,
  };
}

const NOT_ALLOWED =
  "Not allowed. Please sign in with a staff account (Admin, Manager or Staff).";

// Retrieve products, including their Supabase image URLs.
export async function fetchProducts(): Promise<Product[] | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("id");

  if (error || !data) {
    console.error("Supabase products error:", error);
    return null;
  }

  console.log("PRODUCTS RECEIVED:", data.length);

  console.table(
    data.map((product) => ({
      id: product.id,
      name: product.name,
      image: product.image,
    }))
  );

  return data.map(rowToProduct);
}

// Create one product.
export async function createProduct(
  p: Omit<Product, "id">
): Promise<{ product: Product | null; error: string }> {
  const { data, error } = await supabase
    .from("products")
    .insert(productToRow(p))
    .select()
    .single();

  if (error || !data) {
    return {
      product: null,
      error: error?.message ?? NOT_ALLOWED,
    };
  }

  return {
    product: rowToProduct(data),
    error: "",
  };
}

// Create multiple products.
export async function createProducts(
  list: Omit<Product, "id">[]
): Promise<{ products: Product[]; error: string }> {
  const { data, error } = await supabase
    .from("products")
    .insert(list.map(productToRow))
    .select();

  if (error || !data) {
    return {
      products: [],
      error: error?.message ?? NOT_ALLOWED,
    };
  }

  return {
    products: data.map(rowToProduct),
    error: "",
  };
}

// Update an existing product.
export async function updateProduct(p: Product): Promise<string> {
  const { id, ...rest } = p;

  const { data, error } = await supabase
    .from("products")
    .update(productToRow(rest))
    .eq("id", id)
    .select("id");

  if (error) return error.message;

  if (!data || data.length === 0) {
    return NOT_ALLOWED;
  }

  return "";
}

// Update the status of selected products.
export async function setProductsStatus(
  ids: number[],
  status: ProductStatus
): Promise<string> {
  const { data, error } = await supabase
    .from("products")
    .update({ status })
    .in("id", ids)
    .select("id");

  if (error) return error.message;

  if (!data || data.length === 0) {
    return NOT_ALLOWED;
  }

  return "";
}
