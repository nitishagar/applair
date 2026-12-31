// Writes the generated pages, Markdown copies, sitemap, llms.txt and the
// assistant's index. No dependencies. Output is committed, so Cloudflare
// Pages still needs no build command.
//
//   npm run build            write files
//   npm run check:build      fail if a committed file is out of date
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { SITE, UPDATED, ASSET_V, OFFERS, EMAIL, QUOTE } from "./config.mjs";
import { page, header, footer } from "./layout.mjs";
import { firstStep, dualUnitFigure, priceAnchorFigure } from "./parts.mjs";
import { toMarkdown, sections } from "./markdown.mjs";
import { orderFiles } from "./orders.mjs";
import home from "./pages/home.mjs";
import lab from "./pages/lab.mjs";
import offers from "./pages/offers.mjs";
import industries from "./pages/industries.mjs";
import misc from "./pages/misc.mjs";
import blog, { posts } from "./pages/blog.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FIGURES = { dualunit: dualUnitFigure, priceanchor: priceAnchorFigure };
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const out = new Map();

// 1. Generated pages, each with a Markdown copy next to it.
const pages = [home, lab, ...offers, ...industries, ...misc, ...blog];
for (const p of pages) {
  const dir = p.path.slice(1);
  out.set(dir + "index.html", page(p));
  if (p.md) out.set(dir + "index.md", toMarkdown(p));
}

// 2. Hand-written pages share the same header, footer and asset version.
const tracked = execFileSync("git", ["ls-files", "*.html"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
for (const f of tracked) {
  if (out.has(f) || f.startsWith("gym/") || !existsSync(join(ROOT, f))) continue;
  const html = read(f)
    .replace(/<header class="nav">[\s\S]*?<\/header>/, () => header())
    .replace(/<footer class="footer">[\s\S]*?<\/footer>/, () => footer())
    .replace(/(\/assets\/(?:style\.css|main\.js|lab\.css|lab\.js|inspect\.js|js-class\.js))\?v=\d+/g, `$1?v=${ASSET_V}`)
    .replace(/<!-- figure:([\w-]+) -->/g, (m, name) => (FIGURES[name] ? `<div class="figure-block">${FIGURES[name]()}</div>` : m))
    .replace(/\n  <link rel="preload" href="\/assets\/fonts\/[^"]+" as="font"[^>]*>/g, "")
    .replace(/<meta name="theme-color" content="[^"]*">/, `<meta name="theme-color" content="#F5B62E">
  <link rel="preload" href="/assets/fonts/Archivo-var.woff2" as="font" type="font/woff2" crossorigin>`)
    .replace(/<a class="btn btn-primary" href="mailto:projects@applair\.in[^"]*">[^<]*<\/a>/g, () => '<a class="btn btn-primary" href="/book/" data-ev="book_click">Book a free 30-minute call →</a>');
  out.set(f, html);
}

// 3. Sitemap: keep the hand-written rows, rewrite the generated ones.
const mine = new Set(pages.map((p) => SITE + p.path));
const rows = read("sitemap.xml").split("\n").filter((l) => l.includes("<url>") && !mine.has((l.match(/<loc>(.*?)<\/loc>/) || [])[1]));
const prio = (p) => (p === "/" ? "1.0" : /^\/(services|for|lab|book)\//.test(p) ? "0.9" : /^\/privacy\//.test(p) ? "0.3" : "0.7");
const made = pages.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${UPDATED}</lastmod><changefreq>monthly</changefreq><priority>${prio(p.path)}</priority></url>`);
out.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...made, ...rows].join("\n")}\n</urlset>\n`);

// 4. _redirects: one index.html rule per generated page.
const red = read("_redirects");
const missing = pages.filter((p) => !new RegExp(`^${p.path}index\\.html\\s`, "m").test(red)).map((p) => `${p.path}index.html ${p.path} 301`);
out.set("_redirects", missing.length ? red.replace("# Clean URLs\n", `# Clean URLs\n${missing.join("\n")}\n`) : red);

