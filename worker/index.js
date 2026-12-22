// AppLair edge entry point.
// On Cloudflare Pages, functions/api/[[path]].js calls handleApi and
// functions/lab/r/[id].js calls reportPage. The default export does the same
// job if the site ever moves to Workers with static assets.

import { runAudit } from "./audit.js";
import { runTriage, SAMPLES } from "./agent.js";
import { ask } from "./ask.js";
import { askData } from "./data.js";
import { listBoard, addRequest } from "./board.js";
import { saveReport, reportPage } from "./reports.js";
import { saveLead, leadsOn, isPoller, pendingLeads, ackLeads } from "./leads.js";
import { count, countFromVisitor, isOwner, stats } from "./stats.js";
import { checkTurnstile, json, today } from "./guard.js";
import { whatsappRedirect } from "./whatsapp.js";

// Each POST route: the Turnstile action, the counter it adds to, the handler.
const ROUTES = {
  "/api/audit": ["audit", "audit_run", (b, c) => auditCached(c.request, b.url, b.mode)],
  "/api/agent": ["agent", "agent_run", (b, c) => runTriage({ from: b.from, text: b.text }, c.env, c)],
  "/api/ask": ["ask", "ask_run", (b, c) => ask(c.env, b.question, c)],
  "/api/data/ask": ["data", "data_run", (b, c) => askData(c.env, b.question, c)],
  "/api/board": ["board", "board_run", (b, c) => addRequest(c.env, b, c)],
  "/api/report": ["report", "report_saved", async (b, c) => saveReport(c.env, await auditCached(c.request, b.url, b.mode), c)],
  "/api/lead": ["lead", "call_request", (b, c) => saveLead(c.env, b, c)],
};

export async function handleApi(request, env = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const ip = request.headers.get("cf-connecting-ip") || "";

  if (request.method === "GET") {
    if (path === "/api/health") {
      return json({
        ok: true, ai: !!env.AI, budget: !!env.DB, turnstile: !!env.TURNSTILE_SECRET,
        sitekey: env.TURNSTILE_SITEKEY || null, reports: !!env.DB, leads: leadsOn(env),
      });
    }
    if (path === "/api/agent/samples") return json({ samples: SAMPLES });
    if (path === "/api/board") return json({ result: await listBoard(env).catch(() => listBoard({})) });
    if (path === "/api/leads/pending") return (await isPoller(request, env)) ? json({ leads: await pendingLeads(env) }) : json({ error: "Not found." }, 404);
    if (path === "/api/stats") return (await isOwner(request, env)) ? json(await stats(env)) : json({ error: "Not found." }, 404);
    if (!ROUTES[path]) return json({ error: "Not found." }, 404);
  }

  if (request.method !== "POST") return json({ error: "Use POST." }, 405, { allow: "POST" });
  if (path === "/api/leads/ack" && !(await isPoller(request, env))) return json({ error: "Not found." }, 404);
  const ct = request.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return json({ error: "Send JSON." }, 415);
  if (Number(request.headers.get("content-length") || 0) > 8000) return json({ error: "Request too large." }, 413);

  let body;
  try { body = JSON.parse((await request.text()).slice(0, 8000)); } catch { return json({ error: "Bad JSON." }, 400); }
  if (!body || typeof body !== "object") return json({ error: "Bad JSON." }, 400);

  const ipKey = await hashKey(ip, env);
  if (path === "/api/event") {
    await countFromVisitor(env, body, ipKey);
    return new Response(null, { status: 204 });
  }

  if (path === "/api/leads/ack") {
    try { return json({ result: await ackLeads(env, body) }); }
    catch (e) { return json({ error: e && e.message ? e.message : "Bad lead ids." }, 400); }
  }

  const route = ROUTES[path];
  if (!route) return json({ error: "Not found." }, 404);
  const [action, counter, handler] = route;
  const ts = await checkTurnstile(env, body.turnstile, ip, action);
  if (!ts.ok) return json({ error: "Please complete the human check and try again." }, 403);

  try {
    const result = await handler(body, { request, env, ipKey });
    await count(env, counter, "/" + action);
    return json({ result });
  } catch (e) {
    return json({ error: e && e.message ? e.message : "Something went wrong." }, 400);
  }
}

/** The cache address for one check. A shop check never reuses a general audit. */
export function auditCacheKey(rawUrl, mode) {
  const base = "/__cache/audit2?u=" + encodeURIComponent(String(rawUrl || "").trim().toLowerCase());
  return String(mode || "").toLowerCase() === "shop" ? base + "&mode=shop" : base;
}

/** One check per address every 15 minutes, so repeat clicks don't hit the site again. */
async function auditCached(request, rawUrl, mode) {
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new URL(auditCacheKey(rawUrl, mode), request.url).toString();
  const hit = cache && (await cache.match(key));
  if (hit) return hit.json();
  const result = await runAudit(rawUrl, { mode });
  if (cache) await cache.put(key, json(result, 200, { "cache-control": "public, max-age=900" }));
  return result;
}

/** A visitor code that changes every day. The address itself is never stored. */
async function hashKey(ip, env) {
  const data = new TextEncoder().encode([today(), env.IP_SALT || env.TURNSTILE_SECRET || "", ip].join("|"));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest).slice(0, 8)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/whatsapp" || pathname === "/whatsapp/") return whatsappRedirect(request, env);
    if (pathname === "/api" || pathname.startsWith("/api/")) return handleApi(request, env);
    const report = pathname.match(/^\/lab\/r\/([^/]*)\/?$/);
    if (report) return reportPage(env, report[1]);
    return env.ASSETS.fetch(request);
  },
};
