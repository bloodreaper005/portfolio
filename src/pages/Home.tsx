import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { engine } from "../lib/engine";
import { STATIONS } from "../stations";
import { HeroFilm } from "../hero/HeroFilm";
import { About } from "../sections/About";
import { Departures } from "../sections/Departures";
import { Tickets } from "../sections/Tickets";
import { Fireworks } from "../sections/Fireworks";
import { Route } from "../sections/Route";
import { LastTrain } from "../sections/LastTrain";
import { Tomorrow } from "../sections/Tomorrow";
import "../sections/sections.css";

export function Home() {
  const { hash } = useLocation();

  useEffect(() => {
    engine.setFixed(null);
    engine.define(STATIONS);
    void document.fonts?.ready.then(() => engine.refresh());
  }, []);

  // Arriving from a project page with /#projects (or any station id).
  useEffect(() => {
    const id = hash.replace("#", "");
    if (!id) {
      window.scrollTo(0, 0);
      return;
    }
    const t = window.setTimeout(() => engine.scrollTo(id, false), 60);
    return () => window.clearTimeout(t);
  }, [hash]);

  return (
    <main>
      <a
        className="skip"
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          engine.scrollTo("about", false);
        }}
      >
        Skip the intro
      </a>
      <HeroFilm />
      <About />
      <Departures />
      <Tickets />
      <Fireworks />
      <Route />
      <LastTrain />
      <Tomorrow />
    </main>
  );
}
