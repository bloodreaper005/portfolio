import { forwardRef, useImperativeHandle, useRef } from "react";
import { hero } from "../data";

export type SignalApi = { update: (vis: number, t: number) => void };

// Indian Railways four-aspect colour-light signal, lamps top to bottom: Y, G, Y, R.
const LAMPS = [
  { cy: 88, color: "#ffc23a" },
  { cy: 160, color: "#3fe08a" },
  { cy: 232, color: "#ffc23a" },
  { cy: 304, color: "#ff4b38" },
];
// Which lamps are lit for each step: red, single yellow, double yellow, green.
const ASPECTS = [[3], [2], [0, 2], [1]];
const WORD_COLORS = ["#e2402f", "#e39a00", "#e39a00", "#1fb866"];

export const Signal = forwardRef<SignalApi>(function Signal(_, ref) {
  const root = useRef<HTMLDivElement>(null);
  const lamps = useRef<(SVGGElement | null)[]>([]);
  const words = useRef<(HTMLDivElement | null)[]>([]);
  const cur = useRef(-1);

  useImperativeHandle(
    ref,
    () => ({
      update(vis, t) {
        const el = root.current;
        if (!el) return;
        el.style.setProperty("--vis", vis.toFixed(3));
        el.style.visibility = vis < 0.01 ? "hidden" : "visible";
        const a = Math.min(3, Math.floor(t * 4));
        if (a !== cur.current) {
          cur.current = a;
          lamps.current.forEach((g, i) => g?.classList.toggle("on", ASPECTS[a].includes(i)));
          words.current.forEach((w, i) => {
            w?.classList.toggle("on", i === a);
            w?.setAttribute("aria-hidden", i === a ? "false" : "true");
          });
        }
      },
    }),
    [],
  );

  return (
    <div className="sg" ref={root}>
      <div className="sg-words">
        {hero.signal.map((s, i) => (
          <div
            key={s.word}
            className="sg-word"
            ref={(el) => {
              words.current[i] = el;
            }}
            style={{ ["--c" as string]: WORD_COLORS[i] }}
          >
            <span className="sg-big">{s.word}</span>
            <span className="mono sg-note">{s.note}</span>
          </div>
        ))}
      </div>
      <svg className="sg-svg" viewBox="0 0 220 760" aria-hidden="true">
        <defs>
          <filter id="sg-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <linearGradient id="sg-post" x1="0" x2="1">
            <stop offset="0" stopColor="#3b414b" />
            <stop offset="0.35" stopColor="#6f7782" />
            <stop offset="1" stopColor="#2c3138" />
          </linearGradient>
        </defs>
        <rect x="98" y="330" width="24" height="440" fill="url(#sg-post)" />
        <rect x="70" y="352" width="80" height="6" rx="2" fill="#2c3138" />
        <rect x="46" y="40" width="128" height="310" rx="20" fill="#111317" stroke="#2b2e35" strokeWidth="3" />
        <rect x="56" y="50" width="108" height="290" rx="14" fill="none" stroke="#1c1f24" strokeWidth="2" />
        {LAMPS.map((l, i) => (
          <g
            key={i}
            className="sg-lamp"
            ref={(el) => {
              lamps.current[i] = el;
            }}
            style={{ ["--lc" as string]: l.color }}
          >
            <circle className="glow" cx="110" cy={l.cy} r="40" filter="url(#sg-glow)" />
            <circle className="lens" cx="110" cy={l.cy} r="23" />
            <circle className="shine" cx="102" cy={l.cy - 8} r="6" />
            <path d={`M78 ${l.cy - 12} Q110 ${l.cy - 48} 142 ${l.cy - 12}`} fill="none" stroke="#08090b" strokeWidth="9" strokeLinecap="round" />
          </g>
        ))}
        <rect x="82" y="378" width="56" height="56" rx="4" fill="#f1efe9" stroke="#1d2026" strokeWidth="3" />
        <text x="110" y="420" textAnchor="middle" fontFamily="var(--gothic)" fontWeight="900" fontSize="38" fill="#121316">
          A
        </text>
      </svg>
    </div>
  );
});
