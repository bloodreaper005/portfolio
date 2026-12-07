/* Colour palettes for the site. Loaded as a plain script in <head> so the colours are set before
   anything paints. Pick one with the swatch button, or link straight to one with ?palette=name. */
(function () {
  // cream = light pages, olive = dark pages, black = darkest section, lime = the accent,
  // sage = accent words on dark pages, onLime = text on the accent, limeInk = accent text on cream,
  // darkInk = text on dark pages
  const PALETTES = {
    neon:      { name: "Neon",          cream: "#f3f3ee", olive: "#282c20", black: "#111210", lime: "#d2ff00", sage: "#c3d06a", onLime: "#111111", limeInk: "#6f8000", darkInk: "#ecefe4" },
    blueprint: { name: "Blueprint",     cream: "#eef2f6", olive: "#10213a", black: "#08111f", lime: "#ff6b1a", sage: "#8db4e2", onLime: "#111111", limeInk: "#d9500b", darkInk: "#e8eef6" },
    marigold:  { name: "Mumbai marigold", cream: "#f7f0e6", olive: "#3b1d14", black: "#1b0d08", lime: "#ffb400", sage: "#f0a35e", onLime: "#1b0d08", limeInk: "#b06f00", darkInk: "#f6e9dc" },
    carbon:    { name: "Carbon cyan",   cream: "#eef1f1", olive: "#1c2124", black: "#0b0d0e", lime: "#00e5c7", sage: "#7fd6cc", onLime: "#0b0d0e", limeInk: "#00897a", darkInk: "#e6ecec" },
    redline:   { name: "Redline",       cream: "#f2efe9", olive: "#262626", black: "#111111", lime: "#ff3b2f", sage: "#ff8f85", onLime: "#ffffff", limeInk: "#d42a1f", darkInk: "#efebe6" },
    ultraviolet: { name: "Ultraviolet", cream: "#f2f1fb", olive: "#17133a", black: "#0b0920", lime: "#b7ff3c", sage: "#a99bff", onLime: "#0b0920", limeInk: "#5b44e0", darkInk: "#ecebff" },
    racing:    { name: "Racing green",  cream: "#f1efe6", olive: "#13301f", black: "#08190f", lime: "#e8c547", sage: "#9cc5a1", onLime: "#13301f", limeInk: "#8a6d00", darkInk: "#eef0e6" },
  };
  const KEY = "sp-palette";
  const pick = () => {
    const q = new URLSearchParams(location.search).get("palette");
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    return PALETTES[q] ? q : PALETTES[saved] ? saved : "neon";
  };
  function apply(id) {
    const p = PALETTES[id] || PALETTES.neon, s = document.documentElement.style;
    s.setProperty("--cream", p.cream); s.setProperty("--olive", p.olive); s.setProperty("--black", p.black);
    s.setProperty("--lime", p.lime); s.setProperty("--sage", p.sage); s.setProperty("--on-lime", p.onLime);
    s.setProperty("--lime-ink", p.limeInk); s.setProperty("--dark-ink", p.darkInk);
    document.documentElement.dataset.palette = id;
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = p.cream;
    try { localStorage.setItem(KEY, id); } catch {}
    window.dispatchEvent(new CustomEvent("palettechange", { detail: id }));
  }
  apply(pick());
  window.SP_PALETTES = PALETTES;

  // the swatch button sits in the top bar, next to Resume
  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.querySelector(".tr");
    if (!bar) return;
    const css = document.createElement("style");
    css.textContent = `
      .pal { position: relative; }
      .pal > button { height: 40px; padding: 0 12px 0 8px; border-radius: 8px; border: 1.5px solid var(--ink); background: var(--bg); color: var(--ink); display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font: 800 12px/1 var(--sans); letter-spacing: .02em; text-transform: uppercase; transition: background .7s, color .5s, border-color .5s; }
      .pal .dots { display: inline-flex; }
      .pal .dots i { width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid var(--bg); margin-left: -5px; }
      .pal .dots i:first-child { margin-left: 0; }
      .pal ul { position: absolute; right: 0; top: 48px; margin: 0; padding: 8px; list-style: none; width: 250px; border-radius: 14px; background: #fff; color: #111; box-shadow: 0 24px 50px -18px rgba(0,0,0,.45); opacity: 0; transform: translateY(-6px); pointer-events: none; transition: opacity .2s, transform .2s; }
      .pal.on ul { opacity: 1; transform: none; pointer-events: auto; }
      .pal li button { width: 100%; display: flex; align-items: center; gap: 12px; padding: 10px; border: 0; border-radius: 10px; background: none; cursor: pointer; font: 600 14px/1 var(--sans); color: #111; text-align: left; }
      .pal li button:hover, .pal li button[aria-checked="true"] { background: #f1f1ee; }
      .pal li .dots i { border-color: #fff; width: 18px; height: 18px; margin-left: -6px; }
      .pal li .dots i:first-child { margin-left: 0; }
      .pal li small { margin-left: auto; font: 800 10px/1 var(--sans); text-transform: uppercase; opacity: .5; }
      @media (max-width: 760px) { .pal > button span.t { display: none; } .pal > button { padding: 0 8px; } }`;
    document.head.appendChild(css);
    const dots = (p) => `<span class="dots"><i style="background:${p.cream}"></i><i style="background:${p.olive}"></i><i style="background:${p.lime}"></i></span>`;
    const wrap = document.createElement("div");
    wrap.className = "pal";
    const render = () => {
      const cur = document.documentElement.dataset.palette;
      wrap.innerHTML = `<button aria-haspopup="true" aria-expanded="${wrap.classList.contains("on")}" aria-label="Colour palette">${dots(PALETTES[cur])}<span class="t">Colours</span></button>
        <ul role="menu">${Object.entries(PALETTES).map(([id, p]) => `<li><button role="menuitemradio" aria-checked="${id === cur}" data-id="${id}">${dots(p)}${p.name}${id === cur ? "<small>On</small>" : ""}</button></li>`).join("")}</ul>`;
    };
    render();
    bar.prepend(wrap);
    wrap.addEventListener("click", (e) => {
      const b = e.target.closest("[data-id]");
      if (b) { apply(b.dataset.id); render(); wrap.classList.add("on"); return; }
      if (e.target.closest(".pal > button")) { wrap.classList.toggle("on"); render(); }
    });
    document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) wrap.classList.remove("on"); });
  });
})();
