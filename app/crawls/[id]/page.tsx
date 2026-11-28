
"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
const crawlData: Record<string, {
  name: string;
  description: string;
  duration: string;
  stops: string[];
}> = {
  "morning-brew": {
    name: "Morning Brew",
    description: "Start your day with a refreshing coffee walk.",
    duration: "45–60 minutes",
    stops: ["The Coffee Bean", "The Daily Grind", "Sweet Corner"],
  },
  "matcha-trail": {
    name: "Matcha Trail",
    description: "Discover refreshing matcha drinks around campus.",
    duration: "60–75 minutes",
    stops: ["Matcha House", "Green Cup", "The Coffee Bean"],
  },
  "study-break": {
    name: "Study Break",
    description: "Take a relaxing break at student-friendly cafes.",
    duration: "45–60 minutes",
    stops: ["The Study Room", "The Daily Grind", "Green Cup"],
  },
};

export default function CrawlDetails() {
    const params = useParams();
const crawlId = params.id as string;

const [visited, setVisited] = useState<string[]>([]);
const [loaded, setLoaded] = useState(false);

useEffect(() => {
  const saved = localStorage.getItem(`visited-${crawlId}`);

  if (saved) {
    setVisited(JSON.parse(saved));
  }

  setLoaded(true);
}, [crawlId]);

useEffect(() => {
  if (loaded) {
    localStorage.setItem(
      `visited-${crawlId}`,
      JSON.stringify(visited)
    );
  }
}, [visited, crawlId, loaded]);

const crawl = crawlData[crawlId];

  if (!crawl) {
    return (
      <main style={{ padding: "60px" }}>
        <h1>Crawl not found</h1>
        <a href="/crawls">Back to Coffee Crawls</a>
      </main>
    );
  }

  return (
    <main style={{
      background: "#f8f6ef",
      minHeight: "100vh",
      padding: "60px 8%",
      color: "#263d30"
    }}>
      <a href="/crawls">← Back to Coffee Crawls</a>

      <p style={{
        marginTop: "60px",
        letterSpacing: "5px",
        color: "#a58a52"
      }}>
        YOUR COFFEE JOURNEY
      </p>

      <h1 style={{
        fontSize: "clamp(40px, 6vw, 72px)",
        fontFamily: "Georgia, serif",
        margin: "15px 0"
      }}>
        {crawl.name}
      </h1>

      <p style={{ fontSize: "18px", color: "#66736a" }}>
        {crawl.description}
      </p>

      <p style={{ marginTop: "20px" }}>
        Walking experience · {crawl.duration}
      </p>

<div style={{
  marginTop: "35px",
  padding: "25px",
  background: "#eeece2",
  border: "1px solid #e5e0d5",
  borderRadius: "8px"
}}>
  <p style={{
    fontSize: "12px",
    letterSpacing: "3px",
    color: "#a58a52",
    fontWeight: "bold"
  }}>
    ROUTE OVERVIEW
  </p>

  <h2 style={{
    fontFamily: "Georgia, serif",
    fontSize: "26px",
    color: "#263d30",
    margin: "12px 0"
  }}>
    Your coffee journey
  </h2>

  <p style={{ color: "#788078" }}>
    3 cafe stops · Approx. 1.2 km · 45–60 minutes
  </p>

  <div style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "space-around",
    flexWrap: "wrap",
    gap: "20px",
    marginTop: "30px",
    padding: "25px 10px",
    background: "#faf8f1",
    borderRadius: "8px"
  }}>
    {["The Coffee Bean", "The Daily Grind", "Sweet Corner"].map((place, index) => (
      <div key={place} style={{
        textAlign: "center",
        minWidth: "120px"
      }}>
        <div style={{
          width: "42px",
          height: "42px",
          borderRadius: "50%",
          background: "#263d30",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 10px",
          fontWeight: "bold"
        }}>
          {index + 1}
        </div>
        <strong style={{ color: "#263d30", fontSize: "14px" }}>
          {place}
        </strong>
      </div>
    ))}
  </div>
</div>


      <h2 style={{
        fontFamily: "Georgia, serif",
        fontSize: "32px",
        marginTop: "60px"
      }}>
        Your route
      </h2>
      <div style={{ marginTop: "20px", marginBottom: "25px" }}>
  <p style={{ color: "#263d30", marginBottom: "10px" }}>
    {visited.length} of {crawl.stops.length} cafes visited
  </p>

  <div style={{
    width: "100%",
    height: "8px",
    background: "#e5e0d5",
    borderRadius: "10px"
  }}>
    <div style={{
      width: `${(visited.length / crawl.stops.length) * 100}%`,
      height: "8px",
      background: "#263d30",
      borderRadius: "10px"
    }} />
  </div>
</div>

      <div style={{ marginTop: "25px" }}>
        {crawl.stops.map((stop, index) => (        
  <>
  <a
    key={stop}
    href={`/cafes/${stop.toLowerCase().replaceAll(" ", "-")}`}
    style={{
      display: "block",
      color: "#263d30",
      textDecoration: "none",
      background: "#fff",
      padding: "25px",
      marginBottom: "15px",
      border: "1px solid #e5e0d5",
      cursor: "pointer"
    }}
  >
    <span style={{ fontSize: "24px", color: "#a58a52" }}>
      {index + 1}
    </span>
    <h3>{stop}</h3>
    <p>Stop {index + 1} of {crawl.stops.length}</p>
  </a>
  
  <button
  onClick={() =>
    setVisited((prev) =>
      prev.includes(stop)
        ? prev.filter((item) => item !== stop)
        : [...prev, stop]
    )
  }
  style={{
    padding: "10px 18px",
    marginBottom: "15px",
    background: visited.includes(stop) ? "#263d30" : "#e8e5dc",
    color: visited.includes(stop) ? "#fff" : "#263d30",
    border: "1px solid #e5e0d5",
    cursor: "pointer",
  }}
>
  {visited.includes(stop) ? "✓ Visited" : "Mark as Visited"}
</button>
</>
))}
      </div>
    </main>
  );
}
