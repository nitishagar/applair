// Guards shared by every demo endpoint: URL safety, bounded fetches,
// optional Turnstile check, and a daily usage budget kept in D1.
//
// Design rule: anything that can cost money or be abused fails closed.
// If a binding is missing (no D1, no AI, no Turnstile secret) the demo
// still answers, but in its free, deterministic mode.

const BLOCKED_HOST_SUFFIXES = [
  ".local", ".localhost", ".internal", ".lan", ".home", ".corp", ".intranet", ".arpa",
];

/** Returns a parsed https URL that is safe to fetch, or throws Error(msg). */
export function safeTargetUrl(raw) {
  if (typeof raw !== "string" || raw.length > 2048) throw new Error("Enter a web address.");
  let s = raw.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "https://" + s;
  let u;
  try { u = new URL(s); } catch { throw new Error("That doesn't look like a web address."); }
  if (u.protocol !== "https:") throw new Error("Only https:// addresses can be checked.");
  if (u.username || u.password) throw new Error("Addresses with a username or password can't be checked.");
  if (u.port && u.port !== "443") throw new Error("Only the standard https port can be checked.");
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!host.includes(".")) throw new Error("Use a public domain name, like example.com.");
  // No IP literals at all (v4 or v6): public sites have names.
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[") || host.includes(":")) {
    throw new Error("Use a domain name, not an IP address.");
  }
  if (host === "localhost" || BLOCKED_HOST_SUFFIXES.some((x) => host.endsWith(x))) {
    throw new Error("That address isn't on the public internet.");
  }
  u.hash = "";
  return u;
}

/**
 * fetch() with a timeout, a byte cap, and manual redirects that are
 * re-checked with safeTargetUrl at every hop.
 */
export async function boundedFetch(url, { timeoutMs = 8000, maxBytes = 1_500_000, maxRedirects = 4, fetchImpl = fetch } = {}) {
  let current = url;
  const started = Date.now();
  for (let hop = 0; hop <= maxRedirects; hop++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let res;
    try {
      res = await fetchImpl(current.toString(), {
        redirect: "manual",
        signal: ctrl.signal,
        headers: {
          "user-agent": "AppLairLab/0.1 (+https://applair.in/lab/)",
          accept: "text/html,text/plain;q=0.9,*/*;q=0.5",
        },
      });
    } catch (e) {
      clearTimeout(timer);
      throw new Error(e && e.name === "AbortError" ? "The site took too long to answer." : "The site couldn't be reached.");
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      clearTimeout(timer);
      current = safeTargetUrl(new URL(res.headers.get("location"), current).toString());
      continue;
    }
    const body = await readCapped(res, maxBytes).finally(() => clearTimeout(timer));
    return { url: current, status: res.status, headers: res.headers, body, ms: Date.now() - started, redirects: hop };
  }
  throw new Error("The site redirected too many times.");
}

async function readCapped(res, maxBytes) {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) { chunks.push(value.slice(0, value.byteLength - (total - maxBytes))); try { await reader.cancel(); } catch {} break; }
    chunks.push(value);
  }
  const all = new Uint8Array(Math.min(total, maxBytes));
  let off = 0;
  for (const c of chunks) { all.set(c, off); off += c.byteLength; }
  return new TextDecoder("utf-8", { fatal: false }).decode(all);
}

/** Verifies a Turnstile token when TURNSTILE_SECRET is set. */
export async function checkTurnstile(env, token, ip, fetchImpl = fetch) {
  if (!env || !env.TURNSTILE_SECRET) return { ok: true, skipped: true };
  if (!token) return { ok: false };
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", String(token).slice(0, 2048));
  if (ip) form.append("remoteip", ip);
  try {
    const r = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const j = await r.json();
    return { ok: !!j.success };
  } catch {
    return { ok: false };
  }
}

/**
 * Daily budget kept in D1. Returns true if the unit was granted.
 * With no DB binding it grants nothing, so paid features stay off.
 */
export async function takeBudget(env, key, limit) {
  if (!env || !env.DB) return false;
  const day = new Date().toISOString().slice(0, 10);
  try {
    await env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS usage (day TEXT NOT NULL, key TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, key))"
    ).run();
    const row = await env.DB.prepare(
      "INSERT INTO usage (day, key, n) VALUES (?1, ?2, 1) ON CONFLICT(day, key) DO UPDATE SET n = n + 1 RETURNING n"
    ).bind(day, key).first();
    return !!row && row.n <= limit;
  } catch {
    return false;
  }
}

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...extra,
    },
  });
}
