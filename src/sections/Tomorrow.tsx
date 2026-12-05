import { profile } from "../data";
import { StationBoard } from "../components/StationBoard";
import { neighbours, station } from "../stations";

export function Tomorrow() {
  const st = station("tomorrow");
  const { prev } = neighbours("tomorrow");
  return (
    <section className="st st-tmr" id="tomorrow" data-station="tomorrow">
      <div className="tmr">
        <span className="deva tmr-deva" aria-hidden="true" lang="mr">
          पुन्हा भेटू.
        </span>
        <h3 className="tmr-h">See you tomorrow.</h3>
        <p className="tmr-p">The first train leaves at 05:30. It goes back to the start.</p>
      </div>
      <StationBoard st={st} prev={prev} next={{ id: "top", name: "First train", sub: "" }} nextUp />
      <footer className="foot mono">
        <span>© {new Date().getFullYear()} {profile.name} · a portfolio in one scroll</span>
        <span>Made in {profile.location.split(",")[0]}</span>
      </footer>
    </section>
  );
}
