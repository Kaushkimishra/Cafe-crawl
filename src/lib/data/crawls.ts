
import { createClient } from "@/lib/supabase/server";

export async function getPublishedCrawls() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("crawls")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch crawls:", error.message);
    throw new Error("Unable to load crawls.");
  }

  return data;
}

export async function getCrawlById(crawlId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("crawls")
    .select("*")
    .eq("id", crawlId)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch crawl:", error.message);
    throw new Error("Unable to load crawl details.");
  }

  return data;
}

export async function getCrawlStops(crawlId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("crawl_stops")
    .select(`
      id,
      crawl_id,
      cafe_id,
      stop_order,
      note,
      walk_minutes_from_prev,
      cafes (
        id,
        name,
        address,
        lat,
        lng,
        price_range,
        serves_matcha,
        serves_coffee,
        hours,
        image_url
      )
    `)
    .eq("crawl_id", crawlId)
    .order("stop_order", { ascending: true });

  if (error) {
    console.error("Failed to fetch crawl stops:", error.message);
    throw new Error("Unable to load crawl stops.");
  }

  return data;
}
