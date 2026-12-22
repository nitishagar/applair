// Blocks used on more than one page.
import { OFFERS, QUOTE, SITE, booking, founding, person } from "./config.mjs";
import { esc } from "./layout.mjs";

export const bookBtn = (label = "Book a free 30-minute call →", cls = "btn-primary", q = "") => `<a class="btn ${cls}" href="/book/${q}" data-ev="book_click">${label}</a>`;

export const waBtn = (cls = "btn-ghost") => booking.whatsapp ? `<a class="btn ${cls}" href="/whatsapp" rel="nofollow" data-ev="whatsapp_click">Message us on WhatsApp</a>` : "";

export const checkForm = (id, { value = "", label = "Your website address", button = "Check my site, free", mode = "", action = "/lab/" } = {}) => `<form class="check-form" action="${action}" method="get">
        <label for="${id}">${label}</label>${mode ? `
        <input type="hidden" name="mode" value="${esc(mode)}">` : ""}
        <div class="check-row">
          <input id="${id}" name="url" type="text" inputmode="url" autocomplete="url" placeholder="yourbusiness.com" maxlength="300" required${value ? ` value="${esc(value)}"` : ""}>
          <button class="btn btn-primary" type="submit">${button}</button>
        </div>
      </form>`;

/** "Site tune-up" → "site tune-up", keeping AI in capitals. */
export const firstStep = (o) => o.firstName[0].toLowerCase() + o.firstName.slice(1);

/**
 * A 30-day price history, its lowest point, and a sale price below it.
 * Markers are computed from the values, never hand-placed. Lower prices sit
 * lower on the chart. Coordinates are rounded for stable markup.
 */
export function priceChart(history, sale, { left = 24, right = 404, top = 20, bottom = 150 } = {}) {
  if (!Array.isArray(history) || history.length < 2) throw new Error("priceChart needs at least two history values");
  if (!history.every((v) => Number.isFinite(v)) || !Number.isFinite(sale)) throw new Error("priceChart values must be numbers");
  const priorLow = Math.min(...history);
  if (!(sale < priorLow)) throw new Error(`the sale (${sale}) must be below the prior low (${priorLow})`);
  const values = [...history, sale];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const round = (n) => Math.round(n * 10) / 10;
  const pts = values.map((v, i) => [
    round(left + ((right - left) * i) / (values.length - 1)),
    round(bottom - (max === min ? 0.5 : (v - min) / (max - min)) * (bottom - top)),
  ]);
  const lowIndex = history.indexOf(priorLow);
  return {
    points: pts.map((p) => p.join(",")).join(" "),
    pts,
    history: pts.slice(0, history.length),
    priorLow,
    low: { index: lowIndex, value: priorLow, x: pts[lowIndex][0], y: pts[lowIndex][1] },
    sale: { value: sale, x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] },
  };
}

export const offerCards = (h = "h3") => `<div class="offer-grid">
${OFFERS.map((o) => `      <article class="offer" id="${o.id}">
        <${h}><a href="/services/${o.slug}/">${o.name}</a></${h}>
        <p>${o.line}</p>
        <p class="first"><strong>Start with:</strong> ${firstStep(o)}</p>
        <p class="price">Full project: ${o.time}. <a href="/book/" data-ev="book_click">${QUOTE}</a></p>
        <p class="offer-links"><a href="/services/${o.slug}/">What's included</a> <a href="${o.demo.href}">Try the demo</a></p>
      </article>`).join("\n")}
      <aside class="offer offer-ask">
        <p class="ask-h">Not sure which one fits?</p>
        <p>Describe the problem on a free call. If you don't need us, we'll say so.</p>
        <p class="offer-links"><a href="/book/" data-ev="book_click">Book a free call</a></p>
      </aside>
    </div>`;

/** The 8-hour capacity sheet, shared by the home page and the agencies page. */
export const capacityCard = (label = "Month 01 · white-label") => `<div class="cap-card">
  <div class="cap-head"><span>${label}</span><span class="stamp">8 h</span></div>
  <div class="hourbar" aria-hidden="true">
    <span class="on"></span><span class="on"></span><span class="on"></span><span class="task"></span><span></span><span></span><span></span><span></span>
  </div>
  <div class="cap-legend"><span>used 3 h</span><span>one task in progress</span><span>5 h left</span></div>
  <dl class="cap-rows">
    <div><dt>Capacity</dt><dd>8 hours a month</dd></div>
    <div><dt>Cadence</dt><dd>One task at a time</dd></div>
    <div><dt>First response on tasks</dt><dd>2 working days</dd></div>
    <div><dt>Mode</dt><dd>Async, written updates</dd></div>
    <div><dt>Emergency cover</dt><dd>Not included</dd></div>
    <div><dt>Term</dt><dd>Month to month</dd></div>
  </dl>
</div>`;