// 5. llms.txt
const link = (p, text) => `- [${p.title.split(" | ")[0]}](${SITE}${p.path}index.md): ${text || p.description}`;
out.set("llms.txt", `# AppLair

> AppLair is a consulting firm that builds websites, mobile apps, online shops, business applications, data platforms and AI for small businesses. Every service starts with one small step. Contact: ${EMAIL}. Book a free 30-minute call: ${SITE}/book/

Contact us for a quote. Links below go to Markdown copies of each page. Remove \`index.md\` for the normal page.

## Try it live

${link(lab)}
- [Check your shop, free](${SITE}/check/index.md): the EU shop check on its own page.

## The team

- [Two people, no layers](${SITE}/about/index.md): AppLair is Nitish Agarwal and Neha Agarwal, a two-person team in India.

## Services

${OFFERS.map((o) => `- [${o.name}](${SITE}/services/${o.slug}/index.md): ${o.line} Full project: ${o.time}. First step: ${firstStep(o)}. ${QUOTE}.`).join("\n")}

## Who we work with

${industries.map((p) => link(p)).join("\n")}

## Shipped work

- [Uro-Care](${SITE}/work/uro-care/index.md): a urologist's website with 13 pages (8 English, 5 Hindi).
- [SK Health](${SITE}/work/sk-health/index.md): a one-page website for a two-doctor clinic.
- [DualUnit](${SITE}/work/dualunit/): Shopify app for EU and US unit prices.
- [PriceAnchor](${SITE}/work/priceanchor/): Shopify app for EU and US discount rules.
- [COD Rulebook](${SITE}/work/cod-rulebook/): free WooCommerce plugin for cash-on-delivery rules.
- [Order Status Keeper](${SITE}/work/order-status-keeper/): free WooCommerce plugin for custom order statuses.
- [Review By](${SITE}/work/review-by/): free Confluence app that shows each page's review date and owner.

## How we work

${misc.filter((p) => /^\/(trust|book)\//.test(p.path)).map((p) => link(p)).join("\n")}

## Blog

${posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}/index.md): ${p.desc}`).join("\n")}
`);

// 6. Index for the "Ask AppLair" demo, from the same copy visitors read.
const extra = ["work/dualunit", "work/priceanchor", "work/cod-rulebook", "work/order-status-keeper", "work/review-by", "apps/cape", "apps/pdutoolkit", "apps/tabata", "services/mobile-app-development", "services/shopify-app-development", "services/woocommerce-development"]
  .map((d) => {
    const html = out.get(d + "/index.html");
    return { path: `/${d}/`, title: html.match(/<title>(.*?)<\/title>/)[1], body: html.slice(html.indexOf("<main"), html.indexOf("</main>") + 7) };
  });
// Posts are left out: their made-up examples read like answers about us.
const skip = (p) => p === "/lab/" || p.startsWith("/blog/");
out.set("worker/site-index.js", `// Generated by site/build.mjs from the site's own pages. Do not edit.\nexport const SECTIONS = ${JSON.stringify([...pages.filter((p) => !skip(p.path)), ...extra].flatMap(sections), null, 1)};\n`);

// 7. Sample orders: D1 seed and the four ready-made answers.
for (const [f, text] of Object.entries(await orderFiles(read("data/sample-orders.csv")))) out.set(f, text);

// Write, or compare.
const check = process.argv.includes("--check");
const stale = [];
for (const [f, text] of out) {
  const at = join(ROOT, f);
  if (existsSync(at) && readFileSync(at, "utf8") === text) continue;
  stale.push(f);
  if (!check) { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, text); }
}
if (check && stale.length) { console.error("Out of date, run `npm run build`:\n" + stale.join("\n")); process.exit(1); }
console.log(check ? `All ${out.size} generated files are up to date.` : `${stale.length} of ${out.size} files written.`);
