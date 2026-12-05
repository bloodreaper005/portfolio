/*
 * The sky follows the visitor's real time of day.
 *
 * Where they are comes from the browser's time zone alone: no permission
 * prompt, nothing sent anywhere. From that place we work out the sun's real
 * altitude, today's sunrise and sunset, and the moon's phase, and pick the
 * page's colours from the sun's height. A visit at 7 am looks like dawn on
 * the line; a visit at 10 pm looks like night, with the moon out.
 *
 * Preview another time with ?at=21:30, or ?sky=dawn|morning|noon|golden|dusk|night.
 */
import { ALIASES, ZONES } from "./tzplaces";
import { clamp, css, hex, lum, mix, smooth, type RGB } from "./color";

export type Phase = "night" | "dawn" | "morning" | "afternoon" | "golden" | "dusk";
export type Place = { zone: string; city: string; lat: number | null; lon: number };
export type SkyState = {
  now: Date;
  mins: number;
  alt: number;
  rising: boolean;
  up: boolean;
  phase: Phase;
  sunrise: Date | null;
  sunset: Date | null;
  next: { kind: "Sunrise" | "Sunset"; at: Date } | null;
  dayProg: number;
  nightProg: number;
  moonAge: number;
  night: number;
  lights: number;
  warm: number;
  place: Place;
};

const RAD = Math.PI / 180;
const DAY = 86400000;
const HORIZON = -0.833;

export const PHASE_LABEL: Record<Phase, string> = {
  night: "Night",
  dawn: "Dawn",
  morning: "Morning",
  afternoon: "Afternoon",
  golden: "Golden hour",
  dusk: "Dusk",
};

/* ── Where the visitor is, roughly ─────────────────────────── */
export function visitorPlace(): Place {
  let zone = "";
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    /* no Intl time zones: fall back to the clock's offset */
  }
  const key = ZONES[zone] ? zone : ALIASES[zone];
  const hit = key ? ZONES[key] : undefined;
  const city = (key || "").split("/").pop()?.replace(/_/g, " ") ?? "";
  if (hit) return { zone, city, lat: hit[0], lon: hit[1] };
  // Not a place (UTC, Etc/GMT+5), but the offset still gives a longitude: 15° an hour.
  return { zone, city: "", lat: null, lon: -new Date().getTimezoneOffset() / 4 };
}

/* ── The sun (low-precision solar position, good to a fraction of a degree) ── */
export function sunAltitude(date: Date, lat: number, lon: number) {
  const d = date.getTime() / DAY - 10957.5; // days since J2000.0
  const g = RAD * ((357.529 + 0.98560028 * d) % 360);
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = RAD * (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g));
  const e = RAD * (23.439 - 0.00000036 * d);
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = (gmst * 15 + lon) * RAD - ra;
  const phi = lat * RAD;
  return Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(ha)) / RAD;
}

/** Sunrise and sunset on the visitor's local calendar day containing `day`. */
function sunEvents(day: Date, place: Place) {
  const start = new Date(day);
  start.setHours(0, 0, 0, 0);
  if (place.lat === null) {
    const rise = new Date(start);
    rise.setHours(6);
    const set = new Date(start);
    set.setHours(18);
    return { rise, set };
  }
  const lat = place.lat;
  const altAt = (t: number) => sunAltitude(new Date(t), lat, place.lon);
  const step = 10 * 60000;
  let rise: Date | null = null;
  let set: Date | null = null;
  let t0 = start.getTime();
  let a0 = altAt(t0);
  for (let t = t0 + step; t <= start.getTime() + DAY; t += step) {
    const a = altAt(t);
    if (a0 < HORIZON !== a < HORIZON) {
      let lo = t0;
      let hi = t;
      for (let i = 0; i < 12; i++) {
        const m = (lo + hi) / 2;
        if (altAt(m) < HORIZON === a0 < HORIZON) lo = m;
        else hi = m;
      }
      const when = new Date((lo + hi) / 2);
      if (a > a0) rise ??= when;
      else set ??= when;
    }
    t0 = t;
    a0 = a;
  }
  return { rise, set };
}

function fakeAltitude(d: Date) {
  const h = d.getHours() + d.getMinutes() / 60;
  return 60 * Math.sin((Math.PI * (h - 6)) / 12);
}

/* ── The moon: age through the synodic month, 0 new, 0.5 full ─ */
const SYNODIC = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
export const moonAge = (d: Date) => ((((d.getTime() - NEW_MOON) / DAY / SYNODIC) % 1) + 1) % 1;

