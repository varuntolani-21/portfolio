import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { config } from "../config";
import { caseStudyForProject, caseStudyPath } from "../../shared/caseStudies";
import { lenis } from "../components/Navbar";
import { trackEvent } from "./analytics";
import "./RawMode.css";

/** Open on load with ?raw, so the summary itself is a link you can send. */
const startsOpen = () =>
  typeof window !== "undefined" && new URLSearchParams(window.location.search).has("raw");

/**
 * RENDER ↔ RAW. RAW drops every effect and shows the whole profile as one
 * plain page: what a recruiter skimming for 30 seconds actually needs.
 */
const RawMode = () => {
  const [open, setOpen] = useState(startsOpen);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const set = useCallback((next: boolean, from: string) => {
    setOpen(next);
    trackEvent("raw_mode", { on: next, from });
  }, []);

  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    lenis?.stop();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") set(false, "escape");
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      lenis?.start();
      toggle?.focus({ preventScroll: true });
    };
  }, [open, set]);

  const skills = [...config.skills.build.tools, ...config.skills.integrate.tools];

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        className={`raw-toggle${open ? " is-raw" : ""}`}
        aria-pressed={open}
        aria-label="Plain text summary (RAW mode)"
        onClick={() => set(!open, "toggle")}
        data-cursor="disable"
      >
        <span className="raw-toggle-opt raw-toggle-render">RENDER</span>
        <span className="raw-toggle-opt raw-toggle-raw">RAW</span>
      </button>

      {open &&
        createPortal(
          <div
            className="raw-view"
            role="dialog"
            aria-modal="true"
            aria-label={`${config.developer.fullName}, plain summary`}
            data-lenis-prevent
            data-cursor="disable"
          >
            <div className="raw-doc">
              <div className="raw-bar">
                <span>$ cat varun_tolani.md</span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => set(false, "close")}
                  className="raw-close"
                >
                  back to RENDER <kbd>esc</kbd>
                </button>
              </div>

              <h1>{config.developer.fullName}</h1>
              <p className="raw-role">
                {config.developer.title} · {config.developer.roles[1]} ·{" "}
                {config.social.location}
              </p>
              <p className="raw-open">● Open to AI Engineer / CV / VLM roles · India or remote</p>
              <p>{config.developer.description}</p>

              <p className="raw-links">
                <a href={`mailto:${config.contact.email}`}>{config.contact.email}</a>
                <a
                  href={config.contact.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("resume_download", { from: "raw" })}
                >
                  Resume (PDF)
                </a>
                <a href={config.contact.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                <a href={config.contact.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </p>

              <h2>Numbers</h2>
              <ul>
                {config.stats.map((stat) => (
                  <li key={stat.label}>
                    <strong>{stat.value}</strong> {stat.label}
                  </li>
                ))}
              </ul>

              <h2>Selected work</h2>
              <ul>
                {config.projects.slice(0, 6).map((project) => {
                  const study = caseStudyForProject(project.id);
                  return (
                    <li key={project.id}>
                      <strong>{project.title}</strong>: {project.description}
                      {project.result && <em> Result: {project.result}.</em>}
                      {study && (
                        <>
                          {" "}
                          <Link to={caseStudyPath(study.slug)} onClick={() => setOpen(false)}>
                            model card →
                          </Link>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>

              <h2>Experience</h2>
              <ul>
                {config.experiences.map((item) => (
                  <li key={`${item.position}-${item.period}`}>
                    <strong>{item.position}</strong>, {item.company} ({item.period})
                  </li>
                ))}
              </ul>

              <h2>Stack</h2>
              <p>{skills.join(" · ")}</p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default RawMode;
