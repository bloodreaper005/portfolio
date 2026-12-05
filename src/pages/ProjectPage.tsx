import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { engine } from "../lib/engine";
import { pad2 } from "../lib/color";
import { profile, projects } from "../data";
import { PROJECT_LOOK } from "../stations";
import "./project.css";

/** One project, on its own platform. */
export function ProjectPage() {
  const { slug } = useParams();
  const i = projects.findIndex((p) => p.slug === slug);

  useEffect(() => {
    engine.setFixed(PROJECT_LOOK);
    window.scrollTo(0, 0);
    return () => engine.setFixed(null);
  }, [slug]);

  if (i < 0) return <Navigate to="/" replace />;
  const p = projects[i];
  const n = projects.length;
  const prev = projects[(i - 1 + n) % n];
  const next = projects[(i + 1) % n];
  const paras = (p.longDescription ?? "").split("\n").filter(Boolean);

  return (
    <main className="pp">
      <header className="pp-head">
        <Link to="/#projects" className="mono pp-back">
          ← All projects
        </Link>
        <p className="mono pp-no">
          S03 · Project {pad2(i + 1)} of {pad2(n)}
        </p>
        <span className="deva pp-deva" aria-hidden="true" lang="mr">
          प्रकल्प
        </span>
        <h1 className="pp-title">{p.title}</h1>
        <dl className="pp-fields">
          <div>
            <dt className="mono">Valid</dt>
            <dd>{p.year}</dd>
          </div>
          <div>
            <dt className="mono">Class</dt>
            <dd>{p.category}</dd>
          </div>
          <div>
            <dt className="mono">Via</dt>
            <dd>{p.tags.slice(0, 3).join(" · ")}</dd>
          </div>
        </dl>
      </header>

      <nav className="band" aria-label="More projects">
        <Link to={`/project/${prev.slug}`}>
          <span className="arr arr-l">←</span>
          <b>{prev.stop}</b>
        </Link>
        <Link to={`/project/${next.slug}`}>
          <span className="hide-s">Next:</span>
          <b>{next.stop}</b>
          <span className="arr arr-r">→</span>
        </Link>
      </nav>

      <article className="pp-body">
        <p className="pp-lede">{p.summary}</p>
        {paras.map((t, k) => (
          <p key={k}>{t}</p>
        ))}
        <ul className="pp-tags">
          {p.tags.map((t) => (
            <li key={t} className="mono">
              {t}
            </li>
          ))}
        </ul>
        {p.photos && p.photos.length > 0 && (
          <div className="pp-photos">
            {p.photos.map((src, k) => (
              <figure key={src}>
                <img src={src} alt={`${p.title}, image ${k + 1}`} loading="lazy" />
                <figcaption className="mono">Frame {pad2(k + 1)}</figcaption>
              </figure>
            ))}
          </div>
        )}
        <div className="pp-end">
          <Link to="/#projects" className="pp-cta">
            ← Back to all projects
          </Link>
          <a className="pp-cta pp-cta-y" href={`mailto:${profile.email}`}>
            Talk to me about this
          </a>
        </div>
      </article>

      <footer className="foot mono">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>The Sanat line · Projects</span>
      </footer>
    </main>
  );
}
