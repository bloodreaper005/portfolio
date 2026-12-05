import { forwardRef, useImperativeHandle, useRef } from "react";
import { hero } from "../data";

export type TrackApi = { update: (vis: number, t: number) => void };

/**
 * Standing on the line, looking down the track. Words are painted between
 * the rails and roll toward you as you scroll, nearest first.
 */
export const Track = forwardRef<TrackApi>(function Track(_, ref) {
  const root = useRef<HTMLDivElement>(null);
  const bed = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      update(vis, t) {
        const el = root.current;
        if (!el) return;
        el.style.setProperty("--vis", vis.toFixed(3));
        el.style.visibility = vis < 0.01 ? "hidden" : "visible";
        if (vis < 0.01) return;
        const vh = window.innerHeight;
        const ty = t * vh * 3.3;
        if (words.current) words.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        if (bed.current) bed.current.style.backgroundPositionY = `${ty.toFixed(1)}px`;
      },
    }),
    [],
  );

  return (
    <div className="tk" ref={root} aria-hidden="true">
      <div className="tk-land">
        <svg className="tk-trees" viewBox="0 0 1600 60" preserveAspectRatio="none">
          <path d="M0 60 L0 34 Q 40 14 80 30 Q 120 8 170 28 Q 210 18 250 32 Q 300 6 350 26 Q 400 22 430 34 Q 480 12 540 30 Q 600 20 640 34 L 960 34 Q 1010 14 1060 28 Q 1110 10 1170 30 Q 1220 20 1260 32 Q 1320 6 1380 28 Q 1430 18 1480 32 Q 1540 12 1600 30 L1600 60 Z" />
        </svg>
      </div>
      <div className="tk-persp">
        <div className="tk-bed" ref={bed}>
          <i className="tk-rail l" />
          <i className="tk-rail r" />
          <div className="tk-words" ref={words}>
            {hero.trackWords.map((w, i) => (
              <span key={w} className="tk-word" style={{ bottom: `${22 + i * 55}vh` }}>
                {w}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="tk-haze" />
    </div>
  );
});
