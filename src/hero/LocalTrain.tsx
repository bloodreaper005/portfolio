import { forwardRef, useImperativeHandle, useRef } from "react";
import { clamp, lerp } from "../lib/color";

export type TrainApi = { update: (vis: number, t: number, v: number, vw: number) => void };

const COACHES = 4;
const CW = 1000;

/** One coach of a Mumbai suburban EMU: barred windows, open doorways, maroon skirt. */
function Coach({ i }: { i: number }) {
  const x0 = i * CW;
  const cab = i === 0;
  const doors = [118, 465, 812];
  const windows = cab ? [212, 300, 382, 552, 640, 728, 900] : [26, 212, 300, 382, 552, 640, 728, 900];
  return (
    <g transform={`translate(${x0} 0)`}>
      {/* roof + body */}
      <rect x="18" y="26" width="964" height="30" rx="14" fill="#c4c1ba" />
      {[150, 330, 670, 850].map((rx) => (
        <rect key={rx} x={rx} y="16" width="70" height="14" rx="5" fill="#b0ada6" />
      ))}
      <rect x="10" y="42" width="980" height="200" rx="18" fill="#ece8df" />
      <rect x="10" y="188" width="980" height="7" fill="#e3ad33" />
      <path d="M10 195 H990 V224 Q990 242 972 242 H28 Q10 242 10 224 Z" fill="#6c2a3a" />
      <rect x="10" y="60" width="980" height="3" fill="#d9d4c9" />
      {/* windows with horizontal bars */}
      {windows.map((wx) => (
        <g key={wx}>
          <rect x={wx} y="78" width="66" height="74" rx="7" style={{ fill: "var(--win, #1a2030)" }} />
          <rect x={wx + 4} y="82" width="20" height="66" rx="4" fill="#2c3550" className="lt-glare" />
          {[96, 112, 128].map((by) => (
            <rect key={by} x={wx} y={by} width="66" height="3.5" fill="#b4bac2" />
          ))}
        </g>
      ))}
      {/* open doorways with a steel pole */}
      {doors.map((dx) => (
        <g key={dx}>
          <rect x={dx} y="64" width="74" height="178" fill="#10141c" />
          <rect x={dx + 6} y="70" width="20" height="150" fill="#1d2433" opacity="0.8" />
          <rect x={dx + 35} y="70" width="4.5" height="168" rx="2" fill="#cfd4da" />
          <rect x={dx - 4} y="62" width="82" height="5" fill="#d0ccc3" />
        </g>
      ))}
      <text x="634" y="226" textAnchor="middle" fontFamily="var(--mono)" fontSize="17" letterSpacing="3" fill="#f2ede3">
        {`${4120 + i * 7} A`}
      </text>
      {/* underframe + bogies */}
      <rect x="40" y="242" width="920" height="10" fill="#26282d" />
      {[150, 690].map((bx) => (
        <g key={bx}>
          <rect x={bx} y="246" width="160" height="22" rx="5" fill="#1b1d22" />
          <circle cx={bx + 34} cy="270" r="16" fill="#2b2d33" />
          <circle cx={bx + 126} cy="270" r="16" fill="#2b2d33" />
          <circle cx={bx + 34} cy="270" r="5" fill="#55595f" />
          <circle cx={bx + 126} cy="270" r="5" fill="#55595f" />
        </g>
      ))}
      {/* gangway to the next coach */}
      {i < COACHES - 1 && <rect x="988" y="74" width="24" height="150" fill="#24272d" />}
      {/* pantograph on the motor coach */}
      {i === 1 && (
        <g stroke="#3a3d44" strokeWidth="4" fill="none" strokeLinejoin="round">
          <path d="M420 27 L470 -14 L520 27" />
          <path d="M440 -14 L500 -14" strokeWidth="6" />
          <path d="M470 -14 L470 -30" strokeWidth="3" />
          <path d="M432 -30 L508 -30" strokeWidth="5" />
        </g>
      )}
      {/* driver's cab at the front */}
      {cab && (
        <g>
          <rect x="16" y="70" width="86" height="88" rx="10" style={{ fill: "var(--win, #1a2030)" }} />
          <path d="M22 76 L60 76 L30 150 L22 150 Z" fill="#3b4664" opacity="0.6" />
          <rect x="22" y="48" width="74" height="16" rx="3" fill="#0d0e11" />
          <text x="59" y="61" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="#ffb547">
            F 12
          </text>
          <circle cx="36" cy="214" r="8" fill="#fff4cc" />
          <circle cx="36" cy="214" r="16" fill="#fff4cc" opacity="0.25" />
        </g>
      )}
    </g>
  );
}

export const LocalTrain = forwardRef<TrainApi>(function LocalTrain(_, ref) {
  const root = useRef<HTMLDivElement>(null);
  const move = useRef<HTMLDivElement>(null);
  const blur = useRef<SVGSVGElement>(null);
  const lastB = useRef(-1);

  useImperativeHandle(
    ref,
    () => ({
      update(vis, t, v, vw) {
        const el = root.current;
        const mv = move.current;
        if (!el || !mv) return;
        const show = vis > 0.01 && t > 0 && t < 1;
        el.style.visibility = vis > 0.01 ? "visible" : "hidden";
        el.style.setProperty("--vis", vis.toFixed(3));
        if (!show && t <= 0) {
          mv.style.transform = `translate3d(${vw + 60}px,0,0)`;
          return;
        }
        const w = mv.offsetWidth;
        const x = lerp(vw + 60, -w - 60, t);
        mv.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
        // The faster you scroll, the more it smears.
        const b = clamp(Math.abs(v) * 0.75);
        if (Math.abs(b - lastB.current) > 0.02) {
          lastB.current = b;
          if (blur.current) blur.current.style.opacity = b.toFixed(2);
        }
      },
    }),
    [],
  );

  return (
    <div className="lt" ref={root} aria-hidden="true">
      <div className="lt-rails" />
      <div className="lt-move" ref={move}>
        <svg className="lt-svg" viewBox={`0 -40 ${COACHES * CW} 330`}>
          <g id="lt-train">
            {Array.from({ length: COACHES }, (_, i) => (
              <Coach key={i} i={i} />
            ))}
          </g>
        </svg>
        <svg ref={blur} className="lt-svg lt-blur" viewBox={`0 -40 ${COACHES * CW} 330`}>
          <defs>
            <filter id="lt-mblur" x="-4%" y="0" width="108%" height="100%">
              <feGaussianBlur stdDeviation="48 0" />
            </filter>
          </defs>
          <use href="#lt-train" filter="url(#lt-mblur)" />
        </svg>
      </div>
    </div>
  );
});
