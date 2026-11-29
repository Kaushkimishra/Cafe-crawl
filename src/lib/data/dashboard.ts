
import { createClient } from "@/lib/supabase/server";

export async function getDashboardData() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("You must be logged in to view your dashboard.");
  }

  const [favoritesResult, visitsResult] = await Promise.all([
    supabase
      .from("favorites")
      .select(`
        id,
        created_at,
        crawls (
          id,
          title,
          description,
          tag,
          is_published
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("visits")
      .select(`
        id,
        visited_at,
        crawls (
          id,
          title,
          tag
        ),
        cafes (
          id,
          name,
          address,
          image_url
        )
      `)
      .eq("user_id", user.id)
      .order("visited_at", { ascending: false }),
  ]);

  if (favoritesResult.error) {
    console.error(
      "Failed to fetch favorites:",
      favoritesResult.error.message
    );
    throw new Error("Unable to load your favorite crawls.");
  }

  if (visitsResult.error) {
    console.error(
      "Failed to fetch visits:",
      visitsResult.error.message
    );
    throw new Error("Unable to load your visited cafés.");
  }

  return {
    user,
    favorites: favoritesResult.data,
    visits: visitsResult.data,
  };
}
