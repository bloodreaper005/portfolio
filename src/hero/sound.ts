/**
 * The afternoon's sound, synthesised with Web Audio (no audio files).
 * Off until the visitor turns it on (browsers block sound before a click anyway).
 *  chime      — glass wind chime: a few inharmonic partials with a long decay
 *  cicadas    — noon cicadas: band-passed noise, pulsed
 *  crossing   — the level-crossing bell: two alternating dings
 *  bicycle    — a double ring
 *  higurashi  — evening cicada: descending chirps at golden hour
 *  wind       — soft noise that rises with scroll speed
 *  crickets   — evening bell crickets (suzumushi) through the night
 *  boom       — a firework: a low thump, then crackle
 *  rumble     — the last train going by
 *  music      — a summer loop (public/audio/summer.m4a) under everything, quieter at night
 */
export class Sound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private cicadaGain!: GainNode;
  private windGain!: GainNode;
  private noise!: AudioBuffer;
  private bellTimer = 0;
  private higuTimer = 0;
  private rumbleGain!: GainNode;
  private cricketTimer = 0;
  private cricketLevel = 0;
  private inHero = true;
  private musicGain!: GainNode;
  private musicBuf: Promise<AudioBuffer | null> | null = null;
  private musicSrc: AudioBufferSourceNode | null = null;
  private lastMusic = -1;
  on = false;

  async toggle() {
    if (!this.ctx) this.init();
    if (!this.ctx) return false;
    this.on = !this.on;
    if (this.on) await this.ctx.resume();
    this.master.gain.setTargetAtTime(this.on ? 0.55 : 0, this.ctx.currentTime, 0.25);
    if (this.on) this.startMusic();
    else {
      this.stopLoops();
      this.stopMusic();
    }
    return this.on;
  }

  /** Loads the loop once (only after the visitor turns sound on), then plays it seamlessly. */
  private async startMusic() {
    const ctx = this.ctx!;
    this.musicBuf ??= fetch("/audio/summer.m4a")
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .catch(() => null);
    const buf = await this.musicBuf;
    if (!buf || !this.on || this.musicSrc) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.musicGain);
    this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
    this.musicGain.gain.setValueAtTime(0, ctx.currentTime);
    this.musicGain.gain.setTargetAtTime(this.musicLevel(), ctx.currentTime, 1.2);
    src.start();
    this.musicSrc = src;
    this.lastMusic = this.musicLevel();
  }

  private stopMusic() {
    const src = this.musicSrc;
    if (!src || !this.ctx) return;
    this.musicSrc = null;
    this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    window.setTimeout(() => src.stop(), 1500);
  }

  /** Full in the afternoon, softer once night falls so the crickets and fireworks come through. */
  private musicLevel() {
    return 0.42 - this.cricketLevel * 0.18;
  }

  private init() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0;
    this.musicGain.connect(this.master);

    // shared noise buffer
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // cicadas: noise → band-pass → pulsing gain
    const cic = this.loopNoise();
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = 5200; bp.Q.value = 6;
    const pulse = ctx.createGain(); pulse.gain.value = 0.5;
    const lfo = ctx.createOscillator(); lfo.type = "square"; lfo.frequency.value = 26;
    const lfoAmt = ctx.createGain(); lfoAmt.gain.value = 0.5;
    lfo.connect(lfoAmt).connect(pulse.gain); lfo.start();
    this.cicadaGain = ctx.createGain(); this.cicadaGain.gain.value = 0;
    cic.connect(bp).connect(pulse).connect(this.cicadaGain).connect(this.master);

    // wind: noise → low-pass
    const wind = this.loopNoise();
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0;
    wind.connect(lp).connect(this.windGain).connect(this.master);

    // the last train: very low rumble
    const rum = this.loopNoise();
    const rlp = ctx.createBiquadFilter(); rlp.type = "lowpass"; rlp.frequency.value = 140;
    this.rumbleGain = ctx.createGain(); this.rumbleGain.gain.value = 0;
    rum.connect(rlp).connect(this.rumbleGain).connect(this.master);
  }

  private loopNoise() {
    const s = this.ctx!.createBufferSource();
    s.buffer = this.noise; s.loop = true; s.start();
    return s;
  }

  private tone(freq: number, start: number, dur: number, gain: number, type: OscillatorType = "sine", glideTo?: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, start);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(this.master);
    o.start(start); o.stop(start + dur + 0.05);
  }

  /** A glass fūrin. */
  chime(strength = 1) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime, base = 2100 + Math.random() * 180;
    [1, 2.32, 3.9, 5.1].forEach((m, i) => this.tone(base * m, t, 2.6 - i * 0.45, (0.16 / (i + 1)) * strength));
  }

  bicycle() {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime;
    [0, 0.16].forEach((dt) => { this.tone(2650, t + dt, 0.5, 0.09); this.tone(3970, t + dt, 0.35, 0.04); });
  }

  /** Per-frame update: which ambience is playing, and how windy it is. */
  update(chapter: number, speed: number, film: number) {
    if (!this.on || !this.ctx || !this.inHero) return;
    const t = this.ctx.currentTime;
    const cicadas = chapter <= 4 ? (chapter === 3 ? 0.04 : 0.09) : 0;
    this.cicadaGain.gain.setTargetAtTime(cicadas, t, 0.6);
    this.windGain.gain.setTargetAtTime(Math.min(0.35, 0.03 + speed * 0.8), t, 0.2);

    // the crossing bell: only while the train is at the crossing
    const atCrossing = film > 13.46 && film < 17.17;
    if (atCrossing && !this.bellTimer) {
      let n = 0;
      const ding = () => {
        const s = this.ctx!.currentTime;
        this.tone(n++ % 2 ? 680 : 760, s, 0.32, 0.07, "triangle");
        this.tone(n % 2 ? 2040 : 2280, s, 0.18, 0.015);
      };
      ding();
      this.bellTimer = window.setInterval(ding, 420);
    } else if (!atCrossing && this.bellTimer) {
      clearInterval(this.bellTimer);
      this.bellTimer = 0;
    }

    // higurashi at golden hour
    const golden = chapter === 5;
    if (golden && !this.higuTimer) {
      const call = () => {
        const s = this.ctx!.currentTime;
        for (let i = 0; i < 7; i++) this.tone(4300 - i * 90, s + i * 0.17, 0.16, 0.03 * (1 - i / 9), "sine", 3900 - i * 90);
      };
      call();
      this.higuTimer = window.setInterval(call, 3200);
    } else if (!golden && this.higuTimer) {
      clearInterval(this.higuTimer);
      this.higuTimer = 0;
    }
  }

  /** After the film: no cicadas, crickets by night, quiet wind. Called every frame by the page clock. */
  ambient(min: number, inHero: boolean) {
    this.inHero = inHero;
    const night = inHero ? 0 : Math.min(1, Math.max(0, (min - 1160) / 30)) * Math.min(1, Math.max(0, (1735 - min) / 30));
    this.cricketLevel = night;
    if (!this.on || !this.ctx) return;
    const lvl = this.musicLevel();
    if (this.musicSrc && Math.abs(lvl - this.lastMusic) > 0.01) {
      this.lastMusic = lvl;
      this.musicGain.gain.setTargetAtTime(lvl, this.ctx.currentTime, 1.5);
    }
    if (!inHero) {
      const t = this.ctx.currentTime;
      this.cicadaGain.gain.setTargetAtTime(0, t, 0.8);
      this.windGain.gain.setTargetAtTime(0.025, t, 0.6);
      clearInterval(this.bellTimer); this.bellTimer = 0;
      clearInterval(this.higuTimer); this.higuTimer = 0;
    }
    if (night > 0.02 && !this.cricketTimer) {
      const trill = () => {
        if (!this.on || !this.ctx || this.cricketLevel < 0.02) { this.cricketTimer = 0; return; }
        const s = this.ctx.currentTime, f = 4300 + Math.random() * 300;
        for (let i = 0; i < 9; i++) this.tone(f, s + i * 0.048, 0.04, 0.012 * this.cricketLevel);
        this.cricketTimer = window.setTimeout(trill, 700 + Math.random() * 1100);
      };
      trill();
    }
  }

  /** A firework: the thump arrives a beat after the light, then the crackle. */
  boom(size = 1, delay = 0.25) {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const src = ctx.createBufferSource(); src.buffer = this.noise;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 160 + Math.random() * 60;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9 * size, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    src.connect(lp).connect(g).connect(this.master);
    src.start(t, Math.random()); src.stop(t + 1.7);
    for (let i = 0; i < 12; i++) {
      const c = ctx.createBufferSource(); c.buffer = this.noise;
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 2500;
      const cg = ctx.createGain(), at = t + 0.35 + Math.random() * 0.9;
      cg.gain.setValueAtTime(0.0001, at);
      cg.gain.exponentialRampToValueAtTime(0.05 * size, at + 0.004);
      cg.gain.exponentialRampToValueAtTime(0.0001, at + 0.03);
      c.connect(hp).connect(cg).connect(this.master);
      c.start(at, Math.random()); c.stop(at + 0.04);
    }
  }

  rumble(level: number) {
    if (!this.on || !this.ctx) return;
    this.rumbleGain.gain.setTargetAtTime(level * 0.6, this.ctx.currentTime, 0.3);
  }

  private stopLoops() {
    clearInterval(this.bellTimer); this.bellTimer = 0;
    clearInterval(this.higuTimer); this.higuTimer = 0;
    clearTimeout(this.cricketTimer); this.cricketTimer = 0;
  }

  dispose() {
    this.stopLoops();
    this.ctx?.close();
  }
}

/** One sound engine for the whole page. */
export const sound = new Sound();
