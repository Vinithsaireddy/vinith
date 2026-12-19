import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Github, Star, GitFork, RefreshCw, Code2 } from "lucide-react";
import { profile } from "@/data/profile";
type Repo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
};
export function GitHubSection() {
  const host = useRef<HTMLDivElement>(null);
  const inView = useInView(host, { once: true, margin: "150px" });
  const [repos, setRepos] = useState<Repo[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    let cancelled = false;
    void fetch(
      "https://api.github.com/users/Vinithsaireddy/repos?per_page=100&sort=updated",
      { signal: controller.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error("GitHub unavailable");
        const data: unknown = await r.json();
        if (!Array.isArray(data)) throw new Error("Invalid response");
        const selected = data.filter(
          (r): r is Repo =>
            typeof r === "object" &&
            r !== null &&
            ["DocQuery", "Chipzo", "Al-Heart-Disease-Prediction"].includes(
              r.name,
            ) &&
            typeof r.html_url === "string" &&
            r.html_url.startsWith("https://github.com/Vinithsaireddy/"),
        );
        if (!cancelled) {
          setRepos(selected);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      })
      .finally(() => clearTimeout(timer));
    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [inView, attempt]);
  return (
    <div ref={host}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            <Github size={15} aria-hidden="true" /> IN THE OPEN
          </p>
          <h2 id="github-heading">The code behind the work.</h2>
        </div>
        <a
          className="text-link"
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          View GitHub profile
        </a>
      </div>
      {status === "loading" && (
        <div className="repo-status surface" role="status">
          Loading public repositories…
        </div>
      )}
      {status === "error" && (
        <div className="repo-status surface">
          <p>
            GitHub’s repository data is unavailable right now. You can still
            explore my profile.
          </p>
          <button
            className="small-button"
            onClick={() => {
              setStatus("loading");
              setAttempt((v) => v + 1);
            }}
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      )}
      {status === "ready" && (
        <div className="repo-grid">
          {repos.map((repo) => (
            <a
              className="repo-card surface"
              key={repo.id}
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="repo-top">
                <Code2 size={18} aria-hidden="true" />
                <h3>{repo.name}</h3>
              </div>
              {repo.description && <p>{repo.description}</p>}
              <div className="repo-meta">
                <span>{repo.language ?? "Public repository"}</span>
                <span>
                  <Star size={14} aria-hidden="true" />
                  {repo.stargazers_count} stars
                </span>
                <span>
                  <GitFork size={14} aria-hidden="true" />
                  {repo.forks_count} forks
                </span>
              </div>
              <span className="mono repo-updated">
                Updated{" "}
                {new Intl.DateTimeFormat("en", {
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
                }).format(new Date(repo.updated_at))}
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
