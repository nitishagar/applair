// Call requests and "email me this report", with consent.
// Off unless storage, a human check and an owner alert are all set up. A lead
// nobody is told about is worse than an email link, so it fails closed.

import { newId, loadReport } from "./reports.js";
import { takeBoth, bearerMatches } from "./guard.js";

const DAYS = 90;
const LEAD_ID = /^[2-9a-z]{12}$/;
export const pollOn = (env) => !!(env.DB && env.TURNSTILE_SECRET && env.LEAD_ALERTS === "poll" && env.LEAD_POLL_TOKEN);
export const leadsOn = (env) => !!(env.DB && env.TURNSTILE_SECRET && (env.LEAD_WEBHOOK_URL || (env.LEAD_ALERTS === "poll" && env.LEAD_POLL_TOKEN)));
const clip = (v, n) => String(v || "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);

export async function isPoller(request, env) {
  if (!pollOn(env)) return false;
  return bearerMatches(request, env.LEAD_POLL_TOKEN);
}

/** Oldest unnotified leads, without any personal details. */
export async function pendingLeads(env) {
  const rows = await env.DB.prepare("SELECT id, kind, report_id FROM leads WHERE notified = 0 ORDER BY created_at ASC, rowid ASC LIMIT 20").all();
  return (rows.results || []).map((r) => ({ id: r.id, kind: r.kind, report_id: r.report_id }));
}

/** Marks up to 20 validated lead ids as notified, binding every id as a parameter. */
export async function ackLeads(env, body) {
  if (!body || !Array.isArray(body.ids)) throw new Error("Send a list of lead ids.");
  if (body.ids.length > 20) throw new Error("At most 20 lead ids.");
  for (const id of body.ids) if (typeof id !== "string" || !LEAD_ID.test(id)) throw new Error("Invalid lead id.");
  const ids = [...new Set(body.ids)];
  if (!ids.length) return { ok: true, acked: 0 };
  const placeholders = ids.map((_, i) => `?${i + 1}`).join(", ");
  await env.DB.prepare(`UPDATE leads SET notified = 1 WHERE notified = 0 AND id IN (${placeholders})`).bind(...ids).run();
  return { ok: true, acked: ids.length };
}

export async function saveLead(env, body, { ipKey, fetchImpl = fetch } = {}) {
  if (!leadsOn(env)) throw new Error("This form isn't switched on yet. Please email projects@applair.in.");
  const kind = body.kind === "report" ? "report" : "call";
  if (body.consent !== true) throw new Error("Please tick the box so we may reply to you.");
  const email = clip(body.email, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error("That email address doesn't look right.");
  const reportId = kind === "report" ? clip(body.reportId, 12) : "";
  if (kind === "report" && !(await loadReport(env, reportId))) throw new Error("Save the report first, then ask for it by email.");
  if (!(await takeBoth(env, "lead", ipKey, 5, Number(env.LEADS_PER_DAY || 50)))) {
    throw new Error("Too many requests today. Please email projects@applair.in.");
  }
  const id = newId();
  const now = Date.now();
  await env.DB.prepare("DELETE FROM leads WHERE is_client = 0 AND created_at < ?1").bind(now - DAYS * 864e5).run();
  await env.DB.prepare("INSERT INTO leads (id, kind, email, name, website, note, report_id, consent_at, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8)")
    .bind(id, kind, email, clip(body.name, 100), clip(body.website, 300), clip(body.note, 1000), reportId, now).run();

  // In poll mode the owner's machine fetches the lead; no webhook is sent.
  if (env.LEAD_ALERTS === "poll" && env.LEAD_POLL_TOKEN) return { ok: true };

  // The alert carries no personal data, only where to look.
  let notified = 0;
  try {
    const text = kind === "report" ? `AppLair: someone asked for report /lab/r/${reportId} by email (lead ${id}).` : `AppLair: new call request (lead ${id}).`;
    const r = await fetchImpl(env.LEAD_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }), signal: AbortSignal.timeout(8000) });
    notified = r.ok ? 1 : 0;
  } catch { /* stays 0, and /api/stats shows it */ }
  if (notified) await env.DB.prepare("UPDATE leads SET notified = 1 WHERE id = ?1").bind(id).run();
  return { ok: true };
}
