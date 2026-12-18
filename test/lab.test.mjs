// The newer demos: reports, leads, data questions, board, counters, scanner.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { labDb, ordersDb, post, withFetch, fakeSite } from "./helpers.mjs";
import { handleApi } from "../worker/index.js";
import { runAudit } from "../worker/audit.js";
import { checkTurnstile } from "../worker/guard.js";
import { reportPage, newId } from "../worker/reports.js";
import { checkSql, askData, matchExample } from "../worker/data.js";
import { sortRequest, initials, addRequest, listBoard } from "../worker/board.js";
import { EXAMPLES } from "../worker/orders-examples.js";
import { scan } from "../assets/vendor/mcp-scan.js";

const call = async (env, path, body, headers) => { const r = await handleApi(post(path, body, headers), env); return { status: r.status, body: r.status === 204 ? null : await r.json() }; };
const SITE = { "/": { body: `<!doctype html><html lang="en"><title>A & B <script>alert(1)</script></title><h1>Hi</h1></html>` } };

test("audit flags a noindex header, which hides a whole site from Google", async () => {
  const r = await runAudit("clinic.example.com", { fetchImpl: fakeSite({ "/": { body: "<html><title>x</title></html>", headers: { "x-robots-tag": "noindex" } } }) });
  assert.ok(r.findings.some((f) => f.level === "fix" && /tells Google not to list/.test(f.title)));
});

test("audit flags a noindex meta tag but not 'index, follow'", async () => {
  const run = (c) => runAudit("a.example.com", { fetchImpl: fakeSite({ "/": { body: `<html><meta name="robots" content="${c}"></html>` } }) });
  assert.ok((await run("noindex, nofollow")).findings.some((f) => /not to list/.test(f.title)));
  assert.ok(!(await run("index, follow")).findings.some((f) => /not to list/.test(f.title)));
});

