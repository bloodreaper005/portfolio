/*
 * The stops on the line, in page order.
 * (The colours aren't set here any more: they follow the visitor's real
 * time of day. See src/lib/sky.ts.)
 */
export type Station = {
  id: string;
  no: string;
  name: string;
  sub: string;
  note: string;
};

export const STATIONS: Station[] = [
  { id: "departure", no: "S00", name: "Departure", sub: "Platform 1", note: "your local time" },
  { id: "about", no: "S01", name: "About", sub: "Who I am", note: "the short version" },
  { id: "experience", no: "S02", name: "Experience", sub: "Departures", note: "five so far" },
  { id: "projects", no: "S03", name: "Projects", sub: "Tickets", note: "six of them" },
  { id: "skills", no: "S04", name: "Skills", sub: "Fireworks", note: "click to light one" },
  { id: "education", no: "S05", name: "Education", sub: "The line", note: "Mumbai to San Diego" },
  { id: "contact", no: "S06", name: "Contact", sub: "Last train", note: "let's talk" },
  { id: "tomorrow", no: "S07", name: "Tomorrow", sub: "First train", note: "back to the start" },
];

export const station = (id: string) => STATIONS.find((s) => s.id === id)!;
export const neighbours = (id: string) => {
  const i = STATIONS.findIndex((s) => s.id === id);
  return { prev: STATIONS[i - 1], next: STATIONS[i + 1] };
};
