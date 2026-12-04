/**
 * Canonical public profile used by both the website and the server-side
 * portfolio assistant. Only information that is safe to publish belongs here.
 *
 * Based on the MIT-licensed portfolio-3d template
 * (Redoyanul Haque / Anuj Jain). Content customized for Varun Tolani.
 */

import { CASE_STUDIES, caseStudyPath } from "./caseStudies.js";

export interface Stat {
  value: string;
  label: string;
}

export interface Experience {
  position: string;
  company: string;
  period: string;
  location: string;
  description: string;
  current?: boolean;
}

export interface Project {
  id: number;
  title: string;
  /** Shown under the title — how far the system reaches. */
  scale: string;
  /** What it is built on, as one line. */
  technologies: string;
  /** The pipeline, rendered as a flow diagram on the card. */
  flow: string[];
  description: string;
  /** The outcome, when there is one worth naming. */
  result?: string;
  status: "live" | "in progress";
  /** Public URL, or "" when the system is client-internal. */
  link: string;
}

export interface Recognition {
  year: string;
  title: string;
  detail: string;
}

export interface SkillGroup {
  title: string;
  description: string;
  details: string;
  tools: string[];
}

export const config = {
  developer: {
    name: "Varun",
    fullName: "Varun Tolani",
    title: "AI Engineer",
    /** The two lines that animate in the hero, and the loader marquee. */
    roles: ["AI Engineer", "Computer Vision · VLM/GenAI"],
    description:
      "AI Engineer building production computer vision and multimodal LLM systems end to end — dataset engineering, VLM fine-tuning, TensorRT/Triton/vLLM serving, and Jetson edge deployment.",
    alternateTitles: [
      "Computer Vision Engineer",
      "ML Engineer",
      "Multimodal AI Engineer",
      "Applied AI Engineer",
      "MLOps Engineer",
      "Vision Language Model Engineer",
    ],
  },

  social: {
    github: "varuntolani-21",
    email: "varuntolani218@gmail.com",
    location: "India",
  },

  site: {
    url: "https://varun-tolani-portfolio.vercel.app",
    ogImage: "/og-image.png",
    ogImageAlt: "Varun Tolani, AI Engineer — Computer Vision & VLM/GenAI",
    locale: "en_IN",
    twitterHandle: "",
  },

  location: {
    city: "India",
    region: "India",
    regionCode: "IN",
    country: "IN",
    mapsUrl: "https://www.google.com/maps/place/India",
  },

  seo: {
    keywords: [
      "AI Engineer",
      "Computer Vision Engineer",
      "VLM Engineer",
      "GenAI Engineer",
      "Multimodal AI",
      "Qwen2-VL",
      "TensorRT",
      "Triton Inference Server",
      "vLLM",
      "PyTorch",
      "MLOps",
      "Jetson",
      "Object Detection",
      "Model Serving",
      "Open to work AI Engineer",
    ],
    routes: {
      "/": {
        title: "Varun Tolani | AI Engineer — CV · VLM/GenAI · Serving",
        description:
          "AI Engineer open to opportunities. Production computer vision and multimodal systems: VLM 10× latency, PTZ tracking, forensic search, Triton/vLLM serving.",
      },
      "/myworks": {
        title: "Work: Production CV & GenAI Systems | Varun Tolani",
        description:
          "Selected systems by Varun Tolani: VLM fine-tune & serve, PTZ person-follow, forensic VLM search, CIP Career OS, Optivity, railway CV, and PEFT for vision FMs.",
      },
      ...Object.fromEntries(
        CASE_STUDIES.map((study) => [
          caseStudyPath(study.slug),
          { title: study.seoTitle, description: study.seoDescription },
        ]),
      ),
    } as Record<string, { title: string; description: string }>,
  },

  about: {
    title: "About Me",
    description: [
      "I build production vision and multimodal systems that survive concurrency, bad labels, and real cameras — not demo notebooks.",
      "At Griffyn Robotech I own end-to-end CV and VLM work: large-scale dataset engineering, QLoRA/LoRA fine-tuning and distillation, Triton/vLLM/TensorRT serving, and Jetson packaging. Sole author of a production PTZ person-follow service; cut vision-language inference latency 10×.",
      "I'm actively open to AI Engineer / Computer Vision / Multimodal / MLOps roles. Outside work I build CIP, a local-first Career Intelligence Platform with explainable matching and human-gated apply.",
    ],
  },

  stats: [
    { value: "10×", label: "VLM inference latency cut (8.5s → <0.8s)" },
    { value: "~15 Hz", label: "PTZ person-follow control loop (sole author)" },
    { value: "276k", label: "images curated for a 91-class detector" },
  ] as Stat[],

  experiences: [
    {
      position: "AI/ML Engineer",
      company: "Griffyn Robotech Pvt. Ltd.",
      period: "2025 - Present",
      location: "India",
      description:
        "Production CV and VLM systems for multi-camera analytics: dataset engineering, detection/tracking, Qwen2/3-VL fine-tuning and distillation, forensic search, Triton/vLLM serving, and ML platforms (Optivity, AI-SENSEI).",
      current: true,
    },
    {
      position: "AI/ML Intern",
      company: "Griffyn Robotech Pvt. Ltd.",
      period: "2025",
      location: "India",
      description:
        "Bootstrapped reusable training/inference frameworks (MLflow, DVC), GPS-to-ONVIF PTZ control, and a Swin traffic-signal classifier adopted as the team platform baseline.",
    },
    {
      position: "B.Tech, Artificial Intelligence and Machine Learning",
      company: "R. C. Patel Institute of Technology, Shirpur",
      period: "2022 - 2025",
      location: "Shirpur, India",
      description: "CGPA 7.5/10. Prior diploma in Computer Engineering (85.7%).",
    },
  ] as Experience[],

  projects: [
    {
      id: 1,
      title: "VLM inference, 10× faster",
      scale: "Attribute enrichment & forensic search",
      technologies: "Qwen2/3-VL · Llama 3.2 Vision · QLoRA · vLLM · guided JSON",
      flow: ["Teacher labels", "Human review", "QLoRA", "Distill", "vLLM serve"],
      description:
        "End-to-end vision-language pipeline: teacher labelling, QLoRA fine-tuning, distillation, compact structured outputs, and vLLM OpenAI-compatible serving with guided JSON decoding.",
      result: "8.5s → <0.8s end-to-end VLM latency",
      status: "live",
      link: "/work/vlm-inference-10x",
    },
    {
      id: 2,
      title: "Production PTZ person-follow",
      scale: "Sole-authored production service",
      technologies: "RF-DETR · BoT-SORT · CLIP-ReID · Triton · ONVIF · Kafka · MediaMTX",
      flow: ["Detect", "Track", "ReID", "ONVIF PTZ", "Kafka overlay"],
      description:
        "Multi-session person-follow with video decoupled from the control plane. Models on Triton; MediaMTX for video; ONVIF camera control driven by Kafka at ~15 Hz.",
      result: "Stable ~15 Hz command/overlay loop in production",
      status: "live",
      link: "/work/ptz-person-follow",
    },
    {
      id: 3,
      title: "Forensic search & event eval",
      scale: "CCTV retrieval + anomaly baselines",
      technologies: "Qwen2/3-VL · CLIP · Qdrant · Cosmos-Reason2 · Kafka · LoRA",
      flow: ["Extract attrs", "Embed", "Qdrant", "Retrieve", "Verify UI"],
      description:
        "VLM attribute extraction + CLIP embeddings in Qdrant for NL/visual forensic search. Locked Cosmos-Reason2 CCTV baselines; prompt-only FA hardening collapsed recall, motivating on-prem distillation.",
      result: "RWF-2000 acc 0.871 · 0 FA/hour on UCF-Crime baseline",
      status: "live",
      link: "/work/forensic-search-event-eval",
    },
    {
      id: 4,
      title: "CIP — Career Intelligence Platform",
      scale: "Personal multi-agent Career OS",
      technologies: "FastAPI · Qdrant · llama.cpp · multi-agent RAG",
      flow: ["Discover", "Ingest", "Match", "Prepare", "Human apply"],
      description:
        "Local-first Career OS: job discovery, explainable match ranking, resume assist, and human-gated apply. Browser/agent output is observation → CIP API → DB.",
      result: "Ongoing · explainable match, never mass auto-submit",
      status: "in progress",
      link: "",
    },
    {
      id: 5,
      title: "Optivity remote GPU training",
      scale: "Industrial edge-AI product",
      technologies: "FastAPI · Docker GPU workers · MinIO · MLflow · PostgreSQL",
      flow: ["Submit job", "GPU worker", "Track MLflow", "Artifacts"],
      description:
        "Remote GPU training platform so developers launch containerized jobs without local GPUs — HTTPS gateway, one-command deploy, distributed-training fixes across Python 3.10–3.12.",
      status: "live",
      link: "",
    },
    {
      id: 6,
      title: "Railway pantograph / OHLE monitoring",
      scale: "Unified taxonomy + segmentation",
      technologies: "SAM · YOLO26-seg · COCO/YOLO",
      flow: ["Taxonomy", "Label", "Train seg", "Event rules"],
      description:
        "Unified pantograph/OHLE dataset with SAM-assisted labelling and a 5-class YOLO26-seg model, plus rule-based arcing/foliage/bird-strike events.",
      result: "0.93 box mAP₅₀ · 0.92 mask mAP₅₀",
      status: "live",
      link: "",
    },
    {
      id: 7,
      title: "PEFT for Vision Foundation Models",
      scale: "Center of Excellence, SGGSIE&T",
      technologies: "PaliGemma-2 · LoRA · Mixture-of-Experts",
      flow: ["Adapt", "LoRA/MoE", "Eval zero-shot", "Measure memory"],
      description:
        "Adapted PaliGemma-2 with LoRA and MoE under constrained compute to retain zero-shot quality while cutting GPU memory.",
      result: "40% less GPU memory · 98% zero-shot retained",
      status: "live",
      link: "",
    },
    {
      id: 8,
      title: "AI-SENSEI training runtime",
      scale: "Shared multi-backend training platform",
      technologies: "Ultralytics · torchvision · timm · Hugging Face · GB10",
      flow: ["Capability contract", "Family backend", "Pause/resume", "Conformance"],
      description:
        "Refactored 800–1,400-line copy-pasted training scripts into a shared runtime with pause/resume and a 10/10 conformance pass on NVIDIA GB10.",
      status: "live",
      link: "",
    },
  ] as Project[],

  recognition: [
    {
      year: "2025",
      title: "Production VLM serving",
      detail: "Cut Qwen2/3-VL inference latency 10× with distillation + vLLM",
    },
    {
      year: "2025",
      title: "Sole-authored PTZ service",
      detail: "RF-DETR + BoT-SORT + CLIP-ReID on Triton with ONVIF control",
    },
    {
      year: "",
      title: "Certifications",
      detail:
        "Deep Learning Specialization · Machine Learning (Andrew Ng) · CS231n (Stanford Online) · Google Data Analytics · AWS Academy Cloud Foundations",
    },
  ] as Recognition[],

  contact: {
    email: "varuntolani218@gmail.com",
    github: "https://github.com/varuntolani-21",
    linkedin: "https://www.linkedin.com/in/varun-tolani21",
    resume: "/Varun_Tolani_Resume.pdf",
  },

  /** Structured-data facts used by server/seo.ts (JSON-LD). */
  identity: {
    givenName: "Varun",
    familyName: "Tolani",
    worksFor: "Griffyn Robotech Pvt. Ltd.",
    alumniOf: {
      name: "R. C. Patel Institute of Technology",
      locality: "Shirpur",
      region: "Maharashtra",
    },
    /** One paragraph for llms.txt, below the route description. */
    summary:
      "Varun Tolani builds production computer vision and multimodal LLM systems end to end: dataset engineering at scale, detection and tracking, Qwen2/3-VL fine-tuning (QLoRA/LoRA) and distillation, and low-latency serving on vLLM, Triton and TensorRT, including NVIDIA Jetson edge deployment.",
  },

  skills: {
    build: {
      title: "COMPUTER VISION & VLM",
      description: "Detection, tracking, and multimodal systems that ship",
      details:
        "Object detection, segmentation, MOT/ReID, open-vocabulary detection, and vision-language models in production. Dataset engineering at scale, QLoRA/LoRA fine-tuning, distillation, and structured JSON outputs for attribute enrichment and forensic search.",
      tools: [
        "PyTorch",
        "YOLO",
        "D-FINE",
        "RF-DETR",
        "Qwen2/3-VL",
        "CLIP",
        "SAM",
        "QLoRA",
        "Hugging Face",
        "OpenCV",
      ],
    } as SkillGroup,
    integrate: {
      title: "SERVING & MLOPS",
      description: "From checkpoint to low-latency inference under load",
      details:
        "vLLM, Triton, TensorRT, DeepStream, and Jetson packaging. Experiment tracking, vector retrieval, streaming analytics, and remote GPU training platforms so models stay measurable after they leave the notebook.",
      tools: [
        "vLLM",
        "Triton",
        "TensorRT",
        "Jetson",
        "Qdrant",
        "MLflow",
        "Kafka",
        "FastAPI",
        "Docker",
        "CUDA",
      ],
    } as SkillGroup,
  },
};

export const chatProfile = {
  assistant: {
    name: "Varun's AI assistant",
    disclosure:
      "I'm Varun's AI assistant. I answer from the public profile he approved — resume-safe metrics only.",
  },
  careerPivot: [
    "Varun builds production computer vision and multimodal LLM systems at Griffyn Robotech.",
    "He owns the full loop: dataset engineering, fine-tuning/distillation, and TensorRT/Triton/vLLM serving.",
    "He is actively exploring AI Engineer / CV / Multimodal / MLOps roles.",
  ],
  workStyle: [
    "He prefers systems thinking: pipeline → train → serve → measure.",
    "He sole-owns services when needed (PTZ person-follow) and writes evals before trusting prompts.",
    "He does not invent metrics — only resume-public numbers and approved case studies.",
  ],
  values: [
    "Production reliability over demo notebooks.",
    "Explainable results: strengths, gaps, and tradeoffs.",
    "Human approval for high-stakes actions (including job applications in CIP).",
    "Clear communication without hype.",
  ],
  approvedInterests: [
    "Computer vision",
    "Vision-language models",
    "Model serving and MLOps",
    "Edge deployment on Jetson",
  ] as string[],
};

export type PublicProfile = typeof config;
export type ChatProfile = typeof chatProfile;
