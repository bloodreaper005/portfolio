import { useEffect, useRef } from "react";
import { StationSign } from "../components/StationSign";
import { sound } from "../hero/sound";
import { useScrollVar } from "../lib/scroll";
import { skillCategories } from "../data";

const COLORS = ["#ffd27a", "#ff8a5c", "#ff5277", "#a8e6ff", "#c9a8ff", "#fff1c2", "#8affc1"];
const GOTHIC = `"Zen Kaku Gothic New", "Noto Sans CJK JP", "Yu Gothic", sans-serif`;
const MINCHO = `"Shippori Mincho B1", "Noto Serif CJK JP", "Yu Mincho", serif`;

/** Words the sky writes as you scroll. */
const WORDS: { at: number; text: string; font: string; color: string }[] = [
  { at: 0.1, text: "Robotics", font: `900 1px ${GOTHIC}`, color: "#ffd27a" },
  { at: 0.32, text: "Aerospace", font: `900 1px ${GOTHIC}`, color: "#a8e6ff" },
  { at: 0.54, text: "Embedded", font: `900 1px ${GOTHIC}`, color: "#ff8a5c" },
  { at: 0.76, text: "Sanat", font: `700 1px ${MINCHO}`, color: "#fff1c2" },
];

type Spark = {
  x: number; y: number; px: number; py: number; vx: number; vy: number;
  age: number; life: number; color: string; drag: number; g: number; size: number;
  // text sparks fly to a point, hold, then fall
  tx?: number; ty?: number; ox?: number; oy?: number;
};
type Shell = { x: number; y: number; vx: number; vy: number; ty: number; color: string; word?: (typeof WORDS)[number]; trail: number };

function samplePoints(text: string, font: string, maxW: number, maxH: number) {
  const c = document.createElement("canvas");
  let size = maxH;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.font = font.replace("1px", `${size}px`);
  size *= Math.min(1, maxW / x.measureText(text).width);
  const f = font.replace("1px", `${size}px`);
  x.font = f;
  const w = Math.ceil(x.measureText(text).width), h = Math.ceil(size * 1.3);
  c.width = w; c.height = h;
  x.font = f;
  x.textBaseline = "middle";
  x.fillStyle = "#fff";
  x.fillText(text, 0, h / 2);
  const d = x.getImageData(0, 0, w, h).data;
  const gap = Math.max(3, Math.round(size / 30));
  const pts: [number, number][] = [];
  // jittered, so the letters look scattered by hand rather than printed on a grid
  for (let yy = 0; yy < h; yy += gap) for (let xx = 0; xx < w; xx += gap) {
    const jx = Math.min(w - 1, Math.max(0, Math.round(xx + (Math.random() - 0.5) * gap)));
    const jy = Math.min(h - 1, Math.max(0, Math.round(yy + (Math.random() - 0.5) * gap)));
    if (d[(jy * w + jx) * 4 + 3] > 140) pts.push([jx - w / 2, jy - h / 2]);
  }
  // keep it light: at most ~900 sparks per word
  const step = Math.max(1, Math.ceil(pts.length / 900));
  return pts.filter((_, i) => i % step === 0);
}

