import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { clamp, css, hex, mix, rng } from "../lib/color";
import type { Frame } from "../lib/engine";

export type SceneryApi = { update: (p: number, vis: number[], f: Frame) => void };

const SUN_HI = hex("#fff3d2");
const SUN_LO = hex("#ffa25e");
const CLOUD_HI_DAY = hex("#ffffff");
const CLOUD_HI_WARM = hex("#fff0e4");
const CLOUD_LO_DAY = hex("#b9c7dc");
const CLOUD_LO_WARM = hex("#d7aeb4");

/** A towering cumulus: a shadow layer, then soft lit puffs on top, flat base. */
function Cumulus({ seed, w, h, tower = 0.5 }: { seed: number; w: number; h: number; tower?: number }) {
  const base = h * 0.8;
  const puffs = useMemo(() => {
    const r = rng(seed);
    const out: [number, number, number][] = [];
    for (let i = 0; i < 12; i++) {
      const x = w * (0.05 + 0.9 * (i / 11)) + (r() - 0.5) * w * 0.03;
      const rad = h * (0.09 + r() * 0.08);
      out.push([x, base - rad * 0.55, rad]);
    }
    for (let i = 0; i < 10; i++) {
      const x = w * (0.14 + 0.72 * r());
      const rad = h * (0.11 + r() * 0.1);
      out.push([x, base - h * (0.2 + r() * 0.14), rad]);
    }
    const towerN = Math.round(4 + tower * 9);
    for (let i = 0; i < towerN; i++) {
      const k = i / towerN;
      const x = w * (0.3 + 0.38 * r());
      const rad = h * (0.09 + r() * 0.08) * (1 - k * 0.3);
      out.push([x, base - h * (0.34 + k * 0.44 * tower + r() * 0.06), rad]);
    }
    return out;
  }, [seed, w, h, tower, base]);
  const id = `cu${seed}`;
  const sd = w * 0.006;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} overflow="visible" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}g`} cx="0.4" cy="0.32" r="0.68">
          <stop offset="0" style={{ stopColor: "var(--cloud-hi)" }} />
          <stop offset="0.62" style={{ stopColor: "var(--cloud-hi)" }} />
          <stop offset="1" style={{ stopColor: "var(--cloud-hi)", stopOpacity: 0 }} />
        </radialGradient>
        <filter id={`${id}f`} x="-30%" y="-40%" width="160%" height="180%">
          <feGaussianBlur stdDeviation={sd} />
        </filter>
        <filter id={`${id}s`} x="-30%" y="-40%" width="160%" height="180%">
          <feGaussianBlur stdDeviation={sd * 2.2} />
        </filter>
        <clipPath id={`${id}c`}>
          <rect x={-w} y={-h} width={w * 3} height={base + h * 1.02} />
        </clipPath>
      </defs>
      <g filter={`url(#${id}s)`}>
        <g clipPath={`url(#${id}c)`} style={{ fill: "var(--cloud-lo)" }}>
          {puffs.map(([x, y, r], i) => (
            <circle key={i} cx={x + r * 0.1} cy={y + r * 0.16} r={r} />
          ))}
        </g>
      </g>
      <g filter={`url(#${id}f)`}>
        <g clipPath={`url(#${id}c)`} fill={`url(#${id}g)`}>
          {puffs.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r * 0.97} />
          ))}
        </g>
      </g>
    </svg>
  );
}

/** Mumbai's suburban skyline: low blocks, a few towers, black water tanks on the roofs. */
function City({ seed, h, density, cls }: { seed: number; h: number; density: number; cls: string }) {
  const W = 1600;
  const items = useMemo(() => {
    const r = rng(seed);
    const out: { x: number; w: number; h: number; tank: boolean; ant: boolean; tree: boolean }[] = [];
    let x = -30;
    while (x < W + 30) {
      const tall = r() < 0.1 * density;
      const bw = tall ? 46 + r() * 40 : 38 + r() * 96;
      const bh = tall ? h * (0.62 + r() * 0.34) : h * (0.16 + r() * 0.3 * density);
      out.push({ x, w: bw, h: bh, tank: !tall && r() < 0.6, ant: r() < 0.18, tree: r() < 0.25 });
      x += bw + (r() < 0.25 ? 6 + r() * 18 : 0);
    }
    return out;
  }, [seed, h, density]);
  return (
    <svg className={cls} viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {items.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={h - b.h} width={b.w} height={b.h} />
          {b.tank && <rect x={b.x + b.w * 0.55} y={h - b.h - 13} width={15} height={13} rx={3} />}
          {b.tank && <rect x={b.x + b.w * 0.2} y={h - b.h - 4} width={b.w * 0.25} height={4} />}
          {b.ant && <rect x={b.x + b.w * 0.3} y={h - b.h - 26} width={2} height={26} />}
          {b.tree && <circle cx={b.x + b.w * 0.8} cy={h - 14} r={18} />}
        </g>
      ))}
    </svg>
  );
}

