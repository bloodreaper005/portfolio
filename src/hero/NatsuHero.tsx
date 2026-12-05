import { useEffect, useRef, useState } from "react";
import { FrameStore, loadManifest } from "./FrameStore";
import { NatsuRenderer } from "./NatsuRenderer";
import { sound } from "./sound";
import { day } from "../day";
import { StationSign } from "../components/StationSign";
import {
  CHAPTERS, CHIME, CUTS, FILM_SECONDS, SIGNALS, TRACK_VH, TRAIN_BAND, WORD,
  chapterAt, clamp, clockAt, signalAt, smooth, timeAt,
} from "./config";

const MINCHO = `"Shippori Mincho B1", "Noto Serif CJK JP", "Yu Mincho", "Hiragino Mincho ProN", serif`;
const SKY_GLYPH = "夏";

/** On tall screens the crop follows the action: the chime, open sky for the title, the light, the boy. */
const KEYX: [number, number][] = [[0, 0.55], [3.8, 0.55], [5.2, 0.34], [9.4, 0.34], [10, 0.6], [13.4, 0.6], [13.5, 0.5], [17.2, 0.5], [17.25, 0.44], [22, 0.47], [24, 0.5]];
function portraitCenter(t: number) {
  for (let i = 0; i < KEYX.length - 1; i++) {
    const [t0, x0] = KEYX[i], [t1, x1] = KEYX[i + 1];
    if (t <= t1) return t <= t0 ? x0 : x0 + (x1 - x0) * smooth(t0, t1, t);
  }
  return 0.5;
}

/** 夏, drawn for the shader, which places it in the sky behind the clouds. */
function drawTitle(c: HTMLCanvasElement, w: number, h: number) {
  const s = Math.min(1.5, window.devicePixelRatio || 1);
  c.width = Math.round(w * s);
  c.height = Math.round(h * s);
  const x = c.getContext("2d")!;
  x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = "#000";
  x.fillRect(0, 0, c.width, c.height);
  let size = c.height * 0.66;
  x.font = `800 ${size}px ${MINCHO}`;
  size *= Math.min(1, (c.width * 0.8) / x.measureText(SKY_GLYPH).width);
  x.font = `800 ${size}px ${MINCHO}`;
  x.fillStyle = "#fff";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(SKY_GLYPH, c.width / 2, c.height * 0.4);
}

