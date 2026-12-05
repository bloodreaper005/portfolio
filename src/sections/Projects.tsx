import { useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { Link } from "react-router-dom";
import { StationSign } from "../components/StationSign";
import { PROJECT_JP, projects } from "../data";
import { cssVars } from "../lib/scroll";


/** 作品 — six projects, each one a postcard. Drag along the line to pick one. */
export function Projects() {
  const [i, setI] = useState(0);
  const p = projects[i];
  const n = projects.length;

  const pick = (e: RPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = Math.min(0.9999, Math.max(0, (e.clientX - r.left) / r.width));
    setI(Math.floor(k * n));
  };
  const key = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    setI((v) => Math.min(n - 1, Math.max(0, v + d)));
  };

  return (
    <section id="projects" className="pc">
      <StationSign id="projects" />
      <div className="pc__grid">
        <figure className="pc__card" aria-label={`${p.title}, ${p.year}`}>
          <img className="pc__photo" src={p.photos[0]} alt="" />
          <p className="pc__greet" lang="ja">{PROJECT_JP[p.slug]}</p>
          <p className="pc__date">{(p.year.match(/\d{4}/g) ?? []).slice(-1)[0]}</p>
          <p className="pc__cap">{p.title} · {p.category}</p>
          <span className="pc__stamp" aria-hidden="true">
            <b lang="ja">作</b>
            <span>No.{String(i + 1).padStart(2, "0")}</span>
          </span>
        </figure>

        <div className="pc__side">
          <p className="pc__how pc__how--top">{p.category} · {p.year}</p>
          <p className="pc__lede">{p.title}</p>
          <p className="pc__sum">{p.summary}</p>
          <p className="pc__tags">{p.tags.join(" · ")}</p>
          <Link className="pc__dl" to={`/project/${p.slug}`}>
            Open the full project <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <div className="pc__film">
        <p className="pc__filmlabel">
          <span>Drag along the line</span>
          <span className="pc__time">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
        </p>
        <div
          className="pc__strip"
          role="slider"
          tabIndex={0}
          aria-label="Project"
          aria-valuemin={1}
          aria-valuemax={n}
          aria-valuenow={i + 1}
          aria-valuetext={p.title}
          onKeyDown={key}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
          onPointerMove={(e) => e.buttons && pick(e)}
          style={cssVars({ "--k": (i + 0.5) / n })}
        >
          {projects.map((q, j) => (
            <span key={q.slug} className={`pc__thumb ${j === i ? "is-on" : ""}`}>
              <img src={q.photos[0]} alt="" loading="lazy" draggable={false} />
              <span>{q.stop}</span>
            </span>
          ))}
          <span className="pc__head" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
