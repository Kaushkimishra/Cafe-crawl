
"use client";

import { useState } from "react";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="login-page">
      <a href="/" className="login-logo">
        cafe.crawl
      </a>

      <div className="login-container">
        <p className="login-eyebrow">WELCOME TO CAFE.CRAWL</p>

        <h1>
          Your next coffee
          <br />
          adventure starts here.
        </h1>

        <p className="login-description">
          Sign in to discover your favourite cafes
          and save places worth returning to.
        </p>

        <form className="login-form">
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
              placeholder="Enter your password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button type="submit" className="login-submit">
            Sign In →
          </button>
        </form>

        <p className="login-bottom">
          New to cafe.crawl? <a href="/register">Create an account</a>
        </p>
      </div>
    </main>
  );
}
