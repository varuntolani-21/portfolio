import { config } from "../config";

/**
 * The home page read as one frame moving through a vision pipeline. Each
 * section is a stage; the rail, the stage tags on the headings and the caption
 * panel all read from this list so the three can never disagree.
 */
export interface Stage {
  /** Two-digit stage number shown on the rail and the heading tag. */
  id: string;
  name: string;
  /** The section root this stage watches. */
  selector: string;
  /** Simulated time spent in this stage. They add up to the warm-up's p50. */
  ms: number;
  /** What the "VLM" says about the section, as a JSON-able object. */
  caption: () => Record<string, unknown>;
}

const toolCount = () =>
  new Set([...config.skills.build.tools, ...config.skills.integrate.tools]).size;

export const STAGES: Stage[] = [
  {
    id: "01",
    name: "INGEST",
    selector: ".about-section",
    ms: 4,
    caption: () => ({
      stage: "ingest",
      subject: config.developer.fullName,
      class: config.developer.title,
      conf: 0.98,
    }),
  },
  {
    id: "02",
    name: "DETECT",
    selector: ".whatIDO",
    ms: 12,
    caption: () => ({
      stage: "detect",
      objects: ["computer_vision", "vlm", "serving", "mlops"],
      conf: 0.96,
    }),
  },
  {
    id: "03",
    name: "TRACK",
    selector: ".career-section",
    ms: 9,
    caption: () => ({
      stage: "track",
      tracks: config.experiences.length,
      current: config.experiences.find((e) => e.current)?.position ?? null,
      conf: 0.95,
    }),
  },
  {
    id: "04",
    name: "SERVE",
    selector: ".work-section",
    ms: 6,
    caption: () => ({
      stage: "serve",
      systems: config.projects.length,
      best: config.stats[0] ? `${config.stats[0].value} ${config.stats[0].label}` : null,
      conf: 0.97,
    }),
  },
  {
    id: "05",
    name: "MEASURE",
    selector: ".techstack-new",
    ms: 5,
    caption: () => ({ stage: "measure", tools: toolCount(), conf: 0.94 }),
  },
  {
    id: "06",
    name: "OUTPUT",
    selector: ".contact-section",
    ms: 2,
    caption: () => ({
      stage: "output",
      status: "open_to_roles",
      contact: config.contact.email,
      conf: 0.99,
    }),
  },
];

export const TOTAL_MS = STAGES.reduce((sum, stage) => sum + stage.ms, 0);

export const stageById = (id: string) => STAGES.find((stage) => stage.id === id);
