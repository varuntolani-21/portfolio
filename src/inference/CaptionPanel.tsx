import { useEffect, useRef, useState } from "react";
import { STAGES } from "./stages";
import "./Inference.css";

/** ms per character while the caption "decodes". */
const CHAR_MS = 14;
/**
 * How long a finished caption stays before the panel fades. It is fixed over
 * the bottom-left of the page, so it shows on each stage change and then gets
 * out of the way of the content scrolling beneath it.
 */
const LINGER_MS = 4500;

const LANDING_CAPTION = {
  stage: "input",
  frame: "hero",
  objects: ["robot", "visitor"],
  conf: 0.97,
};

/**
 * A corner panel that "captions" the current section as structured JSON,
 * the way the attribute-extraction pipeline describes a crop. Labelled as
 * simulated: it is a UI device, and the page should not claim a model is
 * running in the visitor's browser.
 */
const CaptionPanel = ({ active }: { active: number }) => {
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [shown, setShown] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval>>();
  const linger = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const caption = active < 0 ? LANDING_CAPTION : STAGES[active].caption();
    const full = JSON.stringify(caption);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    clearInterval(timer.current);
    clearTimeout(linger.current);
    setShown(true);
    // The landing caption stays: nothing scrolls under it there.
    const fadeLater = () => {
      if (active >= 0) linger.current = setTimeout(() => setShown(false), LINGER_MS);
    };
    if (reduce) {
      setText(full);
      setTyping(false);
      fadeLater();
      return () => clearTimeout(linger.current);
    }
    let index = 0;
    setTyping(true);
    timer.current = setInterval(() => {
      index += 2;
      setText(full.slice(0, index));
      if (index >= full.length) {
        clearInterval(timer.current);
        setTyping(false);
        fadeLater();
      }
    }, CHAR_MS);
    return () => {
      clearInterval(timer.current);
      clearTimeout(linger.current);
    };
  }, [active]);

  return (
    <aside className={`vlm-caption${shown ? "" : " is-faded"}`} aria-hidden="true">
      <p className="vlm-caption-head">
        <span>vlm.caption()</span>
        <span className="vlm-caption-sim">simulated</span>
      </p>
      <code>
        {text}
        {typing && <span className="vlm-caret" />}
      </code>
    </aside>
  );
};

export default CaptionPanel;
