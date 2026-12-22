// Website check: one public page plus robots.txt, llms.txt and sitemap.xml.
// Deterministic and free to run. Every finding carries its evidence, and
// findings are sorted into three piles: fix first, plan next, fine for now.
//
// It never recommends an AI-training policy: blocking or allowing AI
// training crawlers is the owner's call, so that row is informational only.

import { safeTargetUrl, boundedFetch } from "./guard.js";

const AI_AGENTS = [
  { token: "GPTBot", kind: "training", owner: "OpenAI" },
  { token: "ClaudeBot", kind: "training", owner: "Anthropic" },
  { token: "Google-Extended", kind: "training", owner: "Google" },
  { token: "CCBot", kind: "training", owner: "Common Crawl" },
  { token: "OAI-SearchBot", kind: "search", owner: "OpenAI" },
  { token: "Claude-SearchBot", kind: "search", owner: "Anthropic" },
  { token: "PerplexityBot", kind: "search", owner: "Perplexity" },
];

export async function runAudit(rawUrl, { fetchImpl = fetch, mode = "" } = {}) {
  if (String(mode).toLowerCase() === "shop") return runShopCheck(rawUrl, { fetchImpl });
  const target = safeTargetUrl(rawUrl);
  const page = await boundedFetch(target, { fetchImpl });
  const origin = page.url.origin;
  const [robots, llms, sitemap] = await Promise.all([
    side(new URL("/robots.txt", origin), fetchImpl),
    side(new URL("/llms.txt", origin), fetchImpl),
    side(new URL("/sitemap.xml", origin), fetchImpl),
  ]);
  const findings = [];
  const add = (level, area, title, evidence, fix) => findings.push({ level, area, title, evidence, fix });
  const html = page.body || "";
  const h = page.headers;

  if (page.status >= 400) {
    add("fix", "Reliability", `The page answered with HTTP ${page.status}`, `GET ${page.url} → ${page.status}`, "Make sure the address loads for visitors and crawlers.");
  }

  // Speed (server answer + download of the HTML only).
  if (page.ms > 3000) add("fix", "Speed", "The page is slow to arrive", `HTML took ${page.ms} ms`, "Cache the HTML at the edge or move to static pages.");
  else if (page.ms > 1200) add("next", "Speed", "The page could arrive faster", `HTML took ${page.ms} ms`, "Cache the HTML at the edge.");
  else add("ok", "Speed", "HTML arrives quickly", `HTML took ${page.ms} ms`);

  // Content that agents and crawlers can read without running JavaScript.
  const text = visibleText(html);
  const words = text ? text.split(/\s+/).length : 0;
  const scripts = (html.match(/<script\b/gi) || []).length;
  if (words < 80 && scripts >= 3) {
    add("fix", "AI readability", "The page is nearly empty without JavaScript", `${words} words of text in the raw HTML, ${scripts} scripts`, "Render the main content on the server so AI assistants and crawlers can read it.");
  } else if (words < 150) {
    add("next", "AI readability", "Little readable text in the raw HTML", `${words} words`, "Add a clear plain-text description of what you offer.");
  } else {
    add("ok", "AI readability", "Main content is in the raw HTML", `${words} words`);
  }

  // Basics that search engines and AI answers lean on.
  const title = match1(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!title) add("fix", "Search basics", "No page title", "No <title> element", "Add a title that says what you do and where.");
  else if (title.length > 65) add("next", "Search basics", "The title is long", `${title.length} characters`, "Keep it under about 60 characters.");
  else add("ok", "Search basics", "Page title is set", title.slice(0, 80));

  const desc = metaContent(html, "description");
  if (!desc) add("next", "Search basics", "No meta description", "No <meta name=\"description\">", "Add one or two sentences that answer what, who and where.");
  else add("ok", "Search basics", "Meta description is set", `${desc.length} characters`);

  const h1s = (html.match(/<h1\b/gi) || []).length;
  if (h1s === 0) add("next", "Search basics", "No main heading", "No <h1> on the page", "Add one <h1> that states the offer.");
  else if (h1s > 1) add("later", "Search basics", "More than one main heading", `${h1s} <h1> elements`, "Use one <h1> and <h2> for sections.");
  else add("ok", "Search basics", "One main heading", "1 <h1>");

  if (!/<html[^>]*\blang=["']?[a-z]/i.test(html)) add("later", "Accessibility", "Page language isn't declared", "No lang on <html>", "Add lang=\"en\" (or the right language).");
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) add("fix", "Mobile", "No mobile viewport", "No <meta name=\"viewport\">", "Add a viewport tag so phones render the page properly.");

  const ld = (html.match(/<script[^>]+application\/ld\+json/gi) || []).length;
  if (!ld) add("next", "AI readability", "No structured data", "No JSON-LD blocks", "Add Organization or LocalBusiness JSON-LD so assistants get your name, address and contact right.");
  else add("ok", "AI readability", "Structured data present", `${ld} JSON-LD block(s)`);

  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const noAlt = imgs.filter((t) => !/\balt=/i.test(t)).length;
  if (imgs.length && noAlt / imgs.length > 0.3) add("later", "Accessibility", "Many images have no alt text", `${noAlt} of ${imgs.length} images`, "Describe images that carry meaning.");

  if (!metaProperty(html, "og:title")) add("later", "Sharing", "No social preview tags", "No og:title", "Add Open Graph tags so links look right when shared.");

  // Security headers on the HTML response.
  if (!h.get("strict-transport-security")) add("next", "Security", "HSTS header is missing", "No Strict-Transport-Security", "Turn on HSTS at your host or CDN.");
  if (!h.get("content-security-policy")) add("later", "Security", "No Content-Security-Policy", "Header not sent", "Add a CSP once you know which scripts the site needs.");
  if (!h.get("x-content-type-options")) add("later", "Security", "nosniff header is missing", "No X-Content-Type-Options", "Send X-Content-Type-Options: nosniff.");

  // Is the page allowed in search at all? A stray noindex or a canonical that
  // points at a dead address hides a site without anyone noticing.
  const robotsHeader = h.get("x-robots-tag") || "";
  const robotsMeta = metaContent(html, "robots");
  if (/\b(noindex|none)\b/i.test(robotsHeader)) add("fix", "Search basics", "The server tells Google not to list this page", `X-Robots-Tag: ${robotsHeader.slice(0, 80)}`, "Remove the noindex header, unless you want this page hidden.");
  else if (/\b(noindex|none)\b/i.test(robotsMeta)) add("fix", "Search basics", "The page tells Google not to list it", `<meta name="robots" content="${robotsMeta.slice(0, 80)}">`, "Remove the noindex tag, unless you want this page hidden.");

  const canonical = linkHref(html, "canonical");
  if (canonical) {
    const c = await checkCanonical(canonical, page.url, fetchImpl);
    if (c.level) add(c.level, "Search basics", c.title, c.evidence, c.fix);
  }

  // robots.txt and AI agents.
  let agents = [];
  if (!robots.ok) {
    add("next", "AI readability", "No robots.txt", `GET /robots.txt → ${robots.status || "no answer"}`, "Add a robots.txt that points to your sitemap.");
  } else {
    const groups = parseRobots(robots.body);
    if (blocksRoot(groups, "*")) add("fix", "Search basics", "robots.txt blocks every crawler", "User-agent: * / Disallow: /", "Unless the site is private, allow crawling.");
    agents = AI_AGENTS.map((a) => ({ ...a, allowed: !blocksRoot(groups, a.token) }));
    const blockedSearch = agents.filter((a) => a.kind === "search" && !a.allowed).map((a) => a.token);
    if (blockedSearch.length) add("next", "AI readability", "Some AI search crawlers are blocked", blockedSearch.join(", "), "If you want to be cited in AI answers, allow these search crawlers. This is your choice.");
    if (!/^\s*sitemap:/im.test(robots.body)) add("later", "Search basics", "robots.txt doesn't list a sitemap", "No Sitemap: line", "Add Sitemap: https://yourdomain/sitemap.xml");
  }
  // Many sites (WordPress, for one) keep it elsewhere and name it in robots.txt.
  const listed = ((robots.ok && robots.body.match(/^\s*sitemap:\s*(\S+)/im)) || [])[1];
  let haveSitemap = sitemap.ok;
  if (!haveSitemap) {
    const tries = listed ? [listed] : ["/sitemap_index.xml", "/wp-sitemap.xml"];
    for (const t of tries) {
      let u;
      try { u = safeTargetUrl(new URL(t, origin).toString()); } catch { continue; }
      if ((await side(u, fetchImpl)).ok) { haveSitemap = true; break; }
    }
  }
  if (!haveSitemap) add("next", "Search basics", "No sitemap found", `${listed ? listed.slice(0, 120) : "/sitemap.xml and two other usual addresses"} → no sitemap`, "Publish a sitemap so new pages are found quickly.");
  if (llms.ok && /^#\s+\S/m.test(llms.body)) add("ok", "AI readability", "llms.txt is published", "Starts with a # heading");
  else add("later", "AI readability", "No llms.txt", `GET /llms.txt → ${llms.status || "no answer"}`, "Optional: a short Markdown summary of the site for AI tools. Cheap to add, small effect so far.");

  const counts = { fix: 0, next: 0, later: 0, ok: 0 };
  findings.forEach((f) => { counts[f.level]++; });
  const order = { fix: 0, next: 1, later: 2, ok: 3 };
  findings.sort((a, b) => order[a.level] - order[b.level]);
  const score = Math.max(0, 100 - counts.fix * 18 - counts.next * 7 - counts.later * 2);

  return {
    url: page.url.toString(),
    checkedAt: new Date().toISOString(),
    status: page.status,
    ms: page.ms,
    score,
    counts,
    findings,
    agents,
    offer: suggestOffer(counts, words, scripts),
  };
}

async function checkCanonical(href, pageUrl, fetchImpl) {
  let c;
  try { c = new URL(href, pageUrl); } catch {
    return { level: "next", title: "The canonical link isn't a valid address", evidence: href.slice(0, 120), fix: "Point rel=canonical at this page's own address." };
  }
  if (c.hostname.replace(/^www\./, "") === pageUrl.hostname.replace(/^www\./, "")) return {};
  let status = 0;
  try {
    status = (await boundedFetch(safeTargetUrl(c.toString()), { fetchImpl, timeoutMs: 5000, maxBytes: 20_000, maxRedirects: 2 })).status;
  } catch { /* unreachable: status stays 0 */ }
  const evidence = `canonical → ${c.toString().slice(0, 120)} (${status || "no answer"})`;
  if (status < 200 || status >= 400) return { level: "fix", title: "The page points Google at an address that doesn't load", evidence, fix: "Change rel=canonical to this page's own address." };
  return { level: "next", title: "The page names a different site as the original", evidence, fix: "If this domain is the main one, point rel=canonical here." };
}

function suggestOffer(counts, words, scripts) {
  if (words < 80 && scripts >= 3) {
    return { line: "websites", text: "A rebuild that renders content on the server usually fits the AI-ready website offer." };
  }
  if (counts.fix + counts.next <= 2) {
    return { line: "ai-apps", text: "The basics are in good shape. The next step up is an AI feature on top: an assistant over your content, or an intake form that sorts itself." };
  }
  return { line: "websites", text: "Most of these fit a website tune-up, which is our smallest first step." };
}

async function side(url, fetchImpl) {
  try {
    const r = await boundedFetch(url, { fetchImpl, timeoutMs: 5000, maxBytes: 500_000, maxRedirects: 2 });
    const ok = r.status >= 200 && r.status < 300 && !/^\s*<!doctype html|^\s*<html/i.test(r.body);
    return { ok, status: r.status, body: ok ? r.body : "" };
  } catch {
    return { ok: false, status: 0, body: "" };
  }
}

export function parseRobots(txt) {
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const line of String(txt || "").split(/\r?\n/)) {
    const clean = line.replace(/#.*$/, "").trim();
    const m = clean.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === "user-agent") {
      if (!cur || !lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === "allow" || key === "disallow")) cur.rules.push({ allow: key === "allow", path: val });
    }
  }
  return groups;
}

