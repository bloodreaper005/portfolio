/**
 * natsu — one afternoon.
 * Everything here is measured from source/film.mp4 (30.25s, 3 scenes joined):
 *   0.0 – 10.0   opening: wind chime → rise past the roof → cumulus sky
 *   9.4 – 10.0   crossfade into the traffic light
 *  10.0 – 13.46  traffic light: red 10.0 · green 10.33 · amber 12.0 · red 12.67
 *  13.46 – 17.17 level crossing, train runs right → left (≈13.5 – 16.7)
 *  17.17 – 20.25 boy cycles away · 20.25 cut into the closing scene
 *  20.25 – 30.25 he disappears, camera tilts up to the golden-hour sky
 */
export const FILM_SECONDS = 30.25;
export const WORD = "Sanat Pednekar";

/** Hard cuts in the film (seconds) — the hero adds an anime-style flash on each. */
export const CUTS = [13.46, 17.17];

/** Where things are in the frame (video uv, 0..1, y down). */
export const CHIME = { x: 0.545, y: 0.27 };
export const TRAIN_BAND = { y0: 0.5, y1: 0.79 };

/** Height of the pinned scroll track, in viewport heights. */
export const TRACK_VH = 1000;

/**
 * Beat map: scroll progress → film time. Flat stretches are "holds"
 * (the film lingers on a beat); steep ones move quickly between beats.
 */
export const BEATS: [p: number, t: number][] = [
  [0.0, 0.0],
  [0.04, 0.0], //   hold — the chime rings on the first scroll
  [0.12, 3.6], //   the chime sways, camera starts to rise
  [0.17, 5.4], //   past the roof
  [0.2, 6.2],
  [0.3, 8.7], //    slow: the title behind the cloud
  [0.33, 10.05], // crossfade → RED
  [0.355, 10.22], // hold: STOP
  [0.37, 10.5], //  → GREEN
  [0.415, 11.4], // hold-ish: GO
  [0.43, 12.08], // → AMBER
  [0.46, 12.5], //  hold: SLOW DOWN
  [0.475, 12.75], // → RED again
  [0.51, 13.3], //  hold: WAIT
  [0.525, 13.5], // cut → the crossing
  [0.665, 16.85], // the train passes
  [0.68, 17.25], // cut → the ride
  [0.79, 23.0], //  he rides away
  [0.85, 26.0], //  tilt up into the golden sky
  [0.94, 30.2], //  golden hour
  [1.0, 30.2], //   hold for the ending
];

export function timeAt(p: number): number {
  if (p <= 0) return 0;
  for (let i = 0; i < BEATS.length - 1; i++) {
    const [p0, t0] = BEATS[i], [p1, t1] = BEATS[i + 1];
    if (p <= p1) return t0 + (t1 - t0) * ((p - p0) / (p1 - p0));
  }
  return BEATS[BEATS.length - 1][1];
}

/** Chapters, by film time. */
export const CHAPTERS = [
  { n: "01", name: "Breeze", jp: "風", t: 0 },
  { n: "02", name: "Sky", jp: "空", t: 4.2 },
  { n: "03", name: "Signal", jp: "信号", t: 9.7 },
  { n: "04", name: "Crossing", jp: "踏切", t: 13.46 },
  { n: "05", name: "Ride", jp: "道", t: 17.17 },
  { n: "06", name: "Golden hour", jp: "夕方", t: 24.5 },
] as const;
export const chapterAt = (t: number) => {
  let c = 0;
  CHAPTERS.forEach((ch, i) => t >= ch.t && (c = i));
  return c;
};

/** The traffic light, by film time. */
export const SIGNALS = [
  { from: 10.0, to: 10.33, state: "red", jp: "設計", en: "Model it.", rgb: [1, 0.16, 0.2] },
  { from: 10.33, to: 12.0, state: "green", jp: "製作", en: "Build it.", rgb: [0.1, 0.95, 0.72] },
  { from: 12.0, to: 12.67, state: "amber", jp: "試験", en: "Test it.", rgb: [1, 0.66, 0.12] },
  { from: 12.67, to: 13.46, state: "red", jp: "飛行", en: "Fly it.", rgb: [1, 0.16, 0.2] },
] as const;
export const signalAt = (t: number) => SIGNALS.findIndex((s) => t >= s.from && t < s.to);

/** The afternoon clock: 12:40 → 18:50 across the film; 34° → 27°. */
export function clockAt(t: number) {
  const k = Math.min(1, Math.max(0, t / FILM_SECONDS));
  const mins = Math.round(12 * 60 + 40 + k * (6 * 60 + 10));
  const hh = String(Math.floor(mins / 60)).padStart(2, "0"), mm = String(mins % 60).padStart(2, "0");
  return { time: `${hh}:${mm}`, temp: Math.round(34 - k * 7), sun: k, min: 12 * 60 + 40 + k * (6 * 60 + 10) };
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};
/** 0 → 1 → 0 between a and b. */
export const bump = (a: number, b: number, v: number) => Math.sin(clamp((v - a) / (b - a)) * Math.PI);
