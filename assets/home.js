// The home film: one progress driver for the pinned shop, the two toys and a
// native-first fallback. The shop's moving parts are written straight to the
// elements that move, so a scroll frame does not restyle the whole shop.
import { unitPrice, perFlOz, euro, isRealDiscount } from "./shop-logic.js";

(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return; // the CSS still state is complete and beautiful
  document.documentElement.classList.add("js");

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const seg = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const fmt = (n, d = 3) => n.toFixed(d);

  /* ── film ─────────────────────────────────────────────────────── */
  const film = document.getElementById("film");
  const shop = document.getElementById("shop");
  const stage = document.getElementById("stage");
  const blush = document.getElementById("blush");
  const caps = [...document.querySelectorAll(".cap")];
  const note = document.querySelector(".note");
  const heroCopy = document.querySelector(".hero-copy");

  const tag = document.getElementById("priceTag");
  const face = document.getElementById("priceFace");
  const reel = document.getElementById("reelTrack");
  const unitLine = document.getElementById("unitLine");
  const lowLine = document.getElementById("lowLine");
  const buyFill = document.getElementById("buyFill");
  const buyCap = document.getElementById("buyCap");
  const buyLabel = document.getElementById("buyLabel");
  const ring = {
    top: document.getElementById("ringTop"), right: document.getElementById("ringRight"),
    bottom: document.getElementById("ringBottom"), left: document.getElementById("ringLeft"),
    tr: document.getElementById("ringTr"), br: document.getElementById("ringBr"),
    bl: document.getElementById("ringBl"), tl: document.getElementById("ringTl"),
  };

  const copyEnd = document.querySelector(".hero-copy .go");
  // The same test as the narrow-screen rules in home.css.
  const narrow = matchMedia("(max-width: 900px) and (max-aspect-ratio: 13/10)");
  let heroTop = 0, capTop = 0, phone = false;
  let vw = innerWidth, vh = innerHeight, baseLeft = 0, baseTop = 0, fit = 1;
  let visible = true, raf = 0, activeCap = -2;
  const last = {};
  const set = (key, el, prop, val) => {
    if (last[key] === val) return;
    last[key] = val;
    if (prop === "transform") el.style.transform = val;
    else if (prop === "opacity") el.style.opacity = val;
    else if (prop === "clipPath") el.style.clipPath = val;
  };
  let tx = 0, ty = 0, cx = 0, cy = 0, open = false;
  let down = null;

  function fitFor() {
    if (!phone && vh <= 500) return Math.min((vw / 1440) * 0.9, vh / 1000);
    if (!phone) return Math.min((vw / 1440) * 0.9, vh < 780 ? (vh - 140) / 900 : (vh / 860) * 0.92);
    return Math.min(0.9, (vw * 0.92) / 640);
  }

  function measure() {
    // The hero is 100svh, so its height stays put when a phone hides its address bar.
    vw = innerWidth; vh = heroCopy.offsetHeight || innerHeight;
    const cs = getComputedStyle(shop);
    baseLeft = parseFloat(cs.left) || 0;
    baseTop = parseFloat(cs.top) || 0;
    phone = narrow.matches;
    fit = fitFor();
    if (phone) {
      // On phones the words and the shop each get their own space, so measure the words.
      heroTop = copyEnd.offsetTop + copyEnd.offsetHeight;
      const box = document.getElementById("captions");
      capTop = vh - 58 - Math.max(...caps.map((c) => c.offsetHeight));
      box.style.top = capTop + "px";
    } else document.getElementById("captions").style.top = "";
  }

  const FIX = { sc: 1.2, tx: 0.7, fx: 320 };
  const KEYS = [
    { s: 0.6, ...FIX, ty: 0.5, fy: 500 },
    { s: 1.2, ...FIX, ty: 0.5, fy: 500 },
    { s: 2.45, ...FIX, ty: 0.5, fy: 500 },
    { s: 2.65, ...FIX, ty: 0.5, fy: 590 },
    { s: 3.7, ...FIX, ty: 0.5, fy: 590 },
    { s: 4.0, sc: 0.96, tx: 0.7, ty: 0.55, fx: 320, fy: 360 },
  ];
  const lerp = (a, b, t) => a + (b - a) * t;

  function camera(s) {
    if (phone) {
      // PUMP: how far the bottle rises above the centre of the shop, seen in perspective.
      const PUMP = 458, FOOT = 385, LEAN = 420;
      const sc = Math.min(0.9, (vw - 36) / 640, (capTop - 32) / (PUMP + FOOT));
      const t = ease(seg(s, 0.55, 0.95));
      return {
        sc: lerp(fit, sc, t), cx: vw / 2,
        cy: lerp(heroTop + 26 + LEAN * fit, 14 + PUMP * sc, t),
      };
    }
    const at = (k) => {
      const sc = Math.min(k.sc * vw / 1440, k.sc * vh / (k.sc > 1 ? 780 : 880));
      return { sc, cx: k.tx * vw - sc * (k.fx - 320), cy: k.ty * vh - sc * (k.fy - 360) };
    };
    if (s <= 0.55) return { sc: fit, cx: baseLeft + 320, cy: baseTop + 360 };
    if (s < KEYS[1].s) {
      const t = ease(seg(s, 0.55, KEYS[1].s)), k = at(KEYS[1]);
      return { sc: lerp(fit, k.sc, t), cx: lerp(baseLeft + 320, k.cx, t), cy: lerp(baseTop + 360, k.cy, t) };
    }
    for (let i = 1; i < KEYS.length; i++) {
      if (s <= KEYS[i].s) {
        const a = at(KEYS[i - 1]), b = at(KEYS[i]), t = ease(seg(s, KEYS[i - 1].s, KEYS[i].s));
        return { sc: lerp(a.sc, b.sc, t), cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t) };
      }
    }
    return at(KEYS[KEYS.length - 1]);
  }

  function draw() {
    const raw = scrollY / vh, s = raw + 0.45;
    const turn = ease(seg(s, 0.6, 1.15));
    const lift = ease(seg(s, 0.55, 1.0));
    const fix1 = ease(seg(s, 1.3, 1.7));
    const fix2 = ease(seg(s, 1.95, 2.35));
    const fix3 = ease(seg(s, 2.6, 3.0));
    const fix4 = ease(seg(s, 3.25, 3.65));
    const F1 = 1 - lift * (1 - fix1);
    const F2 = 1 - lift * (1 - fix2);
    const F3 = 1 - lift * (1 - fix3);
    const F4 = lift * fix4;

    cx += (tx - cx) * 0.085;
    cy += (ty - cy) * 0.085;

    const cam = camera(s);
    const dx = cam.cx - (baseLeft + 320), dy = cam.cy - (baseTop + 360);
    const rx = (1 - turn) * ((phone ? 14 : 13) + cy);
    const ry = (1 - turn) * ((phone ? -20 : -27) + cx);
    const rz = (1 - turn) * 5;
    set("shop", shop, "transform",
      `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) ` +
      `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) ` +
      `scale(${cam.sc.toFixed(4)})`);

    // The four repairs, each written to the element it moves.
    set("reel", reel, "transform", `translateY(${(-2.4 * F1).toFixed(3)}em)`);
    set("unit", unitLine, "opacity", fmt(clamp(F1 * 3 - 1, 0, 1), 2));
    set("low", lowLine, "opacity", fmt(clamp(F2 * 3 - 2, 0, 1), 2));
    set("face", face, "transform", `scaleY(${(1 - (2 - F1 - F2) * 0.25).toFixed(3)})`);
    set("fill", buyFill, "transform", `scaleX(${F3.toFixed(4)})`);
    set("cap", buyCap, "transform", `translateX(${(F3 * 526).toFixed(2)}px)`);
    set("label", buyLabel, "transform", `translateX(calc(-50% + ${(F3 * 263).toFixed(1)}px))`);
    set("labelO", buyLabel, "opacity", fmt(clamp((F3 - .3) / .4, 0, 1), 2));

    set("rt", ring.top, "transform", `scaleX(${clamp(F4 / .2, 0, 1).toFixed(3)})`);
    set("rr", ring.right, "transform", `scaleY(${clamp((F4 - .25) / .2, 0, 1).toFixed(3)})`);
    set("rb", ring.bottom, "transform", `scaleX(${clamp((F4 - .5) / .2, 0, 1).toFixed(3)})`);
    set("rl", ring.left, "transform", `scaleY(${clamp((F4 - .75) / .2, 0, 1).toFixed(3)})`);
    set("rtr", ring.tr, "opacity", fmt(clamp((F4 - .2) / .05, 0, 1), 2));
    set("rbr", ring.br, "opacity", fmt(clamp((F4 - .45) / .05, 0, 1), 2));
    set("rbl", ring.bl, "opacity", fmt(clamp((F4 - .7) / .05, 0, 1), 2));
    set("rtl", ring.tl, "opacity", fmt(clamp((F4 - .95) / .05, 0, 1), 2));

    set("blush", blush, "opacity", seg(s, 0.7, 1.4).toFixed(3));
    set("note", note, "opacity", (0.78 * (phone ? turn : 1 - turn)).toFixed(2));
    // On phones the words leave before the shop rises into their place.
    set("hero", heroCopy, "opacity", (1 - seg(raw, 0.02, phone ? 0.12 : 0.3)).toFixed(2));
    set("heroY", heroCopy, "transform", phone ? `translateY(${(-clamp(raw, 0, 0.4) * vh).toFixed(1)}px)` : "none");
    heroCopy.style.pointerEvents = raw > 0.3 ? "none" : "";

    const active = s < 1.15 ? -1 : s < 1.8 ? 0 : s < 2.45 ? 1 : s < 3.1 ? 2 : s < 3.8 ? 3 : 4;
    if (active !== activeCap) { caps.forEach((c, i) => c.classList.toggle("on", i === active)); activeCap = active; }

    const settling = Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01;
    if (settling) schedule();
  }

  function schedule() {
    if (!raf && visible) raf = requestAnimationFrame(() => { raf = 0; draw(); });
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) schedule();
  }).observe(film);

  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", () => { measure(); schedule(); });

  const pointerAllowed = () => scrollY < vh * 0.12;

  stage.addEventListener("pointermove", (e) => {
    if (!pointerAllowed()) return;
    if (down) {
      const give = phone ? 0.55 : 1;
      tx = clamp((e.clientX - down.x) * 0.22 * give, -28, 40 * give);
      ty = clamp(-(e.clientY - down.y) * 0.1 * give, -9 * give, 9);
    } else if (e.pointerType === "mouse") {
      tx = (e.clientX / vw - 0.5) * 15;
      ty = -(e.clientY / vh - 0.5) * 9;
    }
    schedule();
  }, { passive: true });

  stage.addEventListener("pointerdown", (e) => {
    if (!pointerAllowed() || e.target.closest("a,button,input")) return;
    down = { x: e.clientX, y: e.clientY };
    if (!open) { open = true; shop.classList.add("open"); }
    try { stage.setPointerCapture(e.pointerId); } catch {}
    schedule();
  });

  const release = () => {
    if (!down) return;
    down = null; tx = 0; ty = 0;
    if (open) { open = false; shop.classList.remove("open"); }
    schedule();
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);

  /* hours: fallback when scroll timelines are missing */
  if (!CSS.supports("animation-timeline: view()")) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) en.target.classList.add("in"); });
    }, { threshold: 0.4 });
    document.querySelectorAll(".hour").forEach((h) => io.observe(h));
  }

  measure();
  draw();
  document.fonts?.ready.then(() => { measure(); schedule(); });
})();

