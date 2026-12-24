
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SignOutButton from "@/components/SignOutButton";

type Profile = {
  fullName: string;
  username: string;
  profession: string;
  company: string;
  about: string;
  skills: string;
  linkedin: string;
  instagram: string;
};

const emptyProfile: Profile = {
  fullName: "",
  username: "",
  profession: "",
  company: "",
  about: "",
  skills: "",
  linkedin: "",
  instagram: "",
};

export default function Dashboard() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem("streetverse-profile");

      if (storedProfile) {
        setProfile({
          ...emptyProfile,
          ...JSON.parse(storedProfile),
        });
      }
    } catch {
      console.error("Could not load your StreetVerse profile.");
    }

    setLoaded(true);
  }, []);

  if (!loaded) {
    return <main className="dashboard-page">Loading dashboard...</main>;
  }

  const profileFields = [
    profile.fullName,
    profile.username,
    profile.profession,
    profile.company,
    profile.about,
    profile.skills,
    profile.linkedin,
    profile.instagram,
  ];

  const completedFields = profileFields.filter(
    (field) => field.trim() !== ""
  ).length;

  const completion = Math.round((completedFields / 8) * 100);

  const initials = profile.fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <main className="dashboard-page">
      <div className="dashboard-shell">

        <aside className="dashboard-sidebar">
          <Link href="/" className="dashboard-brand">
            <span className="brand-icon">S</span>
            <span>
              streetverse<span className="brand-dot">.</span>
            </span>
          </Link>

          <p className="sidebar-label">MENU</p>

          <nav className="dashboard-nav">
            <Link href="/dashboard" className="nav-item active">
              <span>▦</span> Dashboard
            </Link>

            <Link href="/profile" className="nav-item">
              <span>♙</span> My Profile
            </Link>

            <Link href="/" className="nav-item">
              <span>⌂</span> Home
            </Link>
          </nav>

          <div className="sidebar-bottom">
            <SignOutButton />
            <div className="sidebar-status">
              <span className="status-dot" />
              StreetVerse is growing
            </div>
            <p>Meet people. Build connections.</p>
          </div>
        </aside>

        <section className="dashboard-main">
          <header className="dashboard-topbar">
            <div>
              <span className="dashboard-breadcrumb">
                STREETVERSE / DASHBOARD
              </span>
              <h1>Dashboard</h1>
            </div>

            <Link href="/profile" className="dashboard-edit-top">
              Edit profile ↗
            </Link>
          </header>

          <section className="dashboard-welcome">
            <div className="welcome-content">
              <span className="welcome-tag">
                YOUR PROFESSIONAL WORLD
              </span>

              <h2>
                Welcome{profile.fullName ? `, ${profile.fullName}` : ""}!
              </h2>

              <p>
                Your StreetVerse journey starts here. Build your identity,
                meet professionals and explore new connections.
              </p>

              <Link href="/profile" className="welcome-button">
                Complete your profile →
              </Link>
            </div>

            <div className="welcome-avatar">
              {initials || "SV"}
            </div>
          </section>

          <div className="dashboard-section-heading">
            <div>
              <h2>Your overview</h2>
              <p>A quick look at your StreetVerse profile.</p>
            </div>
          </div>

          <div className="dashboard-stats">
            <article className="dashboard-stat-card">
              <span className="stat-icon">♙</span>
              <p>PROFILE COMPLETION</p>
              <h3>{completion}%</h3>

              <div className="completion-track">
                <div
                  className="completion-fill"
                  style={{ width: `${completion}%` }}
                />
              </div>

              <span className="stat-footnote">
                {completedFields} of 8 profile fields completed
              </span>
            </article>

            <article className="dashboard-stat-card">
              <span className="stat-icon">◎</span>
              <p>YOUR USERNAME</p>
              <h3 className="stat-username">
                {profile.username ? `@${profile.username}` : "Not set"}
              </h3>
              <span className="stat-footnote">
                Your identity in StreetVerse
              </span>
            </article>

            <article className="dashboard-stat-card">
              <span className="stat-icon">✦</span>
              <p>YOUR PROFESSION</p>
              <h3 className="stat-profession">
                {profile.profession || "Not added yet"}
              </h3>
              <span className="stat-footnote">
                {profile.company || "Add your company"}
              </span>
            </article>
          </div>

          <div className="dashboard-section-heading">
            <div>
              <h2>Quick actions</h2>
              <p>Continue building your professional identity.</p>
            </div>
          </div>

          <div className="dashboard-actions">

            <Link href="/profile" className="dashboard-action-card">
              <span className="action-icon">♙</span>
              <h3>Edit your profile</h3>
              <p>
                Update your information, skills and social links.
              </p>
              <span className="action-link">
                Open profile →
              </span>
            </Link>

            <Link href="/world" className="dashboard-action-card">
              <span className="action-icon">🌐</span>
              <span className="coming-label">3D PREVIEW</span>
              <h3>Explore the virtual world</h3>
              <p>
                Walk around, meet professionals and build connections.
              </p>
              <span className="action-link">
                Enter StreetVerse →
              </span>
            </Link>

          </div>

          <footer className="dashboard-footer">
            <span>© 2026 StreetVerse</span>
            <span>Your world. Your people. Your street.</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
