import { useEffect, useState } from "react";
import { STAGES, TOTAL_MS } from "./stages";
import { setTracking, useTracking } from "./store";
import { trackEvent } from "./analytics";
import { lenis } from "../components/Navbar";
import "./Inference.css";

/** Lenis owns scrolling on desktop; native smooth scroll would fight it. */
function goTo(selector: string) {
  const target = document.querySelector<HTMLElement>(selector);
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.5 });
  else target.scrollIntoView({ behavior: "smooth", block: "start" });
}

/**
 * Index of the stage whose section holds the middle of the viewport, or -1
 * on the landing screen. Scroll-driven rather than IntersectionObserver: the
 * Work section is pinned by GSAP, and measuring rects directly is the one
 * method that stays right through the pin.
 */
export function useActiveStage() {
  const [active, setActive] = useState(-1);
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let found = -1;
      STAGES.forEach((stage, index) => {
        const el = document.querySelector(stage.selector);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid) found = index;
      });
      setActive(found);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Sections mount and the pin spacer resizes after first paint.
    const late = setTimeout(measure, 1500);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(late);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return active;
}

/**
 * The page as one frame moving through the pipeline: a rail of stages in the
 * left gutter with the running latency, and the visitor-tracking switch. Compact
 * (stage numbers only) so it fits the page margin; names show on hover.
 * Desktop draws the full rail; small screens get a thin progress line.
 */
const PipelineRail = ({ active }: { active: number }) => {
  const tracking = useTracking();

  const elapsed = STAGES.slice(0, active + 1).reduce((sum, s) => sum + s.ms, 0);
  const progress = active < 0 ? 0 : ((active + 1) / STAGES.length) * 100;

  return (
    <>
      {/* Hidden on the landing screen, where it would sit on the hero title;
          it slides in with the first stage. */}
      <nav
        className={`pipe-rail${active < 0 ? " is-idle" : ""}`}
        aria-label="Page sections as pipeline stages"
      >
        <p className="pipe-head">
          <span className="pipe-live" />
          <span className="pipe-full">frame · </span>
          {String(active + 2).padStart(6, "0")}
        </p>
        <ol>
          {STAGES.map((stage, index) => (
            <li
              key={stage.id}
              className={
                index === active ? "is-active" : index < active ? "is-done" : undefined
              }
            >
              <button
                type="button"
                onClick={() => goTo(stage.selector)}
                data-cursor="disable"
              >
                <span className="pipe-id">{stage.id}</span>
                <span className="pipe-name pipe-full">{stage.name}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="pipe-ms">
          <span className="pipe-full">Σ </span>
          {elapsed}
          <span className="pipe-full"> / {TOTAL_MS}</span> ms
        </p>
        <button
          type="button"
          className={`pipe-toggle ${tracking ? "is-on" : ""}`}
          aria-pressed={tracking}
          onClick={() => {
            setTracking(!tracking);
            trackEvent("tracking_toggle", { on: !tracking });
          }}
          data-cursor="disable"
        >
          <span className="pipe-full">tracking </span>
          {tracking ? "on" : "off"}
        </button>
      </nav>
      <div className="pipe-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>
    </>
  );
};

export default PipelineRail;
