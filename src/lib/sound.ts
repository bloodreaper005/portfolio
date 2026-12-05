/*
 * Every sound on the site is made live with Web Audio. No audio files.
 * Off by default; browsers only allow audio after a click anyway.
 */
type AC = typeof AudioContext;

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;
let rumble: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
let on = false;
const subs = new Set<(v: boolean) => void>();

function audio() {
  if (ctx) return ctx;
  const Ctor: AC | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: AC }).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

function ready() {
  return on && ctx && out && noise ? { c: ctx, o: out, n: noise } : null;
}

function tone(freq: number, at: number, dur: number, gain: number, type: OscillatorType = "sine") {
  const r = ready();
  if (!r) return;
  const osc = r.c.createOscillator();
  const g = r.c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(r.o);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function hiss(at: number, dur: number, gain: number, filter: BiquadFilterType, f0: number, f1 = f0, q = 0.8) {
  const r = ready();
  if (!r) return;
  const src = r.c.createBufferSource();
  src.buffer = r.n;
  const bq = r.c.createBiquadFilter();
  bq.type = filter;
  bq.Q.value = q;
  bq.frequency.setValueAtTime(f0, at);
  bq.frequency.exponentialRampToValueAtTime(f1, at + dur);
  const g = r.c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(bq).connect(g).connect(r.o);
  src.start(at, Math.random() * 0.5);
  src.stop(at + dur + 0.05);
}

export const sound = {
  get on() {
    return on;
  },
  set(v: boolean) {
    on = v;
    if (v) {
      const c = audio();
      if (c && out) {
        void c.resume();
        out.gain.setTargetAtTime(0.8, c.currentTime, 0.08);
        sound.chime();
      }
    } else if (ctx && out) {
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    }
    subs.forEach((f) => f(on));
  },
  toggle() {
    sound.set(!on);
  },
  subscribe(fn: (v: boolean) => void) {
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  },
  /** Station arrival: a soft three-note platform chime. */
  chime() {
    const r = ready();
    if (!r) return;
    const t = r.c.currentTime + 0.02;
    [783.99, 659.25, 523.25].forEach((f, i) => {
      tone(f, t + i * 0.2, 1.6, 0.09, "sine");
      tone(f * 2.76, t + i * 0.2, 0.5, 0.012, "sine");
    });
  },
  /** Wheels over a rail joint: ta-dak. */
  clack(level: number) {
    const r = ready();
    if (!r) return;
    const t = r.c.currentTime;
    const g = Math.min(0.5, 0.08 + level * 0.3);
    hiss(t, 0.06, g, "bandpass", 1800, 900, 1.2);
    tone(95, t, 0.09, g * 0.6, "triangle");
    hiss(t + 0.11, 0.05, g * 0.8, "bandpass", 1600, 800, 1.2);
    tone(90, t + 0.11, 0.08, g * 0.5, "triangle");
  },
  /** Continuous low rumble while the train passes, louder when you scroll faster. */
  rumble(level: number) {
    const r = ready();
    if (!r) {
      if (rumble && ctx) rumble.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
      return;
    }
    if (!rumble) {
      const src = r.c.createBufferSource();
      src.buffer = r.n;
      src.loop = true;
      const lp = r.c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 180;
      const gain = r.c.createGain();
      gain.gain.value = 0;
      src.connect(lp).connect(gain).connect(r.o);
      src.start();
      rumble = { src, gain };
    }
    rumble.gain.gain.setTargetAtTime(Math.min(0.6, level), r.c.currentTime, 0.12);
  },
  launch() {
    const r = ready();
    if (!r) return;
    hiss(r.c.currentTime, 0.7, 0.05, "bandpass", 500, 2200, 2);
  },
  burst() {
    const r = ready();
    if (!r) return;
    const t = r.c.currentTime;
    tone(62, t, 0.55, 0.35, "sine");
    hiss(t, 0.35, 0.18, "lowpass", 1400, 300);
    for (let i = 0; i < 14; i++) hiss(t + 0.25 + Math.random() * 0.9, 0.03, 0.05, "highpass", 4000, 6000);
  },
};
