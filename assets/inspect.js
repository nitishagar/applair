// The home page inspection pass: a progressive enhancement.
// Without JavaScript, or with reduced motion, the complete before/after
// state stays visible and the controls stay hidden. With motion on, Before is
// the starting view and the pass runs once when the figure is half in view.
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce && reduce.matches) return;
  var fig = document.getElementById("inspection");
  if (!fig) return;
  var controls = fig.querySelector(".controls");
  var shop = fig.querySelector(".shop");
  if (!controls || !shop) return;
  var buttons = Array.prototype.slice.call(controls.querySelectorAll("button"));
  var timer;
  controls.hidden = false;

  function press(state) {
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.state === state)); });
  }

  function set(state) {
    clearTimeout(timer);
    shop.classList.remove("is-inspecting", "is-fixed");
    press(state);
    if (state === "before") return;
    if (state === "after") { shop.classList.add("is-fixed"); return; }
    void shop.offsetWidth; // restart the CSS pass
    shop.classList.add("is-inspecting");
    timer = setTimeout(function () {
      shop.classList.remove("is-inspecting");
      shop.classList.add("is-fixed");
      press("after");
    }, 2800);
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () { set(b.dataset.state); });
  });

  press("before");
  if (!("IntersectionObserver" in window)) return;
  var seen = false;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (seen || !e.isIntersecting || e.intersectionRatio < 0.5) return;
      seen = true;
      io.disconnect();
      set("inspect");
    });
  }, { threshold: [0.5] });
  io.observe(fig);
})();
