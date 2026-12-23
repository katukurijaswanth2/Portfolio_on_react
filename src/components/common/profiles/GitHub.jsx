import { useEffect, useState } from "react";
import "./GitHub.css";

const GITHUB_USER = "katukurijaswanth2";
const LEETCODE_USER = "katukurijaswanth";

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

const ProfileCard = ({ cover, avatar, initials, name, role, chips, stats, links, children }) => {
  const [liked, setLiked] = useState(false);

  return (
    <article className="card">
      <div className={`cover ${cover}`} />
      <div className="avatar">
        {avatar ? <img src={avatar} alt={name} /> : <span>{initials}</span>}
      </div>

      <div className="body">
        <div className="title-row">
          <div>
            <h2>{name} <span className="check">✓</span></h2>
            <p className="role">{role}</p>
          </div>
          <button
            className={liked ? "heart liked" : "heart"}
            onClick={() => setLiked(!liked)}
            aria-label="Favourite"
            aria-pressed={liked}
          >
            ♥
          </button>
        </div>

        <div className="chips">
          {chips.map((chip) => <span key={chip}>{chip}</span>)}
        </div>

        <div className="stats">
          {stats.map(([value, label]) => (
            <div key={label}>
              <strong>{value ?? "–"}</strong>
              <small>{label}</small>
            </div>
          ))}
        </div>

        {children}

        <nav className="links">
          {links.map(([icon, label, href]) => (
            <a key={label} href={href} target="_blank" rel="noreferrer">
              <span aria-hidden="true">{icon}</span>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </article>
  );
};

export const GitHub = () => {
  const [gitHub, setGitHub] = useState(null);
  const [leetcode, setLeetcode] = useState(null);
  const [errors, setErrors] = useState({});
  const [leetProfile, setLeetProfile] = useState(null);

  useEffect(() => {
    getJson(`https://api.github.com/users/${GITHUB_USER}`)
      .then(setGitHub)
      .catch(() => setErrors((e) => ({ ...e, gitHub: true })));

    getJson(`https://leetcode-stats.tashif.codes/${LEETCODE_USER}`)
      .then((data) => {
        if (data.totalSolved === undefined) throw new Error("No stats");
        setLeetcode(data);
      })
      .catch(() => setErrors((e) => ({ ...e, leetcode: true })));

    getJson(`https://leetcode-stats.tashif.codes/${LEETCODE_USER}/profile`)
      .then((data) => setLeetProfile(data.profile))
      .catch((error) => console.log("LeetCode profile error:", error));
  }, []);

  const gitUrl = `https://github.com/${GITHUB_USER}`;
  const leetUrl = `https://leetcode.com/u/${LEETCODE_USER}/`;

  return (
    <main className="profile-page">
      <h1>My Developer Profile</h1>

      <div className="cards">
        {gitHub ? (
          <ProfileCard
            cover="cover-github"
            avatar={gitHub.avatar_url}
            name={gitHub.name || gitHub.login}
            role={gitHub.bio || "Developer"}
            chips={["GitHub", `@${gitHub.login}`]}
            stats={[
              [gitHub.followers, "followers"],
              [gitHub.public_repos, "repositories"],
              [gitHub.following, "following"],
            ]}
            links={[
              ["👤", "Profile", gitUrl],
              ["📁", "Repos", `${gitUrl}?tab=repositories`],
              ["👥", "Followers", `${gitUrl}?tab=followers`],
              ["⭐", "Stars", `${gitUrl}?tab=stars`],
            ]}
          />
        ) : (
          <p className="card message">
            {errors.gitHub ? "Couldn’t load GitHub. Refresh to try again." : "Loading GitHub…"}
          </p>
        )}

        {leetcode ? (
          <ProfileCard
            cover="cover-leetcode"
            avatar={leetProfile?.userAvatar}
            initials="LC"
            name={leetProfile?.realName || LEETCODE_USER}
            role="Problem solver"
            chips={["LeetCode", `@${LEETCODE_USER}`]}
            stats={[
              [leetcode.totalSolved, "solved"],
              [leetcode.acceptanceRate && `${leetcode.acceptanceRate}%`, "acceptance"],
              [leetcode.ranking?.toLocaleString(), "ranking"],
            ]}
            links={[
              ["👤", "Profile", leetUrl],
              ["🧩", "Problems", "https://leetcode.com/problemset/"],
              ["🏆", "Contests", "https://leetcode.com/contest/"],
            ]}
          >
            <div className="levels">
              {["Easy", "Medium", "Hard"].map((level) => {
                const solved = leetcode[`${level.toLowerCase()}Solved`];
                const total = leetcode[`total${level}`];
                return (
                  <label key={level} className={level.toLowerCase()}>
                    <span>{level}</span>
                    <progress value={solved || 0} max={total || 1} />
                    <span>{solved}/{total}</span>
                  </label>
                );
              })}
            </div>
          </ProfileCard>
        ) : (
          <p className="card message">
            {errors.leetcode ? "Couldn’t load LeetCode. Refresh to try again." : "Loading LeetCode…"}
          </p>
        )}
      </div>
    </main>
  );
};