// The example shop's numbers, shared by the inspection and the PriceAnchor
// figure so the two can never disagree. Omnibus Art 6a compares a reduction
// with the lowest price of the 30 days BEFORE it.
export const exampleSale = 12.5;
export const exampleUnit = exampleSale / 5; // a 500 ml bottle, so per 100 ml
export const exampleHistory = [15.6, 15.4, 15.5, 15.2, 15.3, 15.0, 15.1, 14.9, 14.8, 14.6, 14.7, 14.5, 14.6, 14.4, 14.3, 14.5, 14.2, 14.0, 14.3, 14.1, 14.4, 14.2, 14.5, 14.3, 14.6, 14.4, 14.5, 14.3, 14.6, 14.4];
export const eur = (n) => "€" + n.toFixed(2);

/** The drawn "one quantity, EU and US outputs" diagram for DualUnit. */
export const dualUnitFigure = () => `<div class="dual">
  <div class="dual-tile">
    <svg viewBox="26 36 184 496" aria-hidden="true"><path d="M34 62c0-9 6-15 16-16l74-5c22-1 38 8 38 23v13c0 9-6 13-14 13h-22v32h14v18h16v46H80v-46h16v-18h14V88l-42-8-18-1v10c0 6-16 6-16 0z" fill="#2B1030"/><path d="M88 186h60v10c0 24 20 34 40 42 14 6 20 14 20 28v228c0 20-10 30-30 30H58c-20 0-30-10-30-30V266c0-14 6-22 20-28 20-8 40-18 40-42z" fill="#8E2A63"/><text x="118" y="400" fill="#fff" text-anchor="middle" font-family="Archivo" font-size="80" font-weight="700">Fig</text></svg>
    <span class="mono">500 ml</span>
    <span class="dual-sub">stored once</span>
  </div>
  <div class="dual-flow">
    <div class="dual-in"><span class="mono">quantity</span><span class="bar"></span><span class="mono">500 ml</span></div>
    <div class="dual-calc"><span class="mono">compute</span><span class="dual-arrow" aria-hidden="true">↓</span><span class="dual-loop">a sale moves the total, both outputs follow ↺</span></div>
    <div class="dual-outs">
      <div class="dual-out"><span class="mono">EU</span><strong>per 100 ml</strong><span class="ok">Grundpreis · PAngV §4</span></div>
      <div class="dual-out"><span class="mono">US</span><strong>per oz</strong><span class="ok">shelf price</span></div>
    </div>
  </div>
</div>
<p class="vis-cap">One stored quantity, the shelf labels the EU and US ask for, recomputed when the price changes. <span class="mono">PAngV §4</span></p>`;

/** The drawn 30-day price history for PriceAnchor: the prior low, then the sale. */
export function priceAnchorFigure(history = exampleHistory, sale = exampleSale) {
  const chart = priceChart(history, sale);
  return `<div class="chart-wrap">
  <svg class="price-chart" viewBox="0 0 420 190" role="img" aria-label="Thirty days of price history, its lowest point marked in red, then today's sale price in green, below that low." data-series="${history.join(",")}" data-sale="${sale}">
    <title>Thirty days of price history, its lowest point marked in red, then today's sale price in green, below that low.</title>
    <g stroke="#D2D9D0" stroke-width="1">
      <line x1="24" y1="30" x2="404" y2="30"/><line x1="24" y1="70" x2="404" y2="70"/><line x1="24" y1="110" x2="404" y2="110"/><line x1="24" y1="150" x2="404" y2="150"/>
    </g>
    <line x1="24" y1="20" x2="24" y2="150" stroke="#BBC5BA"/>
    <line x1="24" y1="150" x2="404" y2="150" stroke="#BBC5BA"/>
    <polyline fill="none" stroke="#13211B" stroke-width="2" points="${chart.points}"/>
    <circle class="chart-low" cx="${chart.low.x}" cy="${chart.low.y}" r="5" fill="#B03250"/>
    <circle class="chart-sale" cx="${chart.sale.x}" cy="${chart.sale.y}" r="5" fill="#0E6747"/>
  </svg>
  <div class="chart-axis"><span>Day 1</span><span>Day 30</span></div>
  <div class="chart-key"><span class="low">● lowest in the 30 days before the sale</span><span class="today">● today's sale, below it</span><span>price history · no amounts</span></div>
</div>
<div class="files"><span>evidence.csv</span><span>evidence.pdf</span><span>auto-clear when stale</span></div>
<p class="vis-cap">The sale is measured against the low of the 30 days before it, and the history leaves as evidence you can keep.</p>`;
}

