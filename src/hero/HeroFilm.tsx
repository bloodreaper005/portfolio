import { useEffect, useRef } from "react";
import { engine } from "../lib/engine";
import { clamp, smooth } from "../lib/color";
import { sound } from "../lib/sound";
import { hero, profile, socials } from "../data";
import { Scenery, type SceneryApi } from "./Scenery";
import { IndicatorBoard, type BoardApi } from "./IndicatorBoard";
import { Signal, type SignalApi } from "./Signal";
import { LocalTrain, type TrainApi } from "./LocalTrain";
import { Track, type TrackApi } from "./Track";
import "./hero.css";

const CHAPTERS = [
  { label: "Scroll to depart ↓", hint: "Move to sway the board" },
  { label: "02 · Signal", hint: "Four aspects, one signal" },
  { label: "03 · Fast local", hint: "Scroll faster, it blurs" },
  { label: "04 · The line", hint: "Read nearest-first" },
  { label: "05 · Arrival", hint: "Next stop: About ↓" },
];
const N = CHAPTERS.length;

/** The opening "film": one pinned screen, scrubbed by scroll, five moments. */
export function HeroFilm() {
  const sec = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<(HTMLDivElement | null)[]>([]);
  const deva = useRef<HTMLDivElement>(null);
  const gold = useRef<HTMLDivElement>(null);
  const chap = useRef<HTMLSpanElement>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const scenery = useRef<SceneryApi>(null);
  const board = useRef<BoardApi>(null);
  const signal = useRef<SignalApi>(null);
  const train = useRef<TrainApi>(null);
  const track = useRef<TrackApi>(null);
  const lastChap = useRef(-1);
  const lastClack = useRef(0);

  useEffect(
    () =>
      engine.onFrame((f) => {
        const el = sec.current;
        const st = stage.current;
        if (!el || !st) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -20 || r.top > f.vh + 20) {
          sound.rumble(0);
          return;
        }
        const p = clamp(-r.top / Math.max(1, r.height - f.vh));
        st.style.setProperty("--p", p.toFixed(4));

        const vis: number[] = [];
        const loc: number[] = [];
        for (let i = 0; i < N; i++) {
          const a = i / N;
          const b = (i + 1) / N;
          const w = 0.03;
          const vin = i === 0 ? 1 : smooth(a - w, a + w, p);
          const vout = i === N - 1 ? 1 : 1 - smooth(b - w, b + w, p);
          vis[i] = vin * vout;
          loc[i] = clamp((p - a) / (b - a));
        }

        copy.current.forEach((c, i) => {
          if (!c) return;
          const v = vis[i];
          c.style.opacity = v.toFixed(3);
          c.style.transform = `translate3d(0, ${((1 - v) * 18).toFixed(1)}px, 0)`;
          c.style.visibility = v < 0.01 ? "hidden" : "visible";
        });
        if (deva.current) deva.current.style.opacity = (vis[0] * 0.95).toFixed(3);
        gold.current?.style.setProperty("--vis", vis[4].toFixed(3));

        scenery.current?.update(p, vis, f);
        board.current?.update(vis[0]);
        signal.current?.update(vis[1], loc[1]);
        train.current?.update(vis[2], loc[2], f.v, f.vw);
        track.current?.update(vis[3], loc[3]);

        const ci = Math.min(N - 1, Math.floor(p * N + 1e-4));
        if (ci !== lastChap.current) {
          lastChap.current = ci;
          if (chap.current) chap.current.textContent = CHAPTERS[ci].label;
          if (hint.current) hint.current.textContent = CHAPTERS[ci].hint;
        }

        // Wheels and rumble while the local goes by.
        const speed = Math.abs(f.v);
        if (vis[2] > 0.5 && loc[2] > 0.04 && loc[2] < 0.96) {
          sound.rumble(Math.min(0.45, speed * 0.22));
          const now = performance.now();
          if (speed > 0.2 && now - lastClack.current > 420 / Math.min(3, 0.6 + speed)) {
            lastClack.current = now;
            sound.clack(Math.min(1, speed / 3));
          }
        } else sound.rumble(0);
      }),
    [],
  );

  const setCopy = (i: number) => (el: HTMLDivElement | null) => {
    copy.current[i] = el;
  };

  return (
    <section ref={sec} className="hero" id="departure" data-station="departure" aria-label="Introduction">
      <div className="stage" ref={stage}>
        <Scenery ref={scenery} />
        <div className="deva h-deva" ref={deva} aria-hidden="true" lang="mr">
          <span>प्र</span>
          <span>वा</span>
          <span>स</span>
        </div>
        <IndicatorBoard ref={board} />
        <Signal ref={signal} />
        <LocalTrain ref={train} />
        <Track ref={track} />
        <div className="gl" ref={gold} aria-hidden="true">
          <i className="gl-warm" />
          <i className="gl-night" />
        </div>

        <div className="h-copy h-m1" ref={setCopy(0)}>
          <p className="mono h-eyebrow">{hero.eyebrow}</p>
          <h1 className="h-title">
            <span className="l1">{hero.line1}</span> <span className="l2">{hero.line2}</span>
          </h1>
          <p className="h-links">
            <a className="mono" href={profile.resume} target="_blank" rel="noopener">
              Resume ↓
            </a>
            {socials.map((s) => (
              <a key={s.label} className="mono" href={s.href} target={s.href.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer">
                {s.label} ↗
              </a>
            ))}
          </p>
        </div>

        <div className="h-copy h-m3" ref={setCopy(2)}>
          <p className="h-serif">{hero.trainLine}</p>
          <p className="mono h-note">{hero.trainNote}</p>
        </div>

        <div className="h-copy h-m4" ref={setCopy(3)}>
          <p className="h-serif h-serif-s">{hero.trackLine}</p>
        </div>

        <div className="h-copy h-m5" ref={setCopy(4)}>
          <p className="h-serif h-serif-l">{hero.goldenLine}</p>
          <p className="mono h-note">{hero.goldenNote} ↓</p>
        </div>

        <div className="h-foot">
          <span className="mono h-chap" ref={chap}>
            {CHAPTERS[0].label}
          </span>
          <span className="h-bar" aria-hidden="true">
            <i />
          </span>
          <span className="mono h-hint" ref={hint}>
            {CHAPTERS[0].hint}
          </span>
        </div>
      </div>
    </section>
  );
}
