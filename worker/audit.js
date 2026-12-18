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

export async function runAudit(rawUrl, { fetchImpl = fetch } = {}) {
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
  return { line: "websites", text: "Most of these fit a fixed-price website tune-up, usually one to two weeks." };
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