/** SVG path of the lit part of a moon of radius r, centred on 0,0. */
export function moonPath(r: number, age: number) {
  const k = Math.cos(2 * Math.PI * age);
  const waxing = age < 0.5;
  const rx = Math.max(0.01, Math.abs(k) * r);
  const limb = waxing ? 1 : 0;
  const term = waxing ? (k > 0 ? 0 : 1) : k > 0 ? 1 : 0;
  return `M0 ${-r} A${r} ${r} 0 0 ${limb} 0 ${r} A${rx.toFixed(2)} ${r} 0 0 ${term} 0 ${-r}Z`;
}

/* ── Colours by the sun's altitude ─────────────────────────── */
type Stop = [number, string, string, string];
const NIGHT: Stop[] = [
  [-90, "#0b0f24", "#070918", "#ece5d8"],
  [-18, "#0d1129", "#0a0d20", "#ece5d8"],
];
const EVENING: Stop[] = [
  ...NIGHT,
  [-12, "#1b1f4b", "#1a1c45", "#f2eadb"],
  [-7, "#2d2b5c", "#3a3568", "#f4ead9"],
  [-3, "#7d6f9c", "#c695a1", "#2d1520"],
  [0, "#d99a8a", "#f2cdb5", "#3a1d12"],
  [4, "#e6a985", "#f6dbc7", "#3a1d12"],
  [10, "#7fa6d6", "#edd6c0", "#18203a"],
  [25, "#5b97d8", "#c4def2", "#101c33"],
  [90, "#4a8bd3", "#b3d6f1", "#0e1a30"],
];
const MORNING: Stop[] = [
  ...NIGHT,
  [-12, "#1c2350", "#243064", "#eef1f6"],
  [-6, "#3d4b78", "#7d86ad", "#eef1f6"],
  [-2, "#8fa6cf", "#e9c6c0", "#1b2440"],
  [2, "#a9bfe0", "#f4d8c8", "#1b2440"],
  [8, "#86acd8", "#f1d9c9", "#17223a"],
  [25, "#5b97d8", "#c4def2", "#101c33"],
  [90, "#4a8bd3", "#b3d6f1", "#0e1a30"],
];
const CLOUDS: [number, string, string][] = [
  [-90, "#323b5e", "#181e3a"],
  [-14, "#3b4468", "#1d2342"],
  [-6, "#a99bbd", "#5a557f"],
  [2, "#fff0e4", "#d7aeb4"],
  [14, "#ffffff", "#b9c7dc"],
  [90, "#ffffff", "#b9c7dc"],
];

function pick<T extends [number, ...string[]]>(stops: T[], alt: number): { a: T; b: T; t: number } {
  let i = 0;
  while (i < stops.length - 2 && stops[i + 1][0] < alt) i++;
  const a = stops[i];
  const b = stops[i + 1];
  return { a, b, t: clamp((alt - a[0]) / (b[0] - a[0] || 1)) };
}

function look(alt: number, rising: boolean) {
  const { a, b, t } = pick(rising ? MORNING : EVENING, alt);
  const top = mix(hex(a[1]), hex(b[1]), t);
  const bot = mix(hex(a[2]), hex(b[2]), t);
  const ia = hex(a[3]);
  const ib = hex(b[3]);
  let ink: RGB;
  if (lum(ia) > 0.35 === lum(ib) > 0.35) ink = mix(ia, ib, t);
  else {
    // Flip between dark and light ink on how bright the sky is, never mid-grey on mid-grey.
    const dark = lum(ia) < lum(ib) ? ia : ib;
    const light = lum(ia) < lum(ib) ? ib : ia;
    ink = mix(light, dark, smooth(0.12, 0.2, lum(mix(top, bot, 0.5))));
  }
  const c = pick(CLOUDS, alt);
  return {
    top,
    bot,
    ink,
    cloudHi: mix(hex(c.a[1]), hex(c.b[1]), c.t),
    cloudLo: mix(hex(c.a[2]), hex(c.b[2]), c.t),
  };
}

/* ── Clock (with an optional preview offset) ───────────────── */
const place = visitorPlace();
let offset = 0;
const dayCache = new Map<string, { rise: Date | null; set: Date | null }>();
const eventsFor = (d: Date) => {
  const key = d.toDateString();
  let v = dayCache.get(key);
  if (!v) {
    v = sunEvents(d, place);
    dayCache.set(key, v);
  }
  return v;
};

function setupPreview() {
  if (typeof location === "undefined") return;
  const q = new URLSearchParams(location.search);
  const at = q.get("at");
  const preset = q.get("sky");
  const now = new Date();
  let target: Date | null = null;
  if (at && /^\d{1,2}:\d{2}$/.test(at)) {
    const [h, m] = at.split(":").map(Number);
    target = new Date(now);
    target.setHours(h, m, 0, 0);
  } else if (preset) {
    const { rise, set } = eventsFor(now);
    if (rise && set) {
      const r = rise.getTime();
      const s = set.getTime();
      const at2: Record<string, number> = {
        dawn: r - 25 * 60000,
        morning: r + 150 * 60000,
        noon: (r + s) / 2,
        golden: s - 35 * 60000,
        dusk: s + 20 * 60000,
        night: s + 4 * 3600000,
      };
      if (at2[preset] !== undefined) target = new Date(at2[preset]);
    }
  }
  if (target) offset = target.getTime() - now.getTime();
}
setupPreview();