/** True when the group that applies to `token` disallows "/" outright. */
export function blocksRoot(groups, token) {
  const t = token.toLowerCase();
  let g = groups.find((x) => x.agents.includes(t));
  if (!g && t !== "*") g = groups.find((x) => x.agents.includes("*"));
  if (!g) return false;
  const rootDisallow = g.rules.some((r) => !r.allow && r.path === "/");
  const rootAllow = g.rules.some((r) => r.allow && (r.path === "/" || r.path === "/$"));
  return rootDisallow && !rootAllow;
}

function visibleText(html) {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function match1(s, re) {
  const m = String(s).match(re);
  return m ? m[1].replace(/\s+/g, " ").trim() : "";
}

function metaContent(html, name) {
  const re = new RegExp(`<meta[^>]+name=["']${name}["'][^>]*>`, "i");
  const tag = (html.match(re) || [])[0] || "";
  return match1(tag, /content=["']([^"']*)["']/i);
}

function linkHref(html, rel) {
  const tag = (html.match(new RegExp(`<link[^>]+rel=["']?${rel}\\b[^>]*>`, "i")) || [])[0] || "";
  return match1(tag, /href=["']([^"']*)["']/i);
}

function metaProperty(html, prop) {
  const re = new RegExp(`<meta[^>]+property=["']${prop}["'][^>]*>`, "i");
  return (html.match(re) || [])[0] || "";
}

// ---------- EU shop check ----------
// A shop has duties a general site check doesn't look at: a withdrawal
// function (Directive (EU) 2023/2673, Art 11a), the prior price next to a
// discount (98/6/EC Art 6a), and a returns route the buyer can find.
// Everything here is read from the raw HTML of at most three pages. It is an
// observation, not legal advice.

export const STATUSES = Object.freeze(["found", "not found", "could not tell"]);

/** One check. Evidence is capped at 200 characters; the page is the final URL. */
export function check(id, title, status, evidence, page, note = "") {
  if (!STATUSES.includes(status)) throw new Error(`Unknown check status: ${status}`);
  const c = { id, title, status, evidence: clip(evidence), page: String(page || "") };
  if (note) c.note = clip(note);
  return c;
}

// Wording a shop uses for each duty, per language. English first, so a match is
// stable when a page mixes languages.
const LABELS = {
  withdrawal: {
    en: ["withdraw from contract", "right of withdrawal", "withdrawal", "withdraw"],
    de: ["widerrufsrecht", "widerrufen", "widerruf"],
    fr: ["droit de rétractation", "rétractation", "se rétracter"],
    es: ["derecho de desistimiento", "desistimiento", "desistir"],
    it: ["diritto di recesso", "recesso", "recedere"],
    nl: ["herroepingsrecht", "herroeping", "herroepen"],
    pl: ["prawo odstąpienia", "odstąpienie", "odstąpić"],
    pt: ["direito de livre resolução", "livre resolução", "arrependimento"],
  },
  returns: {
    en: ["returns", "return", "refunds", "refund", "exchange"],
    de: ["rücksendung", "retoure", "rückgabe", "umtausch", "widerrufsrecht"],
    fr: ["retours", "retour", "remboursement", "échange"],
    es: ["devoluciones", "devolución", "reembolso"],
    it: ["resi", "reso", "rimborso", "restituzione"],
    nl: ["retourneren", "retour", "terugzending", "terugbetaling"],
    pl: ["zwroty", "zwrot", "reklamacja"],
    pt: ["devoluções", "devolução", "reembolso"],
  },
  priorPrice: {
    en: { price: ["lowest price"], window: ["30 days", "30-day", "last 30"] },
    de: { price: ["niedrigster preis", "tiefstpreis"], window: ["30 tage", "30-tage"] },
    fr: { price: ["prix le plus bas"], window: ["30 jours", "30-jours"] },
    es: { price: ["precio más bajo"], window: ["30 días"] },
    it: { price: ["prezzo più basso"], window: ["30 giorni"] },
    nl: { price: ["laagste prijs"], window: ["30 dagen"] },
    pl: { price: ["najniższa cena"], window: ["30 dni"] },
    pt: { price: ["preço mais baixo"], window: ["30 dias"] },
  },
};
const LANGS = Object.keys(LABELS.withdrawal);

export async function runShopCheck(rawUrl, { fetchImpl = fetch } = {}) {
  const target = safeTargetUrl(rawUrl);
  const main = await boundedFetch(target, { fetchImpl });
  const mainUrl = main.url.toString();
  const pages = [mainUrl];
  const html = main.body || "";
  const mainRead = readability(main);
  const scripts = appScripts(html);
  const lang = langOf(html);
  const langGap = LANGS.includes(lang) ? "" : lang || "no declared language";
  const links = discover(html, main.url);

  let fetches = 1;
  const sub = async (link) => {
    if (!link) return null;
    if (fetches >= 3) return { capped: true, url: link.url };
    fetches++;
    try {
      const r = await boundedFetch(safeTargetUrl(link.url), { fetchImpl, timeoutMs: 5000, maxBytes: 500_000, maxRedirects: 2 });
      if (!pages.includes(r.url.toString())) pages.push(r.url.toString());
      return { page: r, read: readability(r), url: link.url };
    } catch (e) {
      return { error: e && e.message ? e.message : "The page couldn't be reached.", url: link.url };
    }
  };
  // Try returns links until one gives a real answer: a dead first link must not
  // hide a working returns page later on the same page.
  const returnsLinks = links.filter((l) => linkLabel(l, "returns", lang));
  let returnsLink = returnsLinks[0] || null;
  let returnsSub = null;
  for (const l of returnsLinks) {
    const s = await sub(l);
    if (!s) break;
    returnsLink = l; returnsSub = s;
    if (s.capped || s.error || (s.page.status !== 404 && s.page.status !== 410)) break;
  }
  const productLink = links.find((l) => /\/products?\//i.test(new URL(l.url).pathname) && !returnsLinks.some((x) => x.url === l.url));
  const productSub = await sub(productLink);

  // A page a check wanted to read but could not: that check may not say "not found".
  const unreadOf = (s) => {
    if (!s) return "";
    if (s.capped) return `the three-page limit was reached before ${clip(s.url, 60)} could be read`;
    if (s.error) return `${clip(s.url, 60)} could not be read (${clip(s.error, 50)})`;
    const st = s.page.status;
    if (st === 404 || st === 410) return "";
    if (st >= 400 || !s.read.ok) return `${clip(s.page.url.toString(), 60)} could not be read (${s.read.ok ? `HTTP ${st}` : s.read.reason})`;
    return "";
  };
  const returnsUnread = unreadOf(returnsSub);
  const productUnread = unreadOf(productSub);

  const unreadable = `The shop page could not be read: ${mainRead.reason}.`;

  // Withdrawal function. It may live on the order-status page, in the account
  // area or in the confirmation email, none of which a single fetch sees.
  const withdrawalSources = [{ html, url: mainUrl, read: mainRead }];
  if (returnsSub && returnsSub.page && returnsSub.read.ok) withdrawalSources.push({ html: returnsSub.page.body || "", url: returnsSub.page.url.toString(), read: returnsSub.read });
  const withdrawalNote = "Not checked: the order status page, the account area and the confirmation email.";
  let wStatus, wEvidence, wPage = mainUrl;
  const wHit = withdrawalSources.map((s) => ({ ...controlLabel(s.html, "withdrawal", lang), url: s.url })).find((m) => m.text);
  if (!mainRead.ok) { wStatus = "could not tell"; wEvidence = unreadable; }
  else if (wHit) {
    wStatus = "found"; wPage = wHit.url;
    const policyish = /policy|policies|information|notice|terms|faq|right of|rights|belehrung|conditions|informazioni|condizioni|droit de|diritto di|derecho de|recht op|herroepingsrecht|widerrufsrecht|prawo|direito de|rétractation/i.test(`${wHit.text} ${wHit.href}`);
    wEvidence = policyish
      ? `Found a withdrawal information link: "${clip(wHit.text, 50)}". That is information; the function itself was not checked.`
      : `Found a withdrawal control: "${clip(wHit.text, 50)}". Whether it works was not checked.`;
  }
  else {
    const why = join([absenceReasons(scripts, langGap), returnsUnread]);
    wStatus = why ? "could not tell" : "not found";
    wEvidence = `Looked for withdrawal wording in the raw HTML (${LANGS.join(", ")}); ${why || "no link or button matched, and the page loads no script that could add one"}.`;
  }

  // Prior price. The lowest price of the 30 days before the reduction has to
  // sit next to the discount.
  const priceSources = [{ html, url: mainUrl, read: mainRead }];
  if (productSub && productSub.page && productSub.read.ok) priceSources.push({ html: productSub.page.body || "", url: productSub.page.url.toString(), read: productSub.read });
  const readable = priceSources.filter((s) => s.read.ok);
  const crossed = readable.find((s) => crossedPrice(s.html));
  // The statement has to be on the same page as the crossed-out price.
  const both = readable.find((s) => crossedPrice(s.html) && priorPriceHit(visibleText(s.html)));
  let pStatus, pEvidence, pPage = mainUrl;
  if (!readable.length) { pStatus = "could not tell"; pEvidence = unreadable; }
  else if (both) {
    pStatus = "found"; pPage = both.url;
    pEvidence = `A crossed-out price next to a 30-day statement: "${clip(snippetAround(visibleText(both.html), priorPriceHit(visibleText(both.html))), 100)}".`;
  } else if (crossed) {
    const why = join([absenceReasons(appScripts(crossed.html), langGap), productUnread]);
    pStatus = why ? "could not tell" : "not found";
    pPage = crossed.url;
    pEvidence = `A crossed-out price is shown, and no statement of the lowest price of the 30 days before the reduction matched on the same page in the raw HTML${why ? `: ${why}` : ", and the page loads no script that could add one"}.`;
  } else { pStatus = "could not tell"; pEvidence = "No crossed-out price in the raw HTML, so there is nothing to judge."; }

  // Returns and withdrawal page.
  let rStatus, rEvidence, rPage = mainUrl;
  if (!mainRead.ok) { rStatus = "could not tell"; rEvidence = unreadable; }
  else if (!returnsLink) {
    const why = absenceReasons(scripts, langGap);
    if (why) { rStatus = "could not tell"; rEvidence = `Looked for a returns link in the raw HTML; ${why}.`; }
    else { rStatus = "not found"; rEvidence = "Looked for a returns, refund or withdrawal link in the raw HTML and found none."; }
  } else if (returnsSub && returnsSub.error) { rStatus = "could not tell"; rPage = returnsLink.url; rEvidence = `GET ${clip(returnsLink.url, 110)} → ${clip(returnsSub.error, 60)}`; }
  else if (!returnsSub || returnsSub.capped) { rStatus = "could not tell"; rPage = returnsLink.url; rEvidence = `The three-page limit was reached before ${clip(returnsLink.url, 100)} could be read.`; }
  else if (returnsSub.page.status >= 200 && returnsSub.page.status < 300 && returnsSub.read.ok) {
    rStatus = "found"; rPage = returnsSub.page.url.toString();
    rEvidence = `The returns link answers HTTP ${returnsSub.page.status}: ${clip(rPage, 130)}`;
  } else if (returnsSub.page.status === 404 || returnsSub.page.status === 410) {
    rStatus = "not found"; rPage = returnsSub.page.url.toString();
    rEvidence = `The returns link answers HTTP ${returnsSub.page.status}.`;
  } else {
    rStatus = "could not tell"; rPage = returnsSub.page.url.toString();
    rEvidence = `The returns link answers HTTP ${returnsSub.page.status}${returnsSub.read.ok ? "" : ` (${returnsSub.read.reason})`}.`;
  }

  // Accessibility: counts of what was seen, as an observation. A single image
  // without alt is not a verdict a three-valued check could honestly carry.
  const accessibility = mainRead.ok ? accessibilityObservation(html, mainUrl) : {
    id: "accessibility", title: "Accessibility signals we counted", evidence: unreadable, page: mainUrl, counts: null,
  };

  const checks = [
    check("withdrawal-function", "Withdrawal link or wording visible", wStatus, wEvidence, wPage, withdrawalNote),
    check("prior-price", "Lowest price of the 30 days before the reduction next to a crossed-out price", pStatus, pEvidence, pPage),
    check("returns-page", "Returns and withdrawal page linked", rStatus, rEvidence, rPage),
  ];

  return {
    url: mainUrl,
    checkedAt: new Date().toISOString(),
    status: main.status,
    ms: main.ms,
    mode: "shop",
    checks,
    observations: [accessibility],
    pages,
    offer: {
      line: "shopify-app-development",
      text: checks.some((c) => c.status === "not found")
        ? "Some items could not be seen on the public pages and are worth a look by hand. We build the fixes in Shopify and WooCommerce stores; the first step is a site tune-up."
        : "These are the EU selling duties we watch in a shop. If you sell in the EU or US, a short call is the fastest way to see what applies to you.",
    },
  };
}

/** Why an absent label proves nothing: scripts could add it, or we can't read the language. */
function absenceReasons(scripts, langGap) {
  const why = [];
  if (scripts) why.push(`the page loads ${scripts} script(s) that could add it, and scripts were not run`);
  if (langGap) why.push(`the page declares ${langGap}, which the check does not read`);
  return why.join("; ");
}

const join = (parts) => parts.filter(Boolean).join("; ");

/**
 * Can this page be judged at all? A bot wall, a password page, a non-HTML
 * answer or a page that is empty without JavaScript is not a "no".
 */
function readability(page) {
  if (!page) return { ok: false, reason: "no page" };
  if (page.status >= 400) return { ok: false, reason: `the page answered HTTP ${page.status}` };
  const type = String((page.headers && page.headers.get && page.headers.get("content-type")) || "").split(";")[0].trim().toLowerCase();
  if (type && !/^text\//.test(type) && type !== "application/xhtml+xml") return { ok: false, reason: `the page is ${type}, not HTML` };
  const html = page.body || "";
  if (!html.trim()) return { ok: false, reason: "the page is empty" };
  const text = visibleText(html);
  const words = text ? text.split(/\s+/).length : 0;
  const scripts = (html.match(/<script\b/gi) || []).length;
  if (words < 80 && scripts >= 3) return { ok: false, reason: `a JavaScript shell (${words} words and ${scripts} scripts in the raw HTML)` };
  if (/just a moment|cf-challenge|checking your browser|attention required|enable javascript and cookies|ddos-guard/i.test(html)) return { ok: false, reason: "a bot challenge" };
  if (/<input[^>]+type=["']?password/i.test(html) && words < 200) return { ok: false, reason: "a password page" };
  return { ok: true, reason: "" };
}

/** Scripts that could add content: everything but JSON-LD and JSON data blocks. */
function appScripts(html) {
  return (String(html).match(/<script\b[^>]*>/gi) || []).filter((t) => !/type=["']?application\/(ld\+json|json)/i.test(t)).length;
}

function langOf(html) {
  const m = String(html).match(/<html\b[^>]*\blang=["']?([a-z]{2,3})/i);
  return m ? m[1].toLowerCase() : "";
}

/** The languages a page is read in: the one it declares, plus English. */
const langsFor = (lang) => (LANGS.includes(lang) && lang !== "en" ? [lang, "en"] : ["en"]);
const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whole word, Unicode-aware, so "resi" is not inside "president". */
const hasWord = (text, word) => new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(word)}(?![\\p{L}\\p{N}])`, "iu").test(text);

/** The first label from `group` in `text`, read only in the page's language and English. */
function labelHit(text, group, lang = "") {
  const words = LABELS[group];
  for (const l of langsFor(lang)) for (const w of words[l] || []) if (hasWord(text, w)) return w;
  return "";
}

/** A URL's path segments, split on - _ / . , so /resi-e-rimborsi counts as "resi". */
function pathLabel(href, group, lang) {
  let path = String(href || "");
  try { path = new URL(path, "https://x.example/").pathname; } catch { /* keep it as given */ }
  for (const seg of path.split(/[-_/.]+/)) {
    if (seg.length < 3 || /^\d+$/.test(seg)) continue;
    const hit = labelHit(seg, group, lang);
    if (hit) return hit;
  }
  return "";
}

/** A link's visible text, or failing that its path segments. */
function linkLabel(link, group, lang) {
  return labelHit(link.text, group, lang) || pathLabel(link.href, group, lang);
}

/** Same-origin links on the page, with their visible text. */
function discover(html, base) {
  const out = [];
  const seen = new Set();
  for (const m of String(html).matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const raw = (m[1].match(/\bhref=["']([^"']+)["']/i) || [])[1];
    if (!raw || /^(#|mailto:|tel:|javascript:|data:)/i.test(raw.trim())) continue;
    let u;
    try { u = new URL(raw.trim(), base); } catch { continue; }
    if (u.origin !== base.origin || seen.has(u.href)) continue;
    seen.add(u.href);
    out.push({ url: u.href, href: raw.trim(), text: visibleText(m[2]).slice(0, 120) });
  }
  return out;
}

/** The first link or button whose text, aria-label or href carries a label from `group`. */
function controlLabel(html, group, lang) {
  for (const m of String(html).matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    const text = visibleText(m[3]);
    const href = (m[2].match(/\bhref=["']([^"']+)["']/i) || [])[1] || "";
    const aria = (m[2].match(/\baria-label=["']([^"']+)["']/i) || [])[1] || "";
    if (labelHit(`${text} ${aria}`, group, lang) || pathLabel(href, group, lang)) return { text: text || aria || href, href };
  }
  return { text: "", href: "" };
}

/** The prior-price statement: a price word and a 30-day window close together. */
function priorPriceHit(text) {
  const t = String(text).toLowerCase();
  for (const l of Object.values(LABELS.priorPrice)) {
    const p = l.price.find((w) => t.includes(w));
    if (!p) continue;
    const i = t.indexOf(p);
    const near = t.slice(Math.max(0, i - 60), i + 140);
    if (l.window.some((w) => near.includes(w))) return p;
  }
  return "";
}

const CROSSED = [/<(del|s|strike)\b/i, /text-decoration\s*:\s*[^;"']*line-through/i, /\b(compare-at|old-price|was-price|crossed-out|price--compare)\b/i];
// A style rule is not a crossed-out price, so only the markup is searched.
const crossedPrice = (html) => CROSSED.some((re) => re.test(String(html).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")));

function accessibilitySignals(html) {
  const h = String(html);
  const imgs = h.match(/<img\b[^>]*>/gi) || [];
  const noAlt = imgs.filter((t) => !/\balt=/i.test(t)).length;
  const forIds = new Set([...h.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/gi)].map((m) => m[1]));
  // One pass: label depth tells whether a field is wrapped, so no per-field scan.
  const fields = [];
  let labelDepth = 0;
  for (const m of h.matchAll(/<label\b|<\/label\s*>|<(input|select|textarea)\b[^>]*>/gi)) {
    const tag = m[0];
    if (/^<label\b/i.test(tag)) labelDepth++;
    else if (/^<\/label/i.test(tag)) labelDepth = Math.max(0, labelDepth - 1);
    else if (!/\btype=["']?(hidden|submit|button|reset|image)\b/i.test(tag)) fields.push({ tag, wrapped: labelDepth > 0 });
  }
  const unlabelled = fields.filter((f) => !isLabelled(f, forIds)).length;
  const anchors = [...h.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  const noName = anchors.filter((m) => !/\b(aria-label|aria-labelledby|title)=/i.test(m[1]) && !visibleText(m[2]) && !/<img\b[^>]*\balt=["'][^"']+["']/i.test(m[2])).length;
  return {
    imgs: imgs.length, noAlt,
    fields: fields.length, unlabelled,
    links: anchors.length, noName,
    lang: !!langOf(h),
    viewport: /<meta[^>]+name=["']viewport["']/i.test(h),
    h1: (h.match(/<h1\b/gi) || []).length,
  };
}

function isLabelled({ tag, wrapped }, forIds) {
  if (/\b(aria-label|aria-labelledby|title)=/i.test(tag)) return true;
  if (wrapped) return true;
  const id = (tag.match(/\bid=["']([^"']+)["']/i) || [])[1];
  return !!id && forIds.has(id);
}

/** Accessibility as counts, with no verdict: `counts` is the data, `evidence` the sentence. */
function accessibilityObservation(html, page) {
  const s = accessibilitySignals(html);
  return {
    id: "accessibility",
    title: "Accessibility signals we counted",
    evidence: clip(`Counted in the raw HTML: ${s.noAlt} of ${s.imgs} images without alt, ${s.unlabelled} of ${s.fields} fields unlabelled, ${s.noName} of ${s.links} links without a name, lang ${s.lang ? "set" : "missing"}, viewport ${s.viewport ? "set" : "missing"}, ${s.h1} h1. A count, not a test of the European Accessibility Act.`),
    page,
    counts: { images: s.imgs, imagesWithoutAlt: s.noAlt, fields: s.fields, unlabelledFields: s.unlabelled, links: s.links, linksWithoutName: s.noName, lang: s.lang, viewport: s.viewport, h1: s.h1 },
  };
}

function snippetAround(text, needle, width = 100) {
  if (!needle) return "";
  const i = String(text).toLowerCase().indexOf(needle.toLowerCase());
  if (i < 0) return "";
  const start = Math.max(0, i - 20);
  return String(text).slice(start, start + width);
}

function clip(s, n = 200) {
  const t = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}
