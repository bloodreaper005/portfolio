import { DAY_END, STATIONS } from "./stations";

/**
 * The day. While the hero is pinned, the film decides the time; after it, the scroll position does —
 * each section's top is pinned to its station's time, and the page colour follows the sky.
 */
export const day = {
  heroActive: true,
  heroMin: 760,
  heroCh: 0,
  min: 760,
  station: 0,
};

// sky colour through the evening, the night and the next dawn
const SKY: [number, string][] = [
  [1130, "#f6dbc7"],
  [1148, "#f2bda4"],
  [1162, "#de9787"],
  [1176, "#4b3b6c"],
  [1205, "#2a2852"],
  [1245, "#151a39"],
  [1310, "#0c1129"],
  [1439, "#080b1c"],
  [1690, "#0a1026"],
  [1728, "#283862"],
  [1752, "#a9c0da"],
  [1770, "#e6eef4"],
];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const SKY_RGB = SKY.map(([m, h]) => [m, hex(h)] as const);

export function skyAt(min: number): number[] {
  if (min <= SKY_RGB[0][0]) return [...SKY_RGB[0][1]];
  for (let i = 0; i < SKY_RGB.length - 1; i++) {
    const [m0, c0] = SKY_RGB[i], [m1, c1] = SKY_RGB[i + 1];
    if (min <= m1) {
      const k = (min - m0) / (m1 - m0);
      return c0.map((v, j) => v + (c1[j] - v) * k);
    }
  }
  return [...SKY_RGB[SKY_RGB.length - 1][1]];
}

const lum = ([r, g, b]: number[]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/** Ink that always reads on the current sky: warm brown by evening, deep blue at dawn, paper at night. */
export function inkFor(min: number, sky: number[]) {
  const dark = min < 1440 ? [58, 29, 18] : [19, 35, 59];
  const light = [246, 239, 229];
  // a short crossover, so the ink never sits halfway between dark and light on a mid-tone sky
  const x = Math.min(1, Math.max(0, (lum(sky) - 0.4) / 0.03));
  const k = x * x * (3 - 2 * x);
  return light.map((v, i) => v + (dark[i] - v) * k);
}

const rgb = (c: number[]) => `rgb(${c.map((v) => Math.round(v)).join(",")})`;
const rgba = (c: number[], a: number) => `rgba(${c.map((v) => Math.round(v)).join(",")},${a})`;

let anchors: [number, number][] = [];
let lastSky = "";

/** Recomputed on resize and when fonts/images change the layout. */
export function measureAnchors() {
  const vh = window.innerHeight;
  const hero = document.querySelector<HTMLElement>(".natsu");
  const list: [number, number][] = [];
  if (hero) list.push([hero.offsetTop + hero.offsetHeight - vh, 1130]);
  for (const s of STATIONS.slice(2)) {
    const el = document.getElementById(s.id);
    if (el) list.push([el.offsetTop - vh * 0.5, s.min]);
  }
  list.push([document.documentElement.scrollHeight - vh, DAY_END]);
  for (let i = 1; i < list.length; i++) list[i][0] = Math.max(list[i][0], list[i - 1][0] + 1);
  anchors = list;
}

function scrollMinutes(y: number) {
  if (!anchors.length) return 1130;
  if (y <= anchors[0][0]) return anchors[0][1];
  for (let i = 0; i < anchors.length - 1; i++) {
    const [y0, m0] = anchors[i], [y1, m1] = anchors[i + 1];
    if (y <= y1) return m0 + ((y - y0) / (y1 - y0)) * (m1 - m0);
  }
  return DAY_END;
}

/** Runs every frame from the shared loop. */
export function tickDay() {
  const hero = document.querySelector<HTMLElement>(".natsu");
  const r = hero?.getBoundingClientRect();
  day.heroActive = !!r && r.bottom > window.innerHeight + 2;
  day.min = day.heroActive ? day.heroMin : scrollMinutes(window.scrollY);

  let st = 0;
  for (let i = 0; i < STATIONS.length; i++) if (day.min >= STATIONS[i].min - 0.5) st = i;
  day.station = st;

  if (!day.heroActive || day.min >= 1100) {
    const sky = skyAt(day.min);
    const key = sky.map((v) => v | 0).join();
    if (key !== lastSky) {
      lastSky = key;
      const ink = inkFor(day.min, sky);
      const root = document.documentElement.style;
      root.setProperty("--day-bg", rgb(sky));
      root.setProperty("--day-ink", rgb(ink));
      root.setProperty("--day-soft", rgba(ink, 0.62));
      root.setProperty("--day-faint", rgba(ink, 0.18));
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", rgb(sky));
    }
  }
}
