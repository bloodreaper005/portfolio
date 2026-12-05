import { STATIONS, fmtClock, stationById } from "../stations";

type Props = {
  id: string;
  /** override the arrows' targets (defaults: previous / next station) */
  prevHref?: string;
  nextHref?: string;
  nextLabel?: { kanji: string; en: string; arrow?: string };
  align?: "center" | "left";
  className?: string;
  as?: "h1" | "h2";
};

/**
 * A Japanese station sign (駅名標): kana, the station name, the romaji,
 * and the line's colour band carrying the previous and next stations — which are the links.
 */
export function StationSign({ id, prevHref, nextHref, nextLabel, align = "left", className = "", as: H = "h2" }: Props) {
  const i = STATIONS.findIndex((s) => s.id === id);
  const s = stationById(id);
  const prev = STATIONS[i - 1];
  const next = STATIONS[i + 1];
  const nl = nextLabel ?? (next && { kanji: next.kanji, en: next.en });
  return (
    <div className={`sign sign--${align} ${className}`}>
      <div className="sign__head">
        <p className="sign__no">
          <span>N{String(i).padStart(2, "0")}</span>
          <span>{fmtClock(s.min)}</span>
        </p>
        <p className="sign__kana" lang="ja">{s.kana}</p>
        <H className="sign__name">
          <span className="sign__kanji" lang="ja">{s.kanji}</span>
          <span className="sign__roman">
            {s.romaji} <span className="sign__en">— {s.en}</span>
          </span>
        </H>
      </div>
      <nav className="sign__band" aria-label="Stations">
        {prev ? (
          <a className="sign__prev" href={prevHref ?? `#${prev.id}`}>
            <span className="sign__arrow" aria-hidden="true">←</span>
            <span lang="ja">{prev.kanji}</span>
            <span className="sign__bandEn">{prev.en}</span>
          </a>
        ) : <span />}
        {nl && (
          <a className="sign__next" href={nextHref ?? `#${next?.id ?? "top"}`}>
            <span className="sign__bandEn">{nl.en}</span>
            <span lang="ja">{nl.kanji}</span>
            <span className="sign__arrow" aria-hidden="true">{nl.arrow ?? "→"}</span>
          </a>
        )}
      </nav>
    </div>
  );
}
