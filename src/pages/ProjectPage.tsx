import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { PROJECT_JP, profile, projects } from "../data";

/** A project, laid out like one of the line's station signs. */
export default function ProjectPage() {
  const { slug } = useParams();
  const i = projects.findIndex((p) => p.slug === slug);
  const p = projects[i];

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = p ? `${p.title} · Sanat Pednekar` : "Sanat Pednekar";
    return () => void (document.title = "Sanat Pednekar · Mechanical engineer");
  }, [p]);

  if (!p) {
    return (
      <main className="pp pp--missing">
        <p className="label">No such stop</p>
        <Link className="pc__dl" to="/#projects">Back to all projects <span aria-hidden="true">→</span></Link>
      </main>
    );
  }
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];

  return (
    <main className="pp">
      <header className="pp__top">
        <Link to="/#projects" className="pp__back">← All projects</Link>
        <span className="label">Project {String(i + 1).padStart(2, "0")} of {String(projects.length).padStart(2, "0")}</span>
      </header>

      <div className="sign sign--left">
        <div className="sign__head">
          <p className="sign__no"><span>P{String(i + 1).padStart(2, "0")}</span><span>{p.year}</span></p>
          <p className="sign__kana">{p.category}</p>
          <h1 className="sign__name">
            <span className="sign__kanji pp__kanji" lang="ja">{PROJECT_JP[p.slug]}</span>
            <span className="sign__roman">{p.title}</span>
          </h1>
        </div>
        <nav className="sign__band" aria-label="More projects">
          <Link className="sign__prev" to={`/project/${prev.slug}`}>
            <span className="sign__arrow" aria-hidden="true">←</span>
            <span lang="ja">{PROJECT_JP[prev.slug]}</span>
            <span className="sign__bandEn">{prev.stop}</span>
          </Link>
          <Link className="sign__next" to={`/project/${next.slug}`}>
            <span className="sign__bandEn">{next.stop}</span>
            <span lang="ja">{PROJECT_JP[next.slug]}</span>
            <span className="sign__arrow" aria-hidden="true">→</span>
          </Link>
        </nav>
      </div>

      <div className="pp__body">
        <figure className="pp__photo">
          <img src={p.photos[0]} alt="" />
        </figure>
        <div className="pp__text">
          <p className="pp__lede">{p.summary}</p>
          <p className="pp__long">{p.longDescription}</p>
          <p className="pc__tags">{p.tags.join(" · ")}</p>
          <a className="pc__dl" href={`mailto:${profile.email}?subject=${encodeURIComponent(p.title)}`}>
            Talk to me about this <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
      {p.photos.length > 1 && (
        <div className="pp__more">
          {p.photos.slice(1).map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
        </div>
      )}
      <footer className="pp__foot">
        <span>Sanat Pednekar · mechanical engineer</span>
        <Link to="/#projects">The Sanat line · Projects</Link>
      </footer>
    </main>
  );
}
