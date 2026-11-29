

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Cafe = {
  id: string;
  name: string;
  category: string | null;
  address: string;
  rating: number | null;
  price_label: string | null;
  image_url: string | null;
  tag: string | null;
};

type FavoriteRow = {
  cafe_id: string;
  cafes: Cafe | null;
};

const supabase = createClient();

export default function FavouritesPage() {
  const [savedCafes, setSavedCafes] = useState<Cafe[]>([]);
  const [savedCrawlTitles, setSavedCrawlTitles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        setSavedCafes([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("cafe_favorites")
        .select(
          "cafe_id, cafes(id, name, category, address, rating, price_label, image_url, tag)"
        )
        .eq("user_id", user.id);

      if (!active) return;

      if (error) {
        console.error("Failed to load favourites:", error.message);
        setSavedCafes([]);
      } else {
        const rows = (data ?? []) as unknown as FavoriteRow[];
        setSavedCafes(
          rows
            .map((row) => row.cafes)
            .filter((cafe): cafe is Cafe => cafe !== null)
        );
      }

      setLoading(false);
    }

    loadFavorites();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const savedCrawls = JSON.parse(
      localStorage.getItem("savedCrawls") || "[]"
    );

    setSavedCrawlTitles(savedCrawls);
  }, []);

  async function removeFavourite(id: string) {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      window.location.href = "/login";
      return;
    }

    const { error } = await supabase
      .from("cafe_favorites")
      .delete()
      .eq("user_id", user.id)
      .eq("cafe_id", id);

    if (error) {
      console.error("Failed to remove favourite:", error.message);
      alert("Could not remove favourite. Please try again.");
      return;
    }

    setSavedCafes((current) =>
      current.filter((cafe) => cafe.id !== id)
    );
  }

  return (
    <main className="favourites-page">
      <nav className="fav-nav">
        <a href="/" className="fav-logo">cafe.crawl</a>
        <a href="/explore" className="explore-link">Explore Cafes →</a>
      </nav>

      <section className="fav-container">
        <p className="eyebrow">YOUR PERSONAL COLLECTION</p>
        <h1>Favourite Cafes</h1>
        <p className="subtitle">
          All the places you love, saved in one place.
        </p>

                {loading ? (
          <p>Loading favourites...</p>
        ) : savedCafes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">♡</div>
            <h2>No favourites yet</h2>
            <p>
              Explore cafes and save the places you would love to visit.
            </p>
            <a href="/explore" className="browse-button">
              Discover Cafes
            </a>
          </div>
        ) : (
          <div className="fav-grid">
            {savedCafes.map((cafe) => {
              const slug =
                ({
                  "The Coffee Bean": "the-coffee-bean",
                  "Matcha House": "matcha-house",
                  "The Daily Grind": "the-daily-grind",
                  "Sweet Corner": "sweet-corner",
                  "The Study Room": "the-study-room",
                  "Green Cup": "green-cup",
                  "Test Matcha Cafe": "test-matcha-cafe",
                } as Record<string, string>)[cafe.name] ?? cafe.id;

              return (
                <article className="fav-card" key={cafe.id}>
                  <a href={`/cafes/${slug}`} className="fav-image">
                    <img
                      src={
                        cafe.image_url ??
                        "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb"
                      }
                      alt={cafe.name}
                    />
                  </a>

                  <div className="fav-card-content">
                    <p className="fav-category">
                      {cafe.category ?? "Cafe"}
                    </p>
                    <h2>
                      <a href={`/cafes/${slug}`}>{cafe.name}</a>
                    </h2>
                    <p className="fav-location">
                      ★ {cafe.rating ?? "Not rated"} · {cafe.address}
                    </p>
                    <p className="fav-price">
                      {cafe.price_label ?? "Price unavailable"}
                    </p>

                    <div className="fav-actions">
                      <a href={`/cafes/${slug}`}>View Details →</a>
                      <button onClick={() => removeFavourite(cafe.id)}>
                        Remove ♡
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

<div style={{ marginTop: "70px" }}>
  <h2 style={{ fontFamily: "Georgia, serif", color: "#263d30" }}>
    Saved Coffee Crawls
  </h2>

  <p style={{ color: "#777", marginBottom: "25px" }}>
    Your favourite coffee journeys.
  </p>

  {savedCrawlTitles.length === 0 ? (
    <p>You haven't saved any coffee crawls yet.</p>
  ) : (
    <div className="fav-grid">
      {savedCrawlTitles.map((title) => {
        const routeIds: { [key: string]: string } = {
          "The Morning Brew": "morning-brew",
          "The Matcha Trail": "matcha-trail",
          "The Study Break": "study-break",
        };

        return (
          <article className="fav-card" key={title}>
            <div className="fav-card-content">
              <h2>{title}</h2>

              <div className="fav-actions">
                <a href={`/crawls/${routeIds[title]}`}>
                  Explore Route →
                </a>

                <button
                  onClick={() => {
                    const updated = savedCrawlTitles.filter(
                      (item) => item !== title
                    );
                    setSavedCrawlTitles(updated);
                    localStorage.setItem(
                      "savedCrawls",
                      JSON.stringify(updated)
                    );
                  }}
                >
                  Remove ♡
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  )}
</div>

      </section>

      <style jsx>{`
        .favourites-page {
          min-height: 100vh;
          background: #f8f6ef;
          color: #263d30;
          font-family: Arial, sans-serif;
        }

        .fav-nav {
          height: 76px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .fav-logo {
          font-family: Georgia, serif;
          font-size: 30px;
          font-weight: bold;
          color: #263d30;
          text-decoration: none;
        }

        .explore-link {
          color: #526457;
          text-decoration: none;
          font-size: 14px;
        }

        .fav-container {
          max-width: 1120px;
          width: 86%;
          margin: auto;
          padding: 65px 0;
        }

        .eyebrow {
          color: #a18c59;
          font-size: 11px;
          letter-spacing: 4px;
        }

        h1 {
          font-family: Georgia, serif;
          font-size: 46px;
          margin: 15px 0;
        }

        .subtitle {
          color: #68756b;
          margin-bottom: 45px;
        }

        .empty-state {
          background: #fffefa;
          border: 1px solid #e8e4d9;
          padding: 65px 20px;
          text-align: center;
        }

        .empty-icon {
          font-size: 55px;
          color: #a18c59;
        }

        .empty-state h2 {
          font-family: Georgia, serif;
          font-size: 27px;
        }

        .empty-state p {
          color: #68756b;
          margin-bottom: 28px;
        }

        .browse-button {
          display: inline-block;
          background: #263d30;
          color: white;
          padding: 14px 24px;
          text-decoration: none;
        }

        .fav-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 25px;
        }

        .fav-card {
          background: #fffefa;
          border: 1px solid #e8e4d9;
          min-width: 0;
        }

        .fav-image {
          display: block;
          height: 210px;
          overflow: hidden;
        }

        .fav-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .fav-card-content {
          padding: 20px;
        }

        .fav-category {
          color: #a18c59;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 2px;
        }

        .fav-card h2 {
          font-family: Georgia, serif;
          font-size: 23px;
          margin: 10px 0;
        }

        .fav-card h2 a {
          color: #263d30;
          text-decoration: none;
        }

        .fav-location,
        .fav-price {
          color: #68756b;
          font-size: 13px;
        }

        .fav-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-top: 22px;
          padding-top: 15px;
          border-top: 1px solid #eeeae0;
        }

        .fav-actions a {
          color: #263d30;
          text-decoration: none;
          font-size: 13px;
        }

        .fav-actions button {
          border: none;
          background: transparent;
          color: #9a655b;
          cursor: pointer;
          font-size: 13px;
        }

        @media (max-width: 850px) {
          .fav-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 550px) {
          .fav-grid {
            grid-template-columns: 1fr;
          }

          .fav-container {
            width: 90%;
          }

          h1 {
            font-size: 35px;
          }
        }
      `}</style>
    </main>
  );
}
