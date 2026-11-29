
"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

const crawlTitles: Record<string, string> = {
  "morning-brew": "The Morning Brew",
  "matcha-trail": "The Matcha Trail",
  "study-break": "The Study Break",
};

const crawlDurations: Record<string, string> = {
  "morning-brew": "2â€“3 Hours",
  "matcha-trail": "2 Hours",
  "study-break": "3â€“4 Hours",
};

type CrawlStop = {
  id: string;
  name: string;
};

type Crawl = {
  id: string;
  name: string;
  description: string;
  duration: string;
  stops: CrawlStop[];
};

export default function CrawlDetails() {
  const params = useParams();
  const crawlId = params.id as string;

  const [crawl, setCrawl] = useState<Crawl | null>(null);
  const [visited, setVisited] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCrawl = async () => {
      const title = crawlTitles[crawlId];

      if (!title) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("crawls")
        .select(
          "id, title, description, crawl_stops(id, stop_order, cafes(id, name))"
        )
        .eq("title", title)
        .eq("is_published", true)
        .single();

      if (error || !data) {
        console.error("Error loading crawl:", error);
        setLoading(false);
        return;
      }
const stops: CrawlStop[] = (data.crawl_stops || [])
  .sort((a, b) => a.stop_order - b.stop_order)
  .flatMap((stop) => {
    const cafe = Array.isArray(stop.cafes)
      ? stop.cafes[0]
      : stop.cafes;

    return cafe?.id && cafe?.name
      ? [{ id: cafe.id, name: cafe.name }]
      : [];
  });

      const loadedCrawl: Crawl = {
        id: data.id,
        name: data.title,
        description: data.description || "",
        duration: crawlDurations[crawlId],
        stops,
      };

      setCrawl(loadedCrawl);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: visits, error: visitsError } = await supabase
          .from("visits")
          .select("cafe_id")
          .eq("user_id", user.id)
          .eq("crawl_id", data.id);

        if (visitsError) {
          console.error("Error loading visits:", visitsError);
        } else {
          setVisited((visits || []).map((visit) => visit.cafe_id));
        }
      }

      setLoading(false);
    };

    loadCrawl();
  }, [crawlId]);

  const toggleVisited = async (cafeId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/login";
      return;
    }

    if (!crawl) return;

    const isVisited = visited.includes(cafeId);

    const { error } = isVisited
      ? await supabase
          .from("visits")
          .delete()
          .eq("user_id", user.id)
          .eq("crawl_id", crawl.id)
          .eq("cafe_id", cafeId)
      : await supabase.from("visits").insert({
          user_id: user.id,
          crawl_id: crawl.id,
          cafe_id: cafeId,
        });

    if (error) {
      console.error("Error updating visit:", error);
      return;
    }

    setVisited((current) =>
      isVisited
        ? current.filter((id) => id !== cafeId)
        : [...current, cafeId]
    );
  };

  if (loading) {
    return (
      <main style={{ padding: "60px" }}>
        Loading crawl...
      </main>
    );
  }

  if (!crawl) {
    return (
      <main style={{ padding: "60px" }}>
        <h1>Crawl not found</h1>
        <a href="/crawls">Back to Coffee Crawls</a>
      </main>
    );
  }

  const progress =
    crawl.stops.length > 0
      ? (visited.length / crawl.stops.length) * 100
      : 0;

  return (
    <main
      style={{
        background: "#f8f6ef",
        minHeight: "100vh",
        padding: "60px 8%",
        color: "#263d30",
      }}
    >
      <a href="/crawls">â† Back to Coffee Crawls</a>

      <p
        style={{
          marginTop: "60px",
          letterSpacing: "5px",
          color: "#a58a52",
        }}
      >
        YOUR COFFEE JOURNEY
      </p>

      <h1
        style={{
          fontSize: "clamp(40px, 6vw, 72px)",
          fontFamily: "Georgia, serif",
          margin: "15px 0",
        }}
      >
        {crawl.name}
      </h1>

      <p style={{ fontSize: "18px", color: "#66736a" }}>
        {crawl.description}
      </p>

      <p style={{ marginTop: "20px" }}>
        Walking experience Â· {crawl.duration}
      </p>

      <div
        style={{
          marginTop: "35px",
          padding: "25px",
          background: "#eeece2",
          border: "1px solid #e5e0d5",
          borderRadius: "8px",
        }}
      >
        <p
          style={{
            fontSize: "12px",
            letterSpacing: "3px",
            color: "#a58a52",
            fontWeight: "bold",
          }}
        >
          ROUTE OVERVIEW
        </p>

        <h2
          style={{
            fontFamily: "Georgia, serif",
            fontSize: "26px",
            color: "#263d30",
            margin: "12px 0",
          }}
        >
          Your coffee journey
        </h2>

        <p style={{ color: "#788078" }}>
          {crawl.stops.length} cafe stops Â· A curated campus coffee route
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-around",
            flexWrap: "wrap",
            gap: "20px",
            marginTop: "30px",
            padding: "25px 10px",
            background: "#faf8f1",
            borderRadius: "8px",
          }}
        >
          {crawl.stops.map((stop, index) => (
            <div
              key={stop.id}
              style={{
                textAlign: "center",
                minWidth: "120px",
              }}
            >
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "50%",
                  background: "#263d30",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 10px",
                  fontWeight: "bold",
                }}
              >
                {index + 1}
              </div>

              <strong
                style={{
                  color: "#263d30",
                  fontSize: "14px",
                }}
              >
                {stop.name}
              </strong>
            </div>
          ))}
        </div>
      </div>

      <h2
        style={{
          fontFamily: "Georgia, serif",
          fontSize: "32px",
          marginTop: "60px",
        }}
      >
        Your route
      </h2>

      <div style={{ marginTop: "20px", marginBottom: "25px" }}>
        <p
          style={{
            color: "#263d30",
            marginBottom: "10px",
          }}
        >
          {visited.length} of {crawl.stops.length} cafes visited
        </p>

        <div
          style={{
            width: "100%",
            height: "8px",
            background: "#e5e0d5",
            borderRadius: "10px",
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: "8px",
              background: "#263d30",
              borderRadius: "10px",
            }}
          />
        </div>
      </div>

      <div style={{ marginTop: "25px" }}>
        {crawl.stops.map((stop, index) => (
          <div key={stop.id}>
            <a
              href={`/cafes/${stop.name.toLowerCase().replaceAll(" ", "-")}`}
              style={{
                display: "block",
                color: "#263d30",
                textDecoration: "none",
                background: "#fff",
                padding: "25px",
                marginBottom: "15px",
                border: "1px solid #e5e0d5",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  fontSize: "24px",
                  color: "#a58a52",
                }}
              >
                {index + 1}
              </span>

              <h3>{stop.name}</h3>

              <p>
                Stop {index + 1} of {crawl.stops.length}
              </p>
            </a>

            <button
              type="button"
              onClick={() => toggleVisited(stop.id)}
              style={{
                padding: "10px 18px",
                marginBottom: "15px",
                background: visited.includes(stop.id)
                  ? "#263d30"
                  : "#e8e5dc",
                color: visited.includes(stop.id)
                  ? "#fff"
                  : "#263d30",
                border: "1px solid #e5e0d5",
                cursor: "pointer",
              }}
            >
              {visited.includes(stop.id)
                ? "âœ“ Visited"
                : "Mark as Visited"}
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
