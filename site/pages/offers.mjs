import { OFFERS, QUOTE, SITE } from "../config.mjs";
import { bookBtn, waBtn, firstStep, offerLd, orgRef } from "../parts.mjs";
import { crumbs, crumbsLd, esc } from "../layout.mjs";

const COPY = {
  "ai-ready-websites": {
    title: "Website design and repair for small businesses | AppLair",
    desc: "A fast website that Google and AI assistants can read. Start with a small tune-up. A full site takes one to two weeks. Check your current site free.",
    h1: "A website that brings people in",
    outcome: "Someone searches, finds you, understands you in seconds and gets in touch. We fix whichever step is broken.",
    who: ["Clinics, shops and local services with a slow or dated site"],
    firstText: "We check your site, fix what costs you the most visitors, and show you the before and after.",
    included: ["Pages in plain words, English, Hindi or both", "WhatsApp, phone and booking links where people look"],
    not: "If you sell a few products, a standard Shopify or Wix site costs less. If your site passes our check, spend the money on photos and reviews.",
    work: [["Uro-Care", "/work/uro-care/", "A urologist's site, 13 pages."], ["SK Health", "/work/sk-health/", "A one-page site for a two-doctor clinic."]],
    related: [["For clinics", "/for/clinics/"], ["Website development", "/services/website-development/"]],
  },
  "business-applications": {
    title: "Booking, enquiry and approval apps built for you | AppLair",
    desc: "Replace the spreadsheet and the WhatsApp group with one small app. Start with a single workflow, and try a live board now.",
    h1: "An app for the job your spreadsheet can't do any more",
    outcome: "Requests arrive in one place, go to the right person and don't get lost. You see what is waiting without asking.",
    who: ["Teams running bookings or approvals from a shared sheet"],
    firstText: "We build the workflow that hurts most: a form, a board, sorting rules and a daily summary.",
    included: ["A phone-friendly web app, with an Android app if you need one offline", "Sorting rules you can read and change"],
    not: "If your process is common, buy a ready-made tool. We build when it would make you change how you work.",
    work: [["Rack Power Toolkit", "/apps/pdutoolkit/", "A field calculator with no signal."], ["cape", "/apps/cape/", "A tracker that keeps data on the phone."]],
    related: [["For clinics", "/for/clinics/"], ["Mobile app development", "/services/mobile-app-development/"]],
  },
  "data-platforms": {
    title: "Sales and operations dashboards you can trust | AppLair",
    desc: "Bring sales, ads and operations data together, checked every night. Start with a data health check. Try it on a sample or your own CSV.",
    h1: "Numbers your whole team agrees on",
    outcome: "One dashboard from your real systems, where a mistake is caught before it reaches a decision.",
    who: ["Shops selling on their own site, Amazon and Instagram"],
    firstText: "We take your exports, report what's wrong (duplicates, blanks, bad dates) and give you one dashboard.",
    included: ["Connections to the tools you already use", "Nightly checks when something looks off"],
    not: "If all your sales come through one system, its reports are enough. Try our spreadsheet check first.",
    work: [["PriceAnchor", "/work/priceanchor/", "Keeps a daily price history and exports it as evidence."], ["DualUnit", "/work/dualunit/", "Works out shelf prices from one stored quantity."]],
    related: [["For Shopify brands", "/for/shopify-brands/"], ["Three problems hiding in most spreadsheets", "/blog/three-spreadsheet-problems/"]],
  },
  "ai-applications": {
    title: "AI assistants over your own documents | AppLair",
    desc: "An assistant that answers from your documents, shows its sources and says when it doesn't know. Ask ours a question now.",
    h1: "An assistant that answers from your documents, not from thin air",
    outcome: "Customers and staff get the right answer in seconds, with a link to the source. When it isn't there, it says so.",
    who: ["Businesses answering the same twenty questions daily"],
    firstText: "We build an assistant over one set of documents and test it with real customer questions.",
    included: ["Answers with a link to the source", "A refusal when the answer isn't there"],
    not: "For ten questions, write a good FAQ page: cheaper, and search engines can read it. An assistant pays off when there is more than a person can skim.",
    work: [["Ask AppLair", "/lab/#ask-demo", "The assistant on this website."], ["swapgate", "https://github.com/nitishagar/swapgate", "Our open-source test for changing AI models safely."]],
    related: [["How we use AI safely", "/trust/"], ["How we keep the AI bill at zero", "/blog/ai-demos-on-a-free-plan/"]],
  },
  "agentic-workflows": {
    title: "AI agents with approval steps and cost limits | AppLair",
    desc: "Automate one job end to end with a written policy, a spending limit and a person who approves. Run our inbox agent now.",
    h1: "Hand over the routine work and keep the final say",
    outcome: "The agent reads, looks up and drafts. A person approves anything that spends money or reaches a customer.",
    who: ["Support inboxes where most messages follow a pattern"],
    firstText: "We take one repeated job, write its policy down with you and build the agent with an approval step. You run it beside your old process first.",
    included: ["A written policy you can edit", "An approval step for anything that matters"],
    not: "If a job happens twice a week, do it by hand. If the rules never change, a script is cheaper, and we'll say so.",
    work: [["The inbox agent", "/lab/#agent-demo", "Run it."], ["receipta", "https://github.com/nitishagar/receipta", "Open-source signed records for AI decisions."]],
    related: [["Scan your agent's settings", "/lab/#scan-demo"], ["Why an AI agent needs an approval step", "/blog/why-ai-agents-need-approval/"]],
  },

};

const ul = (items) => `<ul>\n${items.map((i) => `    <li>${i}</li>`).join("\n")}\n  </ul>`;

export default OFFERS.map((o) => {
  const c = COPY[o.slug];
  const path = `/services/${o.slug}/`;
  const trail = [["Home", "/"], ["Offers", "/#offers"], [o.name, null]];
  return {
    path, name: o.name, md: true, title: c.title, description: c.desc,
    jsonld: [
      { "@type": "Service", "@id": SITE + path + "#service", name: o.name, description: c.desc, serviceType: o.name, url: SITE + path, provider: orgRef, offers: offerLd(o) },
      crumbsLd(trail, path),
    ],
    body: `
<main class="doc">
${crumbs(trail)}
  <p class="kicker">${o.name}</p>
  <h1>${c.h1}</h1>
  <p class="lede">${c.outcome}</p>
  <div class="fact-grid">
    <div class="fact"><div class="k">First step</div><div class="v">${o.firstName}</div></div>
    <div class="fact"><div class="k">Full project</div><div class="v">${o.time}</div></div>
  </div>
  <div class="work-cta">
    ${bookBtn()}
    ${waBtn()}
    <a class="btn btn-ghost" href="${o.demo.href}">${o.demo.label}</a>
  </div>
  <h2>Who it's for</h2>
  ${ul(c.who)}
  <h2>The first step: ${firstStep(o)}</h2>
  <p>${c.firstText}</p>
  <p><a href="/book/" data-ev="book_click">Contact us for a quote</a> before work starts. A full project usually takes ${o.time.replace("–", " to ")}.</p>
  <h2>What's included</h2>
  ${ul(c.included)}
  <h2>When we'd tell you not to</h2>
  <p>${c.not}</p>
  <h2>See it working</h2>
  <ul>
    <li><a href="${o.demo.href}">${o.demo.label}</a> in the Lab.</li>
${c.work.map(([n, h, d]) => `    <li><a href="${h}">${n}</a>: ${d}</li>`).join("\n")}
  </ul>
</main>`,
  };
});
