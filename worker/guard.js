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

/**
 * Verifies a Turnstile token when TURNSTILE_SECRET is set. Fails closed on a
 * missing token, a network error, the wrong action, or an unexpected hostname.
 * TURNSTILE_HOSTNAMES is a comma-separated list of the site's own hostnames;
 * TURNSTILE_TEST=1 skips the action and hostname match for Cloudflare's
 * published test keys, and must never be set in production.
 */
export async function checkTurnstile(env, token, ip, action, fetchImpl = fetch) {
  if (!env || !env.TURNSTILE_SECRET) return { ok: true, skipped: true };
  if (typeof token !== "string" || !token || token.length > 2048) return { ok: false };
  const hosts = String(env.TURNSTILE_HOSTNAMES || "applair.in,www.applair.in").split(",").map((h) => h.trim()).filter(Boolean);
  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
  if (ip) form.set("remoteip", ip);
  try {
    const r = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST", body: form, signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) return { ok: false };
    const j = await r.json();
    if (j.success !== true) return { ok: false };
    if (env.TURNSTILE_TEST === "1") return { ok: true };
    return { ok: j.action === action && hosts.includes(j.hostname) };
  } catch {
    return { ok: false };
  }
}

/** Constant-time comparison of two secrets, hashed to equal length first. */
export async function tokenMatches(given, expected) {
  if (typeof given !== "string" || typeof expected !== "string" || !expected) return false;
  const h = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([h(given), h(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** True when the request has "Authorization: Bearer <expected>". */
export async function bearerMatches(request, expected) {
  if (!expected) return false;
  const m = (request.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i);
  return m ? tokenMatches(m[1], expected) : false;
}

export const today = () => new Date().toISOString().slice(0, 10);

/**
 * Daily budget kept in D1 (table in migrations/0001_usage.sql). Returns true
 * if the unit was granted. With no DB binding, or on any error, it grants
 * nothing, so features that cost money or storage stay off.
 */
export async function takeBudget(env, key, limit) {
  if (!env || !env.DB) return false;
  const day = today();
  try {
    const row = await env.DB.prepare(
      "INSERT INTO usage (day, key, n) VALUES (?1, ?2, 1) ON CONFLICT(day, key) DO UPDATE SET n = n + 1 RETURNING n"
    ).bind(day, key).first();
    if (row && row.n === 1) {
      const old = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
      await env.DB.prepare("DELETE FROM usage WHERE day < ?1").bind(old).run();
    }
    return !!row && row.n <= limit;
  } catch {
    return false;
  }
}

/** Per-visitor budget first, then the shared one, so one visitor can't drain it. */
export async function takeBoth(env, name, ipKey, perVisitor, perDay) {
  return (await takeBudget(env, `${name}:${ipKey}`, perVisitor)) && (await takeBudget(env, `${name}:all`, perDay));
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
