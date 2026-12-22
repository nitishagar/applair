// The EU shop check: three-valued results from raw HTML, no false "not found".
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeSite, labDb, post, withFetch } from "./helpers.mjs";
import { runAudit, runShopCheck, check, STATUSES } from "../worker/audit.js";
import { auditCacheKey, handleApi } from "../worker/index.js";
import { reportPage } from "../worker/reports.js";

const call = async (env, path, body, headers) => { const r = await handleApi(post(path, body, headers), env); return { status: r.status, body: r.status === 204 ? null : await r.json() }; };

const WORDS = "We sell shirts, bags and small gifts from our workshop by the harbour and we ship across Europe. Every order is packed by hand and posted within two working days. If something is not right, write to us and we will make it right. The shop has been open since 2019 and the same two people still answer every message. Nothing here is automated and nothing is hidden behind a login.";

const html = (body, extra = {}) => ({ body, headers: { "content-type": "text/html" }, ...extra });
const byId = (checks, id) => checks.find((c) => c.id === id);

const goodShop = `<!doctype html><html lang="en"><head><title>Shirts and bags</title><meta name="viewport" content="width=device-width"></head>
<body>
<h1>Shirts and bags</h1>
<p>${WORDS}</p>
<a href="/returns">Returns and refunds</a>
<a href="/products/tee">The tee</a>
<button type="button">Withdraw from contract</button>
<img src="/tee.png" alt="A cotton tee">
<label for="q">Search</label><input id="q" type="search">
</body></html>`;
const goodSite = fakeSite({
  "/": html(goodShop),
  "/returns": html(`<html lang="en"><body><h1>Returns</h1><p>Send it back within 14 days and we refund you.</p></body></html>`),
  "/products/tee": html(`<html lang="en"><body><h1>The tee</h1><del>30</del> <span>24</span><p>Lowest price in the last 30 days: 24</p></body></html>`),
});

test("shop check: a compliant shop gets three found checks and clean counts", async () => {
  const r = await runShopCheck("shop.example.com", { fetchImpl: goodSite });
  assert.equal(r.mode, "shop");
  assert.deepEqual(r.checks.map((c) => c.id), ["withdrawal-function", "prior-price", "returns-page"]);
  for (const c of r.checks) assert.equal(c.status, "found", `${c.id}: ${c.evidence}`);
  const a = r.observations.find((o) => o.id === "accessibility");
  assert.equal(a.counts.imagesWithoutAlt, 0);
  assert.equal(a.counts.unlabelledFields, 0);
  assert.equal(a.counts.lang, true);
  assert.ok(r.pages.includes("https://shop.example.com/"));
  assert.ok(r.pages.includes("https://shop.example.com/returns"));
});

test("shop check: mode=shop dispatches, and no mode keeps the general audit", async () => {
  const shop = await runAudit("shop.example.com", { fetchImpl: goodSite, mode: "shop" });
  assert.ok(Array.isArray(shop.checks));
  const general = await runAudit("shop.example.com", { fetchImpl: goodSite });
  assert.equal(general.checks, undefined);
  assert.ok(Array.isArray(general.findings));
});

test("shop check: a bare page is not found, and the price check cannot tell", async () => {
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(`<html lang="en"><body><h1>Shop</h1><p>Nothing much here.</p></body></html>`) }) });
  assert.equal(byId(r.checks, "withdrawal-function").status, "not found");
  assert.equal(byId(r.checks, "returns-page").status, "not found");
  assert.equal(r.observations.find((o) => o.id === "accessibility").counts.viewport, false);
  assert.equal(byId(r.checks, "prior-price").status, "could not tell");
});

test("shop check: a JS shell cannot be judged", async () => {
  const shell = `<html lang="en"><head><script src="/a.js"></script><script src="/b.js"></script><script src="/c.js"></script></head><body><div id="root"></div></body></html>`;
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(shell) }) });
  for (const c of r.checks) assert.equal(c.status, "could not tell", `${c.id}: ${c.evidence}`);
});

