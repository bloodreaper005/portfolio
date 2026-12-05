import { useEffect, useRef } from "react";
import { engine } from "../lib/engine";
import { clamp } from "../lib/color";
import { education, profile } from "../data";
import { StationBoard } from "../components/StationBoard";
import { neighbours, station } from "../stations";

const ugrad = education.find((e) => e.city === "Mumbai")!;
const grad = education.find((e) => e.city === "La Jolla")!;

const STOPS = [
  { city: ugrad.city, deva: ugrad.deva, when: ugrad.period, what: ugrad.degree.split(",")[0], more: `${ugrad.degree.split(",").slice(1).join(",").trim()} · ${ugrad.school}` },
  { city: grad.city, deva: grad.deva, when: grad.period, what: grad.degree, more: grad.school },
  { city: "San Francisco", deva: "सॅन फ्रान्सिस्को", when: "Now", what: "Next line: yours?", more: profile.lookingFor },
];

/** Education drawn as a line map: Mumbai → La Jolla → San Francisco. */
export function Route() {
  const st = station("education");
  const { prev, next } = neighbours("education");
  const map = useRef<HTMLDivElement>(null);
  const lit = useRef(-1);

  useEffect(
    () =>
      engine.onFrame((f) => {
        const el = map.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > f.vh + 100) return;
        const prog = clamp((f.vh * 0.78 - r.top) / (f.vh * 0.62));
        el.style.setProperty("--prog", prog.toFixed(4));
        const n = prog >= 0.999 ? 2 : prog >= 0.5 ? 1 : prog > 0.02 ? 0 : -1;
        if (n !== lit.current) {
          lit.current = n;
          el.querySelectorAll(".rt-stop").forEach((s, i) => s.classList.toggle("lit", i <= n));
        }
      }),
    [],
  );

  return (
    <section className="st st-rt" id="education" data-station="education">
      <StationBoard st={st} prev={prev} next={next} />
      <div className="rt">
        <p className="rt-intro">Two degrees, three cities, one line.</p>
        <div className="rt-map" ref={map}>
          <div className="rt-line" aria-hidden="true">
            <i />
            <b />
          </div>
          <ol>
            {STOPS.map((s) => (
              <li key={s.city} className="rt-stop">
                <span className="rt-dot" aria-hidden="true" />
                <span className="deva rt-deva" aria-hidden="true" lang="mr">
                  {s.deva}
                </span>
                <h3 className="rt-city">{s.city}</h3>
                <p className="mono rt-when">{s.when}</p>
                <p className="rt-what">{s.what}</p>
                <p className="rt-more">{s.more}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
