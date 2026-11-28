
"use client";

import { useState } from "react";

const studySpots = [
  {
    name: "The Quiet Corner",
    type: "Silent Study",
    location: "Near University Campus",
    rating: "4.8",
    price: "₹150–300",
    wifi: "High-speed Wi-Fi",
    seating: "Comfortable seating",
    image:
      "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=900",
  },
  {
    name: "The Coffee Bean",
    type: "Casual Study",
    location: "University Road",
    rating: "4.7",
    price: "₹200–400",
    wifi: "Free Wi-Fi",
    seating: "Indoor seating",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900",
  },
  {
    name: "The Daily Grind",
    type: "Group Study",
    location: "City Centre",
    rating: "4.6",
    price: "₹150–350",
    wifi: "Free Wi-Fi",
    seating: "Group tables",
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=900",
  },
];

export default function StudySpots() {
  const [activeFilter, setActiveFilter] = useState("All Spots");

  const filters = ["All Spots", "Silent Study", "Casual Study", "Group Study"];

  const filteredSpots =
    activeFilter === "All Spots"
      ? studySpots
      : studySpots.filter((spot) => spot.type === activeFilter);

  return (
    <main>
      <section className="explore-hero">
        <p className="eyebrow">YOUR PERFECT STUDY CORNER</p>

        <h1>
          Find your space.
          <br />
          <span>Find your focus.</span>
        </h1>

        <p>
          Discover peaceful cafes, comfortable seating and little
          corners where good ideas come to life.
        </p>
      </section>

      <section className="explore-content">
        <div className="filter-list">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={
                activeFilter === filter ? "filter-active" : ""
              }
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="cafe-grid">
          {filteredSpots.map((spot) => (
            <article className="cafe-card" key={spot.name}>
              <img src={spot.image} alt={spot.name} />

              <div className="cafe-card-content">
                <p className="eyebrow">{spot.type}</p>

                <h2>{spot.name}</h2>

                <p>{spot.location}</p>

                <div className="cafe-card-info">
                  <span>★ {spot.rating}</span>
                  <span>{spot.price}</span>
                </div>

                <div className="cafe-card-info">
                  <span>{spot.wifi}</span>
                  <span>{spot.seating}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
