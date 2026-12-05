import { useEffect, useRef } from "react";
import { StationSign } from "../components/StationSign";
import { sound } from "../hero/sound";
import { useScrollVar } from "../lib/scroll";

/** 明日 — dawn. The chime from the first scene rings again, and the first train goes back to the start. */
export function Tomorrow() {
  const ref = useRef<HTMLElement>(null);
  useScrollVar(ref, "pass");
  useEffect(() => {
    let rang = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !rang) {
        rang = true;
        sound.chime(0.8);
      } else if (!e.isIntersecting) rang = false;
    }, { threshold: 0.6 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="ashita" className="tm">
      <span className="tm__sun" aria-hidden="true" />
      <p className="tm__jp" lang="ja">またね。</p>
      <p className="tm__en">See you tomorrow. The first train leaves at 05:30, and it goes back to the start.</p>
      <StationSign id="ashita" align="center" nextHref="#top" nextLabel={{ kanji: "始発", en: "First train", arrow: "↑" }} />
      <p className="tm__foot">
        <span>© {new Date().getFullYear()} Sanat Pednekar</span>
        <span>Made in San Francisco</span>
      </p>
    </section>
  );
}
