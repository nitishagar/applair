// Booking form. Sends to the server when the owner has switched that on,
// and otherwise opens the visitor's email app with the message written.
(function () {
  "use strict";
  const form = document.getElementById("book-form");
  if (!form) return;
  const f = form.elements;
  const status = document.getElementById("book-status");
  const consent = document.getElementById("book-consent");
  const button = document.getElementById("book-submit");
  let online = false;

  // ?site= comes from a website-check result; the #fragment from WebMCP.
  const q = new URLSearchParams(location.search);
  const h = new URLSearchParams(location.hash.slice(1));
  const pre = (el, v) => { if (v && !el.value) el.value = v.slice(0, el.maxLength > 0 ? el.maxLength : 1000); };
  pre(f.name, h.get("name"));
  pre(f.email, h.get("email"));
  pre(f.website, q.get("site") || h.get("site"));
  pre(f.note, h.get("note") || (q.get("site") ? "I ran the website check on " + q.get("site") + " and would like to talk through the findings." : ""));

  window.applairApi.health().then((s) => {
    if (!s || !s.leads) return;
    online = true;
    consent.hidden = false;
    f.consent.required = true;
    button.textContent = "Request my free call →";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = { name: f.name.value.trim(), email: f.email.value.trim(), website: f.website.value.trim(), note: f.note.value.trim() };
    if (!online) {
      const body = "Name: " + v.name + "\nEmail: " + v.email + "\nWebsite: " + (v.website || "none") + "\n\nWhat I'd like to fix:\n" + v.note + "\n";
      window.applairTrack("book_click");
      status.textContent = "";
      status.append("Your email app should open with the message ready to send. If it doesn't, write to ");
      const a = document.createElement("a");
      a.href = "mailto:projects@applair.in";
      a.textContent = "projects@applair.in";
      status.append(a, ".");
      location.href = "mailto:projects@applair.in?subject=" + encodeURIComponent("Free 30-minute call" + (v.website ? ": " + v.website : "")) + "&body=" + encodeURIComponent(body);
      return;
    }
    button.disabled = true;
    status.textContent = "Sending …";
    try {
      await window.applairApi.post("/api/lead", "lead", Object.assign({ kind: "call", consent: f.consent.checked }, v));
      form.reset();
      status.textContent = "Got it. We'll email you to agree a time. If you don't hear from us, write to projects@applair.in.";
    } catch (err) {
      status.textContent = err.message;
    }
    button.disabled = false;
  });
})();
