import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  CASE_STUDIES,
  caseStudyBySlug,
  caseStudyPath,
} from "../../shared/caseStudies";
import { config } from "../config";
import { trackEvent } from "../inference/analytics";
import "../inference/Inference.css";
import "./CaseStudy.css";

/**
 * A project written up as a model card: the format the people hiring for
 * CV / VLM roles already read every week on Hugging Face.
 */
const CaseStudy = () => {
  const { slug } = useParams();
  const study = caseStudyBySlug(slug);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.querySelector(".cs-page")?.scrollTo({ top: 0 });
    if (study) trackEvent("case_study_view", { slug: study.slug });
  }, [study]);

  if (!study) return <Navigate to="/myworks" replace />;

  const index = CASE_STUDIES.indexOf(study);
  const next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];

  return (
    <div className="cs-page">
      <article className="cs-card">
        <nav className="cs-nav" aria-label="Breadcrumb">
          <Link to="/" data-cursor="disable">
            ~
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/myworks" data-cursor="disable">
            work
          </Link>
          <span aria-hidden="true">/</span>
          <span className="cs-nav-here">{study.slug}</span>
        </nav>

        <header className="cs-header">
          <p className="cs-kicker">
            <span className="cs-kicker-dot" aria-hidden="true" />
            model card · {String(index + 1).padStart(2, "0")} /{" "}
            {String(CASE_STUDIES.length).padStart(2, "0")}
          </p>
          <h1>{study.title}</h1>
          <p className="cs-tagline">{study.tagline}</p>
          <ul className="cs-tags" aria-label="Stack">
            {study.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </header>

        <dl className="cs-meta">
          <div>
            <dt>task</dt>
            <dd>{study.task}</dd>
          </div>
          <div>
            <dt>role</dt>
            <dd>{study.role}</dd>
          </div>
          <div>
            <dt>status</dt>
            <dd>{study.status}</dd>
          </div>
          <div>
            <dt>author</dt>
            <dd>{config.developer.fullName}</dd>
          </div>
        </dl>

        <section className="cs-headline" aria-label="Headline results">
          {study.headline.map((metric) => (
            <div className="cs-metric" key={metric.label}>
              <i className="det-corner tl" aria-hidden="true" />
              <i className="det-corner br" aria-hidden="true" />
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </section>

        <section className="cs-section">
          <h2>
            <span>##</span> Overview
          </h2>
          {study.overview.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </section>

        <section className="cs-section">
          <h2>
            <span>##</span> Architecture
          </h2>
          <ol className="cs-arch">
            {study.architecture.map((stage, i) => (
              <li key={stage}>
                <span className="cs-arch-id">{String(i + 1).padStart(2, "0")}</span>
                {stage}
              </li>
            ))}
          </ol>
          <p className="cs-muted">{study.architectureNote}</p>
        </section>

        <div className="cs-two">
          <section className="cs-section">
            <h2>
              <span>##</span> Intended use
            </h2>
            <ul className="cs-list cs-list-ok">
              {study.intendedUse.use.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>Out of scope</h3>
            <ul className="cs-list cs-list-no">
              {study.intendedUse.notFor.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="cs-section">
            <h2>
              <span>##</span> Data
            </h2>
            <ul className="cs-list">
              {study.data.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="cs-section">
          <h2>
            <span>##</span> Training &amp; procedure
          </h2>
          <ul className="cs-list">
            {study.training.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="cs-section">
          <h2>
            <span>##</span> Evaluation
          </h2>
          <div className="cs-table-wrap">
            <table className="cs-table">
              <thead>
                <tr>
                  {study.evaluation.columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {study.evaluation.rows.map((row) => (
                  <tr key={row.join("|")}>
                    {row.map((cell, i) =>
                      i === 0 ? (
                        <th key={i} scope="row">
                          {cell}
                        </th>
                      ) : (
                        <td key={i}>{cell}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {study.evaluation.note && <p className="cs-muted">{study.evaluation.note}</p>}
        </section>

        <section className="cs-section">
          <h2>
            <span>##</span> Limitations · what I'd change
          </h2>
          <ul className="cs-list cs-list-next">
            {study.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <footer className="cs-footer">
          <Link to={caseStudyPath(next.slug)} className="cs-next" data-cursor="disable">
            <span>next card</span>
            {next.title} →
          </Link>
          <div className="cs-footer-links">
            <Link to="/myworks" data-cursor="disable">
              All work
            </Link>
            <a
              href={config.contact.resume}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("resume_download", { from: `case:${study.slug}` })}
            >
              Resume
            </a>
            <a href={`mailto:${config.contact.email}`}>Email</a>
          </div>
        </footer>
      </article>
    </div>
  );
};

export default CaseStudy;