export function NatsuHero() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chRef = useRef<HTMLSpanElement>(null);
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    let cancelled = false, raf = 0, store: FrameStore | null = null, gl: NatsuRenderer | null = null;
    const track = trackRef.current!, stage = stageRef.current!, canvas = canvasRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    // the film is 1280px wide, so rendering past ~1.25x the screen adds GPU work without adding detail
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    try {
      gl = new NatsuRenderer(canvas);
    } catch (e) {
      console.warn("[natsu] WebGL2 unavailable — plain canvas", e);
    }
    const ctx2d = gl ? null : canvas.getContext("2d");
    stage.classList.toggle("no-gl", !gl);

    const title = document.createElement("canvas");
    let W = 0, H = 0;
    const layout = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (W <= 0 || H <= 0) return;
      if (gl) {
        gl.resize(dpr);
        drawTitle(title, W, H);
        gl.setText(title);
      } else {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
    };
    layout();
    document.fonts?.load(`800 100px "Shippori Mincho B1"`, SKY_GLYPH).then(() => !cancelled && layout()).catch(() => {});
    const ro = new ResizeObserver(layout);
    ro.observe(stage);

    // pointer: the breeze, the sun flare
    const ptr = { x: 0.5, y: 0.35, sx: 0.5, sy: 0.35, inside: false, lastChime: 0, px: 0.5, py: 0.5 };
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      ptr.x = clamp((e.clientX - r.left) / r.width);
      ptr.y = clamp((e.clientY - r.top) / r.height);
      ptr.inside = true;
    };
    const onLeave = () => (ptr.inside = false);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    // the chime rings
    let ringAt = -10, ringAmt = 0, firstScroll = false;
    const ring = (amt: number) => {
      ringAt = performance.now();
      ringAmt = amt;
      sound.chime(amt);
    };

    loadManifest().then((m) => {
      if (cancelled) return;
      if (!m) return setEmpty(true);
      const first = Math.ceil(m.count / 8);
      store = new FrameStore(m.count, small ? "mobile" : "desktop", (n) => {
        // only the first pass drives the loader; later frames load quietly without re-rendering React
        if (cancelled || n > first) return;
        setLoaded(n / first);
        if (n === first) setReady(true);
      });
      store.load();

      let current = 0, lastP = 0, last = performance.now(), lastCh = -1, lastSig = -2;
      const set = (k: string, v: number) => stage.style.setProperty(k, v.toFixed(3));

      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const r = track.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return; // off screen: rest
        const target = clamp(-r.top / Math.max(1, track.offsetHeight - window.innerHeight));
        // light smoothing only: the film follows the scrollbar closely instead of trailing behind it
        current += (target - current) * (1 - Math.exp(-dt * (reduced ? 40 : 18)));
        if (Math.abs(target - current) < 0.00005) current = target;
        const p = current;
        const speed = Math.abs(p - lastP) / Math.max(dt, 1e-3);
        lastP = p;
        const t = timeAt(p);

        // ---------- beats ----------
        if (!firstScroll && p > 0.004) {
          firstScroll = true;
          ring(1);
        }
        const ch = chapterAt(t);
        if (ch !== lastCh) {
          lastCh = ch;
          stage.dataset.ch = String(ch);
          day.heroCh = ch;
          if (chRef.current) chRef.current.textContent = `${CHAPTERS[ch].n} ${CHAPTERS[ch].jp} — ${CHAPTERS[ch].name}`;
          if (ch === 4) sound.bicycle();
        }
        const sig = t >= 10 && t < 13.46 ? signalAt(t) : -1;
        if (sig !== lastSig) {
          lastSig = sig;
          stage.dataset.signal = String(sig);
          if (sig >= 0) {
            const [rr, gg, bb] = SIGNALS[sig].rgb;
            stage.style.setProperty("--accent", `rgb(${rr * 255 | 0}, ${gg * 255 | 0}, ${bb * 255 | 0})`);
          }
        }

        // ---------- interface ----------
        day.heroMin = clockAt(t).min;
        set("--p", p);
        set("--intro", 1 - smooth(2.0, 4.0, t));
        set("--sky", smooth(5.4, 6.4, t) * (1 - smooth(9.0, 9.6, t)));
        set("--sig", smooth(9.9, 10.1, t) * (1 - smooth(13.3, 13.46, t)));
        set("--cross", smooth(13.5, 13.9, t) * (1 - smooth(16.6, 17.1, t)));
        set("--train", clamp((t - 13.5) / (16.9 - 13.5)));
        set("--road", clamp((t - 17.3) / (22.8 - 17.3)));
        set("--ride", smooth(17.3, 17.8, t) * (1 - smooth(22.2, 23, t)));
        set("--end", smooth(27, 29.4, t));

        // ---------- the picture ----------
        const fi = (t / FILM_SECONDS) * (m.count - 1);
        const f = store!.get(fi);
        if (!f) return;
        const push = reduced ? 1 : 1 + p * 0.06;

        // breeze: a fast cursor near the chime makes it ring
        ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 6));
        ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 6));
        const cursorSpeed = Math.hypot(ptr.x - ptr.px, ptr.y - ptr.py) / Math.max(dt, 1e-3);
        ptr.px = ptr.x; ptr.py = ptr.y;
        if (ch === 0 && ptr.inside && cursorSpeed > 1.6 && now - ptr.lastChime > 900) {
          ptr.lastChime = now;
          ring(0.55);
        }

        if (gl) {
          gl.setFrame(f);
          const ringP = (now - ringAt) / 1700;
          const sigData = sig >= 0 ? SIGNALS[sig] : null;
          const sinceChange = sigData ? t - sigData.from : 9;
          const flash = reduced ? 0 : Math.max(...CUTS.map((c) => Math.pow(Math.max(0, 1 - Math.abs(t - c) / 0.2), 2)));
          gl.render({
            push,
            centerX: H > W ? portraitCenter(t) : 0.5,
            title: smooth(4.7, 5.8, t) * (1 - smooth(9.0, 9.6, t)),
            titleY: 0.38 * (1 - smooth(4.4, 6.8, t)) - 0.02 * smooth(6.8, 9.4, t),
            wash: sigData ? [sigData.rgb[0], sigData.rgb[1], sigData.rgb[2], (0.16 + 0.34 * Math.exp(-sinceChange * 5)) * smooth(9.9, 10.1, t) * (1 - smooth(13.3, 13.46, t))] : [0, 0, 0, 0],
            smear: reduced ? 0 : (t > 13.5 && t < 16.9 ? 0.3 + Math.min(speed * 5, 0.7) : 0),
            band: [TRAIN_BAND.y0, TRAIN_BAND.y1],
            flash,
            ring: ringP < 1 ? [CHIME.x, CHIME.y, ringP, ringAmt * (1 - smooth(2.5, 4, t))] : [0, 0, 0, 0],
            flare: [
              ch === 5 ? 0.22 : ptr.sx,
              ch === 5 ? 0.18 : ptr.sy,
              (ch === 1 && ptr.inside ? 0.9 : 0) + smooth(25.5, 28, t) * 0.7,
            ],
            speed: reduced ? 0 : (t > 17.3 && t < 22.8 ? Math.min(speed * 6, 1) * 0.9 : 0),
            heat: reduced ? 0 : smooth(17.2, 17.6, t) * (1 - smooth(22, 23.5, t)),
            leak: smooth(24.5, 27.5, t),
            end: [0.965, 0.86, 0.78, smooth(0.965, 1, p)],
          });
        } else if (ctx2d) {
          const s = Math.max(canvas.width / f.width, canvas.height / f.height);
          ctx2d.drawImage(f, (canvas.width - f.width * s) / 2, (canvas.height - f.height * s) / 2, f.width * s, f.height * s);
        }
        sound.update(ch, speed, t);
      };
      raf = requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      store?.dispose();
      gl?.dispose();
    };
  }, []);

  return (
    <section ref={trackRef} className="natsu" style={{ height: empty ? "100vh" : `${TRACK_VH}vh` }} aria-label="Sanat Pednekar, mechanical engineer">
      <div ref={stageRef} className="natsu__stage" data-ch="0" data-signal="-1">
        <canvas ref={canvasRef} className="natsu__film" aria-hidden="true" />

        {/* 01 · Breeze */}
        <div className="b1">
          <p className="b1__vert" lang="ja">夏の午後</p>
          <div className="b1__text">
            <p className="label">Mechanical engineer · San Francisco · Available now</p>
            <h1>
              Sanat Pednekar
              <br />
              <span className="b1__soft">builds things that move.</span>
            </h1>
          </div>
          <div className="b1__hints label">
            <span>Scroll to depart ↓</span>
            <span className="b1__breeze">Move to make a breeze</span>
          </div>
        </div>

        {/* 02 · Sky — 夏 itself is drawn into the sky by the shader */}
        <div className="b2">
          <p className="label">02 空 — Sky</p>
          <p className="b2__cap">
            <span className="b2__word-en">Robotics · Aerospace · Embedded</span>
            <span className="b2__gloss">M.S. Mechanical Engineering, UC San Diego</span>
          </p>
          <h2 className={empty ? "b2__word" : "sr-only"}>{WORD}</h2>
        </div>

        {/* 03 · Signal */}
        <div className="b3">
          <p className="label">03 信号 — Signal</p>
          {SIGNALS.map((s, i) => (
            <div key={i} className="b3__word" data-i={i}>
              <span className="b3__jp" lang="ja">{s.jp}</span>
              <span className="b3__en">{s.en}</span>
            </div>
          ))}
        </div>

        {/* 04 · Crossing */}
        <div className="b4" aria-hidden="true">
          <span className="b4__kan b4__kan--l" lang="ja">カン</span>
          <span className="b4__kan b4__kan--r" lang="ja">カン</span>
          <p className="b4__train">
            Hardware, firmware, and everything in between.
          </p>
        </div>

        {/* 05 · Ride */}
        <div className="b5">
          <p className="label">05 道 — Ride</p>
          <div className="b5__road" aria-hidden="true">
            {/* road markings are read nearest-first, so the first word sits closest */}
            <p>MOVING</p>
            <p>KEEP</p>
          </div>
        </div>

        {/* 06 · Golden hour — the train pulls into the first station of the evening */}
        <div className="b6">
          <StationSign id="about" align="center" prevHref="#top" nextHref="#about" nextLabel={{ kanji: "経歴", en: "Next: Experience", arrow: "↓" }} />
        </div>

        {/* chapter + progress */}
        <footer className="foot">
          <span ref={chRef} className="foot__ch">01 風 — Breeze</span>
          <span className="foot__line"><i /></span>
        </footer>

        {empty && (
          <div className="empty">
            <p className="label">No frames yet</p>
            <p>Run <code>npm run frames</code> to turn <code>source/film.mp4</code> into frames.</p>
          </div>
        )}
        {!empty && (
          <div className={`pre ${ready ? "is-done" : ""}`}>
            <span className="pre__jp" lang="ja">夏</span>
            <span className="pre__line"><i style={{ transform: `scaleX(${Math.min(1, loaded)})` }} /></span>
            <span className="label">The train is coming</span>
          </div>
        )}
      </div>
    </section>
  );
}
