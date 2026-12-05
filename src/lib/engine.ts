/*
 * The scroll engine.
 * Every station on the page declares a "look": sky colours, ink colour, the
 * time on the clock and the temperature. As you scroll, the engine blends
 * between those looks, writes them to CSS variables on <html>, and tells
 * subscribers (HUD clock, hero film, route map...) where we are.
 * One rAF loop, no animation libraries.
 */
import { hex, mix, css, lum, lerp, smooth, reducedMotion, type RGB } from "./color";

export type Look = { top: string; bot: string; ink: string; time: number; temp: number };
export type StationLooks = { id: string; film?: boolean; via?: Look; looks: Look[] };
export type Frame = { y: number; vh: number; vw: number; v: number; time: number; temp: number; night: number };
type Key = { y: number; top: RGB; bot: RGB; ink: RGB; time: number; temp: number };
type Mark = { id: string; top: number; bottom: number };

const toKey = (y: number, l: Look): Key => ({
  y,
  top: hex(l.top),
  bot: hex(l.bot),
  ink: hex(l.ink),
  time: l.time,
  temp: l.temp,
});

let defs = new Map<string, StationLooks>();
let keys: Key[] = [];
let marks: Mark[] = [];
let fixed: Key | null = null;
let current = -1;
let raf = 0;
let lastT = 0;
let lastY = -1;
let running = false;
let ro: ResizeObserver | null = null;

const frame: Frame = { y: 0, vh: 800, vw: 1200, v: 0, time: 400, temp: 26, night: 0 };
const frameFns = new Set<(f: Frame) => void>();
const stationFns = new Set<(i: number, id: string) => void>();
const applied: Record<string, string> = {};

function setVar(k: string, v: string) {
  if (applied[k] === v) return;
  applied[k] = v;
  document.documentElement.style.setProperty(k, v);
}

function measure() {
  frame.vh = window.innerHeight;
  frame.vw = window.innerWidth;
  const sy = window.scrollY;
  const vh = frame.vh;
  marks = [...document.querySelectorAll<HTMLElement>("[data-station]")].map((el) => {
    const r = el.getBoundingClientRect();
    return { id: el.dataset.station || "", top: r.top + sy, bottom: r.bottom + sy };
  });
  keys = [];
  for (const m of marks) {
    const d = defs.get(m.id);
    if (!d) continue;
    // A station holds its look from when it fills most of the screen until
    // its end is near; the blend into the next one happens in the gap.
    const a = d.film ? m.top : m.top - vh * 0.55;
    let b = d.film ? m.bottom - vh : m.bottom - vh * 0.85;
    if (b < a) b = a;
    if (d.via && keys.length) {
      const prev = keys[keys.length - 1];
      if (a > prev.y + 2) keys.push(toKey((prev.y + a) / 2, d.via));
    }
    const n = d.looks.length;
    d.looks.forEach((l, j) => keys.push(toKey(n === 1 ? a : lerp(a, b, j / (n - 1)), l)));
  }
  keys.sort((p, q) => p.y - q.y);
}

function sample(y: number): Key | null {
  const n = keys.length;
  if (!n) return null;
  if (y <= keys[0].y) return keys[0];
  if (y >= keys[n - 1].y) return keys[n - 1];
  let i = 0;
  while (keys[i + 1].y < y) i++;
  const A = keys[i];
  const B = keys[i + 1];
  const t = (y - A.y) / Math.max(1, B.y - A.y);
  const top = mix(A.top, B.top, t);
  const bot = mix(A.bot, B.bot, t);
  let ink: RGB;
  const la = lum(A.ink);
  const lb = lum(B.ink);
  if (la > 0.35 === lb > 0.35) {
    ink = mix(A.ink, B.ink, t);
  } else {
    // Ink flips from dark to light (or back) based on how bright the sky is
    // right now, so text never sits at mid-grey on a mid-grey sky.
    const dark = la < lb ? A.ink : B.ink;
    const light = la < lb ? B.ink : A.ink;
    const w = smooth(0.12, 0.2, lum(mix(top, bot, 0.5)));
    ink = mix(light, dark, w);
  }
  return { y, top, bot, ink, time: lerp(A.time, B.time, t), temp: lerp(A.temp, B.temp, t) };
}

function apply(k: Key) {
  setVar("--sky-top", css(k.top));
  setVar("--sky-bot", css(k.bot));
  setVar("--ink", css(k.ink));
  setVar("--soft", css(k.ink, 0.68));
  setVar("--faint", css(k.ink, 0.24));
  setVar("--hair", css(k.ink, 0.13));
  const night = 1 - smooth(0.05, 0.3, lum(mix(k.top, k.bot, 0.5)));
  setVar("--night", night.toFixed(2));
  frame.time = k.time;
  frame.temp = k.temp;
  frame.night = night;
}

function tick(now: number) {
  raf = 0;
  const y = window.scrollY;
  const dt = lastT ? Math.min(64, Math.max(1, now - lastT)) : 16;
  lastT = now;
  const raw = lastY < 0 ? 0 : (y - lastY) / dt;
  lastY = y;
  frame.v = frame.v * 0.72 + raw * 0.28;
  if (Math.abs(frame.v) < 0.003) frame.v = 0;
  frame.y = y;

  const k = fixed ?? sample(y);
  if (k) apply(k);

  if (!fixed && marks.length) {
    const probe = y + frame.vh * 0.45;
    let idx = 0;
    for (let i = 0; i < marks.length; i++) if (marks[i].top <= probe) idx = i;
    if (idx !== current) {
      current = idx;
      const id = marks[idx].id;
      stationFns.forEach((f) => f(idx, id));
    }
  }

  frameFns.forEach((f) => f(frame));
  if (frame.v !== 0) request();
  else lastT = 0;
}

function request() {
  if (!raf) raf = requestAnimationFrame(tick);
}

function refresh() {
  measure();
  request();
}

export const engine = {
  frame,
  start() {
    if (running) return;
    running = true;
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", refresh);
    ro = new ResizeObserver(refresh);
    ro.observe(document.body);
    refresh();
  },
  stop() {
    running = false;
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", refresh);
    ro?.disconnect();
  },
  define(list: StationLooks[]) {
    defs = new Map(list.map((s) => [s.id, s]));
    const first = list[0]?.looks[0];
    if (first) {
      frame.time = first.time;
      frame.temp = first.temp;
    }
    refresh();
  },
  refresh,
  /** Pin one look (used on project pages, where there is no scroll story). */
  setFixed(l: Look | null) {
    fixed = l ? toKey(0, l) : null;
    current = -1;
    refresh();
  },
  onFrame(fn: (f: Frame) => void) {
    frameFns.add(fn);
    fn(frame);
    return () => {
      frameFns.delete(fn);
    };
  },
  onStation(fn: (i: number, id: string) => void) {
    stationFns.add(fn);
    if (current >= 0 && marks[current]) fn(current, marks[current].id);
    return () => {
      stationFns.delete(fn);
    };
  },
  scrollTo(id: string, animate = true) {
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: animate && !reducedMotion() ? "smooth" : "auto" });
      return;
    }
    measure();
    const m = marks.find((x) => x.id === id);
    if (!m) return;
    window.scrollTo({ top: m.top, behavior: animate && !reducedMotion() ? "smooth" : "auto" });
  },
};
