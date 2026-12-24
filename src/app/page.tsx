import Link from "next/link";
import { createClient } from "@/lib/supabase/server";


const features = [
  {
    number: "01",
    title: "Your own character",
    description:
      "Create an avatar that represents you. Customize your appearance, clothing and personality.",
    icon: "👤",
  },
  {
    number: "02",
    title: "Explore the streets",
    description:
      "Walk through a shared virtual city and discover people from different industries.",
    icon: "🏙️",
  },
  {
    number: "03",
    title: "Meet professionals",
    description:
      "Discover people's names, professions and companies as you approach their characters.",
    icon: "🤝",
  },
];

export default async function Home() {
  const supabase = await createClient();
  const { data: { claims } } = await supabase.auth.getClaims();
  const signedIn = Boolean(claims?.sub);
  return (
    <main>
      <nav className="navbar">
        <a href="#" className="brand">
          <span className="brand-icon">S</span>
          <span>streetverse<span className="brand-dot">.</span></span>
        </a>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <Link href={signedIn ? "/dashboard" : "/login"} className="login-link">{signedIn ? "Dashboard" : "Log in"}</Link>
          <Link href={signedIn ? "/world" : "/signup"} className="nav-button">{signedIn ? "Enter world ↗" : "Get started ↗"}</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="live-dot"></span>
            THE FUTURE OF SOCIAL CONNECTION
          </div>

          <h1>
            Your world.
            <br />
            Your people.
            <br />
            <span>Your street.</span>
          </h1>

          <p className="hero-description">
            Step into a virtual world where your avatar is your identity.
            Walk around, meet people, discover professionals and build
            meaningful connections.
          </p>

          <div className="hero-actions">
            <Link href={signedIn ? "/world" : "/signup"} className="primary-button">
              Explore the world <span>↗</span>
            </Link>
            <a href="#how-it-works" className="secondary-button">
              Discover more <span>↓</span>
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>3D</strong>
              <span>Virtual world</span>
            </div>
            <div>
              <strong>LIVE</strong>
              <span>Real connections</span>
            </div>
            <div>
              <strong>YOU</strong>
              <span>Your identity</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-glow"></div>

          <div className="floating-tag tag-top">
            <span className="tag-avatar">👨🏻‍💻</span>
            <span>
              <strong>Developer</strong>
              <small>Building connections</small>
            </span>
            <span className="online-dot"></span>
          </div>

          <div className="city-scene">
            <div className="skyline skyline-back">
              <div className="building b1"></div>
              <div className="building b2"></div>
              <div className="building b3"></div>
              <div className="building b4"></div>
            </div>

            <div className="street-building building-left">
              <div className="windows"></div>
              <div className="shop-sign">COFFEE CLUB</div>
            </div>

            <div className="street-building building-right">
              <div className="windows"></div>
              <div className="shop-sign">CREATIVE SPACE</div>
            </div>

            <div className="road"></div>
            <div className="sidewalk"></div>

            <div className="avatar avatar-one">
              <div className="avatar-head">👨🏻</div>
              <div className="avatar-body"></div>
              <div className="avatar-label">
                <strong>Alex Morgan</strong>
                <small>Product Designer</small>
              </div>
            </div>

            <div className="avatar avatar-two">
              <div className="avatar-head">👩🏻</div>
              <div className="avatar-body"></div>
              <div className="avatar-label">
                <strong>Sophia Lee</strong>
                <small>Software Engineer</small>
              </div>
            </div>

            <div className="avatar avatar-three">
              <div className="avatar-head">🧑🏽</div>
              <div className="avatar-body"></div>
            </div>

            <div className="street-tree tree-one">🌳</div>
            <div className="street-tree tree-two">🌳</div>
          </div>

          <div className="floating-tag tag-bottom">
            <span className="online-dot"></span>
            <span>
              <strong>A world full of possibilities</strong>
              <small>Meet someone new today</small>
            </span>
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-label">WHAT MAKES US DIFFERENT</span>
          <h2>More than a profile.<br />A world to explore.</h2>
          <p>Your professional identity deserves more than another profile page.</p>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <span className="feature-number">{feature.number}</span>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <span className="feature-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="how-content">
          <span className="section-label">SIMPLE. SOCIAL. IMMERSIVE.</span>
          <h2>Your next connection<br />is just around the corner.</h2>
          <p>
            Create your character, enter the street and let real-world
            connections happen naturally.
          </p>
          <Link href={signedIn ? "/world" : "/signup"} className="primary-button">
            Be part of the world <span>↗</span>
          </Link>
        </div>

        <div className="steps">
          <div className="step">
            <span>01</span>
            <div>
              <h3>Create your avatar</h3>
              <p>Design a character that represents you.</p>
            </div>
          </div>
          <div className="step">
            <span>02</span>
            <div>
              <h3>Enter the street</h3>
              <p>Explore a shared world with other people.</p>
            </div>
          </div>
          <div className="step">
            <span>03</span>
            <div>
              <h3>Connect naturally</h3>
              <p>Discover professionals and connect on social platforms.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="join-section" id="join">
        <span className="section-label">YOUR WORLD IS WAITING</span>
        <h2>Don't just scroll.<br /><span>Step into the world.</span></h2>
        <p>A new way to meet people is coming.</p>
        <Link href={signedIn ? "/world" : "/signup"} className="primary-button">
          Get in touch <span>↗</span>
        </Link>
        <small className="demo-note">
          Preview website · Multiplayer experience coming soon
        </small>
      </section>

      <footer className="footer" id="about">
        <a href="#" className="brand">
          <span className="brand-icon">S</span>
          <span>streetverse<span className="brand-dot">.</span></span>
        </a>
        <p>Meet beyond the screen.</p>
        <span>© 2026 StreetVerse. All rights reserved.</span>
      </footer>
    </main>
  );
}
