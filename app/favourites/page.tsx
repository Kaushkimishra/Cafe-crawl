
"use client";

import { useEffect, useState } from "react";

const cafes = [
  {
    id: "the-coffee-bean",
    name: "The Coffee Bean",
    category: "Coffee",
    location: "Near University Campus",
    rating: "4.8",
    price: "₹200–400",
    image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=900",
  },
  {
    id: "matcha-house",
    name: "Matcha House",
    category: "Matcha",
    location: "City Centre",
    rating: "4.7",
    price: "₹250–450",
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=900",
  },
  {
    id: "the-daily-grind",
    name: "The Daily Grind",
    category: "Coffee",
    location: "University Road",
    rating: "4.6",
    price: "₹150–350",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900",
  },
  {
    id: "sweet-corner",
    name: "Sweet Corner",
    category: "Desserts",
    location: "Market Road",
    rating: "4.5",
    price: "₹200–500",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900",
  },
  {
    id: "the-study-room",
    name: "The Study Room",
    category: "Study Friendly",
    location: "Near College",
    rating: "4.9",
    price: "₹150–300",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=900",
  },
  {
    id: "green-cup",
    name: "Green Cup",
    category: "Matcha",
    location: "City Centre",
    rating: "4.7",
    price: "₹200–400",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=900",
  },
];

export default function FavouritesPage() {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedCrawlTitles, setSavedCrawlTitles] = useState<string[]>([]);

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("favourites") || "[]"
    );
    setSavedIds(saved);
  }, []);
  useEffect(() => {
  const savedCrawls = JSON.parse(
    localStorage.getItem("savedCrawls") || "[]"
  );

  setSavedCrawlTitles(savedCrawls);
}, []);

  function removeFavourite(id: string) {
    const updated = savedIds.filter((savedId) => savedId !== id);

    localStorage.setItem("favourites", JSON.stringify(updated));
    setSavedIds(updated);
  }

  const savedCafes = cafes.filter((cafe) =>
    savedIds.includes(cafe.id)
  );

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

        {savedCafes.length === 0 ? (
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
            {savedCafes.map((cafe) => (
              <article className="fav-card" key={cafe.id}>
                <a href={`/cafes/${cafe.id}`} className="fav-image">
                  <img src={cafe.image} alt={cafe.name} />
                </a>

                <div className="fav-card-content">
                  <p className="fav-category">{cafe.category}</p>
                  <h2>
                    <a href={`/cafes/${cafe.id}`}>{cafe.name}</a>
                  </h2>
                  <p className="fav-location">
                    ★ {cafe.rating} · {cafe.location}
                  </p>
                  <p className="fav-price">{cafe.price}</p>

                  <div className="fav-actions">
                    <a href={`/cafes/${cafe.id}`}>View Details →</a>
                    <button onClick={() => removeFavourite(cafe.id)}>
                      Remove ♡
                    </button>
                  </div>
                </div>
              </article>
            ))}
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
