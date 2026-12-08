
"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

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

export default function ProfileEditor() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [saved, setSaved] = useState(false);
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
      console.error("Could not load the saved StreetVerse profile.");
    }

    setLoaded(true);
  }, []);

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));

    setSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      localStorage.setItem("streetverse-profile", JSON.stringify(profile));
      setSaved(true);
    } catch {
      setSaved(false);
      alert("Your profile could not be saved in this browser.");
    }
  }

  const initials = profile.fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const skills = profile.skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  if (!loaded) {
    return <main className="profile-page">Loading your profile...</main>;
  }

  return (
    <main className="profile-page">
      <div className="profile-shell">
        <header className="profile-header">
          <a href="/" className="profile-brand">
            <span className="brand-icon">S</span>
            <span>
              streetverse<span className="brand-dot">.</span>
            </span>
          </a>

          <a href="/" className="profile-home-link">
            Back to home
          </a>
        </header>

        <section className="profile-heading">
          <span className="profile-eyebrow">YOUR IDENTITY</span>
          <h1>Build your profile.</h1>
          <p>
            Tell the StreetVerse community who you are and what you do.
          </p>
        </section>

        <div className="profile-layout">
          <form className="profile-form" onSubmit={handleSubmit}>
            <section className="profile-section">
              <h2>Basic information</h2>

              <p className="profile-section-description">
                These details help people recognize you in the virtual world.
              </p>

              <div className="profile-avatar-row">
                <div className="profile-avatar">
                  {initials || "SV"}
                </div>

                <div>
                  <strong>Profile avatar</strong>
                  <p>Your initials are used as a temporary avatar.</p>
                </div>
              </div>

              <div className="profile-fields">
                <label>
                  Full name
                  <input
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </label>

                <label>
                  Username
                  <input
                    name="username"
                    value={profile.username}
                    onChange={handleChange}
                    placeholder="e.g. kishor_dev"
                    required
                  />
                </label>

                <label>
                  Profession
                  <input
                    name="profession"
                    value={profile.profession}
                    onChange={handleChange}
                    placeholder="e.g. Cloud DevOps Engineer"
                  />
                </label>

                <label>
                  Company
                  <input
                    name="company"
                    value={profile.company}
                    onChange={handleChange}
                    placeholder="e.g. Your company"
                  />
                </label>
              </div>
            </section>

            <section className="profile-section">
              <h2>About you</h2>

              <p className="profile-section-description">
                Share a short introduction with other members.
              </p>

              <label>
                About me
                <textarea
                  name="about"
                  value={profile.about}
                  onChange={handleChange}
                  placeholder="Write a few lines about yourself..."
                  rows={5}
                  maxLength={500}
                />
              </label>

              <label>
                Skills
                <input
                  name="skills"
                  value={profile.skills}
                  onChange={handleChange}
                  placeholder="AWS, Docker, Kubernetes, Python"
                />

                <span className="profile-hint">
                  Separate each skill with a comma.
                </span>
              </label>
            </section>

            <section className="profile-section">
              <h2>Social links</h2>

              <p className="profile-section-description">
                Let people connect with you outside StreetVerse.
              </p>

              <label>
                LinkedIn profile URL
                <input
                  type="url"
                  name="linkedin"
                  value={profile.linkedin}
                  onChange={handleChange}
                  placeholder="https://www.linkedin.com/in/yourname"
                />
              </label>

              <label>
                Instagram profile URL
                <input
                  type="url"
                  name="instagram"
                  value={profile.instagram}
                  onChange={handleChange}
                  placeholder="https://www.instagram.com/yourname"
                />
              </label>
            </section>

            <div className="profile-save-area">
              <button type="submit" className="profile-save-button">
                Save profile
              </button>

              {saved && (
                <p className="profile-success">
                  Profile saved successfully in this browser!
                </p>
              )}
            </div>
          </form>

          <aside className="profile-preview">
            <span className="profile-preview-label">LIVE PREVIEW</span>

            <div className="preview-card">
              <div className="preview-cover" />

              <div className="preview-content">
                <div className="preview-avatar">
                  {initials || "SV"}
                </div>

                <h2>{profile.fullName || "Your name"}</h2>

                <p className="preview-username">
                  @{profile.username || "username"}
                </p>

                <div className="preview-role">
                  {profile.profession || "Your profession"}
                  {profile.company ? ` · ${profile.company}` : ""}
                </div>

                <p className="preview-about">
                  {profile.about || "Your introduction will appear here."}
                </p>

                <div className="preview-skills">
                  <strong>SKILLS</strong>

                  <div className="preview-skill-list">
                    {skills.length > 0 ? (
                      skills.map((skill, index) => (
                        <span key={`${skill}-${index}`}>{skill}</span>
                      ))
                    ) : (
                      <span>Add your skills</span>
                    )}
                  </div>
                </div>

                <div className="preview-socials">
                  {profile.linkedin && (
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noreferrer"
                    >
                      LinkedIn ↗
                    </a>
                  )}

                  {profile.instagram && (
                    <a
                      href={profile.instagram}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Instagram ↗
                    </a>
                  )}

                  {!profile.linkedin && !profile.instagram && (
                    <span>Social links will appear here</span>
                  )}
                </div>
              </div>
            </div>

            <p className="preview-note">
              This is how your professional identity could appear to other
              people in StreetVerse.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