/** 技術 — skills, as a fireworks night. Scrolling writes words in the sky; clicking lights your own. */
export function Fireworks() {
  const ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spRef = useRef(0);
  useScrollVar(ref, "pin", (p) => (spRef.current = p));

  useEffect(() => {
    const section = ref.current!, canvas = canvasRef.current!;
    const x = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, raf = 0, last = performance.now(), nextAuto = 0.4, lastSp = 0;
    const sparks: Spark[] = [];
    const shells: Shell[] = [];
    const fired = new Set<number>();

    const size = () => {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    const launch = (tx: number, ty: number, word?: (typeof WORDS)[number]) => {
      const x0 = tx + (Math.random() - 0.5) * W * 0.08;
      const t = 1.1 + Math.random() * 0.3; // seconds to apex
      shells.push({ x: x0, y: H + 10, vx: (tx - x0) / t, vy: (ty - H - 10) / t, ty, color: word?.color ?? COLORS[(Math.random() * COLORS.length) | 0], word, trail: 0 });
    };

    const burst = (s: Shell) => {
      if (s.word) {
        const pts = samplePoints(s.word.text, s.word.font, W * 0.78, Math.min(H * 0.34, W * 0.3));
        for (const [px, py] of pts) {
          sparks.push({ x: s.x, y: s.y, px: s.x, py: s.y, vx: 0, vy: 0, age: 0, life: 3.4 + Math.random() * 0.6, color: Math.random() < 0.18 ? "#ffffff" : s.word.color, drag: 0, g: 0, size: 2.1 + Math.random() * 0.8, tx: W / 2 + px, ty: H * 0.42 + py, ox: s.x, oy: s.y });
        }
        sound.boom(1.2, 0.3);
        return;
      }
      const kind = Math.random();
      const n = kind < 0.25 ? 70 : 110;
      const speed = (Math.min(W, H) / 900) * (kind < 0.25 ? 380 : 520);
      const willow = kind < 0.25;
      const two = kind > 0.8 ? COLORS[(Math.random() * COLORS.length) | 0] : s.color;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.05;
        const v = speed * (0.7 + Math.random() * 0.3);
        sparks.push({
          x: s.x, y: s.y, px: s.x, py: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          age: 0, life: willow ? 2.6 + Math.random() : 1.3 + Math.random() * 0.6,
          color: willow ? "#ffcf7a" : i % 2 ? s.color : two, drag: willow ? 1.6 : 2.4, g: willow ? 90 : 120, size: willow ? 1.8 : 2.2,
        });
      }
      sound.boom(willow ? 0.7 : 1, 0.25 + Math.random() * 0.15);
    };

    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("a, button")) return;
      const r = canvas.getBoundingClientRect();
      launch(e.clientX - r.left, Math.min(e.clientY - r.top, H * 0.75));
    };
    section.addEventListener("click", onClick);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const r = section.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const sp = spRef.current;
      const pinned = r.top <= 1 && r.bottom >= window.innerHeight - 1;

      // scroll milestones write the words (going back below one lets it fire again)
      WORDS.forEach((w, i) => {
        if (sp >= w.at && lastSp < w.at && !fired.has(i)) {
          fired.add(i);
          launch(W / 2, H * 0.42, w);
        }
        if (sp < w.at - 0.06) fired.delete(i);
      });
      const moved = Math.abs(sp - lastSp);
      lastSp = sp;

      // the festival keeps going on its own, livelier while you scroll
      if (!reduced && pinned) {
        nextAuto -= dt * (1 + Math.min(moved * 400, 3));
        if (nextAuto <= 0) {
          nextAuto = 0.7 + Math.random() * 1.1;
          launch(W * (0.12 + Math.random() * 0.76), H * (0.14 + Math.random() * 0.3));
        }
      }

      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      x.globalCompositeOperation = "lighter";
      x.lineCap = "round";

      for (let i = shells.length - 1; i >= 0; i--) {
        const s = shells[i];
        const ox = s.x, oy = s.y;
        s.x += s.vx * dt; s.y += s.vy * dt;
        x.strokeStyle = "rgba(255, 220, 170, 0.7)";
        x.lineWidth = 1.6;
        x.beginPath(); x.moveTo(ox, oy + 14); x.lineTo(s.x, s.y); x.stroke();
        if (s.y <= s.ty) {
          shells.splice(i, 1);
          burst(s);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.age += dt;
        if (p.age >= p.life) { sparks.splice(i, 1); continue; }
        p.px = p.x; p.py = p.y;
        if (p.tx !== undefined) {
          // fly into the letter, hold it, then let it fall
          const k = Math.min(1, p.age / 0.75), e = 1 - Math.pow(1 - k, 4);
          if (p.age < 2.2) {
            p.x = p.ox! + (p.tx - p.ox!) * e + Math.sin(p.age * 9 + p.tx) * 0.4;
            p.y = p.oy! + (p.ty! - p.oy!) * e + Math.cos(p.age * 8 + p.ty!) * 0.4;
          } else {
            p.vy += 60 * dt;
            p.y += p.vy * dt;
          }
        } else {
          p.vx *= Math.exp(-p.drag * dt); p.vy *= Math.exp(-p.drag * dt);
          p.vy += p.g * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        const fade = Math.min(1, (p.life - p.age) / (p.life * 0.45));
        const flicker = p.age > p.life * 0.6 ? (Math.random() < 0.5 ? 0.35 : 1) : 1;
        x.strokeStyle = p.color;
        x.beginPath(); x.moveTo(p.px, p.py); x.lineTo(p.x + 0.01, p.y + 0.01);
        // a soft halo, then the hot core
        x.globalAlpha = fade * flicker * 0.16;
        x.lineWidth = p.size * 4;
        x.stroke();
        x.globalAlpha = fade * flicker;
        x.lineWidth = p.size;
        x.stroke();
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = "source-over";
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      section.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <section ref={ref} id="skills" className="hb">
      <div className="hb__stage">
        <canvas ref={canvasRef} className="hb__sky" aria-hidden="true" />
        <StationSign id="skills" />
        <dl className="hb__skills">
          {skillCategories.map((c) => (
            <div key={c.title}>
              <dt>{c.title}</dt>
              <dd>{c.skills.join(" · ")}</dd>
            </div>
          ))}
        </dl>
        <p className="hb__hint">
          <span className="hb__click">Click anywhere to light one</span>
          <span className="hb__tap">Tap anywhere to light one</span>
        </p>
      </div>
    </section>
  );
}
