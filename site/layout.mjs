// Shared page shell. Pure functions, no Node APIs: the build uses it for
// static pages and worker/reports.js uses it at the edge.
import { SITE, ASSET_V, EMAIL } from "./config.mjs";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const header = () => `<header class="nav">
  <div class="nav-inner">
    <a class="brand" href="/">
      <span class="mark" aria-hidden="true"></span>
      <span>AppLair</span>
    </a>
    <nav class="nav-links" aria-label="Primary">
      <a href="/#services" class="hide-xxs">Services</a>
      <a href="/consulting/">Consulting</a>
      <a href="/about/" class="hide-sm">About</a>
      <a href="/lab/" class="hide-xs">Lab</a>
      <a class="nav-cta" href="/book/" data-ev="book_click">Book a call</a>
    </nav>
  </div>
</header>`;

export const footer = () => `<footer class="footer">
  <div class="footer-inner">
    <span>© <span data-year>2026</span> AppLair · <a href="mailto:${EMAIL}">${EMAIL}</a></span>
    <span class="footer-links">
      <a href="/check/">Check a shop</a>
      <a href="/lab/">AI Lab</a>
      <a href="/consulting/">Consulting</a>
      <a href="/for/clinics/">For clinics</a>
      <a href="/for/shopify-brands/">For Shopify brands</a>
      <a href="/for/woocommerce-india/">For WooCommerce stores</a>
      <a href="/about/">About</a>
      <a href="/#work">Work</a>
      <a href="/#offers">Services</a>
      <a href="/blog/">Journal</a>
      <a href="/trust/">Trust</a>
      <a href="/privacy/website/">Website privacy</a>
      <a href="/privacy/">App privacy policies</a>
    </span>
  </div>
</footer>`;

export function page({ title, description, path, body, css = [], js = [], moduleJs = [], headJs = [], jsonld = null, noindex = false, md = false, type = "website", bare = false, ogImage = "/assets/og-image.png" }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#F5B62E">
  <link rel="preload" href="/assets/fonts/Archivo-var.woff2" as="font" type="font/woff2" crossorigin>
${noindex ? `  <meta name="robots" content="noindex, nofollow">` : `  <link rel="canonical" href="${url}">`}
${md ? `  <link rel="alternate" type="text/markdown" href="${path}index.md">\n` : ""}  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
${["/assets/style.css", ...css].map((c) => `  <link rel="stylesheet" href="${c}?v=${ASSET_V}">`).join("\n")}
${headJs.length ? headJs.map((h) => `  <script src="${h}?v=${ASSET_V}"></script>`).join("\n") : ""}
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="${type}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${ogImage.startsWith("http") ? ogImage : SITE + ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
${jsonld ? `  <script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@graph": jsonld }, null, 2).replace(/</g, "\\u003c")}\n  </script>\n` : ""}</head>
<body>

${bare ? "" : header()}
${body}

${footer()}

${["/assets/main.js", ...js].map((s) => `<script src="${s}?v=${ASSET_V}" defer></script>`).join("\n")}
${moduleJs.map((s) => `<script type="module" src="${s}?v=${ASSET_V}"></script>`).join("\n")}
</body>
</html>
`;
}

export const crumbs = (items) => `  <ol class="crumbs" aria-label="Breadcrumb">
${items.map(([name, href]) => (href ? `    <li><a href="${href}">${esc(name)}</a></li>` : `    <li><span aria-current="page">${esc(name)}</span></li>`)).join("\n")}
  </ol>`;

export const crumbsLd = (items, path) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + (href || path) })),
});
