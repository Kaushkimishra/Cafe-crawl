
"use client";

import { useState } from "react";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="login-page">
      <a href="/" className="login-logo">
        cafe.crawl
      </a>

      <div className="login-container">
        <p className="login-eyebrow">
          JOIN THE CAFE.CRAWL COMMUNITY
        </p>

        <h1>
          A good place
          <br />
          to begin.
        </h1>

        <p className="login-description">
          Create your account and start discovering
          cafes, coffee crawls and study spots.
        </p>

        <form className="login-form">
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            required
          />

          <label>Password</label>

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              required
              minLength={8}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button type="submit" className="login-submit">
            Create Account →
          </button>
        </form>

        <p className="login-bottom">
          Already a member? <a href="/login">Sign In</a>
        </p>
      </div>
    </main>
  );
}
