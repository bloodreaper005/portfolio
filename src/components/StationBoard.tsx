import { useLocation, useNavigate } from "react-router-dom";
import { engine } from "../lib/engine";
import { clock } from "../lib/color";
import type { Station } from "../stations";

type Stop = Pick<Station, "id" | "name" | "sub">;

/** The yellow line band: previous stop on the left, next stop on the right. */
export function Band({ prev, next, nextUp }: { prev?: Stop; next?: Stop; nextUp?: boolean }) {
  const loc = useLocation();
  const nav = useNavigate();
  const go = (id: string) => {
    if (loc.pathname.startsWith("/project/")) nav(id === "top" ? "/" : `/#${id}`);
    else engine.scrollTo(id);
  };
  return (
    <nav className="band" aria-label="Line">
      {prev ? (
        <button type="button" onClick={() => go(prev.id)}>
          <span className="arr arr-l">←</span>
          <b>{prev.name}</b>
          <span className="hide-s">{prev.sub}</span>
        </button>
      ) : (
        <span />
      )}
      {next ? (
        <button type="button" onClick={() => go(nextUp ? "top" : next.id)}>
          <span className="hide-s">Next:</span>
          <b>{next.name}</b>
          <span className={`arr ${nextUp ? "arr-u" : "arr-d"}`}>{nextUp ? "↑" : "↓"}</span>
        </button>
      ) : (
        <span />
      )}
    </nav>
  );
}

/** Centered station name board, like the signs on a platform. */
export function StationBoard({ st, prev, next, nextUp, as = "h2" }: { st: Station; prev?: Stop; next?: Stop; nextUp?: boolean; as?: "h1" | "h2" }) {
  const H = as;
  return (
    <>
      <header className="sb">
        <p className="sb-no">
          {st.no} {clock(st.looks[0].time)}
        </p>
        <div className="sb-tw">
          <span className="deva sb-deva" aria-hidden="true" lang="mr">
            {st.deva}
          </span>
          <H className="sb-title">{st.name}</H>
        </div>
        <p className="sb-sub">
          <b>{st.sub}</b> <i className="sb-rule" aria-hidden="true" /> <span>{st.note}</span>
        </p>
      </header>
      <Band prev={prev} next={next} nextUp={nextUp} />
    </>
  );
}
