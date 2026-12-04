import { useEffect, useRef } from "react";
import { robotBox } from "./store";
import { useLoading } from "../context/LoadingProvider";
import "./Inference.css";

/** How quickly the drawn box catches up with the measured one (0..1 per frame). */
const FOLLOW = 0.35;

/**
 * The tracker box around the 3D robot: "robot #01 · 0.98".
 *
 * Character/Scene.tsx projects the robot's bones to screen space every frame
 * and writes the result to `robotBox`; this component only draws it. Desktop
 * only, because that is the only place the robot exists.
 */
const RobotDetection = () => {
  const boxRef = useRef<HTMLDivElement>(null);
  const confRef = useRef<HTMLSpanElement>(null);
  const { isLoading } = useLoading();

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const drawn = { x: 0, y: 0, w: 0, h: 0 };
    let first = true;
    let raf = 0;
    let lastConf = 0;

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      const target = robotBox;
      const tooSmall = target.w < 24 || target.h < 24;
      if (!target.visible || tooSmall) {
        box.style.opacity = "0";
        first = true;
        return;
      }
      if (first) {
        Object.assign(drawn, { x: target.x, y: target.y, w: target.w, h: target.h });
        first = false;
      } else {
        drawn.x += (target.x - drawn.x) * FOLLOW;
        drawn.y += (target.y - drawn.y) * FOLLOW;
        drawn.w += (target.w - drawn.w) * FOLLOW;
        drawn.h += (target.h - drawn.h) * FOLLOW;
      }
      box.style.opacity = "1";
      box.style.transform = `translate3d(${drawn.x}px, ${drawn.y}px, 0)`;
      box.style.width = `${drawn.w}px`;
      box.style.height = `${drawn.h}px`;

      // A real tracker's confidence wobbles a little frame to frame.
      if (confRef.current && time - lastConf > 700) {
        lastConf = time;
        confRef.current.textContent = (0.96 + Math.random() * 0.03).toFixed(2);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={boxRef}
      className={`det-box det-robot ${isLoading ? "is-hidden" : ""}`}
      aria-hidden="true"
    >
      <span className="det-label">
        robot #01 · <span ref={confRef}>0.98</span>
      </span>
      <i className="det-corner tl" />
      <i className="det-corner tr" />
      <i className="det-corner bl" />
      <i className="det-corner br" />
    </div>
  );
};

export default RobotDetection;