test("audit flags a canonical that points at a dead address on another host", async () => {
  const impl = async (url) => (new URL(url).hostname === "old.example.org" ? new Response("gone", { status: 404 }) : new Response('<html><link rel="canonical" href="https://old.example.org/"></html>'));
  const r = await runAudit("new.example.com", { fetchImpl: impl });
  assert.ok(r.findings.some((f) => f.level === "fix" && /address that doesn't load/.test(f.title)));
  const own = await runAudit("www.new.example.com", { fetchImpl: async () => new Response('<html><link rel="canonical" href="https://new.example.com/"></html>') });
  assert.ok(!own.findings.some((f) => /canonical/.test(f.evidence)));
});

test("Turnstile needs the right action and hostname, and fails closed", async () => {
  const env = { TURNSTILE_SECRET: "s", TURNSTILE_HOSTNAMES: "applair.in" };
  const reply = (j, status = 200) => async () => new Response(JSON.stringify(j), { status });
  const good = { success: true, action: "audit", hostname: "applair.in" };
  assert.equal((await checkTurnstile(env, "t", "", "audit", reply(good))).ok, true);
  assert.equal((await checkTurnstile(env, "t", "", "agent", reply(good))).ok, false);
  assert.equal((await checkTurnstile(env, "t", "", "audit", reply({ ...good, hostname: "evil.example" }))).ok, false);
  assert.equal((await checkTurnstile(env, "t", "", "audit", reply({ success: false }))).ok, false);
  assert.equal((await checkTurnstile(env, "t", "", "audit", reply(good, 500))).ok, false);
  assert.equal((await checkTurnstile(env, "t", "", "audit", async () => { throw new Error("down"); })).ok, false);
  assert.equal((await checkTurnstile(env, "", "", "audit", reply(good))).ok, false);
});

test("saved report opens, escapes site text, isn't indexed, and expires", async () => {
  const env = { DB: labDb() };
  const r = await withFetch(fakeSite(SITE), () => call(env, "/api/report", { url: "shop.example.com" }));
  assert.equal(r.status, 200);
  const id = r.body.result.path.split("/").pop();
  assert.match(id, /^[2-9a-z]{12}$/);
  const page = await reportPage(env, id);
  const html = await page.text();
  assert.equal(page.status, 200);
  assert.match(page.headers.get("x-robots-tag"), /noindex/);
  assert.ok(page.headers.get("content-security-policy"));
  assert.ok(!html.includes("<script>alert(1)"), "page title from the checked site must be escaped");
  assert.match(html, /href="\/book\/\?site=/);
  env.DB.db.exec("UPDATE reports SET expires_at = 1");
  const old = await reportPage(env, id);
  assert.equal(old.status, 410);
  assert.match(await old.text(), /expired/);
  assert.equal((await reportPage(env, "../../etc")).status, 410);
});

test("report ids are random and well-formed", () => {
  const ids = new Set(Array.from({ length: 500 }, () => newId()));
  assert.equal(ids.size, 500);
});

test("report saving has a daily cap and ignores findings sent by the browser", async () => {
  const env = { DB: labDb(), REPORTS_PER_VISITOR: "1" };
  await withFetch(fakeSite(SITE), async () => {
    assert.equal((await call(env, "/api/report", { url: "shop.example.com", findings: [{ title: "planted" }], score: 3 })).status, 200);
    assert.ok(!env.DB.db.prepare("SELECT result FROM reports").get().result.includes("planted"));
    const second = await call(env, "/api/report", { url: "shop.example.com" });
    assert.equal(second.status, 400);
    assert.match(second.body.error, /tomorrow/);
  });
});

test("leads: off until storage, human check and alert are all set", async () => {
  const lead = { kind: "call", email: "a@example.com", consent: true };
  assert.match((await call({ DB: labDb() }, "/api/lead", lead)).body.error, /isn't switched on/);
  const h = await (await handleApi(new Request("https://x.test/api/health"), { DB: labDb() })).json();
  assert.equal(h.leads, false);
});

test("leads: need consent, get stored, and the alert carries no personal data", async () => {
  const env = { DB: labDb(), TURNSTILE_SECRET: "s", TURNSTILE_HOSTNAMES: "x.test", LEAD_WEBHOOK_URL: "https://hook.example/x" };
  const sent = [];
  let hookOk = true;
  const impl = async (url, opts) => {
    if (String(url).includes("siteverify")) return new Response(JSON.stringify({ success: true, action: "lead", hostname: "x.test" }));
    sent.push(opts.body);
    return new Response("", { status: hookOk ? 200 : 500 });
  };
  await withFetch(impl, async () => {
    const base = { kind: "call", email: "asha@example.com", name: "Asha", note: "Slow site", turnstile: "t" };
    assert.match((await call(env, "/api/lead", base)).body.error, /tick the box/);
    assert.match((await call(env, "/api/lead", { ...base, consent: "yes" })).body.error, /tick the box/);
    assert.match((await call(env, "/api/lead", { ...base, consent: true, email: "nope" })).body.error, /email/);
    assert.equal(sent.length, 0);
    assert.equal((await call(env, "/api/lead", { ...base, consent: true })).status, 200);
    const row = env.DB.db.prepare("SELECT * FROM leads").get();
    assert.equal(row.email, "asha@example.com");
    assert.equal(row.notified, 1);
    assert.ok(row.consent_at > 0);
    assert.ok(!/asha|Slow/i.test(sent[0]));
    // Old rows go after 90 days unless they became a client.
    env.DB.db.exec("UPDATE leads SET created_at = 1");
    env.DB.db.exec("INSERT INTO leads (id, kind, email, consent_at, created_at, is_client) VALUES ('keep','call','c@example.com',1,1,1)");
    hookOk = false;
    await call(env, "/api/lead", { ...base, email: "new@example.com", consent: true });
    const left = env.DB.db.prepare("SELECT email, notified FROM leads ORDER BY email").all().map((r) => ({ ...r }));
    assert.deepEqual(left, [{ email: "c@example.com", notified: 0 }, { email: "new@example.com", notified: 0 }]);
  });
});

test("SQL guard refuses everything but one SELECT over the orders table", () => {
  const bad = [
    "DELETE FROM orders", "DROP TABLE orders", "UPDATE orders SET qty = 1", "INSERT INTO orders VALUES (1)",
    "PRAGMA table_info(orders)", "ATTACH 'x' AS y", "SELECT 1; DROP TABLE orders", "SELECT * FROM leads", "SELECT * FROM sqlite_master",
    "SELECT * FROM orders UNION SELECT * FROM leads", "SELECT 1 AS sqlite_master FROM orders, sqlite_master", "SELECT 1 AS leads FROM leads",
    "SELECT * FROM orders -- hi", "SELECT /* x */ * FROM orders", "SELECT * FROM orders a, orders b", "SELECT (SELECT sql FROM sqlite_master) FROM orders",
    "WITH RECURSIVE t AS (SELECT 1) SELECT * FROM t", "SELECT load_extension('x') FROM orders", "SELECT randomblob(1000000000) FROM orders",
    "SELECT hex(zeroblob(9)) FROM orders", "SELECT \"leads\" FROM orders", "SELECT [x] FROM orders", "SELECT `x` FROM orders", "", "hello",
  ];
  for (const q of bad) assert.throws(() => checkSql(q), /refused/, q);
  assert.match(checkSql("SELECT city, SUM(revenue_inr) AS total FROM orders GROUP BY city ORDER BY total DESC"), /LIMIT 50$/);
  assert.match(checkSql("```sql\nSELECT COUNT(*) AS n FROM orders WHERE city = 'O''Brien; DROP';\n```"), /^SELECT/);
});

test("the four example answers match totals worked out from the CSV by hand", () => {
  const rows = readFileSync("data/sample-orders.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
  const sum = (key, keep = () => true) => { const m = {}; rows.filter(keep).forEach((r) => { m[key(r)] = (m[key(r)] || 0) + Number(r[5]); }); return m; };
  const by = Object.fromEntries(EXAMPLES[0].rows.map((r) => [r.channel, r.revenue]));
  assert.deepEqual(by, sum((r) => r[1]));
  const returns = {};
  rows.filter((r) => r[6].trim() === "yes").forEach((r) => { returns[r[0].slice(0, 7)] = (returns[r[0].slice(0, 7)] || 0) + 1; });
  assert.deepEqual(Object.fromEntries(EXAMPLES[1].rows.map((r) => [r.month, r.returns])), returns);
  const best = Object.entries(sum((r) => r[2], (r) => r[2] !== "")).sort((a, b) => b[1] - a[1])[0];
  assert.deepEqual([EXAMPLES[2].rows[0].city, EXAMPLES[2].rows[0].revenue], best);
  const seen = new Map();
  rows.forEach((r) => seen.set(r.join(), (seen.get(r.join()) || 0) + 1));
  assert.equal(EXAMPLES[3].rows.length, [...seen.values()].filter((n) => n > 1).length);
});

test("data questions: examples work with no bindings and match the live database", async () => {
  for (const e of EXAMPLES) {
    const off = await askData({}, e.q, { ipKey: "a" });
    const on = await askData({ ORDERS_DB: ordersDb() }, e.q, { ipKey: "a" });
    assert.ok(off.rows.length);
    assert.deepEqual(on.rows, off.rows, e.q);
    assert.equal(on.summary, off.summary);
  }
  assert.equal(matchExample("what is the revenue per channel please").q, EXAMPLES[0].q);
  assert.equal((await askData({}, "What was the average order size in May?", { ipKey: "a" })).mode, "off");
});

test("data questions: a hostile model answer never reaches the database", async () => {
  const ORDERS_DB = ordersDb();
  const env = { DB: labDb(), ORDERS_DB, AI: { run: async () => ({ response: "DROP TABLE orders" }) } };
  const r = await askData(env, "What was the average order size in May?", { ipKey: "a" });
  assert.match(r.summary, /guard stopped it/);
  assert.equal(ORDERS_DB.queries.length, 0);
  env.AI = { run: async () => ({ choices: [{ message: { content: "SELECT ROUND(AVG(qty), 2) AS average_qty FROM orders WHERE date LIKE '2026-05%'" } }] }) };
  const ok = await askData(env, "What was the average order size in May?", { ipKey: "a" });
  assert.equal(ok.mode, "ai");
  assert.equal(typeof ok.rows[0].average_qty, "number");
});

test("board: sorts, hides names and text, clears the next day, and has a cap", async () => {
  assert.equal(sortRequest("Booking", "Can I come on Thursday?").column, "Bookings");
  assert.equal(sortRequest("Question", "How much is a cleaning?").column, "Quotes");
  assert.equal(sortRequest("Booking", "This is urgent, I need help").column, "Needs a reply today");
  assert.equal(sortRequest("Question", "Do you have parking?").column, "Questions");
  assert.equal(initials("asha verma rao"), "AV");
  assert.equal(initials("रवि कुमार"), "रक");
  assert.equal(initials("<b>"), "B");
  const env = { DB: labDb(), BOARD_PER_DAY: "2" };
  env.DB.db.exec("INSERT INTO board (day, initials, type, col, created_at) VALUES ('2020-01-01','ZZ','Quote','Quotes',1)");
  assert.equal((await listBoard(env)).cards.length, 0, "yesterday's cards are not shown");
  await addRequest(env, { name: "Asha Verma", type: "Booking", message: "secret text here" }, { ipKey: "a" });
  const dump = JSON.stringify(env.DB.db.prepare("SELECT * FROM board").all());
  assert.ok(!/secret|Asha|ZZ/.test(dump));
  await addRequest(env, { name: "B", type: "Quote", message: "price please" }, { ipKey: "a" });
  await assert.rejects(addRequest(env, { name: "C", type: "Quote", message: "price please" }, { ipKey: "a" }), /tomorrow/);
  assert.equal((await addRequest({}, { name: "D", type: "Quote", message: "price please" }, { ipKey: "a" })).shared, false);
});

test("counters: known names only, owner-only reading, no visitor data", async () => {
  const env = { DB: labDb(), STATS_TOKEN: "owner-token" };
  assert.equal((await call(env, "/api/event", { name: "book_click", page: "/for/clinics/" })).status, 204);
  await call(env, "/api/event", { name: "made_up", page: "/" });
  await call(env, "/api/event", { name: "view", page: "/<script>" });
  const get = (token) => handleApi(new Request("https://x.test/api/stats", { headers: token ? { authorization: "Bearer " + token } : {} }), env);
  assert.equal((await get()).status, 404);
  assert.equal((await get("wrong")).status, 404);
  const s = await (await get("owner-token")).json();
  assert.deepEqual(s.bookClicksByPage, [{ page: "/for/clinics/", n: 1 }]);
  assert.deepEqual(env.DB.db.prepare("SELECT page FROM counters WHERE name='view'").get().page, "/other");
  assert.ok(!JSON.stringify(env.DB.db.prepare("SELECT * FROM usage").all()).includes("203.0.113.7"));
  assert.equal((await handleApi(new Request("https://x.test/api/stats"), { DB: labDb() })).status, 404, "no token set means no stats page");
});

test("agent: the sixth run by one visitor in a day uses rules mode", async () => {
  const env = { DB: labDb(), AI: { run: async (_m, i) => ({ response: i.max_tokens === 60 ? '{"intent":"sales_lead","urgency":"low","sentiment":"neutral"}' : "Hi Sam, thanks for writing. The owner will reply today." }) } };
  const modes = [];
  for (let i = 0; i < 6; i++) modes.push((await call(env, "/api/agent", { from: "sam@example.com", text: "We want wholesale pricing for 12 cafes" })).body.result.mode);
  assert.deepEqual(modes, ["ai", "ai", "ai", "ai", "ai", "rules"]);
});

test("MCP scan flags the known-bad fixture, passes the clean one, and makes no request", async () => {
  await withFetch(() => { throw new Error("the scanner must not use the network"); }, () => {
    const ids = (f) => scan(readFileSync(`test/fixtures-mcp-${f}.json`, "utf8")).result.checks.filter((c) => c.findings.some((x) => x.status === "fail")).map((c) => c.checkId);
    const bad = ids("vulnerable");
    for (const id of ["AUTH-01", "AUTH-02", "PRIV-01", "ARG-01", "ARG-02", "SEC-01"]) assert.ok(bad.includes(id), id);
    assert.deepEqual(ids("clean"), []);
    assert.equal(scan("{oops").result, null);
  });
  assert.doesNotMatch(readFileSync("assets/vendor/mcp-scan.js", "utf8"), /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
});

test("API refuses unknown routes, bad JSON and oversized bodies", async () => {
  assert.equal((await call({}, "/api/nope", {})).status, 404);
  assert.equal((await handleApi(new Request("https://x.test/api/ask", { method: "POST", body: "null", headers: { "content-type": "application/json" } }), {})).status, 400);
  assert.equal((await call({}, "/api/ask", { question: "x" }, { "content-length": "9000" })).status, 413);
});

test("audit accepts a sitemap that robots.txt names at another address", async () => {
  const site = (robots) => fakeSite({ "/": { body: "<html></html>" }, "/robots.txt": { body: robots }, "/my-map.xml": { body: "<?xml version='1.0'?><urlset/>" } });
  const has = async (robots) => (await runAudit("a.example.com", { fetchImpl: site(robots) })).findings.some((f) => /No sitemap/.test(f.title));
  assert.equal(await has("User-agent: *\nSitemap: https://a.example.com/my-map.xml"), false);
  assert.equal(await has("User-agent: *\nAllow: /"), true);
});
