// Questions with known answers for the "Ask AppLair" demo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { labDb } from "./helpers.mjs";
import { ask } from "../worker/ask.js";
import { OFFERS, usd } from "../site/config.mjs";

const price = (slug) => usd(OFFERS.find((o) => o.slug === slug).first);
const CASES = [
  // question, page (or pages) allowed as the first source, text that must be in the answer
  ["How much does a website cost?", "/services/ai-ready-websites/", price("ai-ready-websites")],
  ["What is the price of a data platform?", "/services/data-platforms/", price("data-platforms")],
  ["How much would an AI agent cost?", "/services/agentic-workflows/", price("agentic-workflows")],
  ["How long does a business application take?", "/services/business-applications/", "3"],
  ["Have you built websites for doctors?", ["/for/clinics/", "/work/uro-care/", "/work/sk-health/"], "Dr."],
  ["Do you train AI on my data?", "/trust/", "never use your data"],
  ["What does COD Rulebook do?", "/work/cod-rulebook/", "COD"],
  ["What is your phone number?", "/book/", null],
  ["What do you store about me?", ["/privacy/website/", "/trust/"], null],
  ["Do you do SEO?", ["/services/ai-ready-websites/", "/services/website-development/"], null],
  // Our pages don't say, so the only right answer is "I didn't find that".
  ["Who is the owner?", null, null],
  ["What is your refund policy?", null, null],
  ["What is the capital of France?", null, null],
  ["Write me a poem about the sea", null, null],
  ["Who won the cricket world cup?", null, null],
];

for (const [q, url, text] of CASES) {
  test(`ask: ${q}`, async () => {
    const r = await ask({}, q, { ipKey: "t" });
    if (!url) {
      assert.equal(r.answered, false, JSON.stringify(r));
      assert.equal(r.sources.length, 0);
      return;
    }
    assert.equal(r.answered, true);
    assert.ok(r.sources.length >= 1, "every answer needs a source");
    assert.ok([url].flat().includes(r.sources[0].url), JSON.stringify(r));
    if (text) assert.ok(r.answer.includes(text), r.answer);
  });
}

test("ask: an invented price is dropped and the page is quoted instead", async () => {
  const env = { DB: labDb(), AI: { run: async () => ({ response: "A website costs $99." }) } };
  const r = await ask(env, "How much does a website cost?", { ipKey: "t" });
  assert.doesNotMatch(r.answer, /\$99\b/);
  assert.ok(r.sources.length);
});

test("ask: budget runs out quietly, and NOT_FOUND becomes a refusal", async () => {
  const env = { DB: labDb(), ASK_RUNS_PER_VISITOR: "1", AI: { run: async () => ({ response: "NOT_FOUND" }) } };
  assert.equal((await ask(env, "How much does a website cost?", { ipKey: "t" })).answered, false);
  const second = await ask(env, "How much does a website cost?", { ipKey: "t" });
  assert.equal(second.mode, "pages");
  assert.equal(second.answered, true);
});
