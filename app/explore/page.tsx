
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

const supabase = createClient();

const filters = [
  "All Cafes",
  "Coffee",
  "Matcha",
  "Desserts",
  "Study Friendly",
];

export default function ExplorePage() {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All Cafes");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCafes() {
      const { data, error } = await supabase
        .from("cafes")
        .select(
          "id, name, category, address, rating, price_label, image_url, tag"
        )
        .order("name", { ascending: true });

      if (!active) return;

      if (error) {
        console.error("Failed to load cafes:", error.message);
        setCafes([]);
      } else {
        setCafes(data ?? []);
      }

      setLoading(false);
    }

    loadCafes();

    return () => {
      active = false;
    };
  }, []);

  const filteredCafes = cafes.filter((cafe) => {
    const matchesCategory =
      activeFilter === "All Cafes" || cafe.category === activeFilter;

    const matchesSearch =
      cafe.name.toLowerCase().includes(search.toLowerCase()) ||
      cafe.address.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="explore-page">
      <style>{`
        .explore-page {
          background: #f8f6ef;
          min-height: 100vh;
          padding: 65px 8%;
          color: #263d30;
        }
        .explore-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 55px;
        }
        .explore-logo {
          font-family: Georgia, serif;
          font-size: 28px;
          font-weight: bold;
        }
        .back-home {
          color: #526858;
          text-decoration: none;
          font-size: 14px;
        }
        .explore-label {
          color: #999b72;
          letter-spacing: 4px;
          font-size: 11px;
          font-weight: bold;
          text-transform: uppercase;
        }
        .explore-title {
          font-family: Georgia, serif;
          font-size: clamp(42px, 6vw, 68px);
          line-height: 1.08;
          margin: 20px 0;
          max-width: 700px;
        }
        .explore-description {
          color: #777b73;
          font-size: 16px;
          line-height: 1.8;
          max-width: 550px;
        }
        .explore-search {
          width: 100%;
          max-width: 450px;
          padding: 17px 20px;
          margin: 35px 0 25px;
          border: 1px solid #dedbd0;
          background: #fffefa;
          font-size: 14px;
          outline: none;
        }
        .filter-list {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 45px;
        }
        .filter-button {
          padding: 12px 20px;
          border: 1px solid #d8d6c9;
          background: transparent;
          color: #354c3b;
          cursor: pointer;
          font-size: 13px;
        }
        .filter-button.active {
          background: #294c39;
          color: white;
          border-color: #294c39;
        }
        .cafe-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
        }
        .cafe-card {
          background: #fffefa;
          border: 1px solid #e9e6dc;
          overflow: hidden;
          transition: transform .25s;
        }
        .cafe-card:hover {
          transform: translateY(-5px);
        }
        .cafe-image {
          width: 100%;
          height: 230px;
          object-fit: cover;
          display: block;
        }
        .cafe-info {
          padding: 24px;
        }
        .cafe-tag {
          font-size: 10px;
          letter-spacing: 2px;
          color: #999b72;
          text-transform: uppercase;
        }
        .cafe-name {
          font-family: Georgia, serif;
          font-size: 25px;
          margin: 13px 0;
        }
        .cafe-location {
          color: #85877f;
          font-size: 13px;
        }
        .cafe-details {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid #eeeae0;
          margin-top: 20px;
          padding-top: 18px;
          font-size: 13px;
        }
        .cafe-rating {
          color: #a08e50;
        }
        .cafe-price {
          color: #536c59;
        }
        .no-results {
          color: #777b73;
          padding: 30px 0;
        }
        @media(max-width: 900px) {
          .cafe-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media(max-width: 600px) {
          .explore-page { padding: 35px 6%; }
          .cafe-grid { grid-template-columns: 1fr; }
          .explore-top { margin-bottom: 40px; }
        }
      `}</style>

      <div className="explore-top">
        <div className="explore-logo">cafe.crawl</div>
        <a href="/" className="back-home">Back to Home</a>
      </div>

      <section>
        <p className="explore-label">Discover your next favourite place</p>

        <h1 className="explore-title">
          Good coffee,<br />
          better places.
        </h1>

        <p className="explore-description">
          A collection of cafes worth discovering around your campus.
          Find your next coffee break, explore new flavours and discover
          places worth coming back to.
        </p>

        <input
          className="explore-search"
          type="text"
          placeholder="Search cafes or locations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      <div className="filter-list">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`filter-button ${
              activeFilter === filter ? "active" : ""
            }`}
          >
            {filter}
          </button>
        ))}
      </div>


      {loading ? (
        <p className="no-results">Loading cafes...</p>
      ) : (
        <>
          <section className="cafe-grid">
            {filteredCafes.map((cafe) => {
              const cafeSlugs: Record<string, string> = {
                "The Coffee Bean": "the-coffee-bean",
                "Matcha House": "matcha-house",
                "The Daily Grind": "the-daily-grind",
                "Sweet Corner": "sweet-corner",
                "The Study Room": "the-study-room",
                "Green Cup": "green-cup",
                "Test Matcha Cafe": "test-matcha-cafe",
              };

              return (
                <article
                  className="cafe-card"
                  key={cafe.id}
                  onClick={() =>
                    (window.location.href = `/cafes/${cafeSlugs[cafe.name] ?? cafe.id}`)
                  }
                  style={{ cursor: "pointer" }}
                >
                  <img
                    src={
                      cafe.image_url ??
                      "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=900"
                    }
                    alt={cafe.name}
                    className="cafe-image"
                  />

                  <div className="cafe-info">
                    <span className="cafe-tag">{cafe.tag ?? "Cafe"}</span>

                    <h2 className="cafe-name">{cafe.name}</h2>

                    <p className="cafe-location">ðŸ“ {cafe.address}</p>

                    <div className="cafe-details">
                      <span className="cafe-rating">
                        â˜… {cafe.rating ?? "Not rated"}
                      </span>
                      <span className="cafe-price">
                        {cafe.price_label ?? "Price unavailable"}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {filteredCafes.length === 0 && (
            <p className="no-results">
              No cafes found. Try another search.
            </p>
          )}
        </>
      )}

    </main>
  );
}
