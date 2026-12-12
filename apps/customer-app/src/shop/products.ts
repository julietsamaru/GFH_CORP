
import { supabase } from "../lib/supabase";

export type ShopProduct = {
  id: number;
  name: string;
  sku: string;
  model: string;
  category: string;
  description: string;
  wattage: string;
  voltage: string;
  capacity: string;
  energyRating: string;
  warrantyMonths: number;
  warrantyTerms: string;
  price: number;
  stock: number;
  image: string | null;
};

export async function fetchProducts(): Promise<ShopProduct[]> {
  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      sku,
      model,
      category,
      description,
      wattage,
      voltage,
      capacity,
      energy_rating,
      warranty_months,
      warranty_terms,
      retail_price,
      stock_count,
      image
    `)
    .eq("status", "Active")
    .order("id");

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((product) => ({
    id: Number(product.id),
    name: product.name ?? "",
    sku: product.sku ?? "",
    model: product.model ?? "",
    category: product.category ?? "",
    description: product.description ?? "",
    wattage: product.wattage ?? "",
    voltage: product.voltage ?? "",
    capacity: product.capacity ?? "",
    energyRating: product.energy_rating ?? "",
    warrantyMonths: Number(product.warranty_months ?? 0),
    warrantyTerms: product.warranty_terms ?? "",
    price: Number(product.retail_price ?? 0),
    stock: Number(product.stock_count ?? 0),
    image: product.image ?? null,
  }));
}
