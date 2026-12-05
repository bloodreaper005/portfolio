import { useState } from "react";
import { experiences, stats } from "../data";
import { StationBoard } from "../components/StationBoard";
import { neighbours, station } from "../stations";

const yearOf = (s: string) => s.match(/\d{4}/)?.[0] ?? "";
const rangeOf = (s: string) => s.replace(/\s*–\s*/g, " → ").replace(/Present/i, "Now").toUpperCase();

/** Experience as a departures board. */
export function Departures() {
  const st = station("experience");
  const { prev, next } = neighbours("experience");
  const [open, setOpen] = useState<number | null>(0);
  const ticker = [
    ...stats.map((s) => `${s.value}${s.suffix} ${s.label}`),
    "SAE AeroDesign 2022",
    "FAA Part 33 · DGCA",
  ].join("  ✦  ");

  return (
    <section className="st st-dep" id="experience" data-station="experience">
      <StationBoard st={st} prev={prev} next={next} />
      <div className="dep">
        <div className="dep-head">
          <h3 className="dep-h">How I got here, in five departures.</h3>
          <p className="mono dep-hint">Click a departure to open it.</p>
        </div>

        <div className="dep-board">
          <div className="dep-cols mono" aria-hidden="true">
            <span>Departs</span>
            <span>Destination</span>
            <span>Pf</span>
            <span>Notes</span>
            <span />
          </div>
          <ol className="dep-list">
            {experiences.map((e, i) => {
              const isOpen = open === i;
              const now = /present/i.test(e.year);
              return (
                <li key={e.title} className={`dep-row${isOpen ? " is-open" : ""}`}>
                  <button type="button" className="dep-btn" aria-expanded={isOpen} aria-controls={`dep-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                    <span className="dep-time">
                      <span className="led dep-year">{yearOf(e.year)}</span>
                      <span className="mono dep-range">{rangeOf(e.year)}</span>
                    </span>
                    <span className="dep-dest">
                      <span className="dep-co">{e.title}</span>
                      <span className="mono dep-role">{e.role}</span>
                    </span>
                    <span className="led dep-pf" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="dep-note">
                      {now && <em className="led dep-now">Now boarding</em>}
                      {e.short}
                    </span>
                    <span className="dep-x" aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  <div id={`dep-${i}`} className="dep-more" inert={!isOpen}>
                    <div>
                      <p>{e.summary}</p>
                      <ul className="dep-tags">
                        {e.tags.map((t) => (
                          <li key={t} className="mono">
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="dep-ticker" aria-label={ticker}>
            <div className="dep-marq" aria-hidden="true">
              <span className="led">{ticker}  ✦  </span>
              <span className="led">{ticker}  ✦  </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
