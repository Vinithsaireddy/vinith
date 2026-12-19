import { useRef, useState, type CSSProperties } from "react";
import { useInView } from "motion/react";
import { Code2, Pause, Play, Layers } from "lucide-react";
import { skills, categories, type Skill, type Category } from "@/data/skills";
import { projects } from "@/data/projects";
import { useMedia, usePageVisible } from "@/hooks/use-media";
import { OrbitingCircles } from "./OrbitingCircles";
function TechnologyIcon({ skill }: { skill: Skill }) {
  return skill.icon ? (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path fill="currentColor" d={skill.icon.path} />
    </svg>
  ) : (
    <span aria-hidden="true" className="tech-abbreviation">
      {skill.short}
    </span>
  );
}
export function SkillOrbit({ motionPaused }: { motionPaused: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const inView = useInView(host, { margin: "100px" });
  const visible = usePageVisible();
  const mobile = useMedia("(max-width: 639px)");
  const tiny = useMedia("(max-width: 349px)");
  const [paused, setPaused] = useState(false);
  const [category, setCategory] = useState<Category>("All");
  const [selected, setSelected] = useState<Skill>(skills[5]);
  const [hovered, setHovered] = useState<Skill | null>(null);
  const detail = hovered ?? selected;
  const related = projects.filter((p) =>
    p.tags.some((t) => t.toLowerCase() === detail.name.toLowerCase()),
  );
  const rings = mobile
    ? [
        skills.filter((s) => ["Python", "React", "Java"].includes(s.name)),
        skills.filter((s) =>
          ["Node.js", "AWS", "Docker", "MongoDB", "RAG"].includes(s.name),
        ),
      ]
    : [0, 1, 2].map((r) => skills.filter((s) => s.ring === r));
  const stopped = paused || motionPaused || !visible || !inView;
  const node = (skill: Skill, orbital = false) => (
    <button
      key={skill.name}
      type="button"
      className={`${orbital ? "skill-node" : "skill-list-button"} ${category !== "All" && category !== skill.category ? "nonmatching" : ""}`}
      style={
        {
          "--brand": skill.color ?? `#${skill.icon?.hex ?? "f5f5f5"}`,
        } as CSSProperties
      }
      aria-label={
        orbital
          ? `Explore ${skill.name}${skill.short && skill.short !== skill.name ? ` (${skill.short})` : ""}`
          : undefined
      }
      aria-pressed={selected.name === skill.name}
      onMouseEnter={() => setHovered(skill)}
      onMouseLeave={() => setHovered(null)}
      onFocus={() => setHovered(skill)}
      onBlur={() => setHovered(null)}
      onClick={() => {
        setSelected(skill);
        setHovered(null);
      }}
    >
      <TechnologyIcon skill={skill} />
      {orbital ? (
        <span className="skill-tooltip" role="tooltip">
          {skill.name}
        </span>
      ) : (
        <span>{skill.name}</span>
      )}
    </button>
  );
  return (
    <div ref={host} className="skills-feature">
      <div
        className="filter-row"
        role="group"
        aria-label="Filter skill categories"
      >
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={`filter-button ${c === detail.category ? "category-highlight" : ""}`}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="skills-interactive">
        {!tiny && (
          <div
            className="orbit-canvas"
            data-running={!stopped}
            aria-label="Interactive technology orbits"
          >
            <div className="orbit-core">
              <Code2 size={25} aria-hidden="true" />
              <span>VINITH</span>
            </div>
            {rings.map((ring, i) => (
              <OrbitingCircles
                key={`${mobile}-${i}`}
                radius={mobile ? [66, 124][i] : [90, 165, 245][i]}
                duration={[35, 55, 85][i]}
                reverse={i === 1}
                paused={stopped}
              >
                {ring.map((s) => node(s, true))}
              </OrbitingCircles>
            ))}
            <div className="orbit-caption mono">
              {stopped ? "STILL, BY CHOICE" : "A CONNECTED TOOLKIT"}
            </div>
          </div>
        )}
        <aside
          className="skill-details surface"
          aria-label="Technology details"
        >
          <div className="detail-eyebrow mono">
            <Layers size={14} aria-hidden="true" /> INSIDE THE TOOLKIT
          </div>
          <div className="detail-icon">
            <TechnologyIcon skill={detail} />
          </div>
          <div aria-live="polite">
            <p className="detail-category mono">{detail.category}</p>
            <h3>{detail.name}</h3>
            <p>{detail.description}</p>
            <div className="related-projects">
              <span className="mono">PROJECT CONNECTIONS</span>
              {related.length ? (
                <ul>
                  {related.map((p) => (
                    <li key={p.id}>
                      <a href={`#project-${p.id}`}>{p.name}</a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Part of my toolkit. No specific project is linked yet.</p>
              )}
            </div>
          </div>
          <p className="detail-help">
            Hover, focus, or select a technology to explore.
          </p>
        </aside>
      </div>
      <div className="orbit-controls">
        <p>
          {tiny
            ? "The complete toolkit, in a compact view."
            : "Hover or focus a ring to pause it. Select an icon for details."}
        </p>
        <button
          className="small-button"
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
          disabled={motionPaused}
        >
          {paused || motionPaused ? <Play size={15} /> : <Pause size={15} />}{" "}
          {motionPaused
            ? "Motion disabled"
            : paused
              ? "Resume orbits"
              : "Pause orbits"}
        </button>
      </div>
      <div
        className="skills-directory"
        aria-label="Complete categorized skills list"
      >
        {categories
          .filter((c) => c !== "All" && (category === "All" || category === c))
          .map((c) => (
            <div className="skill-category" key={c}>
              <h3>{c}</h3>
              <div>
                {skills.filter((s) => s.category === c).map((s) => node(s))}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
