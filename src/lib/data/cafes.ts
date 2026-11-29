
import { createClient } from "@/lib/supabase/server";

export type CafeFilters = {
  servesMatcha?: boolean;
  servesCoffee?: boolean;
  priceRange?: "$" | "$$" | "$$$";
};

export async function getCafes(filters: CafeFilters = {}) {
  const supabase = await createClient();

  let query = supabase
    .from("cafes")
    .select("*")
    .order("name", { ascending: true });

  if (filters.servesMatcha !== undefined) {
    query = query.eq("serves_matcha", filters.servesMatcha);
  }

  if (filters.servesCoffee !== undefined) {
    query = query.eq("serves_coffee", filters.servesCoffee);
  }

  if (filters.priceRange) {
    query = query.eq("price_range", filters.priceRange);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Failed to fetch cafes:", error.message);
    throw new Error("Unable to load cafes.");
  }

  return data;
}

export async function getCafeById(cafeId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("cafes")
    .select("*")
    .eq("id", cafeId)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch cafe:", error.message);
    throw new Error("Unable to load cafe details.");
  }

  return data;
}
