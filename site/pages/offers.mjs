import { OFFERS, SITE, range, usd } from "../config.mjs";
import { bookBtn, offerLd, orgRef } from "../parts.mjs";
import { crumbs, crumbsLd, esc } from "../layout.mjs";

const COPY = {
  "ai-ready-websites": {
    title: "Website design and repair for small businesses | AppLair",
    desc: "A fast website that Google and AI assistants can read. Tune-up from $400, full site $600 to $2,500, one to two weeks. Check your current site free.",
    h1: "A website that brings people in",
    outcome: "Someone searches for what you do, finds you, understands you in a few seconds, and gets in touch. If any of those steps is broken today, that's what we fix.",
    who: ["Clinics, shops and local services whose site is slow, dated or hard to find", "Businesses that get work by word of mouth and want the website to help", "Anyone who asked ChatGPT about their own business and got a wrong answer"],
    firstText: "We run the full check on your site, fix the things that cost you the most visitors, and show you the before and after.",
    included: ["Pages written in plain words, in English, Hindi or both", "WhatsApp, phone and booking links where people look for them", "The details Google and AI assistants need: titles, sitemap, business information, readable text", "Designed for phones first, and easy to use with a screen reader", "Hosting set up in your own account"],
    not: "If you sell a handful of products and have no unusual needs, a standard Shopify or Wix site will cost you less. If your current site passes our check, spend the money on photos and reviews instead.",
    work: [["Uro-Care", "/work/uro-care/", "A 13-page urologist's site in English and Hindi."], ["SK Health", "/work/sk-health/", "A one-page site for a two-doctor clinic."]],
    related: [["For clinics", "/for/clinics/"], ["For Shopify brands", "/for/shopify-brands/"], ["For WooCommerce stores", "/for/woocommerce-india/"], ["Website development", "/services/website-development/"]],
  },
  "business-applications": {
    title: "Booking, enquiry and approval apps built for you | AppLair",
    desc: "Replace the spreadsheet and the WhatsApp group with one small app. First workflow from $2,000, full projects $4,000 to $15,000. Try a live board.",
    h1: "An app for the job your spreadsheet can't do any more",
    outcome: "Requests arrive in one place, go to the right person and don't get lost. You can see what's waiting without asking anyone.",
    who: ["Teams that run bookings, stock or approvals from a shared sheet or a WhatsApp group", "Clinics and service businesses that lose enquiries when one person is away", "Owners who can't answer \"what's still open?\" without phoning around"],
    firstText: "We pick the one workflow that hurts most and build it: a form, a board, the rules that sort it and a daily summary. Your team uses it for real.",
    included: ["A web app that works on phones, with an Android app if you need one offline", "Sorting rules you can read and change", "Logins and permissions for your team", "Import from your current spreadsheet", "Export of all your data at any time"],
    not: "If your process is the same as everyone else's, buy a ready-made tool such as Zoho or Calendly. We build when the ready-made tool makes you change how you work, or when you'd need three of them.",
    work: [["Rack Power Toolkit", "/apps/pdutoolkit/", "A field calculator that works with no signal."], ["cape", "/apps/cape/", "A tracker that keeps all its data on the phone."]],
    related: [["For clinics", "/for/clinics/"], ["Mobile app development", "/services/mobile-app-development/"]],
  },
  "data-platforms": {
    title: "Sales and operations dashboards you can trust | AppLair",
    desc: "Bring sales, ads and operations data together, checked every night. Data health check and dashboard from $1,500. Try it on a sample or your own CSV.",
    h1: "Numbers your whole team agrees on",
    outcome: "One dashboard, fed by your real systems, where a mistake in the data is caught before it reaches a decision.",
    who: ["Shops that sell on their own site, on Amazon and on Instagram, and total it by hand", "Teams where two people bring two different revenue figures to the same meeting", "Businesses about to put AI on top of data nobody has checked"],
    firstText: "We take your exports, report what's wrong with them (duplicates, blanks, mismatched dates), and give you one working dashboard.",
    included: ["Connections to the tools you already use", "Checks that run every night and tell you when something looks off", "A dashboard built around the questions you actually ask", "Plain-English questions on top, with the query shown", "A written definition of every number"],
    not: "If all your sales come through one system, its built-in reports are probably enough. Try our spreadsheet check first. If it finds nothing, you may not need us.",
    work: [["PriceAnchor", "/work/priceanchor/", "Keeps a daily price history and exports it as evidence."], ["DualUnit", "/work/dualunit/", "Works out shelf prices from one stored quantity."]],
    related: [["For Shopify brands", "/for/shopify-brands/"], ["Three problems hiding in most spreadsheets", "/blog/three-spreadsheet-problems/"]],
  },
  "ai-applications": {
    title: "AI assistants over your own documents | AppLair",
    desc: "An assistant that answers from your documents, shows its sources and says when it doesn't know. From $2,500. Ask ours a question now.",
    h1: "An assistant that answers from your documents, not from thin air",
    outcome: "Customers and staff get a correct answer in seconds, with a link to where it came from. When the answer isn't in your documents, it says so.",
    who: ["Businesses that answer the same twenty questions every day", "Teams with manuals, policies or price lists nobody can search", "Anyone who tried a chatbot and stopped because it made things up"],
    firstText: "We take one set of documents, build an assistant over them, and test it with real questions your customers ask. You see the score before it goes live.",
    included: ["Answers with a link to the source, every time", "A refusal when the answer isn't there", "A set of test questions that runs before every change", "A daily spending limit, with a plain fallback when it's reached", "Forms that read and sort what people send you"],
    not: "If you have ten questions, write a good FAQ page. It's cheaper, faster, and search engines can read it. An assistant starts to pay off when there's more than a person can skim.",
    work: [["Ask AppLair", "/lab/#ask-demo", "The assistant on this website."], ["swapgate", "https://github.com/nitishagar/swapgate", "Our open-source test for changing AI models safely."]],
    related: [["How we use AI safely", "/trust/"], ["How we keep the AI bill at zero", "/blog/ai-demos-on-a-free-plan/"]],
  },
  "agentic-workflows": {
    title: "AI agents with approval steps and cost limits | AppLair",
    desc: "Automate one job end to end with a written policy, a spending limit and a person who approves. From $3,500. Run our inbox agent now.",
    h1: "Hand over the routine work and keep the final say",
    outcome: "The agent does the reading, looking up and drafting. A person approves anything that spends money or reaches a customer.",
    who: ["Support inboxes where most messages follow a pattern", "Teams that copy data between two systems all day", "Companies already running AI agents that want to know they're set up safely"],
    firstText: "We take one repeated job, write its policy down with you, and build the agent with an approval step. You run it next to your current process until you trust it.",
    included: ["A written policy the agent has to follow, in words you can edit", "An approval step for anything that matters", "A log of every step, so you can see why it did something", "A hard daily limit on AI spending", "Tests that run before every change"],
    not: "If a job happens twice a week, do it by hand. If the rules never change, a simple script is cheaper and more reliable than an agent, and we'll tell you so.",
    work: [["The inbox agent", "/lab/#agent-demo", "Run it, and read every step it takes."], ["receipta", "https://github.com/nitishagar/receipta", "Our open-source signed records for AI decisions."]],
    related: [["Scan your agent's settings", "/lab/#scan-demo"], ["Why an AI agent needs an approval step", "/blog/why-ai-agents-need-approval/"], ["How we use AI safely", "/trust/"]],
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
    <div class="fact"><div class="k">First step</div><div class="v">${o.firstName}, from ${usd(o.first)}</div></div>
    <div class="fact"><div class="k">Full project</div><div class="v">${range(o)}</div></div>
    <div class="fact"><div class="k">Typical time</div><div class="v">${o.time}</div></div>
  </div>
  <div class="work-cta">
    ${bookBtn()}
    <a class="btn btn-ghost" href="${o.demo.href}">${o.demo.label}</a>
  </div>
  <h2>Who it's for</h2>
  ${ul(c.who)}
  <h2>The first step: ${o.firstName.toLowerCase().replace("ai", "AI")}, from ${usd(o.first)}</h2>
  <p>${c.firstText}</p>
  <p>This step costs from ${usd(o.first)}, and the price is fixed before we start. A full project usually runs ${usd(o.low)} to ${usd(o.high)} over ${o.time.replace("–", " to ")}, and you decide on it after you've seen the first step work.</p>
  <h2>What's included</h2>
  ${ul(c.included)}
  <h2>When we'd tell you not to</h2>
  <p>${c.not}</p>
  <h2>See it working</h2>
  <ul>
    <li><a href="${o.demo.href}">${o.demo.label}</a> in the Lab. It's free and needs no sign-up.</li>
${c.work.map(([n, h, d]) => `    <li><a href="${h}">${n}</a>: ${d}</li>`).join("\n")}
  </ul>
  <h2>Related</h2>
  ${ul(c.related.map(([n, h]) => `<a href="${h}">${esc(n)}</a>`))}
</main>`,
  };
});
