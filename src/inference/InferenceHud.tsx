import CaptionPanel from "./CaptionPanel";
import PipelineRail, { useActiveStage } from "./PipelineRail";
import RobotDetection from "./RobotDetection";

/**
 * Everything that makes the home page read as "seen through the pipeline":
 * the robot's tracker box, the stage rail and the caption panel. The visitor
 * tracker lives in Cursor.tsx, where the old custom cursor was.
 */
const InferenceHud = ({ desktop }: { desktop: boolean }) => {
  const active = useActiveStage();
  return (
    <>
      {desktop && <RobotDetection />}
      <PipelineRail active={active} />
      {desktop && <CaptionPanel active={active} />}
    </>
  );
};

export default InferenceHud;
