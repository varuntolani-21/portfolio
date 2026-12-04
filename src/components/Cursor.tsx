import { useEffect, useRef } from "react";
import "../inference/Inference.css";
import { useTracking } from "../inference/store";

/** Side of the tracking box around the pointer, in px. */
const BOX = 46;
/** Points kept in the tracking trail. */
const TRAIL = 18;
/** Lower is lazier. A tracker lags its target slightly; this sells it. */
const FOLLOW = 0.22;

/**
 * The visitor, detected: a tracking box with an ID and confidence that follows
 * the pointer, leaving a short track behind it.
 *
 * Keeps the old cursor's two hooks: elements with data-cursor="icons" pull the
 * box around themselves (the social icons), and data-cursor="disable" hides it
 * over controls that draw their own hover state.
 *
 * Off on touch devices (no pointer to track), when the visitor turned tracking
 * off on the pipeline rail, and by default under prefers-reduced-motion.
 */
const Cursor = () => {
  const boxRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGPolylineElement>(null);
  const confRef = useRef<HTMLSpanElement>(null);
  const enabled = useTracking();

  useEffect(() => {
    if (!enabled) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const box = boxRef.current;
    const trail = trailRef.current;
    if (!box || !trail) return;

    const mouse = { x: -200, y: -200 };
    const pos = { x: -200, y: -200, w: BOX, h: BOX };
    const points: Array<[number, number]> = [];
    let snapTo: DOMRect | null = null;
    let hidden = false;
    let seen = false;
    let raf = 0;
    let frame = 0;
    let lastConf = 0;

    const onMove = (event: MouseEvent) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      if (!seen) {
        // Start the box where the pointer first appears, not glide (and
        // draw a trail) in from off-screen.
        pos.x = mouse.x;
        pos.y = mouse.y;
      }
      seen = true;
    };
    document.addEventListener("mousemove", onMove);

    const cleanups: Array<() => void> = [];
    document.querySelectorAll<HTMLElement>("[data-cursor]").forEach((element) => {
      const over = () => {
        if (element.dataset.cursor === "icons") snapTo = element.getBoundingClientRect();
        if (element.dataset.cursor === "disable") hidden = true;
      };
      const out = () => {
        snapTo = null;
        hidden = false;
      };
      element.addEventListener("mouseover", over);
      element.addEventListener("mouseout", out);
      cleanups.push(() => {
        element.removeEventListener("mouseover", over);
        element.removeEventListener("mouseout", out);
      });
    });

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      const target = snapTo
        ? {
            x: snapTo.left + snapTo.width / 2,
            y: snapTo.top + snapTo.height / 2,
            w: snapTo.width + 16,
            h: snapTo.height + 16,
          }
        : { x: mouse.x, y: mouse.y, w: BOX, h: BOX };

      pos.x += (target.x - pos.x) * FOLLOW;
      pos.y += (target.y - pos.y) * FOLLOW;
      pos.w += (target.w - pos.w) * FOLLOW;
      pos.h += (target.h - pos.h) * FOLLOW;

      box.style.opacity = seen && !hidden ? "1" : "0";
      box.style.width = `${pos.w}px`;
      box.style.height = `${pos.h}px`;
      box.style.transform = `translate3d(${pos.x - pos.w / 2}px, ${pos.y - pos.h / 2}px, 0)`;

      // Sample the track every other frame so it reads as discrete detections.
      frame += 1;
      if (frame % 2 === 0 && seen) {
        points.push([Math.round(pos.x), Math.round(pos.y)]);
        if (points.length > TRAIL) points.shift();
        trail.setAttribute("points", points.map((p) => p.join(",")).join(" "));
      }

      if (confRef.current && time - lastConf > 600) {
        lastConf = time;
        confRef.current.textContent = (0.94 + Math.random() * 0.05).toFixed(2);
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousemove", onMove);
      cleanups.forEach((cleanup) => cleanup());
      trail.setAttribute("points", "");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <svg className="det-trail" aria-hidden="true">
        <polyline ref={trailRef} points="" />
      </svg>
      <div ref={boxRef} className="det-box det-visitor" aria-hidden="true">
        <span className="det-label">
          visitor #1 · <span ref={confRef}>0.97</span>
        </span>
        <i className="det-corner tl" />
        <i className="det-corner tr" />
        <i className="det-corner bl" />
        <i className="det-corner br" />
      </div>
    </>
  );
};

export default Cursor;
