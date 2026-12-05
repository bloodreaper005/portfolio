/** The Sanat line: every section of the page is a station, and the whole page is one day. */
export type Station = {
  id: string;
  kanji: string;
  kana: string;
  romaji: string;
  en: string;
  /** minutes since midnight of day one (past 1440 = the next morning) */
  min: number;
};

export const STATIONS: Station[] = [
  { id: "top", kanji: "午後", kana: "ごご", romaji: "Gogo", en: "Afternoon", min: 760 },
  { id: "about", kanji: "紹介", kana: "しょうかい", romaji: "Shōkai", en: "About", min: 1130 },
  { id: "education", kanji: "学歴", kana: "がくれき", romaji: "Gakureki", en: "Education", min: 1150 },
  { id: "experience", kanji: "経歴", kana: "けいれき", romaji: "Keireki", en: "Experience", min: 1180 },
  { id: "projects", kanji: "作品", kana: "さくひん", romaji: "Sakuhin", en: "Projects", min: 1230 },
  { id: "skills", kanji: "技術", kana: "ぎじゅつ", romaji: "Gijutsu", en: "Skills", min: 1260 },
  { id: "contact", kanji: "終電", kana: "しゅうでん", romaji: "Shūden", en: "Contact", min: 1439 },
  { id: "ashita", kanji: "明日", kana: "あした", romaji: "Ashita", en: "Tomorrow", min: 1740 },
];

export const DAY_END = 1770; // 05:30, the first train

export const stationById = (id: string) => STATIONS.find((s) => s.id === id)!;

export function fmtClock(min: number) {
  const m = Math.round(min) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
