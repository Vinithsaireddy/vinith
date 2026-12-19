import { useEffect, useRef, useState } from "react";
import {
  Code2,
  Command,
  MapPin,
  Github,
  Menu,
  X,
  Pause,
  Play,
  Check,
  Smartphone,
  Braces,
  BrainCircuit,
  GraduationCap,
  ChevronUp,
  FileText,
  Copy,
} from "lucide-react";
import { AnimatedBackground } from "@/components/background/AnimatedBackground";
import { SkillOrbit } from "@/components/skills/SkillOrbit";
import { FloatingDock } from "@/components/contact/FloatingDock";
import { GitHubSection } from "@/components/sections/GitHubSection";
import {
  CommandMenu,
  type CommandMenuHandle,
} from "@/components/ui/command-palette";
import { Reveal } from "@/components/ui/reveal";
import { profile, experiences, education } from "@/data/profile";
import { projects } from "@/data/projects";
import { useMedia, usePageVisible } from "@/hooks/use-media";
const sections = [
  "About",
  "Skills",
  "Experience",
  "Projects",
  "GitHub",
  "Education",
  "Contact",
];
export default function App() {
  const commandMenu = useRef<CommandMenuHandle>(null);
  const [menu, setMenu] = useState(false);
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [paused, setPaused] = useState(() => {
    try {
      return localStorage.getItem("vinith-motion") === "paused";
    } catch {
      return false;
    }
  });
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const visible = usePageVisible();
  const motionPaused = paused || reduced;
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    document.documentElement.dataset.motion =
      motionPaused || !visible ? "paused" : "running";
    try {
      localStorage.setItem("vinith-motion", paused ? "paused" : "running");
    } catch {
      /* Storage may be unavailable; the in-memory preference still works. */
    }
  }, [paused, motionPaused, visible]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu((wasOpen) => {
          if (wasOpen) menuButton.current?.focus();
          return false;
        });
      }
    };
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    const id = location.hash.slice(1);
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (id && !cancelled && location.hash === `#${id}`)
        document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    });
    return () => {
      cancelled = true;
    };
  }, []);
  function announce(message: string) {
    setStatus(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 5000);
  }
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      announce(`${label} copied to clipboard.`);
    } catch {
      announce(`Copy unavailable. ${label}: ${value}`);
    }
  }
  function jump(id: string) {
    setMenu(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      target?.scrollIntoView({ behavior: motionPaused ? "instant" : "smooth" });
      target?.focus({ preventScroll: true });
      history.replaceState(null, "", `#${id}`);
    });
  }
  const commands = [
    ...sections.map((label) => ({
      label: `Go to ${label.toLowerCase()}`,
      hint: "SECTION",
      action: () => jump(label.toLowerCase()),
    })),
    {
      label: paused ? "Resume animations" : "Pause animations",
      hint: "MOTION",
      action: () => setPaused((v) => !v),
    },
    {
      label: "Copy phone number",
      hint: "CONTACT",
      action: () => void copy(profile.phone, "Phone number"),
    },
    {
      label: "Copy email address",
      hint: "CONTACT",
      action: () => void copy(profile.email, "Email"),
    },
  ];
  return (
    <>
      <AnimatedBackground paused={motionPaused} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Vinith home">
          <Code2 size={23} aria-hidden="true" />
          <span>
            vinith<span className="wordmark-dot">.</span>
          </span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {["About", "Skills", "Experience", "Projects"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`}>
              {item}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="command-trigger"
            type="button"
            aria-label="Open command palette"
            aria-keyshortcuts="Control+k Meta+k"
            onClick={() => commandMenu.current?.open()}
          >
            <Command size={16} />
            <span aria-hidden="true">K</span>
          </button>
          <a href="#contact" className="nav-contact">
            Let’s connect
          </a>
          <button
            className="menu-toggle icon-button"
            ref={menuButton}
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-expanded={menu}
            aria-controls="mobile-nav"
            onClick={() => setMenu((v) => !v)}
          >
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menu && (
          <nav
            id="mobile-nav"
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            {sections.map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                onClick={() => setMenu(false)}
              >
                {item}
              </a>
            ))}
          </nav>
        )}
      </header>
      <main id="main">
        <section
          className="hero shell"
          id="home"
          aria-labelledby="hero-heading"
          tabIndex={-1}
        >
          <div className="hero-intro">
            <p className="eyebrow hero-enter">
              <MapPin size={14} aria-hidden="true" /> BENGALURU, INDIA
            </p>
            <h1 id="hero-heading" className="hero-enter">
              Vinith<span>.</span>
            </h1>
            <h2 className="hero-headline hero-enter">
              Building intelligent
              <br />
              <span>digital experiences.</span>
            </h2>
            <p className="hero-roles hero-enter">
              Full-Stack Developer <span>·</span> Android Developer{" "}
              <span>·</span> AI & ML Enthusiast
            </p>
            <p className="hero-description hero-enter">
              I build modern web applications, mobile experiences
              <br className="desktop-break" /> and intelligent software systems.
            </p>
            <div className="hero-buttons hero-enter">
              <a href="#projects" className="button primary">
                Explore My Work
              </a>
              <a
                href={profile.github}
                className="button secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github size={17} />
                View GitHub
              </a>
            </div>
          </div>
          <div className="hero-bottom">
            <span className="mono">CODE. CONNECT. CREATE.</span>
            <a href="#about" className="scroll-cue">
              Scroll to discover <span aria-hidden="true">↓</span>
            </a>
            <button
              type="button"
              className="motion-control"
              onClick={() => setPaused((v) => !v)}
              aria-pressed={paused}
              disabled={reduced}
            >
              {motionPaused ? <Play size={14} /> : <Pause size={14} />}
              <span>
                {reduced
                  ? "Reduced motion"
                  : paused
                    ? "Resume motion"
                    : "Pause motion"}
              </span>
            </button>
          </div>
        </section>
        <section
          className="section shell"
          id="about"
          tabIndex={-1}
          aria-labelledby="about-heading"
        >
          <Reveal>
            <div className="section-heading">
              <div>
                <p className="eyebrow">A LITTLE CONTEXT</p>
                <h2 id="about-heading">
                  Curious by default.
                  <br />
                  <span>Builder by choice.</span>
                </h2>
              </div>
            </div>
            <div className="about-layout">
              <div className="about-copy">
                <p className="lead">{profile.introduction}</p>
                <p>
                  I enjoy the connections between disciplines: how an interface
                  talks to an API, how a mobile app feels in someone’s hand, and
                  how a model becomes a useful feature.
                </p>
                <div className="about-focus">
                  <span>
                    <Braces size={19} />
                    Web applications
                  </span>
                  <span>
                    <Smartphone size={19} />
                    Mobile experiences
                  </span>
                  <span>
                    <BrainCircuit size={19} />
                    Applied intelligence
                  </span>
                </div>
              </div>
              <div className="identity-panel surface">
                <div className="panel-bar mono">
                  <Code2 size={14} />
                  developer.ts<span>TYPESCRIPT</span>
                </div>
                <pre>
                  <code>
                    <span className="syntax-muted">const</span> developer ={" "}
                    {"{"}
                    {"\n"} name: <span>"Vinith"</span>,{"\n"} location:{" "}
                    <span>"Bengaluru, India"</span>,{"\n"} interests: [{"\n"}{" "}
                    <span>"Full-Stack Development"</span>,{"\n"}{" "}
                    <span>"Mobile Development"</span>,{"\n"}{" "}
                    <span>"Artificial Intelligence"</span>
                    {"\n"} ]{"\n"}
                    {"}"};
                  </code>
                </pre>
                <div className="panel-bottom mono">
                  A WORK IN PROGRESS. ALWAYS.
                </div>
              </div>
            </div>
          </Reveal>
        </section>
        <section
          className="section shell"
          id="skills"
          tabIndex={-1}
          aria-labelledby="skills-heading"
        >
          <Reveal>
            <div className="section-heading">
              <div>
                <p className="eyebrow">MY TOOLKIT</p>
                <h2 id="skills-heading">
                  Different technologies.
                  <br />
                  <span>One connected practice.</span>
                </h2>
              </div>
              <p>
                Languages, frameworks, and ideas
                <br />
                that turn a blank page into a product.
              </p>
            </div>
          </Reveal>
          <SkillOrbit motionPaused={motionPaused} />
        </section>
        <section
          className="section shell"
          id="experience"
          tabIndex={-1}
          aria-labelledby="experience-heading"
        >
          <Reveal>
            <div className="section-heading">
              <div>
                <p className="eyebrow">LEARNING IN THE REAL WORLD</p>
                <h2 id="experience-heading">Where I’ve contributed.</h2>
              </div>
              <p>
                Hands-on work. Real collaboration.
                <br />A little more perspective with every project.
              </p>
            </div>
          </Reveal>
          <ol className="timeline">
            {experiences.map((job) => (
              <li key={job.company}>
                <Reveal>
                  <article className="experience-card surface">
                    <div className="experience-meta">
                      <span className="tag">{job.type}</span>
                      {job.duration && (
                        <span className="mono">{job.duration}</span>
                      )}
                    </div>
                    <h3>{job.company}</h3>
                    <p className="job-role">{job.role}</p>
                    <ul>
                      {job.responsibilities.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                    <div className="tags">
                      {job.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>
        <section
          className="section shell"
          id="projects"
          tabIndex={-1}
          aria-labelledby="projects-heading"
        >
          <Reveal>
            <div className="section-heading">
              <div>
                <p className="eyebrow">SELECTED WORK</p>
                <h2 id="projects-heading">Ideas, made tangible.</h2>
              </div>
              <p>
                From mobile interfaces to document intelligence.
                <br />A look at what I’ve been building.
              </p>
            </div>
          </Reveal>
          <div className="projects-grid">
            {projects.map((project, i) => (
              <Reveal
                key={project.id}
                className={i < 2 ? "featured-project" : ""}
              >
                <article
                  className="project-card surface"
                  id={`project-${project.id}`}
                  tabIndex={-1}
                >
                  {project.image && (
                    <div className="project-image">
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        loading="lazy"
                        width="640"
                        height="360"
                      />
                    </div>
                  )}
                  {project.id === "docquery" && (
                    <div
                      className="document-diagram"
                      aria-label="DocQuery architecture: document, retrieval, answer"
                    >
                      <div>
                        <FileText size={27} />
                        <span>YOUR PDF</span>
                      </div>
                      <span className="diagram-line" />
                      <div>
                        <LayersIcon />
                        <span>RETRIEVAL</span>
                      </div>
                      <span className="diagram-line" />
                      <div>
                        <Braces size={27} />
                        <span>CITED ANSWER</span>
                      </div>
                    </div>
                  )}
                  <div className="project-content">
                    <p className="project-category mono">{project.category}</p>
                    <h3>{project.name}</h3>
                    <p>{project.description}</p>
                    <div className="tags">
                      {project.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    {project.github && (
                      <a
                        className="project-source"
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Github size={15} />
                        View source
                        <span className="sr-only"> for {project.name}</span>
                      </a>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
        <section
          className="section shell"
          id="github"
          tabIndex={-1}
          aria-labelledby="github-heading"
        >
          <Reveal>
            <GitHubSection />
          </Reveal>
        </section>
        <section
          className="section shell"
          id="education"
          tabIndex={-1}
          aria-labelledby="education-heading"
        >
          <Reveal>
            <div className="section-heading">
              <div>
                <p className="eyebrow">THE FOUNDATIONS</p>
                <h2 id="education-heading">Still learning. Always building.</h2>
              </div>
            </div>
            <div className="education-grid">
              {education.map((item) => (
                <article key={item.school} className="education-card surface">
                  <GraduationCap size={25} aria-hidden="true" />
                  <span className="mono">{item.dates}</span>
                  <h3>{item.school}</h3>
                  <p>{item.course}</p>
                  <p className="education-detail">{item.detail}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </section>
        <section
          className="contact-section section shell"
          id="contact"
          tabIndex={-1}
          aria-labelledby="contact-heading"
        >
          <Reveal>
            <p className="eyebrow">THE NEXT GOOD THING</p>
            <h2 id="contact-heading">
              Let’s build something
              <br />
              <span>together.</span>
            </h2>
            <p className="contact-description">
              Interested in full-stack development, mobile applications,
              <br className="desktop-break" /> applied AI or freelance
              collaboration? Let’s connect.
            </p>
            <FloatingDock
              motionPaused={motionPaused}
              onCopy={() => void copy(profile.phone, "Phone number")}
            />
            <div className="contact-text">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <span aria-hidden="true">/</span>
              <a href={profile.phoneHref}>{profile.phone}</a>
            </div>
          </Reveal>
        </section>
      </main>
      <footer className="footer shell">
        <span>© {new Date().getFullYear()} · Designed & built by Vinith.</span>
        <a href={profile.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a href="#home">
          Back to top <ChevronUp size={15} />
        </a>
      </footer>
      <div role="status" className={`toast ${status ? "visible" : ""}`}>
        {status && (
          <>
            <Check size={17} aria-hidden="true" />
            {status}
          </>
        )}
      </div>
      <CommandMenu ref={commandMenu} commands={commands} />
    </>
  );
}
function LayersIcon() {
  return <Copy size={27} aria-hidden="true" />;
}
