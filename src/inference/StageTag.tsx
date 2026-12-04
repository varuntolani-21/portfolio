import { stageById } from "./stages";
import "./Inference.css";

/**
 * "02 · DETECT" above a section heading.
 *
 * Rendered as a zero-height sibling *before* the heading, never inside it:
 * the headings are split into characters by the GSAP text effects, and a
 * nested span would be split and animated with them. Zero height also means
 * no section moves, so none of the scroll-timeline offsets shift.
 */
const StageTag = ({ id, centered = false }: { id: string; centered?: boolean }) => {
  const stage = stageById(id);
  if (!stage) return null;
  return (
    <div
      className={`stage-tag-anchor${centered ? " is-centered" : ""}`}
      aria-hidden="true"
    >
      <span className="stage-tag">
        <span className="stage-tag-id">{stage.id}</span>
        <span className="stage-tag-sep">·</span>
        {stage.name}
      </span>
    </div>
  );
};

export default StageTag;
