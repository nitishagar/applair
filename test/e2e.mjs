// Browser run through every demo, on a phone and a desktop.
// Not part of `npm test`, because it needs Playwright and a running server:
//   npm run db:local && npm run dev -- --port 8799
//   npx -p playwright node test/e2e.mjs http://localhost:8799 [screenshot-folder]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)("playwright");

const BASE = process.argv[2] || "http://localhost:8799";
const SHOTS = process.argv[3];
const TURNSTILE = process.env.E2E_TURNSTILE === "1";
const CHECK = process.env.E2E_SITE || "uro-care.com";
const PAGES = ["/", "/lab/", "/book/", "/trust/", "/for/clinics/", "/for/shopify-brands/", "/for/woocommerce-india/", "/services/ai-ready-websites/", "/services/agentic-workflows/", "/services/website-development/", "/work/uro-care/", "/work/sk-health/", "/work/dualunit/", "/blog/", "/blog/what-ai-assistants-see/", "/privacy/website/", "/privacy/cape/", "/apps/cape/"];

const health = await (await fetch(BASE + "/api/health")).json();
console.log("features on:", JSON.stringify(health));
const browser = await chromium.launch();
for (const [name, viewport] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1280, height: 900 }]]) {
  const ctx = await browser.newContext({ viewport, hasTouch: name === "phone", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errors = [];
  // On the live zone Cloudflare injects a bot-detection inline script; our CSP
  // blocks it, which is harmless and logs this one exact CSP violation. Ignore
  // only that error (never page errors or other console errors).
  const cfBotInline = /^(?:Executing inline script violates|Refused to execute inline script because it violates) the following Content Security Policy directive ['"]script-src 'self'(?: https:\/\/static\.cloudflareinsights\.com)?(?: https:\/\/challenges\.cloudflare\.com)?['"]/;
  page.on("console", (m) => m.type() === "error" && !/challenges\.cloudflare|Private Access Token/.test(m.text() + m.location().url) && !(m.location().url === page.url() && cfBotInline.test(m.text())) && errors.push(`${page.url()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  const shot = async (n, full = true) => SHOTS && page.screenshot({ path: join(SHOTS, `${name}-${n}.png`), fullPage: full });

  for (const p of PAGES) {
    const r = await page.goto(BASE + p);
    assert.equal(r.status(), 200, p);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0, `${name} ${p} scrolls sideways by ${over}px`);
    await shot(p.replace(/\//g, "_"));
  }

  // Home → website check in one step, saved report, booking form filled in.
  await page.goto(BASE + "/");
  await page.fill("#home-url", CHECK);
  await page.click(".hero .check-form button");
  await page.waitForSelector(".audit-score", { timeout: 60000 });
  await shot("audit", false);
  if (health.reports) {
    await page.click("text=Save and share this report");
    const link = page.locator('a[href^="/lab/r/"]');
    await link.waitFor({ timeout: 60000 });
    const rep = await page.goto(BASE + (await link.getAttribute("href")));
    assert.equal(rep.status(), 200);
    assert.match(rep.headers()["x-robots-tag"], /noindex/);
    await shot("report");
    await page.click("text=Talk through these findings");
  } else {
    await page.click("#audit-out >> text=Talk it through");
  }
  await page.waitForURL(/\/book\//);
  assert.match(await page.inputValue("#b-site"), new RegExp(CHECK.replace(".", "\\.")));
  assert.match(await page.inputValue("#b-note"), /website check/);

  await page.goto(BASE + "/lab/");
  // Spreadsheet: the sample file, with no upload.
  await page.click("#data-sample");
  await page.waitForSelector("#data-out svg");
  assert.match(await page.textContent("#data-out"), /repeated/);
  for (const i of [0, 1, 2, 3]) {
    await page.locator("#data-examples button").nth(i).click();
    await page.waitForFunction(() => document.querySelector("#data-ask-form button").disabled === false && document.querySelector("#data-ask-out .sql"), null, { timeout: 60000 });
  }
  // Agent: the big refund must not offer money.
  await page.click("#agent-samples >> text=bigger refund");
  await page.click("#agent-form button[type=submit]");
  await page.waitForSelector("#agent-out .draft", { timeout: 60000 });
  assert.doesNotMatch(await page.textContent("#agent-out .draft"), /\$/);
  await page.locator("#agent-out").getByRole("button", { name: "Approve" }).click();
  // Assistant: an answer with a source, then a refusal.
  await page.locator("#ask-examples button").first().click();
  await page.waitForSelector("#ask-out .sources a", { timeout: 60000 });
  await page.locator("#ask-examples button").last().click();
  await page.waitForFunction(() => /didn't find/.test(document.querySelector("#ask-out").textContent), null, { timeout: 60000 });
  // Board: lands within two seconds (without the human check).
  await page.fill("#board-name", "Asha Verma");
  await page.fill("#board-message", "Can I move my appointment to Thursday?");
  const t0 = Date.now();
  await page.click("#board-form button[type=submit]");
  await page.waitForSelector(".board-card.mine", { timeout: 60000 });
  if (!TURNSTILE) assert.ok(Date.now() - t0 < 2000, "board took too long");
  // Scan: nothing may leave the page once the scanner has loaded.
  await page.focus("#scan-text");
  await page.waitForTimeout(800);
  const sent = [];
  page.on("request", (r) => sent.push(r.url()));
  await page.click("#scan-sample");
  await page.waitForSelector("#scan-out .audit-group");
  await page.waitForTimeout(300);
  assert.deepEqual(sent.filter((u) => u.startsWith(BASE)), [], "the scan made a request");
  await shot("lab-used");
  assert.deepEqual(errors, [], "console errors");
  console.log(`${name}: ok`);
  await ctx.close();
}
await browser.close();
