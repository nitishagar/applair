// Proof numbers from issue #18, DualUnit contact link, privacy copy and docs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(f, "utf8");

test("proof: both clinic case studies and their home cards show the dated Lighthouse test", () => {
  const card = (path) => read("index.html").split("<article").find((x) => x.includes(`href="${path}"`)).split("</article>")[0];
  const uroHome = card("/work/uro-care/");
  const skHome = card("/work/sk-health/");
  const uroPage = read("work/uro-care/index.html");
  const skPage = read("work/sk-health/index.html");
  for (const [name, h] of [["home uro card", uroHome], ["uro case", uroPage]]) {
    assert.match(h, /Lighthouse test/i, name);
    assert.match(h, /19 December 2026/, name);
    assert.match(h, /accessibility[^0-9]{0,30}100/i, name);
    assert.match(h, /SEO[^0-9]{0,30}100/i, name);
    assert.match(h, /13 pages?/i, name);
    assert.match(h, /8 English/i, name);
    assert.match(h, /5 Hindi/i, name);
  }
  for (const [name, h] of [["home sk card", skHome], ["sk case", skPage]]) {
    assert.match(h, /Lighthouse test/i, name);
    assert.match(h, /19 December 2026/, name);
    assert.match(h, /accessibility[^0-9]{0,30}98/i, name);
    assert.match(h, /SEO[^0-9]{0,30}100/i, name);
  }
  for (const [f, h] of [["home", read("index.html")], ["uro case", uroPage], ["clinics", read("for/clinics/index.html")], ["offer", read("services/ai-ready-websites/index.html")], ["llms", read("llms.txt")]]) {
    assert.doesNotMatch(h, /13,? in English and Hindi/i, f);
    assert.doesNotMatch(h, /13[- ]page[^.\n]{0,80}in English and Hindi/i, f);
  }
});

test("proof: DualUnit case study replaces its dead GitHub link with email", () => {
  const h = read("work/dualunit/index.html");
  assert.ok(!h.includes("github.com/nitishagar/dualunit"), "dead DualUnit GitHub link must be gone");
  assert.match(h, /href="mailto:projects@applair\.in"/);
});

test("privacy, README and owner checklist explain polling alerts without visitor details", () => {
  const p = read("privacy/website/index.html");
  assert.match(p, /Call request or emailed report/i);
  for (const field of ["name", "email", "website", "note", "report", "consent"]) assert.match(p, new RegExp(field, "i"), field);
  assert.match(p, /90 days/i);
  assert.match(p, /alert/i);
  assert.match(p, /lead (?:or report )?ID/i);
  assert.match(p, /never includes your (?:name|email|website|note)|no personal details|without your details|does not include your (?:name|email|website|note)/i);

  const readme = read("README.md");
  assert.match(readme, /LEAD_ALERTS/);
  assert.match(readme, /LEAD_POLL_TOKEN/);
  assert.match(readme, /scripts\/lead-alerts\.sh/);
  assert.match(readme, /\/api\/leads\/pending/);
  assert.match(readme, /\/api\/leads\/ack/);

  const d = read("docs/owner-checklist.md");
  assert.match(d, /LEAD_ALERTS/);
  assert.match(d, /LEAD_POLL_TOKEN/);
  assert.match(d, /LEAD_WEBHOOK_URL/);
  assert.match(d, /scripts\/lead-alerts\.sh/);
  assert.match(d, /600/);
  assert.match(d, /ALERT_CMD/);
});
