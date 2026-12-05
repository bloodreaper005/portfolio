import type { ReactNode } from "react";
import { profile, socials } from "../data";
import { StationBoard } from "../components/StationBoard";
import { useSky } from "../lib/hooks";
import { neighbours, station } from "../stations";

const link = (label: string) => socials.find((s) => s.label === label)?.href ?? "#";
const bare = (u: string) => u.replace(/^https?:\/\//, "").replace(/^mailto:/, "");

/** Contact, told as the last train of the night, with credits. */
/** "tonight", "this evening"... by the visitor's own clock. */
function partOfDay(mins: number) {
  const h = mins / 60;
  if (h >= 5 && h < 12) return "this morning";
  if (h >= 12 && h < 17) return "this afternoon";
  if (h >= 17 && h < 21) return "this evening";
  return "tonight";
}

export function LastTrain() {
  const { mins } = useSky();
  const st = station("contact");
  const { prev, next } = neighbours("contact");
  const rows: { k: string; v: ReactNode }[] = [
    { k: "Email", v: <a href={`mailto:${profile.email}`}>{profile.email} ↗</a> },
    { k: "LinkedIn", v: <a href={link("LinkedIn")} target="_blank" rel="noopener noreferrer">{bare(link("LinkedIn"))} ↗</a> },
    { k: "GitHub", v: <a href={link("GitHub")} target="_blank" rel="noopener noreferrer">{bare(link("GitHub"))} ↗</a> },
    { k: "Resume", v: <a href={profile.resume} target="_blank" rel="noopener">Download the PDF ↓</a> },
    { k: "Based in", v: profile.location },
    { k: "Looking for", v: profile.lookingFor },
    { k: "Type", v: "Zen Kaku Gothic New · Shippori Mincho B1 · Geist Mono · Tiro Devanagari Marathi" },
    { k: "Built with", v: "React · Vite · Canvas · Web Audio · no animation libraries" },
    { k: "Inspired by", v: <a href="https://natsu-line.vercel.app/" target="_blank" rel="noopener noreferrer">natsu, by Alok Yadav ↗</a> },
  ];

  return (
    <section className="st st-last" id="contact" data-station="contact">
      <StationBoard st={st} prev={prev} next={next} />
      <div className="lt2">
        <p className="deva lt2-deva" aria-hidden="true" lang="mr">
          आजची शेवटची गाडी.
        </p>
        <h3 className="lt2-h">This is the last train {partOfDay(mins)}.</h3>
        <p className="lt2-sub">If you're building robots, aircraft, or hardware that has to work the first time, I'd love to hear about it.</p>
        <a className="lt2-cta" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
      </div>
      <div className="lt2-strip" aria-hidden="true">
        <i />
      </div>
      <div className="lt2-credits">
        <dl>
          {rows.map((r) => (
            <div key={r.k}>
              <dt className="mono">{r.k}</dt>
              <dd>{r.v}</dd>
            </div>
          ))}
        </dl>
        <p className="lt2-sign">
          {profile.name}, mechanical engineer. <a href={link("GitHub")} target="_blank" rel="noopener noreferrer">{bare(link("GitHub"))} ↗</a>
        </p>
      </div>
    </section>
  );
}
