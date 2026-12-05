import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { engine } from "../lib/engine";
import { clock } from "../lib/color";
import { sound } from "../lib/sound";
import { useSound, useStation } from "../lib/hooks";
import { STATIONS, station } from "../stations";
import { profile } from "../data";

const SUNRISE = 6 * 60;
const SUNSET = 18 * 60 + 45;

/** Position on the little sun/moon arc for a given time of day. */
function arcPos(t: number) {
  const m = ((t % 1440) + 1440) % 1440;
  const day = m >= SUNRISE && m < SUNSET;
  let f: number;
  if (day) f = (m - SUNRISE) / (SUNSET - SUNRISE);
  else {
    const n = m >= SUNSET ? m - SUNSET : m + 1440 - SUNSET;
    f = n / (1440 - (SUNSET - SUNRISE));
  }
  const a = Math.PI * (1 - f);
  return { x: 52 + 40 * Math.cos(a), y: 44 - 38 * Math.sin(a), day };
}

export function Hud() {
  const loc = useLocation();
  const nav = useNavigate();
  const home = !loc.pathname.startsWith("/project/");
  const { id } = useStation();
  const on = useSound();
  const [open, setOpen] = useState(false);
  const clockRef = useRef<HTMLSpanElement>(null);
  const tempRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const sunRef = useRef<SVGGElement>(null);
  const moonRef = useRef<SVGGElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const last = useRef("");

  const cur = home ? station(id) ?? STATIONS[0] : station("projects");

  useEffect(
    () =>
      engine.onFrame((f) => {
        const txt = clock(f.time);
        if (clockRef.current && txt !== last.current) {
          last.current = txt;
          clockRef.current.textContent = txt;
          const p = arcPos(f.time);
          bodyRef.current?.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
          sunRef.current?.setAttribute("opacity", p.day ? "1" : "0");
          moonRef.current?.setAttribute("opacity", p.day ? "0" : "1");
        }
        if (tempRef.current) tempRef.current.textContent = `${Math.round(f.temp)}°`;
      }),
    [],
  );

  // A soft platform chime when you arrive at a new station (only if sound is on).
  const prevId = useRef(id);
  useEffect(() => {
    if (prevId.current !== id) {
      prevId.current = id;
      if (id !== "departure") sound.chime();
    }
  }, [id]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e instanceof MouseEvent && menuRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
    };
  }, [open]);

  const go = (sid: string) => {
    setOpen(false);
    if (home) engine.scrollTo(sid);
    else nav(sid === "departure" ? "/" : `/#${sid}`);
  };

  return (
    <div className="hud">
      <div className="hud-left" ref={menuRef}>
        <Link to="/" className="logo" aria-label={`${profile.name}, home`} onClick={() => home && engine.scrollTo("top")}>
          <span className="logo-glyph" aria-hidden="true" lang="mr">
            स
          </span>
          <span className="logo-word">sanat</span>
        </Link>
        <button type="button" className="hud-station" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((v) => !v)}>
          <span className="lbl">{cur.no}</span>
          <b>{cur.name}</b>
          <span className="chev" aria-hidden="true">
            ▾
          </span>
        </button>
        {open && (
          <div className="route" role="menu" aria-label="Stations">
            <ol>
              {STATIONS.map((s) => (
                <li key={s.id} className={s.id === cur.id ? "on" : ""}>
                  <button type="button" role="menuitem" className="route-item" onClick={() => go(s.id)}>
                    <span className="dot" aria-hidden="true" />
                    <span>{s.id === "departure" ? "Start" : s.name}</span>
                    <small>{clock(s.looks[0].time)}</small>
                  </button>
                </li>
              ))}
            </ol>
            <a className="route-resume route-item" role="menuitem" href={profile.resume} target="_blank" rel="noopener">
              <span className="dot" aria-hidden="true" style={{ borderStyle: "dashed" }} />
              <span>Resume (PDF)</span>
              <small>↓</small>
            </a>
          </div>
        )}
      </div>

      <svg className="hud-arc" viewBox="0 0 104 50" aria-hidden="true">
        <path d="M12 44 A40 38 0 0 1 92 44" fill="none" stroke="var(--faint)" strokeWidth="1" />
        <g ref={bodyRef} transform="translate(12 44)">
          <g ref={sunRef}>
            <circle r="9" fill="#ffd27a" opacity="0.28" />
            <circle r="4" fill="#ffcf5e" />
          </g>
          <g ref={moonRef} opacity="0">
            <circle r="4.2" fill="#f3ecd9" />
            <circle r="3.6" cx="2" cy="-1.4" fill="var(--sky-top)" />
          </g>
        </g>
      </svg>

      <div className="hud-right">
        <span className="clock" ref={clockRef} aria-label="Time on the line">
          06:40
        </span>
        <span className="temp" ref={tempRef}>
          26°
        </span>
        <button type="button" className="snd" aria-pressed={on} onClick={() => sound.toggle()}>
          <span className="snd-bars" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="snd-label">Sound {on ? "on" : "off"}</span>
          <span className="sr-only">{on ? "Turn sound off" : "Turn sound on"}</span>
        </button>
        <a className="hud-resume mono" href={profile.resume} target="_blank" rel="noopener">
          Resume
        </a>
      </div>
    </div>
  );
}

/** Dots down the right edge, one per station. */
export function LineMap() {
  const loc = useLocation();
  const { id } = useStation();
  if (loc.pathname.startsWith("/project/")) return null;
  return (
    <nav className="lmap" aria-label="Jump to station">
      <ol>
        {STATIONS.map((s) => (
          <li key={s.id}>
            <button type="button" className={s.id === id ? "on" : ""} onClick={() => engine.scrollTo(s.id === "departure" ? "top" : s.id)} aria-label={s.id === "departure" ? "Start" : s.name}>
              <span>{s.id === "departure" ? "Start" : s.name}</span>
              <i />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
