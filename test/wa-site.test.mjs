// The WhatsApp button and related copy/config, without putting a number on the site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { OFFERS, booking } from "../site/config.mjs";
import { handleApi } from "../worker/index.js";
import { labDb, post } from "./helpers.mjs";

const read = (f) => readFileSync(f, "utf8");
const textFiles = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "*.html", "*.md", "llms.txt", "sitemap.xml", "worker/site-index.js"], { encoding: "utf8" })
  .split("\n").filter((f) => f && existsSync(f) && !f.startsWith("gym/"));

test("WhatsApp: config is a boolean switch and the reply promise is set", () => {
  assert.equal(typeof booking.whatsapp, "boolean");
  assert.equal(booking.whatsapp, true);
  assert.equal(booking.replyPromise, "We reply within 24 hours.");
  const src = read("site/config.mjs");
  assert.match(src, /WHATSAPP_NUMBER/);
  assert.doesNotMatch(src, /whatsapp:\s*["']?\d{8}/);
});

test("WhatsApp: buttons on /book/, home closing CTA and the five offers point to /whatsapp", () => {
  const btn = /<a\b[^>]*href="\/whatsapp"[^>]*>Message us on WhatsApp<\/a>/;
  for (const p of ["book/index.html", "index.html", ...OFFERS.map((o) => `services/${o.slug}/index.html`)]) {
    const h = read(p);
    assert.match(h, btn, p);
    const link = h.match(/<a\b[^>]*href="\/whatsapp"[^>]*>/g) || [];
    assert.ok(link.length >= 1, p);
    for (const l of link) {
      assert.match(l, /rel="nofollow"/, p);
      assert.match(l, /data-ev="whatsapp_click"/, p);
    }
  }
  const homeClosing = read("index.html").split('id="contact"')[1].split("</section>")[0];
  assert.match(homeClosing, /href="\/book\/"/);
  assert.match(homeClosing, /href="\/whatsapp"/);
  const offersHtml = OFFERS.map((o) => read(`services/${o.slug}/index.html`));
  for (const h of offersHtml) {
    const cta = h.split('class="work-cta"')[1].split("</div>")[0];
    assert.match(cta, /href="\/book\/"/);
    assert.match(cta, /href="\/whatsapp"/);
  }
});

test("WhatsApp: no number or wa.me link is published in pages, Markdown, JSON-LD, llms.txt or search index", () => {
  for (const f of textFiles) {
    const t = read(f);
    assert.ok(!t.includes("wa.me"), f);
    assert.ok(!t.includes("919800000000"), f);
  }
});

test("WhatsApp: robots.txt disallows /whatsapp and it is not in the sitemap", () => {
  assert.match(read("robots.txt"), /^Disallow: \/whatsapp\s*$/m);
  assert.ok(!read("sitemap.xml").includes("/whatsapp"));
});

test("WhatsApp: reply promise appears on /book/ and in the home closing CTA", () => {
  assert.match(read("book/index.html"), /We reply within 24 hours\./);
  const homeClosing = read("index.html").split('id="contact"')[1].split("</section>")[0];
  assert.match(homeClosing, /We reply within 24 hours\./);
});

test("WhatsApp: website privacy explains that the button opens WhatsApp", () => {
  const h = read("privacy/website/index.html");
  assert.match(h, /WhatsApp button opens WhatsApp/);
  assert.match(h, /privacy policy applies to messages/);
});

test("WhatsApp: owner checklist explains the boolean switch, secret and reply promise", () => {
  const d = read("docs/owner-checklist.md");
  assert.match(d, /WHATSAPP_NUMBER/);
  assert.match(d, /booking\.whatsapp/);
  assert.match(d, /replyPromise/);
  assert.match(d, /8 to 15 digits/i);
});

test("WhatsApp: whatsapp_click is a known counter event", async () => {
  const env = { DB: labDb() };
  const res = await handleApi(post("/api/event", { name: "whatsapp_click", page: "/book/" }), env);
  assert.equal(res.status, 204);
  const row = env.DB.db.prepare("SELECT name, page, n FROM counters WHERE name = 'whatsapp_click'").get();
  assert.deepEqual({ ...row }, { name: "whatsapp_click", page: "/book/", n: 1 });
});
