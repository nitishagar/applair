import { SITE } from "../config.mjs";
import { bookBtn, offerCards, foundingBanner, orgRef } from "../parts.mjs";

const ts = (action) => `<div class="ts-slot" data-turnstile="${action}"></div>`;
const demos = [
  ["site-check", "Website check"], ["data-demo", "Spreadsheet check"], ["agent-demo", "Inbox agent"],
  ["ask-demo", "Ask our assistant"], ["board-demo", "Request board"], ["scan-demo", "AI agent security scan"],
];

export default {
  path: "/lab/", md: true, css: ["/assets/lab.css"], js: ["/assets/turnstile.js", "/assets/lab.js"],
  title: "AI Lab: six live demos you can try now | AppLair",
  description: "Check your website, find the problems in a spreadsheet, run an inbox agent, question an assistant and scan an AI agent's settings. Free, no sign-up.",
  jsonld: [{ "@type": "WebPage", "@id": SITE + "/lab/", name: "AppLair AI Lab", url: SITE + "/lab/", isPartOf: { "@id": SITE + "/#site" }, publisher: orgRef, description: "Live demos of AppLair's website, data, AI and agent work." }],
  body: `
<main>
${foundingBanner()}
  <section class="hero lab-hero">
    <div class="hero-inner">
      <h1>Try the work <span class="grad">before you talk to us.</span></h1>
      <p class="lead">Six small, working demos of what we build. They're free and need no sign-up. If one looks like your problem, we can build it on your own systems.</p>
      <nav class="lab-jump" aria-label="Demos">
        ${demos.map(([id, n]) => `<a href="#${id}">${n}</a>`).join("\n        ")}
      </nav>
    </div>
  </section>

  <section class="lab-demo" id="site-check" aria-labelledby="site-check-h">
    <div class="section-inner">
    <div class="section-head">
      <h2 id="site-check-h">Can Google and AI assistants read your website?</h2>
      <p>We open one page the way a search engine would, along with three small files search engines look for. You get a list sorted by what to fix first.</p>
    </div>
    <form class="lab-form" id="audit-form" autocomplete="off">
      <label for="audit-url">Website address</label>
      <div class="lab-row">
        <input id="audit-url" name="url" type="text" inputmode="url" placeholder="yourbusiness.com" required maxlength="300">
        <button class="btn btn-primary" type="submit">Check it</button>
      </div>
      <label for="audit-mode">What to check</label>
      <select id="audit-mode" name="mode">
        <option value="">A website in general</option>
        <option value="shop">An EU shop: withdrawal, prices, returns, accessibility</option>
      </select>
      ${ts("audit")}
    </form>
    <div class="lab-out" id="audit-out" aria-live="polite"></div>
    ${ts("report")}
    ${ts("lead")}
    <p class="lab-note">We don't store the result unless you press Save. Want it fixed? See <a href="/services/ai-ready-websites/">AI-ready websites</a>. Related reading: <a href="/blog/what-ai-assistants-see/">what AI assistants see when they read your website</a>.</p>
  </div>
  </section>

  <section class="lab-demo" id="data-demo" aria-labelledby="data-demo-h">
    <div class="section-inner">
    <div class="section-head">
      <h2 id="data-demo-h">Find the mistakes in a spreadsheet before you trust the chart</h2>
      <p>Use our sample shop orders or pick your own CSV file. Your file is read in your browser and never leaves your device.</p>
    </div>
    <div class="lab-row">
      <button class="btn btn-ghost" type="button" id="data-sample">Use sample orders</button>
      <label class="btn btn-ghost lab-file">Choose my CSV<input type="file" id="data-file" accept=".csv,text/csv"></label>
    </div>
    <div class="lab-out" id="data-out" aria-live="polite"></div>
    <div class="lab-sub">
      <h3 id="data-ask-h">Ask the sample orders a question</h3>
      <p>You get the answer and the exact database query behind it, so anyone can check the number.</p>
      <div class="lab-samples" id="data-examples" role="group" aria-label="Example questions"></div>
      <form class="lab-form" id="data-ask-form">
        <label for="data-q">Your question</label>
        <div class="lab-row">
          <input id="data-q" name="question" type="text" maxlength="300" placeholder="Which city brings in the most revenue?" required>
          <button class="btn btn-primary" type="submit">Ask</button>
        </div>
        ${ts("data")}
      </form>
      <div class="lab-out" id="data-ask-out" aria-live="polite"></div>
    </div>
    <p class="lab-note">On your real data, the same checks run every night. See <a href="/services/data-platforms/">data platforms</a>. Related reading: <a href="/blog/three-spreadsheet-problems/">three problems hiding in most spreadsheets</a>.</p>
  </div>
  </section>

  <section class="lab-demo" id="agent-demo" aria-labelledby="agent-demo-h">
    <div class="section-inner">
    <div class="section-head">
      <h2 id="agent-demo-h">An inbox agent that knows when to stop</h2>
      <p>It reads a customer's message, looks up the order, applies the shop's written policy, drafts a reply, checks it, and then waits for a person. The customers are made up and nothing is sent.</p>
    </div>
    <div class="lab-samples" id="agent-samples" role="group" aria-label="Sample messages"></div>
    <form class="lab-form" id="agent-form">
      <label for="agent-text">Customer message</label>
      <textarea id="agent-text" rows="4" maxlength="1200" placeholder="Pick a sample above, or write your own."></textarea>
      <input type="hidden" id="agent-from" value="">
      <div class="lab-row">
        <button class="btn btn-primary" type="submit">Run the agent</button>
      </div>
      ${ts("agent")}
    </form>
    <div class="lab-out" id="agent-out" aria-live="polite"></div>
    <p class="lab-note">Yours would use your inbox, your customer list and your policy. See <a href="/services/agentic-workflows/">agentic workflows</a>. Related reading: <a href="/blog/why-ai-agents-need-approval/">why an AI agent needs an approval step</a>.</p>
  </div>
  </section>

  <section class="lab-demo" id="ask-demo" aria-labelledby="ask-demo-h">
    <div class="section-inner">
    <div class="section-head">
      <h2 id="ask-demo-h">An assistant that shows its sources</h2>
      <p>Ask about our services, time frames or past work. It answers from this website only, links to the page it used, and says so when it doesn't know.</p>
    </div>
    <div class="lab-samples" id="ask-examples" role="group" aria-label="Example questions"></div>
    <form class="lab-form" id="ask-form">
      <label for="ask-q">Your question</label>
      <div class="lab-row">
        <input id="ask-q" name="question" type="text" maxlength="300" placeholder="How long does a website take?" required>
        <button class="btn btn-primary" type="submit">Ask</button>
      </div>
      ${ts("ask")}
    </form>
    <div class="lab-out" id="ask-out" aria-live="polite"></div>
    <p class="lab-note">Yours would answer from your documents. See <a href="/services/ai-applications/">AI-enabled applications</a>. We don't store the questions.</p>
  </div>
  </section>

  <section class="lab-demo" id="board-demo" aria-labelledby="board-demo-h">
    <div class="section-inner">
    <div class="section-head">
      <h2 id="board-demo-h">A request form that sorts itself</h2>
      <p>Send a made-up request and watch it land in the right column. Other visitors see only initials, the type and the time. The message is used for sorting and then dropped.</p>
    </div>
    <form class="lab-form" id="board-form">
      <div class="lab-row">
        <div class="lab-field"><label for="board-name">Name (made up is fine)</label><input id="board-name" name="name" type="text" maxlength="60" required></div>
        <div class="lab-field"><label for="board-type">Type of request</label><select id="board-type" name="type"><option>Booking</option><option>Quote</option><option>Question</option><option>Problem</option></select></div>
      </div>
      <label for="board-message">Message</label>
      <textarea id="board-message" name="message" rows="3" maxlength="500" required placeholder="Can I move my appointment to Thursday?"></textarea>
      <div class="lab-row"><button class="btn btn-primary" type="submit">Send request</button></div>
      ${ts("board")}
    </form>
    <p class="lab-status" id="board-status" role="status"></p>
    <div class="board" id="board" role="region" aria-label="Request board"></div>
    <p class="lab-note">This is the smallest version of a booking or approvals app. See <a href="/services/business-applications/">business applications</a>.</p>
  </div>
  </section>

  <section class="lab-demo" id="scan-demo" aria-labelledby="scan-demo-h">
    <div class="section-inner">
    <div class="section-head">
      <h2 id="scan-demo-h">Is your AI agent set up safely?</h2>
      <p>For teams that connect tools to Claude, Cursor or VS Code. Paste an MCP server config and we look for exposed keys, open servers and tools that can delete things. The scan runs in this page, and your config is not sent anywhere.</p>
    </div>
    <form class="lab-form" id="scan-form">
      <label for="scan-text">MCP config (JSON)</label>
      <textarea id="scan-text" rows="8" spellcheck="false" placeholder='{ "mcpServers": { … } }'></textarea>
      <div class="lab-row">
        <button class="btn btn-primary" type="submit">Scan it</button>
        <button class="btn btn-ghost" type="button" id="scan-sample">Use a risky example</button>
      </div>
    </form>
    <div class="lab-out" id="scan-out" aria-live="polite"></div>
    <p class="lab-note">It reads settings only. It is not a penetration test. The scanner is <a href="https://github.com/nitishagar/mcp-audit-platform">open source</a>. See <a href="/services/agentic-workflows/">agentic workflows</a>.</p>
  </div>
  </section>

  <section class="lab-demo" id="offers" aria-labelledby="offers-h">
    <div class="section-inner">
    <div class="section-head">
      <h2 id="offers-h">Want one of these for your business?</h2>
      <p>Each starts with a small step. Tell us what you need and we'll send you a quote.</p>
    </div>
    ${offerCards()}
    <div class="work-cta">
      ${bookBtn()}
      <a class="btn btn-ghost" href="/#work">See shipped work</a>
    </div>
    <p class="lab-note">These demos run on Cloudflare's free plan. <a href="/blog/ai-demos-on-a-free-plan/">Here's how we keep the bill at zero</a>.</p>
  </div>
  </section>
</main>`,
};
