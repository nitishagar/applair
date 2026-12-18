// AppLair edge entry point.
// Static pages are served from the assets binding; /api/* runs the demos.
// The same handler is used by the Pages Function in functions/api/.

import { runAudit } from "./audit.js";
import { runTriage, SAMPLES } from "./agent.js";
import { checkTurnstile, json } from "./guard.js";

export async function handleApi(request, env = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const ip = request.headers.get("cf-connecting-ip") || "";
  const ipKey = await hashKey(ip);

  if (path === "/api/health") {
    return json({ ok: true, ai: !!env.AI, budget: !!env.DB, turnstile: !!env.TURNSTILE_SECRET });
  }

  if (path === "/api/agent/samples" && request.method === "GET") {
    return json({ samples: SAMPLES });
  }

  if (request.method !== "POST") return json({ error: "Use POST." }, 405, { allow: "POST" });
  const ct = request.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return json({ error: "Send JSON." }, 415);
  const len = Number(request.headers.get("content-length") || 0);
  if (len > 8000) return json({ error: "Request too large." }, 413);

  let body;
  try { body = JSON.parse((await request.text()).slice(0, 8000)); } catch { return json({ error: "Bad JSON." }, 400); }

  const ts = await checkTurnstile(env, body.turnstile, ip);
  if (!ts.ok) return json({ error: "Please complete the human check and try again." }, 403);

  try {
    if (path === "/api/audit") {
      const cacheKey = new Request(new URL("/__cache/audit?u=" + encodeURIComponent(String(body.url || "").trim().toLowerCase()), request.url).toString());
      const cache = typeof caches !== "undefined" ? caches.default : null;
      if (cache) {
        const hit = await cache.match(cacheKey);
        if (hit) return hit;
      }
      const result = await runAudit(body.url);
      const res = json({ result }, 200, { "cache-control": "public, max-age=900" });
      if (cache) await cache.put(cacheKey, res.clone());
      return res;
    }
    if (path === "/api/agent") {
      const result = await runTriage({ from: body.from, text: body.text }, env, { ipKey });
      return json({ result });
    }
  } catch (e) {
    return json({ error: e && e.message ? e.message : "Something went wrong." }, 400);
  }
  return json({ error: "Not found." }, 404);
}

async function hashKey(ip) {
  const day = new Date().toISOString().slice(0, 10);
  const data = new TextEncoder().encode(day + "|" + ip);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest).slice(0, 8)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api" || pathname.startsWith("/api/")) return handleApi(request, env);
    return env.ASSETS.fetch(request);
  },
};
