// Runs in the head, before the first paint, so the staged inspection view is
// in place from the start instead of forcing a whole-page restyle after load.
// Reduced motion keeps the complete static before/after view.
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce && reduce.matches) return;
  document.documentElement.classList.add("js");
})();
