import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { plotter, robotHand } from "./store";

/** ms per character while a value is being written. */
const CHAR_MS = 42;
/** Pause between one value finishing and the next starting. */
const FIELD_GAP_MS = 320;
/** Wait after the card is visible, so the robot has leaned in first. */
const START_DELAY_MS = 500;

export interface PlotField {
  key: string;
  text: string;
}

export interface PlotState {
  /** Characters written so far, per field key. */
  written: Record<string, number>;
  /** The field being written now, or null. */
  current: string | null;
  done: boolean;
}

const full = (fields: PlotField[]) =>
  Object.fromEntries(fields.map((field) => [field.key, field.text.length]));

/**
 * Writes `fields` one after another, a character at a time, once `target`
 * scrolls into view. Runs once per page view. With reduced motion everything
 * is written up front.
 *
 * While it runs, `plotter.active` tells the footer peek to hold the robot's
 * arm still, and when it finishes the robot nods (via an event Scene.tsx
 * listens for, so this file never pulls in three.js on phones).
 */
export function usePlot(
  fields: PlotField[],
  target: React.RefObject<HTMLElement>,
): PlotState {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [state, setState] = useState<PlotState>(() =>
    reduce
      ? { written: full(fields), current: null, done: true }
      : {
          written: Object.fromEntries(fields.map((f) => [f.key, 0])),
          current: null,
          done: false,
        },
  );
  // The field list is built from static config; read it through a ref so a
  // new array identity on re-render does not restart the sequence.
  const fieldsRef = useRef(fields);

  useEffect(() => {
    if (reduce) return;
    const el = target.current;
    if (!el) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let started = false;

    // The card fades in on its own scroll trigger, which can land after this
    // observer fires (fast scrolls, Lenis catching up). Writing into an
    // invisible card would aim the beam at nothing, so wait for it.
    let poll: ReturnType<typeof setInterval> | undefined;
    const whenVisible = (then: () => void) => {
      poll = setInterval(() => {
        if (Number(getComputedStyle(el).opacity) >= 0.95) {
          clearInterval(poll);
          then();
        }
      }, 100);
    };

    const run = () => {
      const list = fieldsRef.current;
      let at = START_DELAY_MS;
      list.forEach((field, index) => {
        for (let n = 1; n <= field.text.length; n++) {
          timers.push(
            setTimeout(() => {
              plotter.active = true;
              setState((prev) => ({
                ...prev,
                current: field.key,
                written: { ...prev.written, [field.key]: n },
              }));
            }, at + n * CHAR_MS),
          );
        }
        at += field.text.length * CHAR_MS + (index < list.length - 1 ? FIELD_GAP_MS : 0);
      });
      timers.push(
        setTimeout(() => {
          plotter.active = false;
          setState({ written: full(list), current: null, done: false });
          window.dispatchEvent(new CustomEvent("portfolio:plot-done"));
        }, at + 120),
        // Held a beat so the last value's detection label is readable.
        setTimeout(() => {
          setState({ written: full(list), current: null, done: true });
        }, at + 2200),
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((entry) => entry.isIntersecting)) return;
        started = true;
        observer.disconnect();
        whenVisible(run);
      },
      { threshold: 0.45 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      clearInterval(poll);
      timers.forEach(clearTimeout);
      plotter.active = false;
    };
  }, [reduce, target]);

  return state;
}

/**
 * The beam: a line from the robot's fingertip to the write head. Drawn every
 * frame while a value is being written and the fingertip is on screen; on
 * phones there is no robot, so only the write head's glow shows.
 */
export const PlotBeam = ({ active }: { active: boolean }) => {
  const lineRef = useRef<SVGLineElement>(null);
  const glowRef = useRef<SVGLineElement>(null);
  const headRef = useRef<SVGCircleElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!active || !svg) {
      if (svg) svg.style.opacity = "0";
      return;
    }
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const caret = document.querySelector<HTMLElement>("[data-plot-caret]");
      if (!caret) {
        svg.style.opacity = "0";
        return;
      }
      const rect = caret.getBoundingClientRect();
      const tx = rect.left + rect.width / 2;
      const ty = rect.top + rect.height / 2;
      headRef.current?.setAttribute("cx", String(tx));
      headRef.current?.setAttribute("cy", String(ty));
      const showBeam = robotHand.visible;
      for (const line of [lineRef.current, glowRef.current]) {
        if (!line) continue;
        line.setAttribute("x1", String(robotHand.x));
        line.setAttribute("y1", String(robotHand.y));
        line.setAttribute("x2", String(tx));
        line.setAttribute("y2", String(ty));
        line.style.opacity = showBeam ? "" : "0";
      }
      svg.style.opacity = "1";
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      svg.style.opacity = "0";
    };
  }, [active]);

  // Portalled: a transformed ancestor would turn position: fixed into
  // "fixed to that ancestor" and the beam would miss both ends.
  return createPortal(
    <svg ref={svgRef} className="plot-beam" aria-hidden="true">
      <line ref={glowRef} className="plot-beam-glow" />
      <line ref={lineRef} className="plot-beam-core" />
      <circle ref={headRef} className="plot-beam-head" r="5" />
    </svg>,
    document.body,
  );
};
