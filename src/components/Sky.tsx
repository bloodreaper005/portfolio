import { useMemo } from "react";
import { rng } from "../lib/color";

/** The fixed sky behind everything, a field of stars for the night stations, and film grain. */
export function Sky() {
  const stars = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 140 }, () => ({
      x: r() * 100,
      y: r() * 100,
      s: r() < 0.08 ? 1.6 : r() < 0.4 ? 1.05 : 0.7,
      o: 0.35 + r() * 0.65,
    }));
  }, []);
  return (
    <>
      <div className="sky" aria-hidden="true" />
      <div className="stars" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {stars.map((st, i) => (
            <circle key={i} cx={st.x} cy={st.y} r={st.s * 0.09} fill="#fff" opacity={st.o} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
