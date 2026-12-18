// Call requests and "email me this report", with consent.
// Off unless storage, a human check and an owner alert are all set up. A lead
// nobody is told about is worse than an email link, so it fails closed.

import { newId, loadReport } from "./reports.js";
import { takeBoth } from "./guard.js";

const DAYS = 90;
export const leadsOn = (env) => !!(env.DB && env.TURNSTILE_SECRET && env.LEAD_WEBHOOK_URL);
const clip = (v, n) => String(v || "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);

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