test("shop check: a content-rich page with an app script cannot tell for withdrawal and price", async () => {
  // Plenty of HTML, but an app script could inject the withdrawal link and the
  // lowest-price line, so absence in the raw HTML proves nothing.
  const rich = `<!doctype html><html lang="en"><head><title>Sale</title><meta name="viewport" content="width=device-width"><script src="https://cdn.shopify.com/s/files/theme.js" defer></script></head>
<body><h1>Winter sale</h1><p>${WORDS}</p><div class="price"><s>30</s> <span>24</span></div><a href="/collections/all">All products</a><img src="/a.png" alt="a bag"></body></html>`;
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(rich) }) });
  const w = byId(r.checks, "withdrawal-function");
  const p = byId(r.checks, "prior-price");
  assert.equal(w.status, "could not tell", w.evidence);
  assert.equal(p.status, "could not tell", p.evidence);
  assert.match(w.evidence, /script/i);
  assert.match(p.evidence, /script/i);
});

test("shop check: German labels are found, Greek cannot be read", async () => {
  const de = `<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width"></head><body><h1>Shop</h1><p>${WORDS}</p><del>30</del><span>24</span><p>Niedrigster Preis der letzten 30 Tage: 24</p><a href="/widerruf">Widerruf</a><a href="/ruecksendung">Rücksendung</a><img src="/x.png" alt="x"><label for="q">Suche</label><input id="q"></body></html>`;
  const deSite = fakeSite({ "/": html(de), "/ruecksendung": html(`<html lang="de"><body><h1>Rücksendung</h1></body></html>`) });
  const german = await runShopCheck("shop.example.com", { fetchImpl: deSite });
  for (const c of german.checks) assert.equal(c.status, "found", `${c.id}: ${c.evidence}`);

  const el = `<!doctype html><html lang="el"><body><h1>Κατάστημα</h1><p>Πολλά κείμενα εδώ για να διαβαστεί η σελίδα χωρίς σενάρια.</p></body></html>`;
  const greek = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(el) }) });
  assert.equal(byId(greek.checks, "withdrawal-function").status, "could not tell");
  assert.equal(byId(greek.checks, "returns-page").status, "could not tell");
});

test("shop check: a crossed-out price without a 30-day statement is not found", async () => {
  const bare = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"></head><body><h1>Shop</h1><p>${WORDS}</p><del>30</del><span>24</span><img src="/a.png" alt="a"><label for="q">Search</label><input id="q"></body></html>`;
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(bare) }) });
  const p = byId(r.checks, "prior-price");
  assert.equal(p.status, "not found", p.evidence);
});

test("shop check: a 403 challenge, a password page and a JSON page cannot be judged", async () => {
  const cases = [
    html(`<html><body><h1>Attention Required! | Cloudflare</h1><p>Please enable cookies.</p></body></html>`, { status: 403 }),
    html(`<html lang="en"><body><form><h1>Enter store password</h1><input type="password"><button>Enter</button></form></body></html>`),
    { body: `{"ok":true}`, headers: { "content-type": "application/json" } },
  ];
  for (const c of cases) {
    const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": c }) });
    for (const x of r.checks) assert.equal(x.status, "could not tell", `${x.id}: ${x.evidence}`);
  }
});

test("shop check: a cross-host redirect is recorded, and a hostile link is not followed", async () => {
  const redirecting = fakeSite({
    "/": html(`<a href="/returns">Returns</a>`),
    "/returns": { redirect: "https://other.example/help/returns" },
    "/help/returns": html(`<html lang="en"><body><h1>Returns</h1></body></html>`),
  });
  const cross = await runShopCheck("shop.example.com", { fetchImpl: redirecting });
  assert.ok(cross.pages.includes("https://other.example/help/returns"), cross.pages.join(", "));
  assert.equal(byId(cross.checks, "returns-page").status, "found");

  const hostile = fakeSite({ "/": html(`<a href="/returns">Returns</a>`), "/returns": { redirect: "https://127.0.0.1/secret" } });
  const bad = await runShopCheck("shop.example.com", { fetchImpl: hostile });
  const rp = byId(bad.checks, "returns-page");
  assert.equal(rp.status, "could not tell", rp.evidence);
  assert.match(rp.evidence, /IP address/);
});