/** Overhead catenary: sagging messenger wire, straight contact wire, droppers between. */
function Wires() {
  const droppers = [];
  for (let x = 40; x < 1600; x += 92) {
    const t = x / 1600;
    const sag = 4 * t * (1 - t);
    droppers.push(<line key={x} x1={x} x2={x} y1={64 + sag * 58} y2={128} />);
  }
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
      <path d="M-20 22 Q 800 88 1620 22" strokeWidth="1" opacity="0.55" />
      <path d="M-20 64 Q 800 180 1620 64" strokeWidth="1.6" />
      <path d="M-20 128 L 1620 128" strokeWidth="1.8" />
      <g strokeWidth="0.8" opacity="0.8">{droppers}</g>
      <path d="M-20 160 Q 800 230 1620 160" strokeWidth="1" opacity="0.45" />
    </svg>
  );
}

/** Lattice mast with a cantilever arm reaching out to the wires. */
function Mast() {
  const bars = [];
  for (let y = 40; y < 860; y += 34) bars.push(<path key={y} d={`M4 ${y} L22 ${y + 17} M22 ${y + 17} L4 ${y + 34}`} />);
  return (
    <svg viewBox="0 0 220 900" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
      <g className="mast-steel">
        <rect x="0" y="20" width="4" height="880" />
        <rect x="22" y="20" width="4" height="880" />
        <g strokeWidth="1.6" fill="none">{bars}</g>
        <rect x="0" y="54" width="210" height="5" />
        <rect x="0" y="116" width="170" height="4" />
        <path d="M24 60 L120 116" strokeWidth="3" fill="none" />
        <rect x="150" y="40" width="10" height="26" rx="4" className="ins" />
        <rect x="186" y="112" width="12" height="18" rx="4" className="ins" />
      </g>
    </svg>
  );
}

export const Scenery = forwardRef<SceneryApi>(function Scenery(_, ref) {
  const sun = useRef<HTMLDivElement>(null);
  const clouds = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const city = useRef<HTMLDivElement>(null);
  const mast = useRef<HTMLDivElement>(null);
  const plat = useRef<HTMLDivElement>(null);
  const lastWarm = useRef(-1);

  useImperativeHandle(
    ref,
    () => ({
      update(p, vis, f) {
        const s = sun.current;
        if (s) {
          const x = 0.12 + 0.7 * p;
          const y = 0.62 - 0.48 * Math.sin(Math.PI * clamp(p)) - 0.02 * p;
          s.style.transform = `translate3d(${(x * f.vw).toFixed(1)}px, ${(y * f.vh).toFixed(1)}px, 0)`;
        }
        const warm = Math.pow(1 - Math.sin(Math.PI * p), 1.6);
        if (root.current && Math.abs(warm - lastWarm.current) > 0.004) {
          lastWarm.current = warm;
          const st = root.current.style;
          st.setProperty("--sun", css(mix(SUN_HI, SUN_LO, warm)));
          st.setProperty("--cloud-hi", css(mix(CLOUD_HI_DAY, CLOUD_HI_WARM, warm)));
          st.setProperty("--cloud-lo", css(mix(CLOUD_LO_DAY, CLOUD_LO_WARM, Math.pow(warm, 0.8))));
        }
        if (clouds.current) clouds.current.style.transform = `translate3d(${(-p * 0.08 * f.vw).toFixed(1)}px, ${(-p * 0.16 * f.vh).toFixed(1)}px, 0)`;
        const off = vis[3];
        if (city.current) city.current.style.opacity = (1 - off).toFixed(3);
        if (mast.current) mast.current.style.opacity = (1 - off).toFixed(3);
        if (plat.current) plat.current.style.transform = `translate3d(0, ${(off * 14).toFixed(2)}vh, 0)`;
      },
    }),
    [],
  );

  return (
    <div className="scn" ref={root} aria-hidden="true">
      <div className="h-sun" ref={sun}>
        <i />
      </div>
      <div className="h-clouds" ref={clouds}>
        <div className="h-cloud c1">
          <Cumulus seed={11} w={900} h={620} tower={0.95} />
        </div>
        <div className="h-cloud c2">
          <Cumulus seed={23} w={700} h={380} tower={0.35} />
        </div>
        <div className="h-cloud c3">
          <Cumulus seed={5} w={520} h={260} tower={0.15} />
        </div>
      </div>
      <div className="h-city" ref={city}>
        <City seed={3} h={300} density={1.4} cls="far" />
        <City seed={9} h={300} density={0.8} cls="near" />
      </div>
      <div className="h-plat" ref={plat} />
      <div className="h-mast" ref={mast}>
        <Mast />
      </div>
      <div className="h-wires">
        <Wires />
      </div>
    </div>
  );
});
