(function () {
  "use strict";
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // The founding-client banner takes itself down after its end date.
  const founding = document.querySelector(".founding[data-ends]");
  if (founding && Date.now() > Date.parse(founding.dataset.ends + "T23:59:59Z")) founding.remove();

  // Anonymous daily totals: no cookies, no ids. Skipped when the browser asks.
  const optOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";
  function track(name) {
    if (optOut || !navigator.sendBeacon) return;
    const body = JSON.stringify({ name: name, page: location.pathname });
    try { navigator.sendBeacon("/api/event", new Blob([body], { type: "application/json" })); } catch (e) { /* never break a page over a counter */ }
  }
  window.applairTrack = track;
  track("view");
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("[data-ev]");
    if (a) track(a.dataset.ev);
  });

  // WebMCP (experimental): lets a browser's AI agent open the booking page
  // with the form filled in. The visitor still reads it and sends it.
  if (window.toolManager && typeof window.toolManager.registerTool === "function") {
    const str = (description) => ({ type: "string", description: description });
    Promise.resolve(window.toolManager.registerTool({
      name: "book-free-call",
      naturalLanguageProperties: {
        description: "Open AppLair's booking page for a free 30-minute call, with the form filled in. The visitor reviews and sends it.",
        inputSchema: {
          type: "object",
          properties: { name: str("Visitor's name"), email: str("Visitor's email"), website: str("Their website address, if any"), problem: str("What they would like to fix, in one or two sentences") },
          required: ["problem"],
        },
      },
      async execute(input) {
        const q = new URLSearchParams();
        [["name", "name"], ["email", "email"], ["website", "site"], ["problem", "note"]].forEach((p) => {
          if (input && input[p[0]]) q.set(p[1], String(input[p[0]]).slice(0, 1000));
        });
        // A fragment, so personal details never reach the server in a URL.
        setTimeout(() => location.assign("/book/#" + q.toString()), 50);
        return { content: [{ type: "text", text: "Opened the booking page with the details filled in. Ask the visitor to check them and press the button." }] };
      },
    })).catch(() => { /* permission off or API changed */ });
  }
})();
