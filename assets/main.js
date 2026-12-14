(function () {
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Work carousel: buttons, dots, arrow keys over a scroll-snap track.
  // Guarded: most pages share this file but have no carousel markup.
  const root = document.getElementById("work-carousel");
  if (!root) return;
  const viewport = root.querySelector(".car-viewport");
  const track = root.querySelector(".car-track");
  const prev = root.querySelector(".car-prev");
  const next = root.querySelector(".car-next");
  const dotsWrap = root.querySelector(".car-dots");
  const status = root.querySelector(".car-status");
  if (!viewport || !track || !prev || !next || !dotsWrap || !status) return;
  const cards = Array.prototype.slice.call(track.children);
  if (!cards.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gap = () => {
    const cs = window.getComputedStyle(track);
    return parseFloat(cs.columnGap || cs.gap) || 0;
  };
  const step = () => cards[0].getBoundingClientRect().width + gap();
  const maxIndex = () => Math.max(0, Math.round((track.scrollWidth - viewport.clientWidth) / step()));
  const current = () => Math.min(maxIndex(), Math.round(viewport.scrollLeft / step()));
  const go = (i) => {
    const clamped = Math.max(0, Math.min(maxIndex(), i));
    viewport.scrollTo({ left: clamped * step(), behavior: reduceMotion ? "auto" : "smooth" });
  };

  function render() {
    const n = maxIndex();
    const c = current();
    // Rebuild dots only when the count changes (viewport resize); otherwise
    // update in place so keyboard focus survives scroll-driven re-renders.
    if (dotsWrap.children.length !== n + 1) {
      dotsWrap.textContent = "";
      for (let i = 0; i <= n; i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "car-dot";
        b.setAttribute("aria-label", "Go to position " + (i + 1) + " of " + (n + 1));
        b.addEventListener("click", () => go(i));
        dotsWrap.appendChild(b);
      }
    }
    Array.prototype.forEach.call(dotsWrap.children, (b, i) => {
      const on = i === c;
      b.classList.toggle("is-active", on);
      if (on) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    prev.disabled = c === 0;
    next.disabled = c === n;
    const per = Math.max(1, Math.round(viewport.clientWidth / step()));
    status.textContent = "Showing " + (c + 1) + "–" + Math.min(cards.length, c + per) + " of " + cards.length;
  }

  let tick = false;
  viewport.addEventListener("scroll", () => {
    if (tick) return;
    tick = true;
    window.requestAnimationFrame(() => { tick = false; render(); });
  }, { passive: true });
  viewport.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(current() + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(current() - 1); }
  });
  prev.addEventListener("click", () => go(current() - 1));
  next.addEventListener("click", () => go(current() + 1));
  window.addEventListener("resize", render);
  render();
})();
