// Writes one draft email per business from docs/outreach/private/targets.csv.
// It fetches each site once, like the Lab does. It never sends anything.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { runAudit } from "../worker/audit.js";

const DIR = "docs/outreach/private";
if (!existsSync(`${DIR}/targets.csv`)) { console.error(`Create ${DIR}/targets.csv first. See docs/outreach/README.md.`); process.exit(1); }

const AUDIENCE = {
  clinics: ["doctors and clinics", "Two clinics in Ghaziabad already use our sites: https://applair.in/for/clinics/"],
  "shopify-brands": ["online shops", "We also make two Shopify apps for EU and US price rules: https://applair.in/for/shopify-brands/"],
  "woocommerce-india": ["WooCommerce shops", "We also make a free cash-on-delivery plugin: https://applair.in/for/woocommerce-india/"],
};
// What a finding costs the owner, in words they'd use. Anything not listed is skipped.
const PLAIN = [
  [/server tells Google not to list|page tells Google not to list/, "Your site is telling Google not to show it in search results. It's a hidden setting, and nothing on the page gives it away."],
  [/address that doesn't load/, "The page tells Google that the original lives at a different address, and that address doesn't load."],
  [/names a different site as the original/, "The page names a different website as the original, so Google may show that one instead of yours."],
  [/blocks every crawler/, "A settings file on your site asks all search engines to stay away."],
  [/nearly empty without JavaScript/, "Some search tools and AI assistants see an almost empty page, because the text only appears after scripts run."],
  [/answered with HTTP/, "The page sent back an error when I opened it."],
  [/No mobile viewport/, "The site isn't set up for phones, so visitors have to pinch and zoom."],
  [/slow to arrive/, "The page took more than three seconds to start arriving when I checked."],
  [/No page title/, "The page has no title, so Google has to make one up."],
  [/No structured data/, "Your address, phone number and opening hours aren't marked up for Google and AI assistants, so they have to guess."],
  [/No meta description/, "There's no short description for Google to show under your name."],
  [/No sitemap/, "There's no sitemap where search engines look first, so they may miss pages."],
  [/No main heading/, "The page has no main heading that says what you do."],
  [/Little readable text/, "There's very little text saying what you offer, so Google and AI assistants have little to go on."],
  [/title is long/, "The page title is long enough that Google will probably cut it off."],
];

const lines = readFileSync(`${DIR}/targets.csv`, "utf8").trim().split(/\r?\n/);
const head = lines[0].split(",");
const tpl = readFileSync("docs/outreach/email-template.md", "utf8");
mkdirSync(`${DIR}/drafts`, { recursive: true });
const log = [];

for (const l of lines.slice(1)) {
  const t = Object.fromEntries(l.split(",").map((v, i) => [head[i], v.trim()]));
  const host = t.website.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
  try {
    const r = await runAudit(t.website);
    // If scripts build the page, they may add these later, so don't claim they're missing.
    const late = r.findings.some((f) => /nearly empty without/.test(f.title)) ? /No page title|No structured data|No meta description|No main heading|Little readable/ : /^$/;
    const found = r.findings.filter((f) => (f.level === "fix" || f.level === "next") && !late.test(f.title))
      .map((f) => ({ f, i: PLAIN.findIndex(([re]) => re.test(f.title)) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i).slice(0, 3);
    if (!found.length) { log.push(`${t.business}: score ${r.score}, nothing worth writing about. Skipped.`); continue; }
    const [audience, proof] = AUDIENCE[t.industry] || ["small businesses", "You can see our work here: https://applair.in/#work"];
    const mail = tpl
      .replace("{{count}}", found.length === 1 ? "One thing I noticed" : `${["", "", "Two", "Three"][found.length]} things I noticed`)
      .replace("{{them}}", found.length === 1 ? "this" : "these").replaceAll("{{host}}", host).replace("{{name}}", t.first_name ? " " + t.first_name : "")
      .replace("{{audience}}", audience).replace("{{proof}}", proof)
      .replace("{{findings}}", found.map(({ i }, n) => `${n + 1}. ${PLAIN[i][1]}`).join("\n"))
      .replace("{{link}}", `https://applair.in/lab/?url=${encodeURIComponent(host)}`).replace("{{sender}}", "[your name]");
    const evidence = found.map(({ f }) => `- ${f.title}: ${f.evidence}`).join("\n");
    writeFileSync(`${DIR}/drafts/${host}.md`, `<!-- NOT FOR SENDING: confirm these by hand first.\nChecked ${r.checkedAt}, score ${r.score}. Contact: ${t.contact_page || "find on their site"}\n${evidence}\n-->\n${mail}`);
    log.push(`${t.business}: score ${r.score}, ${found.length} finding(s) → drafts/${host}.md`);
  } catch (e) {
    log.push(`${t.business}: couldn't check (${e.message})`);
  }
}
console.log(log.join("\n"));
