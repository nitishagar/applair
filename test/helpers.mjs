// A D1 stand-in backed by Node's real SQLite, so SQL in the code is executed.
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";

export function d1(dir) {
  const db = new DatabaseSync(":memory:");
  for (const f of readdirSync(dir).sort()) db.exec(readFileSync(`${dir}/${f}`, "utf8"));
  const queries = [];
  return {
    db, queries,
    prepare(sql) {
      let args = [];
      const named = () => {
        // D1 uses ?1, ?2 …; node:sqlite binds those by position.
        const n = Math.max(0, ...[...sql.matchAll(/\?(\d+)/g)].map((m) => Number(m[1])));
        return args.slice(0, n);
      };
      const self = {
        bind(...a) { args = a; return self; },
        async run() { queries.push(sql); db.prepare(sql).run(...named()); return { success: true }; },
        async first() { queries.push(sql); const r = db.prepare(sql).get(...named()); return r ? { ...r } : null; },
        async all() { queries.push(sql); return { results: db.prepare(sql).all(...named()).map((r) => ({ ...r })) }; },
      };
      return self;
    },
  };
}
export const labDb = () => d1("migrations");
export const ordersDb = () => d1("migrations-orders");

export const post = (path, body, headers = {}) => new Request("https://x.test" + path, { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json", "cf-connecting-ip": "203.0.113.7", ...headers } });

/** Runs fn with global fetch replaced, then puts it back. */
export async function withFetch(impl, fn) {
  const real = globalThis.fetch;
  globalThis.fetch = impl;
  try { return await fn(); } finally { globalThis.fetch = real; }
}

export function fakeSite(pages) {
  return async (url) => {
    const u = new URL(url);
    const p = pages[u.pathname];
    if (!p) return new Response("<!doctype html><html>not found</html>", { status: 404 });
    if (p.redirect) return new Response("", { status: 301, headers: { location: p.redirect } });
    return new Response(p.body, { status: p.status || 200, headers: p.headers || {} });
  };
}
