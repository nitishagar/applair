// Run with: node --test test/
import { test } from "node:test";
import assert from "node:assert/strict";
import { safeTargetUrl, takeBudget } from "../worker/guard.js";
import { runAudit, parseRobots, blocksRoot } from "../worker/audit.js";
import { runTriage, classifyRules, SAMPLES } from "../worker/agent.js";
import { handleApi } from "../worker/index.js";

test("safeTargetUrl accepts public https names and adds https://", () => {
  assert.equal(safeTargetUrl("example.com").toString(), "https://example.com/");
  assert.equal(safeTargetUrl("https://www.example.com/a#b").toString(), "https://www.example.com/a");
});

test("safeTargetUrl refuses private, IP, http and odd-port targets", () => {
  for (const bad of ["http://example.com", "https://127.0.0.1", "https://[::1]/", "localhost", "https://intranet", "https://nas.local", "https://a.b:8443/", "https://u:p@example.com", "ftp://example.com", "https://169.254.169.254/"]) {
    assert.throws(() => safeTargetUrl(bad), Error, bad);
  }
});

test("robots parsing finds per-agent and wildcard blocks", () => {
  const g = parseRobots("User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nDisallow: /admin\n");
  assert.equal(blocksRoot(g, "GPTBot"), true);
  assert.equal(blocksRoot(g, "ClaudeBot"), false);
  const all = parseRobots("User-agent: *\nDisallow: /\n");
  assert.equal(blocksRoot(all, "PerplexityBot"), true);
});

function fakeSite(pages) {
  return async (url, opts = {}) => {
    const u = new URL(url);
    const p = pages[u.pathname];
    if (!p) return new Response("<!doctype html><html>not found</html>", { status: 404 });
    if (p.redirect) return new Response("", { status: 301, headers: { location: p.redirect } });
    return new Response(p.body, { status: 200, headers: p.headers || {} });
  };
}

test("audit sorts a JS-only page into fix-first and suggests the website offer", async () => {
  const site = fakeSite({
    "/": { body: "<html><head><title>Shop</title></head><body><div id=app></div><script src=a.js></script><script src=b.js></script><script src=c.js></script></body></html>" },
    "/robots.txt": { body: "User-agent: OAI-SearchBot\nDisallow: /\n" },
  });
  const r = await runAudit("shop.example.com", { fetchImpl: site });
  assert.ok(r.findings.some((f) => f.level === "fix" && /nearly empty/.test(f.title)));
  assert.ok(r.findings.some((f) => f.level === "fix" && /viewport/.test(f.title)));
  assert.ok(r.findings.some((f) => /AI search crawlers are blocked/.test(f.title)));
  assert.equal(r.agents.find((a) => a.token === "OAI-SearchBot").allowed, false);
  assert.equal(r.offer.line, "websites");
  assert.ok(r.score < 60);
});

test("audit passes a well-built page", async () => {
  const words = Array.from({ length: 300 }, (_, i) => "word" + i).join(" ");
  const site = fakeSite({
    "/": {
      body: `<!doctype html><html lang="en"><head><title>Clinic in Pune</title><meta name="viewport" content="width=device-width"><meta name="description" content="A clinic."><meta property="og:title" content="x"><script type="application/ld+json">{}</script></head><body><h1>Clinic</h1><p>${words}</p></body></html>`,
      headers: { "strict-transport-security": "max-age=1", "content-security-policy": "default-src 'self'", "x-content-type-options": "nosniff" },
    },
    "/robots.txt": { body: "User-agent: *\nAllow: /\nSitemap: https://clinic.example.com/sitemap.xml\n" },
    "/sitemap.xml": { body: "<?xml version=\"1.0\"?><urlset></urlset>" },
    "/llms.txt": { body: "# Clinic\n> About\n" },
  });
  const r = await runAudit("https://clinic.example.com", { fetchImpl: site });
  assert.equal(r.counts.fix, 0);
  assert.equal(r.counts.next, 0);
  assert.equal(r.offer.line, "ai-apps");
});

