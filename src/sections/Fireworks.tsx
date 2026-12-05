import { useEffect, useRef, type PointerEvent } from "react";
import { skillCategories } from "../data";
import { createFireworks } from "../lib/fireworks";
import { reducedMotion } from "../lib/color";
import { StationBoard } from "../components/StationBoard";
import { neighbours, station } from "../stations";

// Interleave the categories so consecutive rockets show different kinds of skills.
const ALL = Array.from({ length: Math.max(...skillCategories.map((c) => c.skills.length)) }, (_, i) =>
  skillCategories.map((c) => c.skills[i]).filter(Boolean),
).flat();
const OPENERS = 3;

/** Skills as fireworks: every rocket bursts into one of them. */
export function Fireworks() {
  const st = station("skills");
  const { prev, next } = neighbours("skills");
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fx = useRef<ReturnType<typeof createFireworks> | null>(null);
  const idx = useRef(OPENERS);

  useEffect(() => {
    const host = stage.current;
    const cv = canvas.current;
    if (!host || !cv) return;
    const f = createFireworks(cv, host, `"Zen Kaku Gothic New", "Helvetica Neue", Arial, sans-serif`);
    fx.current = f;
    f.resize();
    const ro = new ResizeObserver(() => f.resize());
    ro.observe(host);
    let shown = false;
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || shown || reducedMotion()) return;
        shown = true;
        const { W, H } = f.size();
        ALL.slice(0, OPENERS).forEach((w, i) =>
          timers.push(window.setTimeout(() => f.launch(W * (0.28 + 0.22 * i), H * (0.22 + (i % 2) * 0.1), w), 300 + i * 1300)),
        );
      },
      { threshold: 0.45 },
    );
    io.observe(host);
    return () => {
      ro.disconnect();
      io.disconnect();
      timers.forEach(clearTimeout);
      f.stop();
    };
  }, []);

  const nextWord = () => ALL[idx.current++ % ALL.length];

  const onStage = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    const r = e.currentTarget.getBoundingClientRect();
    fx.current?.launch(e.clientX - r.left, e.clientY - r.top, nextWord());
  };

  const light = (word: string, el: HTMLElement) => {
    const host = stage.current;
    if (!host) return;
    const r = host.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    fx.current?.launchAbove(b.left + b.width / 2 - r.left, word);
  };

  return (
    <section className="st st-fw" id="skills" data-station="skills">
      <StationBoard st={st} prev={prev} next={next} />
      <div className="fw" ref={stage} onPointerDown={onStage}>
        <canvas className="fw-canvas" ref={canvas} aria-hidden="true" />
        <p className="mono fw-hint">Click anywhere to light one</p>
        <div className="fw-skills">
          {skillCategories.map((c) => (
            <div key={c.title} className="fw-cat">
              <h3 className="mono">{c.title}</h3>
              <ul>
                {c.skills.map((s) => (
                  <li key={s}>
                    <button type="button" onClick={(e) => light(s, e.currentTarget)}>
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
