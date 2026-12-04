import { PropsWithChildren } from "react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { MdMailOutline } from "react-icons/md";
import { TbArrowRight, TbChevronDown } from "react-icons/tb";
import "./styles/Landing.css";
import { config } from "../config";
import { useChat } from "../chat/ChatContext";
import { trackEvent } from "../inference/analytics";

const Landing = ({ children }: PropsWithChildren) => {
  const { openChat } = useChat();
  const nameParts = config.developer.fullName.split(" ");
  const firstName = nameParts[0] || config.developer.name;
  const lastName = nameParts.slice(1).join(" ") || "";

  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-container">
          <div className="landing-intro">
            <p className="live-badge landing-live">
              <span className="live-badge-dot" aria-hidden="true" />
              <span className="live-badge-tag">LIVE</span>
              <span className="live-badge-sep" aria-hidden="true">·</span>
              open to AI roles
              <span className="live-badge-sep" aria-hidden="true">·</span>
              India / Remote
            </p>
            <h2>Hello! I'm</h2>
            <h1>
              {firstName.toUpperCase()}
              {' '}
              <br />
              {lastName && <span>{lastName.toUpperCase()}</span>}
            </h1>
          </div>
          <div className="landing-info">
            <h3>An</h3>
            <h2 className="landing-info-h2">
              <div className="landing-h2-1">{config.developer.roles[0]}</div>
            </h2>
            <h2>
              <div className="landing-h2-info">{config.developer.roles[1]}</div>
            </h2>
          </div>
          {/* Mobile only, where the 3D character is not rendered */}
          <div className="landing-mobile">
            <p className="landing-mobile-desc">{config.developer.description}</p>
            <div className="landing-mobile-ctas">
              <button
                type="button"
                className="landing-mobile-btn landing-mobile-btn--primary"
                onClick={() => {
                  trackEvent("lets_talk", { from: "hero" });
                  openChat();
                }}
              >
                Let's talk
                <TbArrowRight aria-hidden="true" />
              </button>
              <a
                className="landing-mobile-btn landing-mobile-btn--ghost"
                href={config.contact.resume}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("resume_download", { from: "hero" })}
              >
                Resume
              </a>
            </div>
            <div className="landing-mobile-social">
              <a href={config.contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <FaGithub />
              </a>
              <a href={config.contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <FaLinkedinIn />
              </a>
              <a href={`mailto:${config.contact.email}`} aria-label="Email">
                <MdMailOutline />
              </a>
            </div>
          </div>
          <a className="landing-mobile-scroll" href="#about" aria-label="Scroll to About">
            <TbChevronDown aria-hidden="true" />
          </a>
        </div>
        {children}
      </div>
    </>
  );
};

export default Landing;
