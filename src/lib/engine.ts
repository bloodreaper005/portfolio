/*
 * The scroll engine. One rAF loop, no animation libraries.
 * It tracks scroll position and speed, works out which station you're at,
 * and lets the hero film and other pieces react to scrolling.
 * (The colours come from the real time of day: see sky.ts.)
 */
import { reducedMotion } from "./color";

export type Frame = { y: number; vh: number; vw: number; v: number };
type Mark = { id: string; top: number; bottom: number };

let marks: Mark[] = [];
let current = -1;
let raf = 0;
let lastT = 0;
let lastY = -1;
let running = false;
let ro: ResizeObserver | null = null;

const frame: Frame = { y: 0, vh: 800, vw: 1200, v: 0 };
const frameFns = new Set<(f: Frame) => void>();
const stationFns = new Set<(i: number, id: string) => void>();

function measure() {
  frame.vh = window.innerHeight;
  frame.vw = window.innerWidth;
  const sy = window.scrollY;
  marks = [...document.querySelectorAll<HTMLElement>("[data-station]")].map((el) => {
    const r = el.getBoundingClientRect();
    return { id: el.dataset.station || "", top: r.top + sy, bottom: r.bottom + sy };
  });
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

  if (marks.length) {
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
  refresh,
  /** Forget the current station (e.g. on a page with no stations). */
  reset() {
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
    const behavior = animate && !reducedMotion() ? "smooth" : "auto";
    if (id === "top") {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    measure();
    const m = marks.find((x) => x.id === id);
    if (m) window.scrollTo({ top: m.top, behavior });
  },
};
