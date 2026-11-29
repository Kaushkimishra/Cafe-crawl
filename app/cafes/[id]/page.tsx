
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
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

const supabase = createClient();

const cafeNames: Record<string, string> = {
  "the-coffee-bean": "The Coffee Bean",
  "matcha-house": "Matcha House",
  "the-daily-grind": "The Daily Grind",
  "sweet-corner": "Sweet Corner",
  "the-study-room": "The Study Room",
  "green-cup": "Green Cup",
};

export default function CafeDetails() {
  const params = useParams();
  const cafeId = params.id as string;

  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadCafe() {
      setLoading(true);
      setCafe(null);
      setSaved(false);

      const cafeName = cafeNames[cafeId];

      if (!cafeName) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("cafes")
        .select(
          "id, name, category, address, rating, price_label, image_url, tag"
        )
        .eq("name", cafeName)
        .maybeSingle();

      if (!active) return;

      if (error || !data) {
        console.error("Failed to load cafe:", error?.message);
        setLoading(false);
        return;
      }

      setCafe(data);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (user) {
        const { data: favorite, error: favoriteError } = await supabase
          .from("cafe_favorites")
          .select("id")
          .eq("user_id", user.id)
          .eq("cafe_id", data.id)
          .maybeSingle();

        if (!active) return;

        if (favoriteError) {
          console.error(
            "Failed to load favorite:",
            favoriteError.message
          );
        }

        setSaved(!!favorite);
      }

      setLoading(false);
    }

    loadCafe();

    return () => {
      active = false;
    };
  }, [cafeId]);

  async function toggleSaved() {
    if (!cafe) return;

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      window.location.href = "/login";
      return;
    }

    if (saved) {
      const { error } = await supabase
        .from("cafe_favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("cafe_id", cafe.id);

      if (error) {
        console.error("Failed to remove favorite:", error.message);
        alert("Could not remove favorite. Please try again.");
        return;
      }

      setSaved(false);
    } else {
      const { error } = await supabase
        .from("cafe_favorites")
        .insert({
          user_id: user.id,
          cafe_id: cafe.id,
        });

      if (error) {
        console.error("Failed to save favorite:", error.message);
        alert("Could not save favorite. Please try again.");
        return;
      }

      setSaved(true);
    }
  }

  if (loading) {
    return (
      <main style={{ padding: 50 }}>
        <h1>Loading cafe...</h1>
      </main>
    );
  }

  if (!cafe) {
    return (
      <main style={{ padding: 50 }}>
        <h1>Cafe not found</h1>
        <a href="/explore">Back to cafes</a>
      </main>
    );
  }

  return (
    <main className="cafe-details">
      <nav className="details-nav">
        <a href="/" className="logo">
          cafe.crawl
        </a>
        <a href="/explore" className="back-link">
          ← Back to Cafes
        </a>
      </nav>

      <div className="hero-image">
      <img src={cafe.image_url || "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1600"} alt={cafe.name} />
      </div>

      <div className="details-container">
        <section className="details-heading">
          <p className="eyebrow">A PLACE WORTH DISCOVERING</p>

          <div className="heading-row">
            <div>
              <h1>{cafe.name}</h1>
              <p className="category">{cafe.category || "Cafe"}</p>
              <p className="location">
                ★ {cafe.rating ?? "N/A"} <span>•</span> {cafe.address}
              </p>
            </div>

            <button className="save-button" onClick={toggleSaved}>
              {saved ? "♥ Saved" : "♡ Save this Cafe"}
            </button>
          </div>
        </section>

        <div className="details-grid">
          <section className="about-section">
            <p className="eyebrow">ABOUT THE PLACE</p>

            <h2>A little corner for good coffee.</h2>

            <p className="description">
              Discover this welcoming spot for students and
              coffee lovers. Enjoy a relaxed atmosphere and
              a memorable cafe experience.
            </p>

            <h3>What to expect</h3>

            <div className="facility-list">
              <span>Free Wi-Fi</span>
              <span>Comfortable Seating</span>
              <span>Fresh Drinks</span>
              <span>Student Friendly</span>
            </div>
          </section>

          <aside className="details-info">
            <p className="eyebrow">AT A GLANCE</p>

            <h2>Cafe Information</h2>

            <div className="info-row">
              <span>Average rating</span>
              <strong>{cafe.rating ?? "N/A"} / 5</strong>
            </div>

            <div className="info-row">
              <span>Price range</span>
              <strong>{cafe.price_label || "Not available"}</strong>
            </div>

            <div className="info-row">
              <span>Location</span>
              <strong>{cafe.address}</strong>
            </div>

            <div className="info-row">
              <span>Category</span>
              <strong>{cafe.category || "Cafe"}</strong>
            </div>
          </aside>
        </div>
      </div>

      <style jsx>{`
        .cafe-details {
          min-height: 100vh;
          background: #f8f6ef;
          color: #263d30;
          overflow-x: hidden;
          font-family: Arial, sans-serif;
        }

        .details-nav {
          height: 76px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .logo {
          font-family: Georgia, serif;
          font-size: 30px;
          font-weight: bold;
          color: #263d30;
          text-decoration: none;
        }

        .back-link {
          color: #526457;
          text-decoration: none;
        }

        .hero-image {
          width: 100%;
          height: 420px;
          overflow: hidden;
        }

        .hero-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .details-container {
          max-width: 1120px;
          width: 86%;
          margin: auto;
          padding: 55px 0 90px;
        }

        .eyebrow {
          color: #a18c59;
          font-size: 11px;
          letter-spacing: 4px;
          margin-bottom: 22px;
        }

        .heading-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }

        h1 {
          font-family: Georgia, serif;
          font-size: 46px;
          margin: 0 0 10px;
        }

        .category,
        .description {
          color: #68756b;
        }

        .location {
          color: #a18c59;
        }

        .location span {
          margin: 0 8px;
        }

        .save-button {
          background: #263d30;
          color: white;
          border: none;
          padding: 16px 24px;
          cursor: pointer;
          white-space: nowrap;
        }

        .save-button:hover {
          background: #3d5947;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 70px;
          margin-top: 65px;
        }

        h2 {
          font-family: Georgia, serif;
          font-size: 27px;
        }

        .description {
          line-height: 1.9;
          margin-bottom: 35px;
        }

        h3 {
          font-family: Georgia, serif;
          font-size: 21px;
        }

        .facility-list {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .facility-list span {
          border: 1px solid #dedbd0;
          padding: 12px 16px;
          background: #fffefa;
          font-size: 13px;
        }

        .details-info {
          background: #fffefa;
          border: 1px solid #e8e4d9;
          padding: 30px;
          align-self: start;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 16px 0;
          border-bottom: 1px solid #eeeae0;
          font-size: 13px;
        }

        .info-row span {
          color: #788176;
        }

        .info-row strong {
          text-align: right;
          font-weight: 500;
        }

        @media (max-width: 700px) {
          .hero-image {
            height: 260px;
          }

          .details-container {
            width: 90%;
          }

          .heading-row {
            align-items: flex-start;
            flex-direction: column;
          }

          h1 {
            font-size: 34px;
          }

          .details-grid {
            grid-template-columns: 1fr;
            gap: 35px;
          }
        }
      `}</style>
    </main>
  );
}