export function foundingBanner() {
  const f = founding;
  if (!f.on || !f.text || !f.places || f.left == null || !f.ends) return "";
  const ends = new Date(f.ends + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return `<aside class="founding" data-ends="${f.ends}"><p><strong>Founding clients:</strong> ${esc(f.text)} ${f.left} of ${f.places} places left, until ${ends}. <a href="/book/" data-ev="book_click">Take a place →</a></p></aside>\n`;
}

export const personSection = () => !person.on || !person.name || !person.bio ? "" : `
<section id="who">
  <div class="section-inner person">
    ${person.photo ? `<img src="${person.photo}" alt="${esc(person.name)}" width="160" height="160" loading="lazy">` : ""}
    <div>
      <p class="kicker">Who builds this</p>
      <h2>${esc(person.name)}</h2>
      <p>${esc(person.bio)}</p>
      <p>${person.links.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(" · ")}</p>
      ${booking.replyPromise ? `<p>${esc(booking.replyPromise)}</p>` : ""}
    </div>
  </div>
</section>`;

export const personLd = () => (!person.on || !person.name ? [] : [{ "@type": "Person", "@id": SITE + "/#person", name: person.name, worksFor: { "@id": SITE + "/#org" }, sameAs: person.links.map((l) => l.url) }]);

export const offerLd = (o) => ({
  "@type": "Offer", url: `${SITE}/services/${o.slug}/`, itemOffered: { "@type": "Service", name: o.name, description: o.line },
});

export const orgRef = { "@id": SITE + "/#org" };

/** The eight small Fig bottles that fill one after another, with the sprite they use. */
export const hoursBottles = () => `<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="hgl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".1" stop-color="#ffeef4" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity=".14"/><stop offset=".9" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></linearGradient>
    <linearGradient id="hlqB" x1="0" x2="1"><stop offset="0" stop-color="#B23C74"/><stop offset=".22" stop-color="#F07AA8"/><stop offset=".55" stop-color="#D65C8C"/><stop offset=".85" stop-color="#F49BBE"/><stop offset="1" stop-color="#A83368"/></linearGradient>
    <linearGradient id="hpm" x1="0" x2="1"><stop offset="0" stop-color="#160a18"/><stop offset=".25" stop-color="#6b5570"/><stop offset=".5" stop-color="#2e1a32"/><stop offset=".85" stop-color="#1d0f20"/><stop offset="1" stop-color="#4a384f"/></linearGradient>
    <clipPath id="hclip"><path d="M88 150H148V196C148 220 168 230 188 238C202 244 208 252 208 266V494C208 514 198 524 178 524H58C38 524 28 514 28 494V266C28 252 34 244 48 238C68 230 88 220 88 196Z"/></clipPath>
    <symbol id="figHour" viewBox="0 36 236 496">
      <path d="M88 150H148V196C148 220 168 230 188 238C202 244 208 252 208 266V494C208 514 198 524 178 524H58C38 524 28 514 28 494V266C28 252 34 244 48 238C68 230 88 220 88 196Z" fill="url(#hgl)" opacity=".62"/>
      <path d="M118 182v300" stroke="#fff" stroke-opacity=".3" stroke-width="7"/>
      <text x="118" y="400" fill="#fff" text-anchor="middle" font-family="Archivo" font-size="82" font-weight="680" letter-spacing="-5">Fig</text>
      <rect x="50" y="262" width="16" height="220" rx="8" fill="#fff" opacity=".3"/>
      <rect x="80" y="140" width="76" height="46" rx="7" fill="url(#hpm)"/><rect x="96" y="122" width="44" height="22" rx="5" fill="url(#hpm)"/><rect x="110" y="84" width="16" height="42" fill="url(#hpm)"/>
      <path d="M34 62c0-9 6-15 16-16l74-5c22-1 38 8 38 23v13c0 9-6 13-14 13h-52c-12 0-17-9-28-10l-18-1v10c0 6-16 6-16 0z" fill="url(#hpm)"/>
    </symbol>
  </defs>
</svg>
<div class="hours" aria-hidden="true">
${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `  <svg class="hour" viewBox="0 36 236 496"><g clip-path="url(#hclip)"><g class="hour-fill"><rect x="24" y="244" width="190" height="288" fill="url(#hlqB)"/></g></g><use href="#figHour" x="0" y="36" width="236" height="496"/></svg>`).join("\n")}
</div>`;
