import { useEffect } from "react";
import { Hud } from "../components/Hud";
import { NatsuHero } from "../hero/NatsuHero";
import { About } from "../sections/About";
import { Education } from "../sections/Education";
import { Experience } from "../sections/Experience";
import { Fireworks } from "../sections/Fireworks";
import { LastTrain } from "../sections/LastTrain";
import { Projects } from "../sections/Projects";
import { Tomorrow } from "../sections/Tomorrow";
import { useReveal } from "../lib/scroll";

/** One day on the Sanat line: the afternoon film, then about, education, experience, projects, skills, contact and tomorrow. */
export default function Home() {
  useReveal();
  // arriving from a project page with /#projects: jump to it once the page has laid out
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "auto" }), 60);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <a className="skip" href="#about">Skip the intro</a>
      <Hud />
      <main id="top">
        <NatsuHero />
        <About />
        <Education />
        <Experience />
        <Projects />
        <Fireworks />
        <LastTrain />
        <Tomorrow />
      </main>
    </>
  );
}