test("shop check: at most three pages are fetched per run", async () => {
  const site = fakeSite({
    "/": html(`<a href="/returns">Returns</a><a href="/products/a">A</a><a href="/products/b">B</a>`),
    "/returns": html(`<h1>Returns</h1>`),
    "/products/a": html(`<h1>A</h1>`),
    "/products/b": html(`<h1>B</h1>`),
  });
  let calls = 0;
  const counting = (u, o) => { calls++; return site(u, o); };
  await runShopCheck("shop.example.com", { fetchImpl: counting });
  assert.ok(calls <= 3, `${calls} fetches`);
});

test("shop check: evidence is present, short, and every check names its page", async () => {
  const r = await runShopCheck("shop.example.com", { fetchImpl: goodSite });
  for (const c of [...r.checks, ...r.observations]) {
    assert.equal(typeof c.evidence, "string");
    assert.ok(c.evidence.length > 0, c.id);
    assert.ok(c.evidence.length <= 200, `${c.id}: ${c.evidence.length} chars`);
    assert.match(c.page, /^https:\/\//, c.id);
  }
  for (const c of r.checks) assert.ok(STATUSES.includes(c.status), c.id);
  assert.ok(Object.isFrozen(STATUSES));
  assert.throws(() => check("x", "X", "failed", "e", "https://a.example/"), /Unknown check status/);
});

test("shop check: the same input gives the same checks", async () => {
  const a = await runShopCheck("shop.example.com", { fetchImpl: goodSite });
  const b = await runShopCheck("shop.example.com", { fetchImpl: goodSite });
  assert.deepEqual(a.checks, b.checks);
});

// ---------- Phase 2: API, cache key and the saved report ----------
test("shop report: saved with four checks and a page list, noindex, and it expires", async () => {
  const env = { DB: labDb() };
  const r = await withFetch(goodSite, () => call(env, "/api/report", { url: "shop.example.com", mode: "shop" }));
  assert.equal(r.status, 200);
  const id = r.body.result.path.split("/").pop();
  assert.match(id, /^[2-9a-z]{12}$/);
  const saved = JSON.parse(env.DB.db.prepare("SELECT result FROM reports").get().result);
  assert.equal(saved.checks.length, 3);
  assert.equal(saved.observations.length, 1);
  assert.equal(saved.observations[0].id, "accessibility");
  assert.ok(Array.isArray(saved.pages) && saved.pages.length >= 1);
  const page = await reportPage(env, id);
  const text = await page.text();
  assert.equal(page.status, 200);
  assert.match(page.headers.get("x-robots-tag"), /noindex/);
  assert.ok(page.headers.get("content-security-policy"));
  assert.match(text, /not legal advice/);
  assert.match(text, /Accessibility signals we counted/);
  assert.ok(text.includes("shop.example.com"), "the checked address is shown");
  env.DB.db.exec("UPDATE reports SET expires_at = 1");
  assert.equal((await reportPage(env, id)).status, 410);
  assert.equal((await reportPage(env, "not-an-id")).status, 410);
});

test("shop report: an old row without checks still renders", async () => {
  const env = { DB: labDb() };
  await withFetch(goodSite, () => call(env, "/api/report", { url: "shop.example.com" }));
  const id = env.DB.db.prepare("SELECT id FROM reports").get().id;
  const page = await reportPage(env, id);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Website check/);
});

test("cache key: a shop check never reuses a general audit", () => {
  assert.notEqual(auditCacheKey("Shop.Example.com", "shop"), auditCacheKey("shop.example.com", ""));
  assert.equal(auditCacheKey("Shop.Example.com", "SHOP"), auditCacheKey("shop.example.com", "shop"));
  assert.equal(auditCacheKey("shop.example.com", "nonsense"), auditCacheKey("shop.example.com", ""));
  assert.equal(auditCacheKey("Shop.Example.com", ""), "/__cache/audit2?u=" + encodeURIComponent("shop.example.com"));
});

// ---------- Review round 1: three ways to say "not found" when we could not see ----------
test("shop check: a product page that cannot be read downgrades the price check", async () => {
  const site = fakeSite({
    "/": html(`<html lang="en"><head><meta name="viewport" content="width=device-width"></head><body><h1>Shop</h1><p>${WORDS}</p><del>30</del><span>24</span><a href="/products/a">A</a><img src="/a.png" alt="a"><label for="q">Search</label><input id="q"></body></html>`),
    "/products/a": html(`<h1>Blocked</h1>`, { status: 403 }),
  });
  const r = await runShopCheck("shop.example.com", { fetchImpl: site });
  const p = byId(r.checks, "prior-price");
  assert.equal(p.status, "could not tell", p.evidence);
});

