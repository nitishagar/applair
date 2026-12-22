// The owner's switchboard. Change a value here, run `npm run build`, commit.
// Anything set to null or false is left off the site, so nothing
// unconfirmed is ever published.

export const SITE = "https://applair.in";
export const UPDATED = "2026-12-22"; // lastmod for generated pages; bump when copy changes
export const ASSET_V = "15"; // bump when style.css, main.js, lab.css or lab.js change

export const EMAIL = "projects@applair.in";

export const booking = {
  url: null, // e.g. "https://cal.com/applair/30min". Until set, /book/ uses the form and email.
  whatsapp: true, // boolean: show the WhatsApp buttons. The number is the Cloudflare secret WHATSAPP_NUMBER (digits only with country code, 8-15 digits), never in this repo.
  replyPromise: "We reply within 24 hours.", // shown on /book/ and beside the home closing call to action. Only if you will keep it.
};

// Founding-client banner on / and /lab/. Needs every field, and hides itself after `ends`.
export const founding = {
  on: false,
  text: null, // e.g. "A free first step, in exchange for a case study."
  places: null, // total, e.g. 3
  left: null, // update by hand
  ends: null, // "2027-01-31"
};

// "Who builds this" section on / and /book/, plus Person JSON-LD.
export const person = {
  on: false,
  name: null,
  bio: null, // three short lines
  photo: null, // "/assets/team/name.webp", 320x320
  links: [], // [{ label: "GitHub", url: "https://github.com/…" }]
};

// No prices on the site, by the owner's decision (18 December 2026). Every
// offer says "contact us for a quote"; test/site.test.mjs checks that.
export const OFFERS = [
  {
    slug: "ai-ready-websites", id: "offer-websites", name: "AI-ready websites",
    line: "A fast site that people, Google and AI assistants can all read, trust and book from.",
    time: "1–2 weeks", firstName: "Site tune-up",
    demo: { href: "/lab/#site-check", label: "Check your current site" },
  },
  {
    slug: "business-applications", id: "offer-apps", name: "Business applications",
    line: "Booking, enquiry, stock or approval apps that replace the spreadsheet and the WhatsApp group.",
    time: "3–6 weeks", firstName: "One-workflow app",
    demo: { href: "/lab/#board-demo", label: "Send a request to the live board" },
  },
  {
    slug: "data-platforms", id: "offer-data", name: "Data platforms",
    line: "Sales, ads and operations data in one place, checked every night, with a dashboard people use.",
    time: "4–8 weeks", firstName: "Data health check and dashboard",
    demo: { href: "/lab/#data-demo", label: "Check a spreadsheet" },
  },
  {
    slug: "ai-applications", id: "offer-ai", name: "AI-enabled applications",
    line: "Assistants that answer from your documents, with sources, and forms that sort themselves.",
    time: "3–6 weeks", firstName: "An assistant over your documents",
    demo: { href: "/lab/#ask-demo", label: "Ask our assistant a question" },
  },
  {
    slug: "agentic-workflows", id: "offer-agents", name: "Agentic workflows",
    line: "Agents that finish a job end to end, with a written policy, cost limits and a person who approves.",
    time: "4–10 weeks", firstName: "One workflow with an approval step",
    demo: { href: "/lab/#agent-demo", label: "Run the inbox agent" },
  },
];

// What we do, in the owner's order: consulting first, agency support last.
// Home and /consulting/ both read this list, so they can never disagree.
export const SERVICES = [
  { title: "Websites", desc: "Fast, and easy to find", href: "/services/ai-ready-websites/" },
  { title: "Mobile apps", desc: "iOS and Android", href: "/services/mobile-app-development/" },
  {
    title: "Online shops", desc: "Shopify and WooCommerce", href: "/services/shopify-app-development/",
    // /consulting/ also links the WooCommerce page; home keeps one link per row.
    also: { href: "/services/woocommerce-development/", label: "WooCommerce development", place: "consulting" },
  },
  { title: "Business applications", desc: "Replace the spreadsheet", href: "/services/business-applications/" },
  { title: "Data platforms", desc: "One dashboard people use", href: "/services/data-platforms/" },
  { title: "AI assistants", desc: "Answers from your documents", href: "/services/ai-applications/" },
  { title: "AI agents", desc: "A person approves", href: "/services/agentic-workflows/" },
  { title: "Agency support", desc: "Extra hands for client work", href: "/consulting/#agencies" },
];

export const QUOTE = "Contact us for a quote";
