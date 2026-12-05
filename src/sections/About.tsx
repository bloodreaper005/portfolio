import { useEffect, useRef } from "react";
import { engine } from "../lib/engine";
import { reducedMotion, smooth } from "../lib/color";
import { about, aboutLast, aboutLines, education, stats } from "../data";
import { StationBoard } from "../components/StationBoard";
import { neighbours, station } from "../stations";

export function About() {
  const st = station("about");
  const { prev, next } = neighbours("about");
  const lines = useRef<HTMLDivElement>(null);

  // Lines light up one at a time as they cross the middle of the screen.
  useEffect(() => {
    if (reducedMotion()) return;
    return engine.onFrame((f) => {
      const box = lines.current;
      if (!box) return;
      const r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > f.vh) return;
      for (const el of box.children) {
        const t = (el as HTMLElement).getBoundingClientRect().top;
        const o = smooth(f.vh * 0.86, f.vh * 0.56, t);
        (el as HTMLElement).style.opacity = (0.14 + 0.86 * o).toFixed(3);
      }
    });
  }, []);

  return (
    <section className="st st-about" id="about" data-station="about">
      <StationBoard st={st} prev={{ ...prev, name: "Start" }} next={next} />
      <div className="ab">
        <div className="ab-lines" ref={lines}>
          {aboutLines.map((l) => (
            <p key={l} className="ab-line">
              {l}
            </p>
          ))}
          <p className="ab-last">{aboutLast}</p>
        </div>

        <div className="ab-grid">
          <div className="ab-copy">
            <p className="mono ab-label">The short version</p>
            {about.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <dl className="ab-stats">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="mono">{s.label}</dt>
                <dd>
                  {s.value}
                  {s.suffix && <sup>{s.suffix}</sup>}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="mono ab-foot">
          {education.map((e) => `${e.degree.split(",")[0]} · ${e.school}`).join("   ·   ")}
        </p>
      </div>
    </section>
  );
}
