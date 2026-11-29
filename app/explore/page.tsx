
"use client";

import { useState } from "react";

const cafes = [
  {
    id: "the-coffee-bean",
    name: "The Coffee Bean",
    category: "Coffee",
    location: "Near University Campus",
    rating: "4.8",
    price: "â‚¹200â€“400",
    image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=900",
    tag: "Popular",
  },
  {
    id: "matcha-house",
    name: "Matcha House",
    category: "Matcha",
    location: "City Centre",
    rating: "4.7",
    price: "â‚¹250â€“450",
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=900",
    tag: "Editor's Pick",
  },
  {
    id: "the-daily-grind",
    name: "The Daily Grind",
    category: "Coffee",
    location: "University Road",
    rating: "4.6",
    price: "â‚¹150â€“350",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900",
    tag: "Student Favourite",
  },
  {
    id: "sweet-corner",
    name: "Sweet Corner",
    category: "Desserts",
    location: "Market Road",
    rating: "4.5",
    price: "â‚¹200â€“500",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900",
    tag: "Worth Visiting",
  },
  {
    id: "the-study-room",
    name: "The Study Room",
    category: "Study Friendly",
    location: "Near College",
    rating: "4.9",
    price: "â‚¹150â€“300",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=900",
    tag: "Quiet Space",
  },
  {
    id: "green-cup",
    name: "Green Cup",
    category: "Matcha",
    location: "City Centre",
    rating: "4.7",
    price: "â‚¹200â€“400",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=900",
    tag: "New Find",
  },
];

const filters = [
  "All Cafes",
  "Coffee",
  "Matcha",
  "Desserts",
  "Study Friendly",
];

export default function ExplorePage() {
  const [activeFilter, setActiveFilter] = useState("All Cafes");
  const [search, setSearch] = useState("");

  const filteredCafes = cafes.filter((cafe) => {
    const matchesCategory =
      activeFilter === "All Cafes" || cafe.category === activeFilter;

    const matchesSearch =
      cafe.name.toLowerCase().includes(search.toLowerCase()) ||
      cafe.location.toLowerCase().includes(search.toLowerCase());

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

      <section className="cafe-grid">
        {filteredCafes.map((cafe) => (
          <article
  className="cafe-card"
  key={cafe.name}
  onClick={() => window.location.href = `/cafes/${cafe.id}`}
  style={{ cursor: "pointer" }}
>
            <img
              src={cafe.image}
              alt={cafe.name}
              className="cafe-image"
            />

            <div className="cafe-info">
              <span className="cafe-tag">{cafe.tag}</span>

              <h2 className="cafe-name">{cafe.name}</h2>

              <p className="cafe-location">âŒ– {cafe.location}</p>

              <div className="cafe-details">
                <span className="cafe-rating">â˜… {cafe.rating}</span>
                <span className="cafe-price">{cafe.price}</span>
              </div>
            </div>
          </article>
        ))}
      </section>

      {filteredCafes.length === 0 && (
        <p className="no-results">
          No cafes found. Try another search.
        </p>
      )}
    </main>
  );
}