// Toys are moved by the visitor, so they work with reduced motion too.
(() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* toy 1: DualUnit, fill level */
  const fillRange = document.getElementById("fillRange");
  const fillSurface = document.getElementById("fillSurface");
  const liquid = document.getElementById("toyLiquid");
  const meniscus = document.getElementById("toyMeniscus");
  const meniscus2 = document.getElementById("toyMeniscus2");
  const volOut = document.getElementById("volOut");
  const deep = document.getElementById("toyDeep");
  const inkClip = document.getElementById("toyInkRect");
  const knob = document.getElementById("fillGrab");
  const fillTip = document.getElementById("fillTip");
  const euOut = document.getElementById("euOut");
  const usOut = document.getElementById("usOut");
  const PRICE = 12.5;

  function drawFill() {
    const vol = +fillRange.value;
    const top = 524 - vol * 0.262;
    liquid.setAttribute("y", top);
    liquid.setAttribute("height", 524 - top);
    deep.setAttribute("y", top);
    inkClip.setAttribute("y", top);
    meniscus.setAttribute("cy", top);
    meniscus2.setAttribute("cy", top - 1);
    knob.style.top = (((top - 36) / 496) * 100).toFixed(1) + "%";
    volOut.textContent = vol + " ml";
    euOut.textContent = euro(unitPrice(PRICE, vol));
    usOut.textContent = euro(perFlOz(PRICE, vol));
  }
  fillRange.addEventListener("input", () => { drawFill(); fillTip.classList.add("used"); });
  drawFill();

  let fillDrag = null;
  fillSurface.addEventListener("pointerdown", (e) => {
    if (e.target.closest("input")) return;
    // A finger drags the handle; anywhere else it scrolls the page.
    if (e.pointerType === "touch" && !e.target.closest(".grab")) return;
    fillDrag = { y: e.clientY, vol: +fillRange.value };
    try { fillSurface.setPointerCapture(e.pointerId); } catch {}
    e.preventDefault();
  });
  fillSurface.addEventListener("pointermove", (e) => {
    if (!fillDrag) return;
    const dv = (fillDrag.y - e.clientY) * (496 / fillSurface.clientHeight) / 0.262;
    fillRange.value = clamp(Math.round((fillDrag.vol + dv) / 10) * 10, 250, 1000);
    drawFill();
  });
  const endFill = () => { fillDrag = null; };
  fillSurface.addEventListener("pointerup", endFill);
  fillSurface.addEventListener("pointercancel", endFill);

  /* toy 2: PriceAnchor, sale against the earlier low */
  const priceRange = document.getElementById("priceRange");
  const priceSurface = document.getElementById("priceSurface");
  const priceTag = document.getElementById("tag");
  const saleOut = document.getElementById("saleOut");
  const verdict = document.getElementById("verdict");
  const priceTip = document.getElementById("priceTip");
  const priceScreen = document.getElementById("toyPriceAnchor");
  const LOW = 14;

  function drawPrice() {
    const sale = +priceRange.value;
    saleOut.textContent = euro(sale);
    priceTag.style.top = ((0.88 - ((sale - 10) / 6) * 0.76) * 100) + "%";
    const real = isRealDiscount(sale, LOW);
    verdict.textContent = real ? "Real discount" : "Not a discount";
    priceScreen.classList.toggle("above", !real);
  }
  priceRange.addEventListener("input", () => { drawPrice(); priceTip.classList.add("used"); });
  drawPrice();

  let priceDrag = null;
  priceSurface.addEventListener("pointerdown", (e) => {
    if (e.target.closest("input")) return;
    // A finger drags the handle; anywhere else it scrolls the page.
    if (e.pointerType === "touch" && !e.target.closest(".tag")) return;
    priceDrag = { y: e.clientY, sale: +priceRange.value };
    try { priceSurface.setPointerCapture(e.pointerId); } catch {}
    e.preventDefault();
  });
  priceSurface.addEventListener("pointermove", (e) => {
    if (!priceDrag) return;
    const dv = ((priceDrag.y - e.clientY) / (priceSurface.clientHeight * 0.76)) * 6;
    priceRange.value = clamp(Math.round((priceDrag.sale + dv) * 4) / 4, 10, 16);
    drawPrice();
  });
  const endPrice = () => { priceDrag = null; };
  priceSurface.addEventListener("pointerup", endPrice);
  priceSurface.addEventListener("pointercancel", endPrice);
})();
