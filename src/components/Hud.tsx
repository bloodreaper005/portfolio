import { useEffect, useRef, useState } from "react";
import { day, measureAnchors, tickDay } from "../day";
import { sound } from "../hero/sound";
import { onFrame } from "../lib/scroll";
import { STATIONS, fmtClock } from "../stations";
import { profile } from "../data";

/**
 * The clock above the whole page. Sun by day, moon by night, sun again at dawn;
 * the temperature drops with the evening. White over the film, sky ink everywhere else.
 */
export function Hud() {
  const hudRef = useRef<HTMLElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const tempRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLSpanElement>(null);
  const stRef = useRef<HTMLSpanElement>(null);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    measureAnchors();
    const re = () => measureAnchors();
    window.addEventListener("resize", re);
    const ro = new ResizeObserver(re);
    ro.observe(document.body);
    document.fonts?.ready.then(re).catch(() => {});

    let lastClock = "", lastSt = -1, lastMode = "", lastBody = "";
    const off = onFrame(() => {
      tickDay();
      const m = day.min;
      const clock = fmtClock(m);
      if (clock !== lastClock) {
        lastClock = clock;
        clockRef.current!.textContent = clock;
        const temp = m <= 1130 ? 34 - ((m - 760) / 370) * 7 : 27 - ((m - 1130) / 640) * 5;
        tempRef.current!.textContent = `${Math.round(temp)}°`;
      }
      if (day.station !== lastSt) {
        lastSt = day.station;
        const s = STATIONS[day.station];
        stRef.current!.innerHTML = `<span lang="ja">${s.kanji}</span> ${s.en}`;
      }
      const mode = day.heroActive && day.heroCh < 5 ? "film" : "day";
      if (mode !== lastMode) {
        lastMode = mode;
        hudRef.current!.dataset.mode = mode;
      }

      // sun 12:40 → 19:10, moon 19:40 → 05:00, sun again from 05:05
      let k = 0, body = "sun";
      if (m < 1165) k = (m - 760) / 390;
      else if (m < 1745) { body = "moon"; k = (m - 1180) / 560; }
      else k = (m - 1745) / 240;
      k = Math.min(1, Math.max(0, k));
      const a = Math.PI * (1 - k);
      const el = bodyRef.current!;
      el.style.transform = `translate(${(Math.cos(a) * 0.5 + 0.5) * 100}%, ${(1 - Math.sin(a)) * 100}%)`;
      el.style.opacity = String(body === "moon" ? Math.min(1, (m - 1180) / 20, (1745 - m) / 15) : m < 1165 ? Math.min(1, (1165 - m) / 15) : Math.min(1, (m - 1745) / 10));
      if (body !== lastBody) {
        lastBody = body;
        el.dataset.body = body;
      }
      sound.ambient(m, day.heroActive);
    });
    return () => {
      off();
      ro.disconnect();
      window.removeEventListener("resize", re);
    };
  }, []);

  const toggle = async () => setSoundOn(await sound.toggle());

  return (
    <header ref={hudRef} className="hud" data-mode="film">
      <span className="hud__left">
        <a className="hud__brand" href="#top" aria-label="Sanat Pednekar, back to the start">
          <span>Sanat Pednekar</span>
        </a>
        <span ref={stRef} className="hud__station"><span lang="ja">午後</span> Afternoon</span>
      </span>
      <span className="hud__sky" aria-hidden="true">
        <span className="hud__arc"><span ref={bodyRef} className="hud__body" data-body="sun" /></span>
      </span>
      <span className="hud__right">
        <span className="hud__clock" ref={clockRef}>12:40</span>
        <span className="hud__temp" ref={tempRef}>34°</span>
        <a className="hud__resume" href={profile.resume} target="_blank" rel="noreferrer">Resume</a>
        <button className={`hud__sound ${soundOn ? "is-on" : ""}`} onClick={toggle} aria-pressed={soundOn}>
          <span className="hud__eq" aria-hidden="true"><i /><i /><i /><i /></span>
          {soundOn ? "Sound" : "Sound off"}
        </button>
      </span>
    </header>
  );
}
