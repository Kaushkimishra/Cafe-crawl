
export default function Home() {
  return (
    <main>
      <nav className="navbar">
        <div className="logo">cafe<span>.</span>crawl</div>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/explore">Explore Cafes</a>
          <a href="/crawls">Coffee Crawls</a>
          <a href="/study-spots">Study Spots</a>
          <a href="/favourites">Favourites</a>
          <a href="/profile">Profile</a>
        </div>

        <a href="/login" className="login-btn">Sign In</a>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">YOUR CAMPUS, YOUR COFFEE GUIDE</p>

          <h1>
            Find your next
            <br />
            favourite <span>coffee spot.</span>
          </h1>

          <p className="hero-description">
            Discover hidden cafes, beautiful matcha spots
            and little corners around your campus.
          </p>

          <div className="hero-actions">
            <a href="/explore" className="primary-btn">
              Explore Cafes →
            </a>
            <a href="/crawls" className="secondary-btn">
              Explore Coffee Crawls
            </a>
          </div>

          <div className="hero-note">
            <span>✳</span> Made for coffee lovers and campus explorers.
          </div>
        </div>

        <div className="hero-image">
          <div className="image-label">
            <span>01 / DISCOVER</span>
            <p>Your next coffee stop awaits.</p>
          </div>
        </div>
      </section>

      <section className="intro">
        <div>
          <p className="eyebrow">A LITTLE SOMETHING FOR EVERYONE</p>
          <h2>Good coffee. Good places. Good days.</h2>
        </div>
        <p>
          From your everyday coffee run to discovering
          somewhere new, find a place that feels right.
        </p>
      </section>

      <section className="features">
        <a href="/explore" className="feature-card">
          <span>01</span>
          <h3>Find Cafes</h3>
          <p>Explore coffee shops around your campus.</p>
          <b>Explore →</b>
        </a>

        <a href="/crawls" className="feature-card">
          <span>02</span>
          <h3>Coffee Crawls</h3>
          <p>Discover curated routes with multiple stops.</p>
          <b>Discover →</b>
        </a>

        <a href="/study-spots" className="feature-card">
          <span>03</span>
          <h3>Study Spots</h3>
          <p>Find your next favourite place to focus.</p>
          <b>Find a spot →</b>
        </a>
      </section>

      <footer>
        <div className="logo">cafe<span>.</span>crawl</div>
        <p>Made for the love of coffee and little discoveries.</p>
        <p>© 2026 Campus Cafe</p>
      </footer>
    </main>
  );
}
