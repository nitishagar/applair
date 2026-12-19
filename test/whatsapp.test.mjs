// The WhatsApp redirect: never exposes the number unless our own page sent
// the click, and always falls back to /book/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { whatsappRedirect } from "../worker/whatsapp.js";
import { onRequestGet } from "../functions/whatsapp.js";

const NUMBER = "919800000000";
const MESSAGE = "Hello AppLair, I'd like to talk about ";
const WA = `https://wa.me/${NUMBER}?text=${encodeURIComponent(MESSAGE)}`;
const env = { WHATSAPP_NUMBER: NUMBER };
const req = (headers = {}, url = "https://applair.in/whatsapp") => new Request(url, { headers });

const assertCommon = (r) => {
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("cache-control"), "no-store");
  assert.equal(r.headers.get("x-robots-tag"), "noindex, nofollow");
};

const assertFallback = (r) => {
  assertCommon(r);
  assert.equal(r.headers.get("location"), "/book/");
};

test("WhatsApp: a same-origin click redirects to wa.me with the message", () => {
  const r = whatsappRedirect(req({ "sec-fetch-site": "same-origin" }), env);
  assertCommon(r);
  assert.equal(r.headers.get("location"), WA);
});

test("WhatsApp: without Sec-Fetch-Site, a matching Referer host still counts as our page", () => {
  const r = whatsappRedirect(req({ referer: "https://applair.in/book/" }), env);
  assertCommon(r);
  assert.equal(r.headers.get("location"), WA);

  const local = whatsappRedirect(req({ referer: "http://localhost:8799/services/data-platforms/" }, "http://localhost:8799/whatsapp"), env);
  assertCommon(local);
  assert.equal(local.headers.get("location"), WA);
});

test("WhatsApp: other sites, bare requests and bad Referers fall back to /book/", () => {
  const cases = [
    req({ "sec-fetch-site": "cross-site", referer: "https://applair.in/" }),
    req({ "sec-fetch-site": "same-site", referer: "https://applair.in/" }),
    req({ "sec-fetch-site": "none" }),
    req({}),
    req({ referer: "https://example.com/whatsapp" }),
    req({ referer: "https://applair.in.evil.test/book/" }),
    req({ referer: "not a url" }),
  ];
  for (const request of cases) assertFallback(whatsappRedirect(request, env));
});

test("WhatsApp: the secret must be 8 to 15 digits, otherwise fall back", () => {
  for (const bad of [undefined, "", "1234567", "1234567890123456", "91980000000a", "+919800000000", "91 98000 00000"]) {
    const r = whatsappRedirect(req({ "sec-fetch-site": "same-origin" }), bad === undefined ? {} : { WHATSAPP_NUMBER: bad });
    assertFallback(r);
    assert.ok(!String(r.headers.get("location")).includes("wa.me"));
  }
  for (const good of ["12345678", "123456789012345"]) {
    const r = whatsappRedirect(req({ "sec-fetch-site": "same-origin" }), { WHATSAPP_NUMBER: good });
    assertCommon(r);
    assert.equal(r.headers.get("location"), `https://wa.me/${good}?text=${encodeURIComponent(MESSAGE)}`);
  }
});

test("WhatsApp: the Pages Function exports a GET handler with the same rules", async () => {
  const ok = await onRequestGet({ request: req({ "sec-fetch-site": "same-origin" }), env });
  assertCommon(ok);
  assert.equal(ok.headers.get("location"), WA);
  const no = await onRequestGet({ request: req(), env });
  assertFallback(no);
});

test("WhatsApp: Referrer-Policy still lets our own pages send a Referer", () => {
  const headers = readFileSync("_headers", "utf8");
  const block = headers.match(/\/\*\n([\s\S]*?)(?:\n\n|\n#)/)[1];
  const policy = (block.match(/Referrer-Policy:\s*(.+)/) || [])[1]?.trim();
  assert.ok(policy, "Referrer-Policy is set");
  assert.notEqual(policy.toLowerCase(), "no-referrer");
  assert.match(policy, /^(strict-origin-when-cross-origin|strict-origin|origin|same-origin|no-referrer-when-downgrade|origin-when-cross-origin|unsafe-url)$/);
});
