/*
 * Canvas fireworks. Each rocket bursts into the shape of a word
 * (sampled from text drawn off-screen), plus a ring of sparks.
 */
import { sound } from "./sound";

type Part = {
  x: number; y: number;
  sx: number; sy: number;
  tx: number; ty: number;
  vx: number; vy: number;
  t: number; life: number; delay: number;
  c: string; form: boolean; seed: number;
};
type Rocket = { sx: number; sy: number; tx: number; ty: number; t: number; dur: number; word: string; c: string };

const NIGHT_COLORS = ["#ffb547", "#ff8a9a", "#8fd0ff", "#b7f0c6", "#ffe38a", "#f6efe0", "#c8a8ff"];
// By day, glowing light can't be seen, so the sparks are drawn in deep inks instead.
const DAY_COLORS = ["#d9480f", "#c2255c", "#1864ab", "#2b8a3e", "#e67700", "#6741d9", "#0b7285"];
const isNight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--night")) >= 0.5;

export function createFireworks(canvas: HTMLCanvasElement, host: HTMLElement, font: string) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let dpr = 1;
  let rockets: Rocket[] = [];
  let parts: Part[] = [];
  let raf = 0;
  let last = 0;
  let ci = 0;
  let glow = true;
  const off = document.createElement("canvas");
  const oc = off.getContext("2d", { willReadFrequently: true });

  function resize() {
    const r = host.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function shape(word: string, cx: number, cy: number) {
    if (!oc) return { pts: [] as { x: number; y: number }[], cx, cy };
    oc.font = `900 100px ${font}`;
    const w100 = Math.max(1, oc.measureText(word).width);
    const fs = Math.max(26, Math.min(150, (W * 0.84) / (w100 / 100)));
    oc.font = `900 ${fs}px ${font}`;
    const tw = oc.measureText(word).width;
    off.width = Math.ceil(tw + 16);
    off.height = Math.ceil(fs * 1.3);
    oc.font = `900 ${fs}px ${font}`;
    oc.fillStyle = "#fff";
    oc.textBaseline = "middle";
    oc.fillText(word, 8, off.height / 2);
    const data = oc.getImageData(0, 0, off.width, off.height).data;
    const step = Math.max(3, Math.round(fs / 24));
    const x0 = Math.min(Math.max(cx, off.width / 2 + 12), W - off.width / 2 - 12);
    const y0 = Math.min(Math.max(cy, off.height / 2 + 12), H - off.height / 2 - 12);
    let pts: { x: number; y: number }[] = [];
    for (let y = 0; y < off.height; y += step)
      for (let x = 0; x < off.width; x += step)
        if (data[(y * off.width + x) * 4 + 3] > 140) pts.push({ x: x0 - off.width / 2 + x, y: y0 - off.height / 2 + y });
    if (pts.length > 1100) {
      const k = 1100 / pts.length;
      pts = pts.filter(() => Math.random() < k);
    }
    return { pts, cx: x0, cy: y0 };
  }

  function burst(r: Rocket) {
    const { pts, cx, cy } = shape(r.word, r.tx, r.ty);
    for (const pt of pts) {
      parts.push({ x: cx, y: cy, sx: cx, sy: cy, tx: pt.x, ty: pt.y, vx: 0, vy: 0, t: 0, life: 2.9 + Math.random() * 0.7, delay: Math.random() * 0.08, c: r.c, form: true, seed: Math.random() * 6.28 });
    }
    for (let i = 0; i < 110; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 300;
      const spark = glow && Math.random() < 0.3 ? "#fff6e0" : r.c;
      parts.push({ x: cx, y: cy, sx: cx, sy: cy, tx: 0, ty: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.9 + Math.random() * 0.9, delay: 0, c: spark, form: false, seed: 0 });
    }
    sound.burst();
  }

  function step(dt: number) {
    for (const r of rockets) {
      r.t += dt;
      if (r.t >= r.dur) burst(r);
    }
    rockets = rockets.filter((r) => r.t < r.dur);
    for (const p of parts) {
      p.t += dt;
      if (p.form) {
        const k = Math.max(0, p.t - p.delay);
        if (k < 1.7) {
          const e = 1 - Math.pow(1 - Math.min(1, k / 0.95), 3);
          p.x = p.sx + (p.tx - p.sx) * e;
          p.y = p.sy + (p.ty - p.sy) * e;
        } else {
          p.vy += 40 * dt;
          p.y += p.vy * dt;
          p.x += Math.sin(p.seed + p.t * 3) * 6 * dt;
        }
      } else {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 110 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
    parts = parts.filter((p) => p.t < p.life);
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = glow ? "lighter" : "source-over";
    for (const r of rockets) {
      const k = r.t / r.dur;
      const e = 1 - Math.pow(1 - k, 2);
      const x = r.sx + (r.tx - r.sx) * e;
      const y = r.sy + (r.ty - r.sy) * e;
      const grad = ctx.createLinearGradient(x, y, x, y + 70);
      grad.addColorStop(0, glow ? "rgba(255,236,200,0.95)" : "rgba(120,60,20,0.85)");
      grad.addColorStop(1, glow ? "rgba(255,180,90,0)" : "rgba(120,60,20,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (r.sx - r.tx) * 0.04, y + 70);
      ctx.stroke();
    }
    for (const p of parts) {
      let a: number;
      if (p.form) {
        a = p.t < 1.7 ? 1 : 1 - (p.t - 1.7) / (p.life - 1.7);
        a *= 0.72 + 0.28 * Math.sin(p.seed + p.t * 18);
      } else a = 1 - p.t / p.life;
      if (a <= 0) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.fillStyle = p.c;
      const s = p.form ? (glow ? 2.1 : 2.4) : 1.6;
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function loop(now: number) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    step(dt);
    draw();
    if (rockets.length || parts.length) raf = requestAnimationFrame(loop);
    else {
      raf = 0;
      last = 0;
      ctx?.clearRect(0, 0, W, H);
    }
  }

  return {
    resize,
    launch(x: number, y: number, word: string) {
      if (!W) resize();
      glow = isNight();
      const palette = glow ? NIGHT_COLORS : DAY_COLORS;
      const c = palette[ci++ % palette.length];
      const ty = Math.min(y, H * 0.5);
      rockets.push({ sx: x + (Math.random() - 0.5) * 80, sy: H + 10, tx: x, ty: Math.max(H * 0.14, ty), t: 0, dur: 0.85 + Math.random() * 0.25, word, c });
      sound.launch();
      if (!raf) raf = requestAnimationFrame(loop);
    },
    /** Launch somewhere in the upper sky above a given x. */
    launchAbove(x: number, word: string) {
      if (!H) resize();
      this.launch(x, H * (0.18 + Math.random() * 0.2), word);
    },
    size: () => ({ W, H }),
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
