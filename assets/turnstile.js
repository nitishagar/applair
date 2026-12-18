// Cloudflare Turnstile, loaded only when the server says it is switched on.
// Each form has its own slot: <div data-turnstile="action">. A token works
// once, so every request gets a fresh widget that is removed afterwards.
(function () {
  "use strict";
  const health = fetch("/api/health").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  let script = null;

  function load() {
    script = script || new Promise((done, failed) => {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      // turnstile.ready() throws for scripts added this way; onload is enough.
      s.onload = () => done();
      s.onerror = () => { script = null; failed(new Error("The human check couldn't load. Please turn off blockers for this page, or email projects@applair.in.")); };
      document.head.appendChild(s);
    });
    return script;
  }

  async function getToken(action) {
    const h = await health;
    const slot = document.querySelector('[data-turnstile="' + action + '"]');
    if (!h.turnstile || !h.sitekey || !slot) return { value: undefined, done() {} };
    await load();
    return new Promise((ok, no) => {
      let id = null;
      const done = () => { if (id !== null) { window.turnstile.remove(id); id = null; } };
      const stop = () => { done(); no(new Error("Please complete the human check, then try again.")); };
      const timer = setTimeout(stop, 90000);
      id = window.turnstile.render(slot, {
        sitekey: h.sitekey, action: action, theme: "dark", appearance: "interaction-only",
        callback: (value) => { clearTimeout(timer); ok({ value: value, done: done }); },
        "error-callback": () => { clearTimeout(timer); stop(); return true; },
      });
    });
  }

  window.applairApi = {
    health: () => health,
    async post(path, action, payload) {
      const t = await getToken(action);
      let r;
      try {
        r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.assign({ turnstile: t.value }, payload)) });
      } catch (e) {
        throw new Error("We couldn't reach the server. Check your connection and try again.");
      } finally {
        t.done();
      }
      let j = null;
      try { j = await r.json(); } catch (e) { /* not JSON */ }
      if (!j) throw new Error("The demo server isn't answering right now. Please try again later.");
      if (!r.ok) throw new Error(j.error || "Something went wrong.");
      return j.result;
    },
  };
})();
