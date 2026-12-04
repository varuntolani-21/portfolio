/**
 * Case studies, written as model cards (the Hugging Face layout: overview,
 * intended use, data, training, evaluation, limitations).
 *
 * Every number here is either on the resume or measured on a public benchmark.
 * Client names, footage, camera details and internal hosts stay out.
 * Imported by publicProfile.ts for routes and SEO, so this file must not
 * import it back.
 */

export interface CaseMetric {
  value: string;
  label: string;
}

export interface CaseStudy {
  slug: string;
  /** Project id in publicProfile.projects this card expands. */
  projectId: number;
  title: string;
  /** One line under the title. */
  tagline: string;
  /** SEO title and description for /work/<slug>. */
  seoTitle: string;
  seoDescription: string;
  role: string;
  status: string;
  task: string;
  tags: string[];
  headline: CaseMetric[];
  overview: string[];
  intendedUse: { use: string[]; notFor: string[] };
  data: string[];
  training: string[];
  evaluation: {
    columns: string[];
    rows: string[][];
    note?: string;
  };
  /** Pipeline stages, rendered as the architecture strip. */
  architecture: string[];
  architectureNote: string;
  /** "Limitations" in model-card terms: what I would change next. */
  limitations: string[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "vlm-inference-10x",
    projectId: 1,
    title: "VLM attribute enrichment, 10× faster",
    tagline:
      "Teacher labels, QLoRA and distillation into a small VLM that answers in schema-valid JSON in under a second.",
    seoTitle: "Case study: VLM inference 10× faster (8.5 s → <0.8 s) | Varun Tolani",
    seoDescription:
      "Model card for a production vision-language pipeline: Llama 3.2 Vision teacher labels, human review, QLoRA on Qwen2/3-VL, distillation and vLLM serving with guided JSON. 8.5 s to under 0.8 s.",
    role: "End-to-end ML engineer: labelling loop, fine-tuning, serving",
    status: "Live",
    task: "image-to-structured-json",
    tags: ["Qwen2-VL", "Qwen3-VL", "Llama 3.2 Vision", "QLoRA", "Distillation", "vLLM", "Guided JSON"],
    headline: [
      { value: "10×", label: "faster end to end" },
      { value: "8.5 s → <0.8 s", label: "per-request latency" },
      { value: "JSON", label: "schema-constrained output" },
    ],
    overview: [
      "CCTV analytics needed structured attributes for every vehicle and person crop: class, make and model, plate, rule violations. A general-purpose VLM could read them, but free-form answers took about 8.5 s and still needed parsing.",
      "I built the whole loop: a large teacher VLM drafts labels in a fixed JSON schema, people check them in review UIs, a 2B student is fine-tuned with QLoRA and distilled from the teacher, and vLLM serves it with guided JSON decoding so every response parses.",
    ],
    intendedUse: {
      use: [
        "Enriching detector crops with searchable attributes for forensic search and analytics",
        "Batch and online inference behind an OpenAI-compatible API",
      ],
      notFor: [
        "Identifying people: the schema describes appearance, never identity",
        "Decisions without a human in the loop",
      ],
    },
    data: [
      "Teacher labels from Llama 3.2 Vision, prompted into the target JSON schema",
      "Human verification in purpose-built review UIs (teacher and student QA) before anything reaches training",
      "Verified labels exported and merged into JSONL training sets",
      "Footage and labels are client data and are not published",
    ],
    training: [
      "QLoRA fine-tuning of Qwen2-VL-2B, later Qwen3-VL-2B",
      "Weighted Chain-of-Thought loss, up-weighting rare, high-value fields",
      "Knowledge distillation from the teacher; LoRA merged into the base for serving",
      "Compact output format, parsed deterministically to JSON, to cut decode tokens",
    ],
    evaluation: {
      columns: ["Metric", "Before", "After"],
      rows: [
        ["End-to-end latency per request", "8.5 s", "< 0.8 s"],
        ["Speed-up", "1×", "10×"],
        ["Output", "Free-form text, parsed", "Schema-valid JSON"],
      ],
      note: "Field-level accuracy was measured on client data and is not published here.",
    },
    architecture: ["Teacher labels", "Human review", "QLoRA", "Distill", "vLLM + guided JSON"],
    architectureNote:
      "Served from a vLLM OpenAI-compatible container; downstream services call it like any chat-completions endpoint.",
    limitations: [
      "I would publish a frozen field-level eval set and gate every retrain on it, rather than spot checks.",
      "Report p50 and p95 under real concurrency, not only single-request latency.",
      "Label review was the bottleneck: I would add active learning so people only see the uncertain crops.",
    ],
  },
  {
    slug: "ptz-person-follow",
    projectId: 2,
    title: "Production PTZ person-follow",
    tagline:
      "Detect, track and re-identify one person, and steer a PTZ camera to keep them in frame. Sole-authored production service.",
    seoTitle: "Case study: Production PTZ person-follow service | Varun Tolani",
    seoDescription:
      "Model card for a sole-authored PTZ tracking service: RF-DETR, BoT-SORT and CLIP-ReID on Triton, ONVIF camera control over Kafka at 15 Hz, video decoupled from the control plane.",
    role: "Sole author: design, implementation, packaging",
    status: "Production service",
    task: "multi-object-tracking → camera-control",
    tags: ["RF-DETR", "BoT-SORT", "CLIP-ReID", "Triton", "ONVIF", "Kafka", "MediaMTX"],
    headline: [
      { value: "15 Hz", label: "command / overlay loop" },
      { value: "1", label: "author, end to end" },
      { value: "Triton", label: "models shared across sessions" },
    ],
    overview: [
      "An operator clicks a person on a PTZ feed; the camera should keep that person framed as they move, recover them after short occlusions, and stop when told to.",
      "I took it from lab scripts to a production worker. Detection and ReID run on Triton so many camera sessions share one GPU, tracking runs in the worker, and ONVIF commands steer the camera. Video goes through its own plane; commands and overlays go through Kafka, so the platform UI never waits on inference.",
    ],
    intendedUse: {
      use: [
        "Operator-initiated follow of a person they selected",
        "Platform integration: any UI can bind, lock and unlock over Kafka",
      ],
      notFor: [
        "Automatic identification of who someone is",
        "Tracking without an operator choosing the target",
      ],
    },
    data: [
      "No custom training set: pretrained RF-DETR Nano for detection and CLIP-ReID for appearance",
      "The ReID gallery is built at lock time from the selected person's crops and lives only for that session",
      "Earlier iterations used YOLOv8 with BoT-SORT, and a SUTrack single-object trial",
    ],
    training: [
      "System integration rather than training: model choice, Triton deployment and the control loop",
      "Command set: bind / unbind camera, lock / unlock target, manual start / stop",
      "Modes: search, follow, recovering",
      "Kafka topics are latest-wins so a restarted worker never replays a stale lock",
    ],
    evaluation: {
      columns: ["Property", "Value"],
      rows: [
        ["Command / overlay publish rate", "~15 Hz"],
        ["Lab pipeline", "1280×720 @ 15 FPS"],
        ["Inference", "Triton (gRPC), shared across sessions"],
        ["Failure handling", "Triton health checks; fatal errors exit for the orchestrator to restart"],
      ],
      note: "A per-stage latency benchmark under load is the next thing I would add; see limitations.",
    },
    architecture: ["RTSP in", "RF-DETR (Triton)", "BoT-SORT", "CLIP-ReID (Triton)", "ONVIF PTZ", "Kafka overlay"],
    architectureNote:
      "Evolved from a WebRTC DataChannel metadata plane to Kafka, then to a Triton-only worker so GPU memory does not grow with sessions.",
    limitations: [
      "Add per-stage timing histograms and a load test for the maximum concurrent sessions per GPU.",
      "Measure re-acquire rate after occlusion instead of judging it by eye on recordings.",
      "Tune the pan/tilt controller per camera model; one gain set does not fit every PTZ head.",
    ],
  },
  {
    slug: "forensic-search-event-eval",
    projectId: 3,
    title: "Forensic search & event evaluation",
    tagline:
      "Natural-language search over CCTV, and an honest baseline for a VLM event detector before anyone fine-tunes it.",
    seoTitle: "Case study: VLM forensic search & CCTV event evaluation | Varun Tolani",
    seoDescription:
      "Model card: Qwen2-VL attributes and CLIP ViT-L/14 embeddings in Qdrant for natural-language CCTV search, plus a Cosmos-Reason2 event baseline (RWF-2000 acc 0.871, 0 false alarms/hour on a UCF-Crime subset).",
    role: "Design, evaluation and fine-tuning pipeline owner",
    status: "Search live · event model in fine-tuning",
    task: "retrieval + video-classification",
    tags: ["Qwen2-VL", "CLIP ViT-L/14", "Qdrant", "Cosmos-Reason2", "LoRA", "vLLM", "Kafka"],
    headline: [
      { value: "0.871", label: "RWF-2000 accuracy" },
      { value: "0 / h", label: "false alarms, UCF-Crime subset" },
      { value: "4.5k", label: "teacher-labelled clips" },
    ],
    overview: [
      "Two related problems. Search: an investigator types \"white scooter, two riders, no helmet\" or drops in an image, and gets matching moments from many cameras. Events: a small VLM flags fights and similar events across many cameras without flooding operators with false alarms.",
      "For search, Qwen2-VL extracts attributes and CLIP ViT-L/14 embeds each crop; both go into Qdrant, fused with vehicle ReID and fed from the live Kafka analytics pipeline. For events, I locked a zero-shot Cosmos-Reason2-2B baseline at production concurrency, showed prompt tuning alone could not cut false alarms without destroying recall, and built the on-prem distillation set to fix it properly.",
    ],
    intendedUse: {
      use: [
        "Investigator search across recorded footage, by text or by example image",
        "Flagging candidate events for a human to review",
      ],
      notFor: [
        "Automated alerts or enforcement without review",
        "Claims of \"crime detection\": the model flags events of interest, nothing more",
      ],
    },
    data: [
      "Public benchmarks for evaluation: RWF-2000 (400-clip test split) and a curated UCF-Crime subset",
      "On-prem teacher labels from Cosmos-Reason2-32B on about 4.5k clips, audited and filtered",
      "Negatives-heavy training mix built from site footage (not published)",
    ],
    training: [
      "Student: Cosmos-Reason2-2B, 16 frames in, short JSON verdict out",
      "LoRA r=32, α=64, vision tower frozen, about 1.7% of parameters trainable",
      "Severity dropped from the student's output schema; the verdict is event type only",
      "Status: smoke run done; full run in progress",
    ],
    evaluation: {
      columns: ["Setting", "Accuracy", "Precision", "Recall", "F1", "FA / hour"],
      rows: [
        ["Zero-shot baseline, RWF-2000 (400)", "0.871", "0.840", "0.913", "0.875", "–"],
        ["Zero-shot baseline, UCF-Crime subset", "–", "–", "0.933 (anomaly)", "–", "0.0"],
        ["Prompt-only false-alarm hardening, RWF-2000", "–", "–", "0.20", "–", "–"],
      ],
      note: "The UCF-Crime subset is small (15 normal clips): 0 FA/hour is a baseline, not a production claim. The 0.20 recall row is why prompt tuning was rejected in favour of distillation.",
    },
    architecture: ["Extract attrs (VLM)", "Embed (CLIP)", "Qdrant", "Retrieve", "Verify UI"],
    architectureNote:
      "Event path: cheap high-recall gate → blinded VLM verdict as JSON → rules → human review.",
    limitations: [
      "Finish the full fine-tune and run the post-training gates before claiming any improvement.",
      "Grow the false-alarm holdout well past 15 clips; the current number is too small to trust alone.",
      "Build the cheap Tier-1 gate so the VLM only sees windows worth its cost.",
    ],
  },
];

export const caseStudyPath = (slug: string) => `/work/${slug}`;

export const caseStudyBySlug = (slug: string | undefined) =>
  CASE_STUDIES.find((study) => study.slug === slug);

export const caseStudyForProject = (projectId: number) =>
  CASE_STUDIES.find((study) => study.projectId === projectId);
