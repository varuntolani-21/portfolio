import { useCallback, useEffect, useRef, useState } from "react";
import "./styles/Loading.css";
import { useLoading } from "../context/LoadingProvider";
import { config } from "../config";
import { TOTAL_MS } from "../inference/stages";

/** ms the "ready" line is held before the page is revealed. */
const READY_HOLD = 350;
/** ms the warm-up panel takes to fade away. Must match .warmup-out in CSS. */
const FADE_MS = 450;
/**
 * Upper bound on the warm-up. If the model is still downloading by then
 * (slow connection), show the page anyway; the robot fades in when it lands.
 */
const MAX_WAIT_MS = 3200;

interface Step {
  label: string;
  /** Percent at which this line appears. */
  from: number;
  /** Percent at which it reports ok. */
  to: number;
  result?: string;
}

const STEPS: Step[] = [
  { label: "loading weights", from: 0, to: 40 },
  { label: "building TensorRT engine", from: 40, to: 80 },
  { label: "warmup 3/3", from: 80, to: 100, result: `p50 ${TOTAL_MS} ms` },
];

const DOTS = 28;

/**
 * The loader, as a model warm-up log.
 *
 * Progress is the same `percent` the Three.js scene reports while the robot and
 * its environment map download; the log lines are keyed to it. Skippable with
 * the button, Enter or Escape.
 */
const Loading = ({ percent }: { percent: number }) => {
  const { setIsLoading } = useLoading();
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const left = useRef(false);

  const reveal = useCallback(() => {
    if (left.current) return;
    left.current = true;
    setLeaving(true);
    // initialFX starts the landing animations; run it as the panel fades so
    // the page brightens into view rather than appearing after a blank beat.
    import("./utils/initialFX").then((module) => {
      module.initialFX?.();
      setTimeout(() => setIsLoading(false), FADE_MS);
    });
  }, [setIsLoading]);

  // Latched: the percentage can go backwards under StrictMode's double-mounted
  // Scene (two progress counters), so the first 100 commits the sequence.
  useEffect(() => {
    if (percent >= 100) setReady(true);
  }, [percent]);

  useEffect(() => {
    if (!ready) return;
    const hold = setTimeout(reveal, READY_HOLD);
    return () => clearTimeout(hold);
  }, [ready, reveal]);

  useEffect(() => {
    const cap = setTimeout(reveal, MAX_WAIT_MS);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter") reveal();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(cap);
      window.removeEventListener("keydown", onKey);
    };
  }, [reveal]);

  const shown = ready ? 100 : Math.min(percent, 99);
  const filled = Math.round((shown / 100) * 20);

  return (
    <div
      className={`warmup ${leaving ? "warmup-out" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={`Loading, ${shown} percent`}
    >
      <div className="warmup-panel">
        <p className="warmup-title">
          <span>{config.developer.fullName.toLowerCase().replace(" ", "_")}</span>
          <span className="warmup-dim"> · inference server</span>
        </p>
        <pre className="warmup-log">
          {STEPS.filter((step) => shown >= step.from).map((step) => {
            const done = shown >= step.to;
            const dots = ".".repeat(Math.max(3, DOTS - step.label.length));
            return (
              <span key={step.label} className="warmup-line">
                {step.label} <span className="warmup-dim">{dots}</span>{" "}
                {done ? (
                  <span className="warmup-ok">{step.result ?? "ok"}</span>
                ) : (
                  <span className="warmup-run">running</span>
                )}
                {"\n"}
              </span>
            );
          })}
          {ready && <span className="warmup-ready">● ready{"\n"}</span>}
        </pre>
        <div className="warmup-foot">
          <span className="warmup-bar" aria-hidden="true">
            [{"#".repeat(filled)}
            <span className="warmup-dim">{".".repeat(20 - filled)}</span>]
          </span>
          <span className="warmup-pct">{shown}%</span>
          <button type="button" className="warmup-skip" onClick={reveal}>
            skip ›
          </button>
        </div>
      </div>
    </div>
  );
};

export default Loading;

export const setProgress = (setLoading: (value: number) => void) => {
  let percent: number = 0;

  let interval = setInterval(() => {
    if (percent <= 50) {
      const rand = Math.round(Math.random() * 5);
      percent = percent + rand;
      setLoading(percent);
    } else {
      clearInterval(interval);
      interval = setInterval(() => {
        percent = percent + Math.round(Math.random());
        setLoading(percent);
        if (percent > 91) {
          clearInterval(interval);
        }
      }, 2000);
    }
  }, 100);

  function clear() {
    clearInterval(interval);
    setLoading(100);
  }

  /**
   * Stop counting without reporting completion.
   *
   * clear() jumps to 100, which is right for "we are done" and wrong for "this
   * loader is being thrown away" — the case StrictMode creates every mount,
   * where the discarded instance would otherwise keep writing over the live
   * one's percentage for the rest of the page's life.
   */
  function stop() {
    clearInterval(interval);
  }

  function loaded() {
    return new Promise<number>((resolve) => {
      clearInterval(interval);
      interval = setInterval(() => {
        if (percent < 100) {
          percent++;
          setLoading(percent);
        } else {
          resolve(percent);
          clearInterval(interval);
        }
      }, 2);
    });
  }
  return { loaded, percent, clear, stop };
};