export const skyNow = () => new Date(Date.now() + offset);

export function readSky(now = skyNow()): SkyState {
  const alt = place.lat === null ? fakeAltitude(now) : sunAltitude(now, place.lat, place.lon);
  const later = new Date(now.getTime() + 10 * 60000);
  const altLater = place.lat === null ? fakeAltitude(later) : sunAltitude(later, place.lat, place.lon);
  const rising = altLater > alt;
  const today = eventsFor(now);
  const rise = today.rise;
  const set = today.set;
  const up = alt > HORIZON;
  const t = now.getTime();

  let next: SkyState["next"] = null;
  if (rise && t < rise.getTime()) next = { kind: "Sunrise", at: rise };
  else if (set && t < set.getTime()) next = { kind: "Sunset", at: set };
  else {
    const tm = eventsFor(new Date(t + DAY)).rise;
    if (tm) next = { kind: "Sunrise", at: tm };
  }

  let dayProg = 0.5;
  let nightProg = 0.5;
  if (rise && set) dayProg = clamp((t - rise.getTime()) / (set.getTime() - rise.getTime()));
  if (set && t >= set.getTime()) {
    const tm = eventsFor(new Date(t + DAY)).rise;
    if (tm) nightProg = clamp((t - set.getTime()) / (tm.getTime() - set.getTime()));
  } else if (rise && t < rise.getTime()) {
    const ys = eventsFor(new Date(t - DAY)).set;
    if (ys) nightProg = clamp((t - ys.getTime()) / (rise.getTime() - ys.getTime()));
  }

  let phase: Phase;
  if (alt < -12) phase = "night";
  else if (alt < 0) phase = rising ? "dawn" : "dusk";
  else if (alt < 10) phase = rising ? "morning" : "golden";
  else phase = rising ? "morning" : "afternoon";

  return {
    now,
    mins: now.getHours() * 60 + now.getMinutes(),
    alt,
    rising,
    up,
    phase,
    sunrise: rise,
    sunset: set,
    next,
    dayProg,
    nightProg,
    moonAge: moonAge(now),
    night: 1 - smooth(-14, -4, alt),
    lights: 1 - smooth(-6, 5, alt),
    warm: smooth(-7, 0, alt) * (1 - smooth(7, 16, alt)),
    place,
  };
}

/* ── Paint the page ────────────────────────────────────────── */
const applied: Record<string, string> = {};
function setVar(k: string, v: string) {
  if (applied[k] === v) return;
  applied[k] = v;
  document.documentElement.style.setProperty(k, v);
}

let state: SkyState = readSky();
const tickFns = new Set<(s: SkyState) => void>();
let timer = 0;
let lastPaint = 0;

function paint(s: SkyState) {
  const l = look(s.alt, s.rising);
  setVar("--sky-top", css(l.top));
  setVar("--sky-bot", css(l.bot));
  setVar("--ink", css(l.ink));
  setVar("--soft", css(l.ink, 0.68));
  setVar("--faint", css(l.ink, 0.24));
  setVar("--hair", css(l.ink, 0.13));
  setVar("--night", s.night.toFixed(2));
  setVar("--lights", s.lights.toFixed(2));
  setVar("--warm", s.warm.toFixed(2));
  setVar("--cloud-hi", css(l.cloudHi));
  setVar("--cloud-lo", css(l.cloudLo));
  setVar("--sun", css(mix(hex("#ffa25e"), hex("#fff3d2"), smooth(2, 25, s.alt))));
  setVar("--win", css(mix(hex("#1a2030"), hex("#f6cf7a"), s.lights)));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", css(l.top));
}

function tick() {
  state = readSky();
  const now = Date.now();
  if (now - lastPaint > 15000) {
    lastPaint = now;
    paint(state);
  }
  tickFns.forEach((f) => f(state));
}

export const sky = {
  place,
  get state() {
    return state;
  },
  start() {
    if (timer) return;
    lastPaint = 0;
    tick();
    timer = window.setInterval(tick, 1000);
  },
  /** Called every second with the current sky (and once right away). */
  onTick(fn: (s: SkyState) => void) {
    tickFns.add(fn);
    fn(state);
    return () => {
      tickFns.delete(fn);
    };
  },
};

export const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