test("shop check: a returns page that cannot be read downgrades the withdrawal check", async () => {
  const site = fakeSite({
    "/": html(`<html lang="en"><head><meta name="viewport" content="width=device-width"></head><body><h1>Shop</h1><p>${WORDS}</p><a href="/returns">Returns</a><img src="/a.png" alt="a"><label for="q">Search</label><input id="q"></body></html>`),
    "/returns": html(`<h1>Blocked</h1>`, { status: 403 }),
  });
  const r = await runShopCheck("shop.example.com", { fetchImpl: site });
  assert.equal(byId(r.checks, "withdrawal-function").status, "could not tell");
  assert.equal(byId(r.checks, "returns-page").status, "could not tell");
});

test("shop check: a dead first returns link does not hide a working one", async () => {
  const site = fakeSite({
    "/": html(`<html lang="en"><head><meta name="viewport" content="width=device-width"></head><body><h1>Shop</h1><p>${WORDS}</p><a href="/returns">Returns</a><a href="/help/returns">Returns policy</a><img src="/a.png" alt="a"><label for="q">Search</label><input id="q"></body></html>`),
    "/returns": html(`<h1>Gone</h1>`, { status: 404 }),
    "/help/returns": html(`<html lang="en"><body><h1>Returns policy</h1></body></html>`),
  });
  const r = await runShopCheck("shop.example.com", { fetchImpl: site });
  const rp = byId(r.checks, "returns-page");
  assert.equal(rp.status, "found", rp.evidence);
});

test("shop check: a CSS strike-through and an unrelated 30-day sentence are not a prior price", async () => {
  const page = `<html lang="en"><head><meta name="viewport" content="width=device-width"><style>.old{text-decoration:line-through}</style></head><body><h1>Shop</h1><p>${WORDS}</p><p>Free returns within 30 days.</p><img src="/a.png" alt="a"><label for="q">Search</label><input id="q"></body></html>`;
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(page) }) });
  const p = byId(r.checks, "prior-price");
  assert.equal(p.status, "could not tell", p.evidence);

  const withCrossed = page.replace("</h1>", `</h1><del>30</del><span>24</span>`);
  const r2 = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(withCrossed) }) });
  const p2 = byId(r2.checks, "prior-price");
  assert.equal(p2.status, "not found", p2.evidence);
});

test("shop check: a page with no lang cannot be called not found", async () => {
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(`<html><body><h1>Shop</h1><p>${WORDS}</p></body></html>`) }) });
  assert.equal(byId(r.checks, "withdrawal-function").status, "could not tell");
  assert.equal(byId(r.checks, "returns-page").status, "could not tell");
});

// ---------- fix1: F1-F8 ----------
test("F1: ordinary words are not returns labels", async () => {
  const page = `<html lang="it"><head><meta name="viewport" content="width=device-width"></head><body><h1>Negozio</h1><p>${WORDS}</p><a href="/resources">Resources</a><a href="/residential">Residential</a><a href="/president">President</a><img src="/a.png" alt="a"><label for="q">Cerca</label><input id="q"></body></html>`;
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(page) }) });
  const rp = byId(r.checks, "returns-page");
  assert.equal(rp.status, "not found", rp.evidence);
});

test("F1: a real Italian returns link is found, by text or by path segment", async () => {
  const page = (body) => `<html lang="it"><head><meta name="viewport" content="width=device-width"></head><body><h1>Negozio</h1><p>${WORDS}</p>${body}<img src="/a.png" alt="a"><label for="q">Cerca</label><input id="q"></body></html>`;
  const site = fakeSite({
    "/": html(page(`<a href="/resi-e-rimborsi">Resi e rimborsi</a>`)),
    "/resi-e-rimborsi": html(`<html lang="it"><body><h1>Resi</h1></body></html>`),
  });
  assert.equal(byId((await runShopCheck("shop.example.com", { fetchImpl: site })).checks, "returns-page").status, "found");

  const viaPath = fakeSite({
    "/": html(page(`<a href="/resi-rimborsi">Aiuto</a>`)),
    "/resi-rimborsi": html(`<html lang="it"><body><h1>Resi</h1></body></html>`),
  });
  assert.equal(byId((await runShopCheck("shop.example.com", { fetchImpl: viaPath })).checks, "returns-page").status, "found");
});

