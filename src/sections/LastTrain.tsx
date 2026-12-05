import { useRef } from "react";
import { StationSign } from "../components/StationSign";
import { sound } from "../hero/sound";
import { useScrollVar } from "../lib/scroll";
import { profile } from "../data";

type Credit = [jp: string, en: string, value: string, href?: string];

const CREDITS: Credit[] = [
  ["連絡", "Email", profile.email, `mailto:${profile.email}`],
  ["繋がり", "LinkedIn", "linkedin.com/in/sanat-pednekar ↗", "https://linkedin.com/in/sanat-pednekar"],
  ["コード", "GitHub", "github.com/sanatpednekar ↗", "https://github.com/sanatpednekar"],
  ["履歴書", "Resume", "Download the PDF ↓", profile.resume],
  ["拠点", "Based in", profile.location],
  ["希望", "Looking for", profile.lookingFor],
  ["技術", "Built with", "React · WebGL2 · Canvas · Web Audio · no animation libraries"],
];

/** 終電 — the last train of the night goes by, carrying the contact details. */
export function LastTrain() {
  const ref = useRef<HTMLElement>(null);
  const trainRef = useRef<HTMLDivElement>(null);
  useScrollVar(ref, "pass", (p) => sound.rumble(Math.max(0, 1 - Math.abs(p - 0.42) / 0.22)));
  useScrollVar(trainRef, "pass");
  return (
    <section ref={ref} id="contact" className="lt">
      <StationSign id="contact" />
      <div className="lt__say">
        <p className="lt__jp" lang="ja">本日の最終電車です。</p>
        <p className="lt__en">This is the last train tonight.</p>
        <p className="lt__pitch">
          If you're building robots, aircraft, or hardware that has to work the first time, I'd love to hear about it.{" "}
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
      </div>

      <div ref={trainRef} className="lt__train" aria-hidden="true">
        {/* horizontal-only blur: the windows smear into light, like a train seen from the platform */}
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id="lt-motion" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="18 1" />
            <feComponentTransfer><feFuncA type="linear" slope="1.3" /></feComponentTransfer>
          </filter>
        </svg>
        <div className="lt__cars" />
      </div>

      <dl className="lt__credits">
        {CREDITS.map(([jp, en, v, href]) => (
          <div key={en}>
            <dt><span lang="ja">{jp}</span> {en}</dt>
            <dd>
              {href ? (
                <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{v}</a>
              ) : v}
            </dd>
          </div>
        ))}
      </dl>
      <p className="lt__contact">Sanat Pednekar, mechanical engineer.</p>
    </section>
  );
}
