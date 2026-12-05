import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { reducedMotion } from "../lib/color";
import { hhmm, PHASE_LABEL, sky } from "../lib/sky";
import { hero } from "../data";

export type BoardApi = { update: (vis: number) => void };

/**
 * The hanging LED train indicator you find on every Mumbai platform:
 * time, destination, F/S (fast or slow) and the number of cars.
 * Move the mouse and it sways.
 */
export const IndicatorBoard = forwardRef<BoardApi>(function IndicatorBoard(_, ref) {
  const wrap = useRef<HTMLDivElement>(null);
  const swing = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const vis = useRef(1);

  useImperativeHandle(
    ref,
    () => ({
      update(v) {
        vis.current = v;
        wrap.current?.style.setProperty("--vis", v.toFixed(3));
        if (wrap.current) wrap.current.style.visibility = v < 0.01 ? "hidden" : "visible";
      },
    }),
    [],
  );

  // The board shows the visitor's own time, and says what part of the day it is where they are.
  useEffect(
    () =>
      sky.onTick((s) => {
        const t = hhmm(s.now);
        if (time.current && time.current.textContent !== t) time.current.textContent = t;
        const l = `${PHASE_LABEL[s.phase]} where you are${s.place.city ? ` · ${s.place.city}` : ""}`;
        if (label.current && label.current.textContent !== l) label.current.textContent = l;
      }),
    [],
  );

  useEffect(() => {
    if (reducedMotion()) return;
    let raf = 0;
    let a = 0;
    let v = 0;
    let lastX: number | null = null;
    const loop = () => {
      raf = 0;
      v += -0.02 * a;
      v *= 0.94;
      a += v;
      if (swing.current) swing.current.style.transform = `rotate(${a.toFixed(3)}deg)`;
      if (Math.abs(a) > 0.003 || Math.abs(v) > 0.003) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || vis.current < 0.05) {
        lastX = null;
        return;
      }
      if (lastX !== null) {
        const dx = e.clientX - lastX;
        v += Math.max(-0.5, Math.min(0.5, dx * 0.01));
      }
      lastX = e.clientX;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="ib" ref={wrap} role="img" aria-label={`Train indicator: fast local to ${hero.board.dest}, 12 cars`}>
      <div className="ib-swing" ref={swing}>
        <div className="ib-idle">
          <div className="ib-rods" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="ib-box" aria-hidden="true">
            <div className="ib-screen">
              <div className="ib-row1">
                <span className="led ib-time" ref={time}>
                  {hhmm(sky.state.now)}
                </span>
                <span className="led ib-dest">{hero.board.dest}</span>
                <span className="led ib-fs">F</span>
                <span className="led ib-cars">12</span>
              </div>
              <div className="ib-row2">
                <div className="ib-marq">
                  <span className="led">{hero.board.ticker} ·</span>
                  <span className="led">{hero.board.ticker} ·</span>
                </div>
              </div>
            </div>
          </div>
          <p className="mono ib-label" ref={label}>
            Platform 1 · Fast local · 12 cars
          </p>
        </div>
      </div>
    </div>
  );
});