test("F2: the offer never says a duty is missing", async () => {
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(`<html lang="en"><body><h1>Shop</h1><p>${WORDS}</p></body></html>`) }) });
  assert.ok(r.checks.some((c) => c.status === "not found"));
  assert.doesNotMatch(r.offer.text, /missing|duties are|duty is/i);
  assert.match(r.offer.text, /by hand/i);
});

test("F3: a withdrawal policy link is not reported as a working function", async () => {
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(`<html lang="en"><body><h1>Shop</h1><p>${WORDS}</p><a href="/withdrawal-policy">Withdrawal policy</a></body></html>`) }) });
  const w = byId(r.checks, "withdrawal-function");
  assert.equal(w.title, "Withdrawal link or wording visible");
  assert.equal(w.status, "found");
  assert.match(w.evidence, /policy|information/i);
  assert.match(w.evidence, /not (checked|proof|prove|the function)/i);
  assert.doesNotMatch(w.evidence, /function (exists|works)/i);
});

test("F3: an explicit withdraw control is described as a control", async () => {
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(`<html lang="en"><body><h1>Shop</h1><p>${WORDS}</p><button>Withdraw from contract</button></body></html>`) }) });
  const w = byId(r.checks, "withdrawal-function");
  assert.match(w.evidence, /control/i);
  assert.match(w.evidence, /not (checked|proven|proof)/i);
});

test("F4: accessibility is a count, not a verdict", async () => {
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(`<html><body><h1>Shop</h1><p>${WORDS}</p><img src="/a.png"></body></html>`) }) });
  assert.equal(r.checks.some((c) => c.id === "accessibility"), false);
  const o = r.observations.find((x) => x.id === "accessibility");
  assert.ok(o, "an accessibility observation");
  assert.equal(o.status, undefined, "no three-valued verdict");
  assert.equal(o.counts.imagesWithoutAlt, 1);
  assert.equal(o.counts.h1, 1);
  assert.match(o.evidence, /1 of 1 images without alt/);
});

test("F5: a page with scripts cannot say there is no returns link", async () => {
  const page = `<html lang="en"><head><script src="/app.js"></script></head><body><h1>Shop</h1><p>${WORDS}</p></body></html>`;
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(page) }) });
  const rp = byId(r.checks, "returns-page");
  assert.equal(rp.status, "could not tell", rp.evidence);
  assert.match(rp.evidence, /script/i);
});

test("F6: the 30-day statement must be on the same page as the crossed-out price", async () => {
  const site = fakeSite({
    "/": html(`<html lang="en"><head><meta name="viewport" content="width=device-width"></head><body><h1>Shop</h1><p>${WORDS}</p><del>30</del><span>24</span><a href="/products/a">A</a></body></html>`),
    "/products/a": html(`<html lang="en"><body><h1>A</h1><p>Lowest price in the last 30 days: 24</p></body></html>`),
  });
  const r = await runShopCheck("shop.example.com", { fetchImpl: site });
  const p = byId(r.checks, "prior-price");
  assert.equal(p.status, "not found", p.evidence);
});

test("F7: a 1.4 MB page of many inputs stays fast", async () => {
  const body = `<html lang="en"><body><h1>Shop</h1><p>${WORDS}</p>${Array.from({ length: 8000 }, (_, i) => `<input id="f${i}">`).join("")}<p>${"x ".repeat(650000)}</p></body></html>`;
  assert.ok(body.length > 1_400_000 && body.length < 1_500_000, String(body.length));
  const t0 = performance.now();
  const r = await runShopCheck("shop.example.com", { fetchImpl: fakeSite({ "/": html(body) }) });
  const ms = performance.now() - t0;
  console.log(`#F7 1.4 MB page with 8000 inputs: ${ms.toFixed(0)} ms`);
  assert.ok(ms < 1500, `${ms.toFixed(0)} ms`);
  assert.equal(r.observations.find((o) => o.id === "accessibility").counts.fields, 8000);
});
