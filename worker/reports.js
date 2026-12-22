// Shareable website-check reports: /lab/r/<id>, kept for 30 days.
// The server runs the check itself. It never stores findings sent by a
// browser, so nobody can publish made-up text on our domain.

import { takeBoth } from "./guard.js";
import { page, esc } from "../site/layout.mjs";

const DAYS = 30;
const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz"; // no look-alikes

export function newId(len = 12) {
  let id = "";
  while (id.length < len) {
    for (const b of crypto.getRandomValues(new Uint8Array(len * 2))) {
      if (b < 248 && id.length < len) id += ALPHABET[b % 31]; // 248 = 8 * 31, so no bias
    }
  }
  return id;
}

export async function saveReport(env, result, { ipKey }) {
  if (!env.DB) throw new Error("Saving reports isn't switched on yet. You can still copy the result.");
  if (!(await takeBoth(env, "report", ipKey, Number(env.REPORTS_PER_VISITOR || 10), Number(env.REPORTS_PER_DAY || 500)))) {
    throw new Error("Today's limit for saved reports is used up. Please try again tomorrow.");
  }
  const id = newId();
  const now = Date.now();
  await env.DB.prepare("DELETE FROM reports WHERE expires_at < ?1").bind(now).run();
  await env.DB.prepare("INSERT INTO reports (id, url, result, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5)")
    .bind(id, result.url, JSON.stringify(result), now, now + DAYS * 864e5).run();
  return { id, path: `/lab/r/${id}`, days: DAYS };
}

export async function loadReport(env, id) {
  if (!env.DB || !/^[2-9a-z]{12}$/.test(String(id))) return null;
  const row = await env.DB.prepare("SELECT result, expires_at FROM reports WHERE id = ?1 AND expires_at > ?2").bind(id, Date.now()).first();
  return row ? { result: JSON.parse(row.result), expiresAt: row.expires_at } : null;
}

const LEVELS = [["fix", "Fix first"], ["next", "Plan next"], ["later", "Fine for now"], ["ok", "Passing"]];
const CSP = "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
const day = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export async function reportPage(env, id) {
  const found = await loadReport(env, id);
  const body = found ? reportBody(found) : `
<main class="doc">
  <h1>This report has expired</h1>
  <p class="lede">Saved reports last ${DAYS} days. A fresh check takes a few seconds and costs nothing.</p>
  <div class="work-cta"><a class="btn btn-primary" href="/lab/#site-check">Run the check again →</a></div>
</main>`;
  const html = page({
    title: found ? `${found.result.checks ? "EU shop check" : "Website check"}: ${new URL(found.result.url).hostname} | AppLair` : "Report expired | AppLair",
    description: "A saved website check from the AppLair AI Lab.",
    path: `/lab/r/${found ? id : ""}`, css: ["/assets/lab.css"], noindex: true, body,
  });
  return new Response(html, {
    status: found ? 200 : 410,
    headers: {
      "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex, nofollow",
      "cache-control": "private, no-store", "content-security-policy": CSP,
      "x-content-type-options": "nosniff", "x-frame-options": "SAMEORIGIN",
      "referrer-policy": "strict-origin-when-cross-origin", "strict-transport-security": "max-age=31536000; includeSubDomains; preload",
    },
  });
}

function reportBody({ result: r, expiresAt }) {
  if (Array.isArray(r.checks)) return shopBody(r, expiresAt);
  const groups = LEVELS.map(([key, label]) => {
    const items = r.findings.filter((f) => f.level === key);
    if (!items.length) return "";
    return `<div class="audit-group lvl-${key}"><h2>${label} (${items.length})</h2><ul>${items.map((f) => `<li><span class="f-area">${esc(f.area)}</span><strong>${esc(f.title)}</strong><span class="f-ev">${esc(f.evidence)}</span>${f.fix ? `<span class="f-fix">${esc(f.fix)}</span>` : ""}</li>`).join("")}</ul></div>`;
  }).join("\n");
  const book = `/book/?site=${encodeURIComponent(r.url)}`;
  return `
<main class="doc report">
  <p class="kicker">Website check</p>
  <h1>${esc(new URL(r.url).hostname)}</h1>
  <div class="audit-head">
    <div class="audit-score"><span class="n">${Number(r.score)}</span><span class="of">/ 100</span></div>
    <div class="audit-meta"><p class="audit-url">${esc(r.url)}</p><p class="audit-sub">Checked ${day(r.checkedAt)}. This link works until ${day(expiresAt)}.</p></div>
  </div>
  <div class="work-cta"><a class="btn btn-primary" href="${esc(book)}" data-ev="book_click">Talk through these findings, free →</a><a class="btn btn-ghost" href="/lab/?url=${esc(encodeURIComponent(r.url))}#site-check">Run it again</a></div>
  <div class="lab-out">${groups}</div>
</main>`;
}

const STATUS_CLASS = { found: "lvl-ok", "not found": "lvl-next", "could not tell": "lvl-later" };

// A shop report: the three-valued checks, the counted signals, the pages read, and the same
// noindex, expiring page as a general report.
function shopBody(r, expiresAt) {
  const book = `/book/?site=${encodeURIComponent(r.url)}`;
  const groups = r.checks.map((c) => `<div class="audit-group ${STATUS_CLASS[c.status] || "lvl-later"}"><h2>${esc(c.title)}</h2><ul><li><span class="f-ev">${esc(c.evidence)}</span><span class="f-fix">On ${esc(c.page)}</span>${c.note ? `<span class="f-fix">${esc(c.note)}</span>` : ""}</li></ul></div>`).join("\n");
  const counts = (r.observations || []).map((o) => `<div class="audit-group lvl-later"><h2>${esc(o.title)} (counts, not a verdict)</h2><ul><li><span class="f-ev">${esc(o.evidence)}</span><span class="f-fix">On ${esc(o.page)}</span></li></ul></div>`).join("\n");
  return `
<main class="doc report">
  <p class="kicker">EU shop check</p>
  <h1>${esc(new URL(r.url).hostname)}</h1>
  <div class="audit-head">
    <div class="audit-meta"><p class="audit-url">${esc(r.url)}</p><p class="audit-sub">Checked ${day(r.checkedAt)}. This link works until ${day(expiresAt)}.</p></div>
  </div>
  <p class="dim">These are observations from the public pages at the time of the check, not legal advice. Each check is found, not found or could not tell.</p>
  <div class="work-cta"><a class="btn btn-primary" href="${esc(book)}" data-ev="book_click">Talk through these results, free →</a><a class="btn btn-ghost" href="/lab/?mode=shop#site-check">Run it again</a></div>
  <div class="lab-out">${groups}
  ${counts}
  <p class="audit-sub">Pages read: ${r.pages.map((p) => esc(p)).join(", ")}</p></div>
</main>`;
}
