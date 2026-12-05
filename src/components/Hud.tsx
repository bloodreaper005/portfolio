import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { engine } from "../lib/engine";
import { sound } from "../lib/sound";
import { hhmm, sky } from "../lib/sky";
import { useSound, useStation } from "../lib/hooks";
import { STATIONS, station } from "../stations";
import { profile } from "../data";

/** A clock that shows the visitor's real local time, updated every second. */
export function LiveTime({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(
    () =>
      sky.onTick((s) => {
        const t = hhmm(s.now);
        if (ref.current && ref.current.textContent !== t) ref.current.textContent = t;
      }),
    [],
  );
  return (
    <span ref={ref} className={className}>
      {hhmm(sky.state.now)}
    </span>
  );
}

export function Hud() {
  const loc = useLocation();
  const nav = useNavigate();
  const home = !loc.pathname.startsWith("/project/");
  const { id } = useStation();
  const on = useSound();
  const [open, setOpen] = useState(false);
  const eventRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const sunRef = useRef<SVGGElement>(null);
  const moonRef = useRef<SVGGElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const cur = home ? station(id) ?? STATIONS[0] : station("projects");

  // Sun by day, moon by night, on the little arc; plus the next sunrise or sunset where you are.
  useEffect(
    () =>
      sky.onTick((s) => {
        const prog = s.up ? s.dayProg : s.nightProg;
        const a = Math.PI * (1 - prog);
        bodyRef.current?.setAttribute("transform", `translate(${(52 + 40 * Math.cos(a)).toFixed(1)} ${(44 - 38 * Math.sin(a)).toFixed(1)})`);
        sunRef.current?.setAttribute("opacity", s.up ? "1" : "0");
        moonRef.current?.setAttribute("opacity", s.up ? "0" : "1");
        const ev = s.next ? `${s.next.kind} ${hhmm(s.next.at)}` : "";
        if (eventRef.current && eventRef.current.textContent !== ev) eventRef.current.textContent = ev;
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
    if (home) engine.scrollTo(sid === "departure" ? "top" : sid);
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
                    <small>{s.no}</small>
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
        <span className="clock-wrap" aria-label="Your local time">
          <LiveTime className="clock" />
        </span>
        <span className="temp" ref={eventRef} />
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
