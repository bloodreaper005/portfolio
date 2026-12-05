import { useRef } from "react";
import { cssVars, useScrollVar } from "../lib/scroll";

const LINES: [string, string][] = [
  ["ロボットの腕が、", "A robot arm threads a cable by feel."],
  ["機体が浮かんで、", "A tilt-rotor swings from hover into flight."],
  ["センサーが流れて、", "An ESP32 streams 14 channels at 350 Hz."],
  ["グライダーが降りて、", "A glider finds its own way down."],
  ["三十人で、世界五位。", "Thirty engineers finish fifth in the world."],
  ["設計から、飛行まで。", "One engineer, end to end."],
];

/** 紹介 — who I am, one line per scroll, while the sun goes down behind it. */
export function About() {
  const ref = useRef<HTMLElement>(null);
  useScrollVar(ref, "pin");
  return (
    <section ref={ref} id="about" className="dusk" aria-label="About">
      <div className="dusk__stage">
        <span className="dusk__sun" aria-hidden="true" />
        <div className="dusk__left">
          <div className="dusk__en">
            {LINES.map(([, en], i) => (
              <p key={i} style={cssVars({ "--i": i })}>{en}</p>
            ))}
          </div>
          <div className="dusk__about">
            <p className="dusk__meta">Mechanical engineer · M.S. UC San Diego · San Francisco</p>
            <p className="dusk__lede">
              I'm <b>Sanat Pednekar</b>. I work where robotics, aerospace and embedded systems meet: ESP32 firmware, ROS2
              manipulation, VTOL flight control, structural health monitoring. I care about machines that hold up in the real
              world, not just in simulation. Now in San Francisco, looking for full-time roles in robotics, aerospace and hardware.
            </p>
          </div>
        </div>
        <div className="dusk__jp" lang="ja" aria-hidden="true">
          {LINES.map(([jp], i) => (
            <p key={i} style={cssVars({ "--i": i })}>{jp}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
