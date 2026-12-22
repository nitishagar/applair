// The pages themselves: links, metadata, prices, headers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { OFFERS, SERVICES } from "../site/config.mjs";
import { runAudit } from "../worker/audit.js";

const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "*.html"], { encoding: "utf8" }).split("\n").filter((f) => f && !f.startsWith("gym/") && existsSync(f));
const html = new Map(files.map((f) => [f, readFileSync(f, "utf8")]));
const redirects = readFileSync("_redirects", "utf8");
// Paths served by a Pages Function rather than a static file.
const dynamicRoutes = new Set(["/whatsapp"]);

test("every internal link and anchor goes somewhere", () => {
  const bad = [];
  for (const [f, h] of html) {
    for (const [, raw] of h.matchAll(/(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
      const [path, hash] = raw.split("#");
      const p = path.split("?")[0];
      const target = !p ? f : p.endsWith("/") ? p.slice(1) + "index.html" : existsSync(p.slice(1)) ? p.slice(1) : p.slice(1) + ".html";
      if (dynamicRoutes.has(p)) continue;
      if (!existsSync(target)) { bad.push(`${f} → ${raw}`); continue; }
      if (hash && target.endsWith(".html") && !readFileSync(target, "utf8").includes(`id="${hash}"`)) bad.push(`${f} → ${raw} (no such anchor)`);
    }
  }
  assert.deepEqual(bad, []);
});

test("each page has one h1, a title, a description and valid structured data", () => {
  for (const [f, h] of html) {
    assert.equal((h.match(/<h1\b/g) || []).length, f === "404.html" ? (h.match(/<h1\b/g) || []).length : 1, f);
    const title = h.match(/<title>([^<]+)<\/title>/)[1].replace(/&[a-z#0-9]+;/g, "x");
    assert.ok(title.length <= 75, `${f}: title is ${title.length} characters`);
    for (const [, ld] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(ld);
    assert.ok(!/ style="|<style|<script(?![^>]*(src|ld\+json))/.test(h), `${f}: inline code would break the CSP`);
    const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${f}: duplicate id`);
  }
});

test("a booking link is on every page, and the old asset version is gone", () => {
  for (const [f, h] of html) {
    assert.match(h, /href="\/book\//, f);
    assert.ok(!h.includes("?v=5"), f);
  }
});

test("sitemap lists real pages once, and no saved reports", () => {
  const locs = [...readFileSync("sitemap.xml", "utf8").matchAll(/<loc>https:\/\/applair\.in(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(new Set(locs).size, locs.length);
  for (const l of locs) assert.ok(existsSync(l.slice(1) + (l.endsWith("/") ? "index.html" : ".html")), l);
  assert.ok(!locs.some((l) => l.startsWith("/lab/r")));
  for (const o of OFFERS) assert.ok(locs.includes(`/services/${o.slug}/`));
});

test("no prices anywhere, and every offer asks for a quote", () => {
  const example = /<!-- example-shop:start -->[\s\S]*?<!-- example-shop:end -->/g;
  const texts = new Map([...html, ["llms.txt", readFileSync("llms.txt", "utf8")], ["index", readFileSync("worker/site-index.js", "utf8")]]);
  for (const [f, h] of texts) {
    // The demo shop's $50 limit and $129 order are part of a made-up story.
    // The marked example shop on the home page is the only place with a
    // fictional EUR price; everything else must stay free of amounts.
    const own = h.replace(example, "").replace(/\$(50|129)\b/g, "");
    assert.ok(!/\$\s?\d|€\s?\d|priceRange|priceSpecification/.test(own), f);
  }
  const home = html.get("index.html");
  const shown = home.match(example);
  assert.ok(shown && shown.length, "the example shop is marked");
  const demo = shown.join("\n");
  assert.match(demo, /€12\.50/);
  assert.match(demo, /per 100 ml/);
  assert.match(demo, /€14\.00/);
  for (const o of OFFERS) assert.match(html.get(`services/${o.slug}/index.html`), /Contact us for a quote/);
});

test("the consulting page lists the services and links to the booking page, with no prices", () => {
  const h = html.get("consulting/index.html");
  assert.ok(h, "consulting/index.html is built");
  assert.doesNotMatch(h, /UK agencies/i, "agencies are addressed in general");
  assert.match(h, /href="\/book\//);
  assert.doesNotMatch(h, /<form class="check-form"/, "the shop form has left the consulting page");
  assert.ok(!/\$\s?\d|priceRange|priceSpecification/.test(h), "no price on the consulting page");
  assert.doesNotMatch(h, /[\w.+-]+@(?!applair\.in)[\w-]+\.[\w.]+/, "no personal contact");
  assert.doesNotMatch(h, /\+\d[\d\s().-]{8,}/, "no phone number");
  assert.doesNotMatch(h, /\bwithin \d+ (minutes?|hours?|days?)\b/i, "no reply-time promise");
  assert.doesNotMatch(h, /\bteam of \d+|\b\d+ (people|engineers|developers)\b/i, "no team-size claim");
  assert.doesNotMatch(h, /\b(personalize|organize|optimize|recognize|analyze|labeled)\b/i, "UK spelling");
  assert.doesNotMatch(h, /Most scanners/i, "no claim about other tools");
});

test("home and /consulting/ list all eight services in order, agency support last", () => {
  const rows = (h) => [...h.matchAll(/<span class="svc-t">([^<]+)<\/span>/g)].map((m) => m[1]);
  const want = SERVICES.map((s) => s.title);
  assert.equal(want.length, 8);
  assert.equal(want.at(-1), "Agency support");
  for (const f of ["index.html", "consulting/index.html"]) assert.deepEqual(rows(html.get(f)), want, f);
});

test("AppLair is a consulting firm that also works with agencies, never a hidden one", () => {
  const texts = new Map([...html, ["llms.txt", readFileSync("llms.txt", "utf8")], ["index.md", readFileSync("index.md", "utf8")], ["index", readFileSync("worker/site-index.js", "utf8")]]);
  for (const [f, h] of texts) assert.doesNotMatch(h, /(?:eight|8) hours a month|white-label|under your (?:agency.s )?name\b|behind your agency|\/for\/agencies/i, f);
  assert.match(html.get("consulting/index.html"), /We work with agencies too\./);
});

test("clients are shown as projects, never by a doctor's name", () => {
  for (const [f, h] of html) {
    assert.doesNotMatch(h, /keshav|sanjeev/i, f);
    if (f !== "about/index.html") assert.doesNotMatch(h, /agarwal/i, f);
  }
  assert.doesNotMatch(readFileSync("worker/site-index.js", "utf8"), /keshav|sanjeev/i);
  assert.match(readFileSync("about/index.html", "utf8"), /Nitish Agarwal and Neha Agarwal/);
});

test("no one-person claims anywhere: the studio is two people", () => {
  const texts = new Map([...html, ["llms.txt", readFileSync("llms.txt", "utf8")], ["index", readFileSync("worker/site-index.js", "utf8")]]);
  const solo = /one independent developer|same person each month|I build|I'?m (?:a|the) (?:developer|founder)|solo (?:developer|founder)|one-person|single (?:developer|founder)/i;
  for (const [f, h] of texts) assert.doesNotMatch(h, solo, f);
  for (const f of ["about/index.html", "consulting/index.html"]) {
    assert.match(readFileSync(f, "utf8"), /two-person team|Two people/i, f);
  }
});

test("/about/ names the two people the owner approved, and nothing more", () => {
  const h = html.get("about/index.html");
  assert.ok(h, "about/index.html is built");
  assert.match(h, /Two people\. No layers\./);
  assert.match(h, /Nitish Agarwal and Neha Agarwal, a two-person team in India/);
  assert.match(h, /Neha leads our mobile work and builds the apps for both iOS and Android/);
  assert.match(h, /"member"/, "structured data uses member, not founder");
  assert.doesNotMatch(h, /founder/i);
  assert.doesNotMatch(h, /years of experience|past employer|client names/i);
});

test("/check/ has its own head, runs the shop check and is linked from home", () => {
  const h = html.get("check/index.html");
  assert.ok(h, "check/index.html is built");
  assert.match(h, /<title>Check your shop, free \| AppLair<\/title>/);
  assert.match(h, /<meta name="description" content="[^"]*EU shop check/);
  assert.match(h, /og:image" content="https:\/\/applair\.in\/assets\/share-check\.png"/);
  assert.match(h, /id="audit-form"/);
  assert.match(h, /id="audit-out"/);
  assert.match(h, /id="audit-mode" hidden><option value="shop"/);
  assert.match(h, /src="\/assets\/lab\.js\?v=\d+"/);
  assert.match(html.get("index.html"), /action="\/check\/"/);
  assert.doesNotMatch(html.get("consulting/index.html"), /action="\/check\/"/, "the shop form has left the consulting page");
  assert.match(readFileSync("assets/lab.js", "utf8"), /params\.get\("mode"\) === "shop"/, "/lab/?mode=shop still works");
});

test("CSP allows Cloudflare Web Analytics and never unsafe-inline", () => {
  const headers = readFileSync("_headers", "utf8");
  const csp = headers.split("\n").filter((l) => /^\s*Content-Security-Policy:/.test(l)).map((l) => l.split(":").slice(1).join(":"));
  assert.equal(csp.length, 4, "expected CSP on /*, /lab/*, /book/* and /check/*");
  for (const line of csp) {
    assert.match(line, /script-src 'self' https:\/\/static\.cloudflareinsights\.com/);
    assert.match(line, /connect-src 'self' https:\/\/cloudflareinsights\.com/);
  }
  const reportCsp = readFileSync("worker/reports.js", "utf8").match(/const CSP = "([^"]+)"/)[1];
  assert.match(reportCsp, /script-src 'self' https:\/\/static\.cloudflareinsights\.com/);
  assert.match(reportCsp, /connect-src 'self' https:\/\/cloudflareinsights\.com/);
  for (const line of [...csp, reportCsp]) assert.doesNotMatch(line, /unsafe-inline/, "unsafe-inline is never allowed");
});

test("source folders are kept off the public site", () => {
  for (const d of ["worker", "site", "functions", "test", "docs", "migrations"]) assert.match(redirects, new RegExp(`^/${d}/\\*\\s+/ 302`, "m"));
});

test("our own website check scores applair.in at 90 or more", async () => {
  // Serves the repo's files under https://applair.in with the headers from _headers.
  const headers = {};
  let on = false;
  for (const l of readFileSync("_headers", "utf8").split("\n")) {
    if (/^\S/.test(l)) on = l.trim() === "/*";
    else if (on && l.includes(":")) headers[l.slice(0, l.indexOf(":")).trim()] = l.slice(l.indexOf(":") + 1).trim();
  }
  const fetchImpl = async (url) => {
    const p = new URL(url).pathname;
    const f = p.endsWith("/") ? p.slice(1) + "index.html" : p.slice(1);
    return existsSync(f) ? new Response(readFileSync(f), { headers }) : new Response("", { status: 404 });
  };
  for (const p of ["/", "/lab/", "/for/clinics/", "/services/ai-ready-websites/"]) {
    const r = await runAudit("https://applair.in" + p, { fetchImpl });
    assert.ok(r.score >= 90, `${p}: ${r.score} ${JSON.stringify(r.findings.filter((x) => x.level !== "ok"))}`);
  }
});

test("every blog post is linked from the Lab", () => {
  const lab = html.get("lab/index.html");
  const posts = files.filter((f) => /^blog\/.+\/index\.html$/.test(f));
  assert.equal(posts.length, 4);
  for (const f of posts) assert.ok(lab.includes(`href="/${f.replace("index.html", "")}"`), f);
});

test("every page with a protected form is allowed to load Turnstile", () => {
  // Without this rule the browser blocks the human check and the form fails for everyone.
  const headers = readFileSync("_headers", "utf8");
  const pages = [...html].filter(([, h]) => h.includes("/assets/turnstile.js")).map(([f]) => f);
  assert.ok(pages.includes("check/index.html"));
  for (const f of pages) {
    const rule = headers.split(`\n/${f.replace("index.html", "*")}\n`)[1]?.split(/\n(?=\S|\n)/)[0] || "";
    assert.match(rule, /! Content-Security-Policy\n/, f);
    assert.match(rule, /script-src [^;]*https:\/\/challenges\.cloudflare\.com/, f);
    assert.match(rule, /frame-src https:\/\/challenges\.cloudflare\.com/, f);
  }
});
