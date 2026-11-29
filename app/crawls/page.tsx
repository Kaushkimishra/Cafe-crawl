"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

const routeDetails: Record<
  string,
  {
    subtitle: string;
    time: string;
    type: string;
    image: string;
  }
> = {
  "The Morning Brew": {
    subtitle: "A slow start to a good day.",
    time: "2–3 Hours",
    type: "Morning",
    image:
      "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=900",
  },
  "The Matcha Trail": {
    subtitle: "A little green escape.",
    time: "2 Hours",
    type: "Matcha",
    image:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=900",
  },
  "The Study Break": {
    subtitle: "Good coffee, better focus.",
    time: "3–4 Hours",
    type: "Study",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900",
  },
};

type Crawl = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  stops: string[];
  time: string;
  type: string;
  image: string;
};

export default function CrawlsPage() {
  const [crawls, setCrawls] = useState<Crawl[]>([]);
  const [savedCrawls, setSavedCrawls] = useState<string[]>([]);

  useEffect(() => {
    const loadCrawls = async () => {
      const { data, error } = await supabase
        .from("crawls")
        .select(
          "id, title, description, tag, crawl_stops(stop_order, cafes(name))"
        )
        .eq("is_published", true)
        .in("title", Object.keys(routeDetails));

      if (error) {
        console.error("Error loading crawls:", error);
        return;
      }

      const routeOrder = [
        "The Morning Brew",
        "The Matcha Trail",
        "The Study Break",
      ];

      const formattedCrawls = (data || [])
        .sort(
          (a, b) =>
            routeOrder.indexOf(a.title) - routeOrder.indexOf(b.title)
        )
        .map((crawl, index) => {
          const details = routeDetails[crawl.title];

          const stops = (crawl.crawl_stops || [])
            .sort((a, b) => a.stop_order - b.stop_order)
            .map((stop) => stop.cafes?.[0]?.name)
            .filter((name): name is string => Boolean(name));

          return {
            id: crawl.id,
            number: String(index + 1).padStart(2, "0"),
            title: crawl.title,
            subtitle: details.subtitle,
            description: crawl.description || "",
            stops,
            time: details.time,
            type: details.type,
            image: details.image,
          };
        });

      setCrawls(formattedCrawls);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: favorites, error: favoritesError } =
          await supabase
            .from("favorites")
            .select("crawl_id")
            .eq("user_id", user.id);

        if (favoritesError) {
          console.error("Error loading saved crawls:", favoritesError);
          return;
        }

        setSavedCrawls(
          (favorites || []).map((favorite) => favorite.crawl_id)
        );
      }
    };

    loadCrawls();
  }, []);

  const toggleSavedCrawl = async (crawlId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/login";
      return;
    }

    const isSaved = savedCrawls.includes(crawlId);

    const { error } = isSaved
      ? await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("crawl_id", crawlId)
      : await supabase.from("favorites").insert({
          user_id: user.id,
          crawl_id: crawlId,
        });

    if (error) {
      console.error("Error updating saved crawl:", error);
      return;
    }

    setSavedCrawls((current) =>
      isSaved
        ? current.filter((id) => id !== crawlId)
        : [...current, crawlId]
    );
  };
  return (
    <main className="crawl-page">
      <style>{`
        .crawl-page {
          background: #f8f6ef;
          min-height: 100vh;
          padding: 55px 8%;
          color: #263d30;
        }
        .crawl-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 100px;
        }
        .crawl-logo {
          font-family: Georgia, serif;
          font-size: 28px;
          font-weight: bold;
        }
        .crawl-back {
          color: #526858;
          text-decoration: none;
          font-size: 14px;
        }
        .crawl-label {
          color: #999b72;
          letter-spacing: 4px;
          font-size: 11px;
          font-weight: bold;
        }
        .crawl-heading {
          font-family: Georgia, serif;
          font-size: clamp(45px, 6vw, 75px);
          line-height: 1.08;
          max-width: 750px;
          margin: 25px 0;
        }
        .crawl-heading span {
          color: #999b72;
          font-style: italic;
        }
        .crawl-intro {
          color: #777b73;
          font-size: 16px;
          line-height: 1.8;
          max-width: 550px;
          margin-bottom: 75px;
        }
        .crawl-list {
          display: flex;
          flex-direction: column;
          gap: 35px;
        }
        .crawl-card {
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #fffefa;
          border: 1px solid #e9e6dc;
          min-height: 330px;
        }
        .crawl-card img {
          width: 100%;
          height: 100%;
          min-height: 330px;
          object-fit: cover;
        }
        .crawl-content {
          padding: 38px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .crawl-number {
          color: #999b72;
          letter-spacing: 3px;
          font-size: 12px;
        }
        .crawl-title {
          font-family: Georgia, serif;
          font-size: 34px;
          margin: 18px 0 10px;
        }
        .crawl-subtitle {
          font-size: 15px;
          color: #526858;
          font-style: italic;
        }
        .crawl-description {
          color: #85877f;
          line-height: 1.7;
          font-size: 14px;
          margin: 18px 0;
        }
        .crawl-meta {
          display: flex;
          gap: 20px;
          color: #999b72;
          font-size: 12px;
          margin-bottom: 20px;
        }
        .crawl-button {
          padding: 13px 22px;
          background: #294c39;
          border: 1px solid #294c39;
          color: white;
          cursor: pointer;
          width: fit-content;
          font-size: 13px;
        }
        .crawl-stops {
          background: #f1efe7;
          padding: 16px 20px;
          margin-top: 18px;
          font-size: 13px;
          line-height: 2;
        }
        @media(max-width: 750px) {
          .crawl-page { padding: 35px 6%; }
          .crawl-nav { margin-bottom: 65px; }
          .crawl-card { grid-template-columns: 1fr; }
          .crawl-card img { height: 230px; min-height: 230px; }
          .crawl-content { padding: 28px; }
        }
      `}</style>

      <header className="crawl-nav">
        <div className="crawl-logo">cafe.crawl</div>
        <a href="/" className="crawl-back">← Back to Home</a>
      </header>

      <section>
        <p className="crawl-label">TAKE THE LONG WAY TO COFFEE</p>

        <h1 className="crawl-heading">
          More than one cafe.
          <br />
          One lovely <span>journey.</span>
        </h1>

        <p className="crawl-intro">
          Some days deserve more than a single coffee stop.
          Explore curated cafe routes, discover new corners
          and make an ordinary day a little more interesting.
        </p>
      </section>

      <section className="crawl-list">
        {crawls.map((crawl, index) => (
          <article className="crawl-card" key={crawl.number}>
            <img src={crawl.image} alt={crawl.title} />

            <div className="crawl-content">
              <span className="crawl-number">
                ROUTE {crawl.number}
              </span>

              <h2 className="crawl-title">{crawl.title}</h2>

              <p className="crawl-subtitle">{crawl.subtitle}</p>

              <p className="crawl-description">
                {crawl.description}
              </p>

              <div className="crawl-meta">
                <span>◷ {crawl.time}</span>
                <span>{crawl.type}</span>
              </div>

<button
  type="button"
  className="crawl-button"
  style={{
    marginBottom: "10px",
    width: "100%",
    background: savedCrawls.includes(crawl.id) ? "#999b72" : "#263d30",
  }}
  onClick={() => toggleSavedCrawl(crawl.id)}
>
  {savedCrawls.includes(crawl.id) ? "♥ Saved" : "♡ Save Crawl"}
</button>

              <button
                className="crawl-button"
                
             onClick={() => {
  const routeIds: Record<string, string> = {
    "The Morning Brew": "morning-brew",
    "The Matcha Trail": "matcha-trail",
    "The Study Break": "study-break",
  };

  window.location.href = `/crawls/${routeIds[crawl.title]}`;
}}
              >
              Explore Route →
              </button>

            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
