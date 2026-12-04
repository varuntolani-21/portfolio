import { useEffect, useMemo, useRef, useState } from "react";
import { MdArrowOutward, MdContentCopy, MdCheck, MdFileDownload } from "react-icons/md";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/Contact.css";
import { config } from "../config";
import StageTag from "../inference/StageTag";
import { trackEvent } from "../inference/analytics";
import { TOTAL_MS } from "../inference/stages";
import { PlotBeam, usePlot, type PlotField } from "../inference/Plotter";
import { useChat } from "../chat/ChatContext";

gsap.registerPlugin(ScrollTrigger);

const TIME_ZONE = "Asia/Kolkata";

/** "16:32", "Thursday", "afternoon" in India, refreshed every 30 s. */
function useIndiaTime() {
  const read = () => {
    const now = new Date();
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
    }).format(now);
    const day = new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      weekday: "long",
    }).format(now);
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: TIME_ZONE,
        hour: "numeric",
        hourCycle: "h23",
      }).format(now),
    );
    const part =
      hour < 5 ? "night" : hour < 12 ? "morning" : hour < 17 ? "afternoon" : hour < 22 ? "evening" : "night";
    return { time, day, part, hour };
  };
  const [now, setNow] = useState(read);
  useEffect(() => {
    const id = setInterval(() => setNow(read()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

interface LinkValue {
  key: string;
  label: string;
  text: string;
  href: string;
  external?: boolean;
  download?: boolean;
  comment: string;
}

/**
 * One plotted value: the visible characters so far, the write head while it
 * is being written, and the rest kept invisible so the line never reflows.
 * The link and its accessible name are complete from the first frame.
 */
const PlottedLink = ({
  value,
  written,
  writing,
  detected,
}: {
  value: LinkValue;
  written: number;
  writing: boolean;
  detected: boolean;
}) => {
  const shown = value.text.slice(0, written);
  const rest = value.text.slice(written);
  return (
    <span className={`out-hit${detected ? " is-detected" : ""}`}>
      <i className="det-corner tl" aria-hidden="true" />
      <i className="det-corner br" aria-hidden="true" />
      <a
        className="out-val"
        href={value.href}
        aria-label={`${value.label}: ${value.text}`}
        data-cursor="disable"
        {...(value.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(value.download ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={
          value.key === "resume"
            ? () => trackEvent("resume_download", { from: "contact" })
            : undefined
        }
      >
        <span aria-hidden="true">
          "{shown}
          {writing && <span className="out-caret" data-plot-caret />}
          <span className="out-ghost">{rest}</span>"
        </span>
      </a>
    </span>
  );
};

const Contact = () => {
  const { openChat } = useChat();
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const india = useIndiaTime();

  const links = useMemo<LinkValue[]>(
    () => [
      {
        key: "email",
        label: "Email",
        text: config.contact.email,
        href: `mailto:${config.contact.email}`,
        comment: "fastest",
      },
      {
        key: "github",
        label: "GitHub",
        text: config.contact.github.replace(/^https?:\/\/(www\.)?github\.com\//, ""),
        href: config.contact.github,
        external: true,
        comment: "code",
      },
      {
        key: "linkedin",
        label: "LinkedIn",
        text: config.contact.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\//, "").replace(/\/$/, ""),
        href: config.contact.linkedin,
        external: true,
        comment: "profile",
      },
      {
        key: "resume",
        label: "Resume (PDF)",
        text: config.contact.resume.replace(/^\//, ""),
        href: config.contact.resume,
        download: true,
        comment: "1 page",
      },
    ],
    [],
  );
  const fields = useMemo<PlotField[]>(
    () => links.map(({ key, text }) => ({ key, text })),
    [links],
  );
  const plot = usePlot(fields, cardRef);

  useEffect(() => {
    const contactTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: ".contact-section",
        start: "top 80%",
        end: "bottom center",
        toggleActions: "play none none none",
      },
    });
    contactTimeline.fromTo(
      ".contact-title",
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
    );
    contactTimeline.fromTo(
      ".out-card, .out-side",
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: "power3.out" },
      "-=0.4",
    );
    return () => {
      contactTimeline.kill();
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(config.contact.email);
    } catch {
      // Clipboard blocked (insecure context, permissions): fall back to mail.
      window.location.href = `mailto:${config.contact.email}`;
      return;
    }
    setCopied(true);
    trackEvent("email_copy");
    setTimeout(() => setCopied(false), 1800);
  };

  const replyNote =
    india.part === "night"
      ? "It's late here, I'll reply in the morning."
      : "Usually replies within 24 hours.";

  return (
    <div className="contact-section section-container" id="contact">
      <div className="contact-container">
        <StageTag id="06" />
        <h3 className="contact-title">
          Let's ship the <span>next model</span>.
        </h3>

        <div className="out-grid">
          <div className="out-card" ref={cardRef}>
            <p className="out-head">
              <span className="out-method">POST</span>
              <span className="out-path">/v1/hire</span>
              <span className="out-arrow" aria-hidden="true">→</span>
              <span className="out-status">
                <span className="out-status-dot" aria-hidden="true" />
                200 OK
              </span>
              <span className="out-ms">{TOTAL_MS} ms</span>
            </p>
            <div className="out-body">
              <p className="out-brace">{"{"}</p>
              <p className="out-line">
                <span className="out-key">"name"</span>:{" "}
                <span className="out-str">"{config.developer.fullName}"</span>,
              </p>
              <p className="out-line">
                <span className="out-key">"status"</span>:{" "}
                <span className="out-str out-live">"open_to_work"</span>,
              </p>
              <p className="out-line">
                <span className="out-key">"roles"</span>: [
                <span className="out-str">"AI Engineer"</span>,{" "}
                <span className="out-str">"Computer Vision"</span>,{" "}
                <span className="out-str">"VLM/GenAI"</span>],
              </p>
              <p className="out-line">
                <span className="out-key">"location"</span>:{" "}
                <a
                  className="out-str out-plain"
                  href={config.location.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="disable"
                >
                  "India · remote ok"
                </a>
                ,
              </p>
              {links.map((link, index) => (
                <p className="out-line out-line-link" key={link.key}>
                  <span className="out-key">"{link.key}"</span>:{" "}
                  <PlottedLink
                    value={link}
                    written={plot.written[link.key] ?? 0}
                    writing={plot.current === link.key}
                    detected={(plot.written[link.key] ?? 0) >= link.text.length}
                  />
                  {index < links.length - 1 ? "," : ""}
                  {link.key === "email" && (
                    <button
                      type="button"
                      className={`out-copy${copied ? " is-copied" : ""}`}
                      onClick={copyEmail}
                      data-cursor="disable"
                      aria-label={copied ? "Email copied" : "Copy email address"}
                    >
                      {copied ? <MdCheck aria-hidden="true" /> : <MdContentCopy aria-hidden="true" />}
                      {copied ? "copied" : "copy"}
                    </button>
                  )}
                  {/* The comment slot first reports the detection, then
                      settles to the plain note. */}
                  <span
                    className={`out-comment${
                      (plot.written[link.key] ?? 0) >= link.text.length && !plot.done
                        ? " is-detected"
                        : ""
                    }`}
                    aria-hidden="true"
                  >
                    <span className="out-comment-text">{` // ${link.comment}`}</span>
                    <span className="out-det">link · {link.key} · 0.99</span>
                  </span>
                </p>
              ))}
              <p className="out-brace">{"}"}</p>
            </div>
          </div>

          <aside className="out-side">
            <div className="out-clock">
              <p className="out-side-label">local time · IST</p>
              <p className="out-time">{india.time}</p>
              <p className="out-when">
                {india.day} {india.part} in India
              </p>
              <p className="out-reply">{replyNote}</p>
            </div>
            <div className="out-actions">
              <button
                type="button"
                className="out-btn out-btn-primary"
                onClick={copyEmail}
                data-cursor="disable"
              >
                {copied ? <MdCheck aria-hidden="true" /> : <MdContentCopy aria-hidden="true" />}
                {copied ? "Email copied" : "Copy email"}
              </button>
              <button
                type="button"
                className="out-btn"
                onClick={() => {
                  trackEvent("lets_talk", { from: "contact" });
                  openChat();
                }}
                data-cursor="disable"
              >
                Ask my AI assistant <MdArrowOutward aria-hidden="true" />
              </button>
              <a
                className="out-btn"
                href={config.contact.resume}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("resume_download", { from: "contact-side" })}
                data-cursor="disable"
              >
                Resume <MdFileDownload aria-hidden="true" />
              </a>
            </div>
            <p className="out-foot">
              <span>
                Built by <strong>{config.developer.fullName}</strong> · ©{" "}
                {new Date().getFullYear()}
              </span>
              <span className="out-frame">
                Σ {TOTAL_MS} / {TOTAL_MS} ms · frame complete
              </span>
            </p>
          </aside>
        </div>
      </div>
      <PlotBeam active={plot.current !== null} />
    </div>
  );
};

export default Contact;