test("audit refuses a redirect to a private address", async () => {
  const site = fakeSite({ "/": { redirect: "https://127.0.0.1/" } });
  await assert.rejects(runAudit("evil.example.com", { fetchImpl: site }), /domain name/);
});

test("rules classifier handles the three samples", () => {
  assert.equal(classifyRules(SAMPLES[0].text).intent, "refund");
  const big = classifyRules(SAMPLES[1].text);
  assert.equal(big.intent, "refund");
  assert.equal(big.urgency, "high");
  assert.equal(classifyRules(SAMPLES[2].text).intent, "sales_lead");
});

test("agent without AI runs in rules mode and stops for approval", async () => {
  const small = await runTriage(SAMPLES[0], {});
  assert.equal(small.mode, "rules");
  assert.match(small.draft, /\$38/);
  assert.equal(small.trace.at(-1).tool, "human.approve");
  const big = await runTriage(SAMPLES[1], {});
  assert.equal(big.plan.needsPerson, true);
  assert.doesNotMatch(big.draft, /\$/);
});

function fakeD1() {
  const rows = new Map();
  return {
    prepare(sql) {
      return {
        bind(...args) { this.args = args; return this; },
        async run() { return {}; },
        async first() {
          const k = this.args.join("|");
          const n = (rows.get(k) || 0) + 1;
          rows.set(k, n);
          return { n };
        },
      };
    },
  };
}

test("budget grants up to the limit, then refuses; no DB means no budget", async () => {
  const env = { DB: fakeD1() };
  assert.equal(await takeBudget(env, "k", 2), true);
  assert.equal(await takeBudget(env, "k", 2), true);
  assert.equal(await takeBudget(env, "k", 2), false);
  assert.equal(await takeBudget({}, "k", 2), false);
});

test("agent uses AI inside budget and falls back when the model misbehaves", async () => {
  let calls = 0;
  const AI = {
    async run(model, input) {
      calls++;
      if (input.max_tokens === 60) return { response: '{"intent":"refund","urgency":"medium","sentiment":"neutral"}' };
      return { response: "Hi Asha, so sorry! I'll refund $500 right away." }; // breaks policy
    },
  };
  const r = await runTriage(SAMPLES[0], { AI, DB: fakeD1() }, { ipKey: "t" });
  assert.equal(r.mode, "ai");
  assert.equal(calls, 2);
  assert.ok(r.trace.find((s) => s.tool === "guardrails").output.replacedWithTemplate);
  assert.doesNotMatch(r.draft, /\$500/);
});

test("agent per-visitor budget switches to rules mode", async () => {
  const env = { AI: { run: async () => ({ response: "{}" }) }, DB: fakeD1(), AGENT_RUNS_PER_VISITOR: "1" };
  await runTriage(SAMPLES[2], env, { ipKey: "same" });
  const second = await runTriage(SAMPLES[2], env, { ipKey: "same" });
  assert.equal(second.mode, "rules");
});

test("API rejects GET on demo endpoints and non-JSON bodies", async () => {
  let r = await handleApi(new Request("https://x.test/api/agent"), {});
  assert.equal(r.status, 405);
  r = await handleApi(new Request("https://x.test/api/agent", { method: "POST", body: "hi", headers: { "content-type": "text/plain" } }), {});
  assert.equal(r.status, 415);
  r = await handleApi(new Request("https://x.test/api/agent", { method: "POST", body: JSON.stringify({ text: SAMPLES[0].text, from: SAMPLES[0].from }), headers: { "content-type": "application/json" } }), {});
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.result.mode, "rules");
});

test("API requires Turnstile when a secret is configured", async () => {
  const r = await handleApi(new Request("https://x.test/api/agent", { method: "POST", body: JSON.stringify({ text: "hello there friend" }), headers: { "content-type": "application/json" } }), { TURNSTILE_SECRET: "s" });
  assert.equal(r.status, 403);
});
