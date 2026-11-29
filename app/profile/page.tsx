
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const supabase = createClient();
  const router = useRouter();

  const [name, setName] = useState("Loading...");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [favourites, setFavourites] = useState(0);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      setEmail(user.email || "");

      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("display_name, role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        setMessage("Unable to load profile details.");
      } else {
        setName(
          profile?.display_name ||
          user.user_metadata?.full_name ||
          user.email?.split("@")[0] ||
          "Coffee Explorer"
        );
        setRole(profile?.role || "student");
      }

      const { count, error: favouritesError } = await supabase
        .from("favorites")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);

      if (!favouritesError) {
        setFavourites(count || 0);
      }

      setLoading(false);
    }

    loadProfile();
  }, [router]);

  async function saveProfile() {
    setSaving(true);
    setMessage("");

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      return;
    }

    const { error } = await supabase
      .from("users")
      .update({ display_name: name.trim() })
      .eq("id", user.id);

    if (error) {
      setMessage("Could not save your name. Please try again.");
    } else {
      setMessage("Profile updated successfully!");
      setEditing(false);
    }

    setSaving(false);
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage("Unable to sign out. Please try again.");
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "#f8f6ef",
        padding: "65px 7%",
        color: "#263d30"
      }}>
        Loading your profile...
      </main>
    );
  }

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
          {email}
        </p>

        <p style={{ color: "#68766d" }}>
          Coffee lover · Campus explorer
        </p>

        <button
          onClick={() => {
            if (editing) {
              saveProfile();
            } else {
              setEditing(true);
            }
          }}
          disabled={saving}
          style={{
            background: "#263d30",
            color: "white",
            border: "none",
            padding: "12px 22px",
            marginTop: "15px",
            cursor: "pointer"
          }}
        >
          {saving ? "Saving..." : editing ? "Save Profile" : "Edit Profile"}
        </button>

        {message && (
          <p style={{ marginTop: "15px", color: "#68766d" }}>
            {message}
          </p>
        )}
      </section>

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "20px",
        marginTop: "30px",
        maxWidth: "750px"
      }}>
        <div style={{
          background: "#fff",
          padding: "25px",
          border: "1px solid #e5e0d5"
        }}>
          <p style={{ color: "#a58a52" }}>SAVED CAFES</p>
          <h2 style={{ fontSize: "35px" }}>{favourites}</h2>
        </div>

        <div style={{
          background: "#fff",
          padding: "25px",
          border: "1px solid #e5e0d5"
        }}>
          <p style={{ color: "#a58a52" }}>MEMBERSHIP</p>
          <h2 style={{ fontSize: "25px" }}>
            {role === "admin" ? "Admin" : "Explorer"}
          </h2>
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
          onClick={signOut}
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
