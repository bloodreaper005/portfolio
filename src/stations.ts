/*
 * The stops on the line, in page order.
 * `deva` is the big faint Marathi word drawn behind each English title.
 * `looks` set the sky, ink, clock and temperature as you scroll through.
 */
import type { Look, StationLooks } from "./lib/engine";

const T = (h: number, m: number) => h * 60 + m;

export type Station = StationLooks & {
  no: string;
  name: string;
  sub: string;
  note: string;
  deva: string;
};

const peach = { top: "#f6dbc7", bot: "#f2d1bb", ink: "#3a1d12" };
const indigo = { top: "#2d2b5c", bot: "#24224d", ink: "#f4ead9" };
const navy = { top: "#1e2150", bot: "#181a40", ink: "#f2eadb" };
const ink = { top: "#0d1129", bot: "#080a1c", ink: "#ece5d8" };
const deep = { top: "#131838", bot: "#0f1330", ink: "#ece5d8" };
const last = { top: "#141a3d", bot: "#10142f", ink: "#f1e9da" };
const dawn = { top: "#c9d7e9", bot: "#eef0f3", ink: "#1b2440" };

export const STATIONS: Station[] = [
  {
    id: "departure",
    no: "S00",
    name: "Departure",
    sub: "Platform 1",
    note: "06:40 local",
    deva: "प्रवास",
    film: true,
    looks: [
      { top: "#86acd8", bot: "#f1d9c9", ink: "#17223a", time: T(6, 40), temp: 26 },
      { top: "#5b97d8", bot: "#c4def2", ink: "#101c33", time: T(10, 10), temp: 30 },
      { top: "#4a8bd3", bot: "#b3d6f1", ink: "#0e1a30", time: T(13, 30), temp: 33 },
      { top: "#6f9fd6", bot: "#ecd4bc", ink: "#18203a", time: T(16, 20), temp: 32 },
      { top: "#e6a985", bot: "#f6dbc7", ink: "#3a1d12", time: T(18, 25), temp: 29 },
    ],
  },
  {
    id: "about",
    no: "S01",
    name: "About",
    sub: "Who I am",
    note: "the short version",
    deva: "परिचय",
    looks: [
      { ...peach, time: T(18, 40), temp: 28 },
      { ...peach, time: T(19, 5), temp: 27 },
    ],
  },
  {
    id: "experience",
    no: "S02",
    name: "Experience",
    sub: "Departures",
    note: "five so far",
    deva: "अनुभव",
    via: { top: "#b48499", bot: "#cc9aa4", ink: "#2d1520", time: T(19, 15), temp: 27 },
    looks: [
      { ...indigo, time: T(19, 30), temp: 26 },
      { ...indigo, time: T(20, 0), temp: 26 },
    ],
  },
  {
    id: "projects",
    no: "S03",
    name: "Projects",
    sub: "Tickets",
    note: "six of them",
    deva: "प्रकल्प",
    looks: [
      { ...navy, time: T(20, 15), temp: 25 },
      { ...navy, time: T(20, 50), temp: 25 },
    ],
  },
  {
    id: "skills",
    no: "S04",
    name: "Skills",
    sub: "Fireworks",
    note: "click to light one",
    deva: "कौशल्य",
    looks: [
      { ...ink, time: T(21, 0), temp: 24 },
      { ...ink, time: T(21, 45), temp: 24 },
    ],
  },
  {
    id: "education",
    no: "S05",
    name: "Education",
    sub: "The line",
    note: "Mumbai to San Diego",
    deva: "शिक्षण",
    looks: [
      { ...deep, time: T(22, 10), temp: 23 },
      { ...deep, time: T(22, 50), temp: 23 },
    ],
  },
  {
    id: "contact",
    no: "S06",
    name: "Contact",
    sub: "Last train",
    note: "let's talk",
    deva: "संपर्क",
    looks: [
      { ...last, time: T(23, 30), temp: 22 },
      { ...last, time: T(23, 59), temp: 22 },
    ],
  },
  {
    id: "tomorrow",
    no: "S07",
    name: "Tomorrow",
    sub: "First train",
    note: "back to the start",
    deva: "उद्या",
    via: { top: "#3d4b78", bot: "#6f7ca3", ink: "#eef1f6", time: T(28, 40), temp: 21 },
    looks: [
      { ...dawn, time: T(29, 20), temp: 21 },
      { ...dawn, time: T(29, 30), temp: 21 },
    ],
  },
];

export const station = (id: string) => STATIONS.find((s) => s.id === id)!;
export const neighbours = (id: string) => {
  const i = STATIONS.findIndex((s) => s.id === id);
  return { prev: STATIONS[i - 1], next: STATIONS[i + 1] };
};

/** The look used on project pages (no scroll story there). */
export const PROJECT_LOOK: Look = { ...navy, time: T(20, 30), temp: 25 };
