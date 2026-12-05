import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { projects } from "../data";
import { pad2 } from "../lib/color";
import { StationBoard } from "../components/StationBoard";
import { neighbours, station } from "../stations";

type Project = (typeof projects)[number];

/** A project printed as a suburban rail ticket. */
export function Ticket({ p, i }: { p: Project; i: number }) {
  return (
    <article className="tkt" key={p.slug}>
      <div className="tkt-body">
        <div className="tkt-top mono">
          <span>
            <span className="hide-s">The Sanat line · </span>Project ticket
          </span>
          <span>No. {String(i + 1).padStart(4, "0")}</span>
        </div>
        <span className="deva tkt-deva" aria-hidden="true" lang="mr">
          प्रकल्प
        </span>
        <h3 className="tkt-title">{p.title}</h3>
        <dl className="tkt-fields">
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
        <p className="tkt-sum">{p.summary}</p>
        <p className="mono tkt-tags">{p.tags.join(" · ")}</p>
        {i === 0 && (
          <span className="tkt-stamp" aria-hidden="true">
            Featured
          </span>
        )}
      </div>
      <div className="tkt-stub">
        <span className="tkt-no">{pad2(i + 1)}</span>
        <Link to={`/project/${p.slug}`} className="tkt-go">
          Open <span aria-hidden="true">→</span>
          <span className="sr-only"> {p.title}</span>
        </Link>
      </div>
    </article>
  );
}

export function Tickets() {
  const st = station("projects");
  const { prev, next } = neighbours("projects");
  const [sel, setSel] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const p = projects[sel];

  const pick = (clientX: number) => {
    const el = strip.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    setSel(Math.round(f * (projects.length - 1)));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    pick(e.clientX);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) pick(e.clientX);
  };
  const onUp = () => {
    dragging.current = false;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") setSel((s) => Math.min(projects.length - 1, s + 1));
    if (e.key === "ArrowLeft") setSel((s) => Math.max(0, s - 1));
  };

  return (
    <section className="st st-tix" id="projects" data-station="projects">
      <StationBoard st={st} prev={prev} next={next} />
      <div className="tix">
        <div className="tix-main">
          <div className="tix-card" aria-live="polite">
            <Ticket p={p} i={sel} key={p.slug} />
          </div>
          <aside className="tix-side">
            <p className="tix-intro">Six projects, from robot arms to federated learning. Pick a stop on the line below to print its ticket.</p>
            <Link to={`/project/${p.slug}`} className="tix-open">
              Open the full project <span aria-hidden="true">→</span>
            </Link>
            <p className="mono tix-count">
              {pad2(sel + 1)} / {pad2(projects.length)} · {p.category}
            </p>
          </aside>
        </div>

        <div className="tix-line">
          <p className="mono tix-drag">Drag along the line</p>
          <div className="tix-strip" ref={strip} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey} style={{ ["--sel" as string]: sel / (projects.length - 1) }}>
            <span className="tix-rail" aria-hidden="true">
              <i />
            </span>
            <span className="tix-train" aria-hidden="true" />
            <ol>
              {projects.map((q, i) => (
                <li key={q.slug} style={{ left: `${(i / (projects.length - 1)) * 100}%` }}>
                  <button type="button" className={i === sel ? "on" : ""} aria-pressed={i === sel} onClick={() => setSel(i)}>
                    <span className="dot" aria-hidden="true" />
                    <span className="name">{q.stop}</span>
                    <span className="mono yr">{q.year.match(/\d{4}/g)?.slice(-1)[0]}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
