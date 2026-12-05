import { StationSign } from "../components/StationSign";
import { education } from "../data";

const JP: Record<string, { kanji: string; kana: string }> = {
  "University of Mumbai": { kanji: "大学", kana: "だいがく" },
  "UC San Diego": { kanji: "大学院", kana: "だいがくいん" },
};

/** 学歴 — two degrees, drawn as two stops on the line, oldest first. */
export function Education() {
  const stops = [...education].reverse();
  return (
    <section id="education" className="ed">
      <StationSign id="education" />
      <p className="ed__lede">Two degrees, one line from Mumbai to San Diego.</p>
      <ol className="ed__line">
        {stops.map((e, i) => (
          <li key={e.school} className="ed__stop" data-reveal style={{ transitionDelay: `${i * 0.15}s` }}>
            <span className="ed__dot" aria-hidden="true" />
            <p className="ed__when">{e.period}</p>
            <p className="ed__kana" lang="ja">{JP[e.school]?.kana}</p>
            <p className="ed__kanji" lang="ja">{JP[e.school]?.kanji}</p>
            <h3 className="ed__school">{e.school}</h3>
            <p className="ed__degree">{e.degree}</p>
            <p className="ed__place">{e.location}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
