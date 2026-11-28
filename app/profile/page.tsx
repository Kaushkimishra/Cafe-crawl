
"use client";

import { useEffect, useState } from "react";

export default function ProfilePage() {
  const [favourites, setFavourites] = useState<string[]>([]);
  const [name, setName] = useState("Coffee Explorer");

useEffect(() => {
  const savedName = localStorage.getItem("profileName");
  if (savedName) setName(savedName);
}, []);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("favourites") || "[]");
    setFavourites(saved);
  }, []);

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f8f6ef",
      padding: "65px 7%",
      color: "#263d30"
    }}>
      <p style={{
        color: "#a58a52",
        letterSpacing: "4px",
        fontSize: "13px",
        fontWeight: "bold"
      }}>
        YOUR PERSONAL SPACE
      </p>

      <h1 style={{
        fontFamily: "Georgia, serif",
        fontSize: "52px",
        margin: "15px 0"
      }}>
        My Profile
      </h1>

      <p style={{ color: "#68766d", fontSize: "18px" }}>
        Your coffee journey, all in one place.
      </p>

      <section style={{
        background: "#fff",
        border: "1px solid #e5e0d5",
        padding: "35px",
        marginTop: "40px",
        maxWidth: "750px"
      }}>
        <div style={{
          width: "75px",
          height: "75px",
          borderRadius: "50%",
          background: "#263d30",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "30px"
        }}>
          {name.charAt(0).toUpperCase()}
        </div>

        {editing ? (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              padding: "12px",
              marginTop: "20px",
              border: "1px solid #ddd",
              fontSize: "16px"
            }}
          />
        ) : (
          <h2 style={{
            fontFamily: "Georgia, serif",
            fontSize: "30px",
            marginTop: "20px"
          }}>
            {name}
          </h2>
        )}

        <p style={{ color: "#68766d" }}>
          Coffee lover · Campus explorer
        </p>

        <button
         onClick={() => {
  if (editing) {
    localStorage.setItem("profileName", name);
  }
  setEditing(!editing);
}}
          style={{
            background: "#263d30",
            color: "white",
            border: "none",
            padding: "12px 22px",
            marginTop: "15px",
            cursor: "pointer"
          }}
        >
          {editing ? "Save Profile" : "Edit Profile"}
        </button>
      </section>

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "20px",
        marginTop: "30px",
        maxWidth: "750px"
      }}>
        <div style={{ background: "#fff", padding: "25px", border: "1px solid #e5e0d5" }}>
          <p style={{ color: "#a58a52" }}>SAVED CAFES</p>
          <h2 style={{ fontSize: "35px" }}>{favourites.length}</h2>
        </div>

        <div style={{ background: "#fff", padding: "25px", border: "1px solid #e5e0d5" }}>
          <p style={{ color: "#a58a52" }}>MEMBERSHIP</p>
          <h2 style={{ fontSize: "25px" }}>Explorer</h2>
        </div>
      </section>

<div style={{
  display: "flex",
  gap: "15px",
  flexWrap: "wrap",
  marginTop: "35px"
}}>
  <a href="/favourites" style={{
    background: "#263d30",
    color: "white",
    padding: "14px 24px",
    textDecoration: "none"
  }}>
    View Favourite Cafes →
  </a>

  <button
    onClick={() => window.location.href = "/login"}
    style={{
      background: "transparent",
      color: "#263d30",
      border: "1px solid #263d30",
      padding: "14px 24px",
      cursor: "pointer"
    }}
  >
    Sign Out
  </button>
</div>

    </main>
  );
}
