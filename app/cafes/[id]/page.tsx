
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

const cafes: Record<string, {
  name: string;
  category: string;
  location: string;
  rating: string;
  price: string;
  image: string;
}> = {
  "the-coffee-bean": {
    name: "The Coffee Bean",
    category: "Coffee",
    location: "Near University Campus",
    rating: "4.8",
    price: "₹200–400",
    image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1600",
  },
  "matcha-house": {
    name: "Matcha House",
    category: "Matcha",
    location: "City Centre",
    rating: "4.7",
    price: "₹250–450",
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=1600",
  },
  "the-daily-grind": {
    name: "The Daily Grind",
    category: "Coffee",
    location: "University Road",
    rating: "4.6",
    price: "₹150–350",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1600",
  },
  "sweet-corner": {
    name: "Sweet Corner",
    category: "Desserts",
    location: "Market Road",
    rating: "4.5",
    price: "₹200–500",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1600",
  },
  "the-study-room": {
    name: "The Study Room",
    category: "Study Friendly",
    location: "Near College",
    rating: "4.9",
    price: "₹150–300",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1600",
  },
  "green-cup": {
    name: "Green Cup",
    category: "Matcha",
    location: "City Centre",
    rating: "4.7",
    price: "₹200–400",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=1600",
  },
};

export default function CafeDetails() {
  const params = useParams();
  const cafeId = params.id as string;

  const [saved, setSaved] = useState(false);
  useEffect(() => {
  const favourites = JSON.parse(
    localStorage.getItem("favourites") || "[]"
  );
  setSaved(favourites.includes(cafeId));
}, [cafeId]);

function toggleSaved() {
  const favourites = JSON.parse(
    localStorage.getItem("favourites") || "[]"
  );

  let updated;

  if (favourites.includes(cafeId)) {
    updated = favourites.filter((id: string) => id !== cafeId);
  } else {
    updated = [...favourites, cafeId];
  }

  localStorage.setItem("favourites", JSON.stringify(updated));
  setSaved(updated.includes(cafeId));
}

  useEffect(() => {
    const savedCafes = JSON.parse(
      localStorage.getItem("favourites") || "[]"
    );

    setSaved(savedCafes.includes(cafeId));
  }, [cafeId]);

  const cafe = cafes[cafeId];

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
        <a href="/" className="logo">cafe.crawl</a>
        <a href="/explore" className="back-link">
          ← Back to Cafes
        </a>
      </nav>

      <div className="hero-image">
        <img src={cafe.image} alt={cafe.name} />
      </div>

      <div className="details-container">

        <section className="details-heading">
          <p className="eyebrow">
            A PLACE WORTH DISCOVERING
          </p>

          <div className="heading-row">
            <div>
              <h1>{cafe.name}</h1>
              <p className="category">{cafe.category}</p>
              <p className="location">
                ★ {cafe.rating} <span>•</span> {cafe.location}
              </p>
            </div>

            <button
              className="save-button"
              onClick={toggleSaved}
            >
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
              <strong>{cafe.rating} / 5</strong>
            </div>

            <div className="info-row">
              <span>Price range</span>
              <strong>{cafe.price}</strong>
            </div>

            <div className="info-row">
              <span>Location</span>
              <strong>{cafe.location}</strong>
            </div>

            <div className="info-row">
              <span>Category</span>
              <strong>{cafe.category}</strong>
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
