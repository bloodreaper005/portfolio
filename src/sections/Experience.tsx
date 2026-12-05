import { useEffect, useRef, useState, type RefObject } from "react";
import { StationSign } from "../components/StationSign";
import { experiences, education } from "../data";

type Row = { year: string; jp: string; en: string; title: string; role: string; when: string; note: string; summary: string; tags: string[] };

const JP: Record<string, string> = {
  "ARMOR Lab, UC San Diego": "研究室",
  "Racing Upshots": "医療機器",
  "Air India": "航空整備",
  "Team Vaayushastra": "航空設計",
  "CRCE Formula Racing": "レース",
};
const EN: Record<string, string> = {
  "ARMOR Lab, UC San Diego": "ARMOR LAB",
  "Racing Upshots": "RACING UPSHOTS",
  "Air India": "AIR INDIA",
  "Team Vaayushastra": "VAAYUSHASTRA",
  "CRCE Formula Racing": "FORMULA RACING",
};

const yearOf = (s: string) => (s.match(/\d{4}/) ?? [""])[0];

const ROWS: Row[] = [
  ...experiences.map((e) => ({
    year: yearOf(e.year), jp: JP[e.title] ?? "経歴", en: EN[e.title] ?? e.title.toUpperCase(),
    title: e.title, role: e.role, when: e.year, note: e.short, summary: e.summary, tags: e.tags,
  })),
  ...education.map((e) => ({
    year: yearOf(e.period), jp: e.school.startsWith("UC") ? "大学院" : "大学", en: e.school.toUpperCase(),
    title: e.school, role: e.degree, when: e.period, note: `${e.degree}. ${e.location}.`, summary: "", tags: [],
  })),
].sort((a, b) => Number(b.year) - Number(a.year));

const KATA = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン";
const LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Split-flap: every [data-flap] cell spins through characters, then settles, left to right. */
function useFlap(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const cells = [...root.querySelectorAll<HTMLElement>("[data-flap]")];
    const finals = cells.map((c) => c.textContent ?? "");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver((list) => {
      if (!list.some((e) => e.isIntersecting)) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now: number) => {
        let busy = false;
        cells.forEach((c, i) => {
          const fin = finals[i];
          const start = t0 + Number(c.dataset.flap) * 90;
          const done = Math.floor((now - start) / 38);
          if (done >= fin.length) {
            if (c.textContent !== fin) c.textContent = fin;
            return;
          }
          busy = true;
          let out = "";
          for (let k = 0; k < fin.length; k++) {
            const ch = fin[k];
            if (k < done || ch === " ") out += ch;
            else {
              const pool = /[぀-ヿ一-鿿]/.test(ch) ? KATA : LATIN;
              out += pool[(Math.random() * pool.length) | 0];
            }
          }
          c.textContent = out;
        });
        if (busy) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.25 });
    io.observe(root);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      cells.forEach((c, i) => (c.textContent = finals[i]));
    };
  }, [ref]);
}

/** 経歴 — how I got here, as a departure board. Click a departure to open it. */
export function Experience() {
  const boardRef = useRef<HTMLOListElement>(null);
  const [open, setOpen] = useState(-1);
  useFlap(boardRef);

  return (
    <section id="experience" className="tt">
      <StationSign id="experience" />
      <div className="tt__intro">
        <p className="tt__lede">How I got here, in {ROWS.length} departures.</p>
        <p className="tt__hint">Click a departure to open it.</p>
      </div>

      <div className="tt__head" aria-hidden="true">
        <span><b lang="ja">時刻</b> Year</span>
        <span><b lang="ja">行先</b> Destination</span>
        <span><b lang="ja">番線</b> Track</span>
        <span><b lang="ja">備考</b> Notes</span>
      </div>
      <ol ref={boardRef} className="tt__board">
        {ROWS.map((r, i) => (
          <li key={i} className={open === i ? "is-open" : ""}>
            <button
              className={`tt__row ${open === i ? "is-on" : ""}`}
              onClick={() => setOpen(open === i ? -1 : i)}
              aria-expanded={open === i}
            >
              <span className="tt__time" data-flap={i}>{r.year}</span>
              <span className="tt__dest">
                <span className="tt__jp" lang="ja" data-flap={i}>{r.jp}</span>
                <span className="tt__en" data-flap={i}>{r.en}</span>
              </span>
              <span className="tt__track" data-flap={i}>{i + 1}</span>
              <span className="tt__note">{r.note}</span>
              <span className="tt__ride" aria-hidden="true">{open === i ? "Close ↑" : "Open ↓"}</span>
            </button>
            <div className="tt__more" hidden={open !== i}>
              <p className="tt__role"><b>{r.title}</b> · {r.role} · {r.when}</p>
              {r.summary && <p className="tt__sum">{r.summary}</p>}
              {r.tags.length > 0 && <p className="tt__tags">{r.tags.join(" · ")}</p>}
            </div>
          </li>
        ))}
      </ol>
      <p className="tt__spec">
        5+ years engineering · 5th in the world at SAE AeroDesign · 15+ projects shipped · 30+ engineers led
      </p>
    </section>
  );
}
