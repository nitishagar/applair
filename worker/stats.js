// Anonymous daily counters. No cookies, no visitor ids, no raw IPs.
import { takeBudget, today } from "./guard.js";

const EVENTS = new Set(["view", "book_click", "whatsapp_click", "call_request", "audit_run", "csv_run", "agent_run", "ask_run", "data_run", "scan_run", "board_run", "report_saved"]);
const cleanPath = (p) => (/^\/[a-z0-9\-/]{0,80}$/.test(String(p)) ? String(p).replace(/^\/lab\/r\/.*/, "/lab/r/") : "/other");

export async function count(env, name, page) {
  if (!env.DB || !EVENTS.has(name)) return;
  try {
    await env.DB.prepare("INSERT INTO counters (day, name, page, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(day, name, page) DO UPDATE SET n = n + 1")
      .bind(today(), name, cleanPath(page)).run();
  } catch { /* counting must never break a page */ }
}

export async function countFromVisitor(env, body, ipKey) {
  if (await takeBudget(env, `ev:${ipKey}`, 60)) await count(env, body.name, body.page);
}

/** Owner only: Authorization: Bearer STATS_TOKEN. Hidden when no token is set. */
export async function isOwner(request, env) {
  if (!env.STATS_TOKEN || !env.DB) return false;
  const given = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const h = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([h(given), h(env.STATS_TOKEN)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function stats(env) {
  const since = new Date(Date.now() - 28 * 864e5).toISOString().slice(0, 10);
  const all = async (sql, ...args) => (await env.DB.prepare(sql).bind(...args).all()).results;
  return {
    since,
    totals: await all("SELECT name, SUM(n) AS n FROM counters WHERE day >= ?1 GROUP BY name ORDER BY n DESC", since),
    byWeek: await all("SELECT strftime('%Y-W%W', day) AS week, name, SUM(n) AS n FROM counters WHERE day >= ?1 GROUP BY week, name ORDER BY week DESC, n DESC", since),
    bookClicksByPage: await all("SELECT page, SUM(n) AS n FROM counters WHERE day >= ?1 AND name = 'book_click' GROUP BY page ORDER BY n DESC", since),
    leads: await all("SELECT id, kind, email, name, website, note, report_id, notified, created_at FROM leads ORDER BY created_at DESC LIMIT 50"),
  };
}
