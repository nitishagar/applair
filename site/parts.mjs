// Blocks used on more than one page.
import { OFFERS, QUOTE, SITE, booking, founding, person } from "./config.mjs";
import { esc } from "./layout.mjs";

export const bookBtn = (label = "Book a free 30-minute call →", cls = "btn-primary", q = "") => `<a class="btn ${cls}" href="/book/${q}" data-ev="book_click">${label}</a>`;

export const waBtn = (cls = "btn-ghost") => booking.whatsapp ? `<a class="btn ${cls}" href="/whatsapp" rel="nofollow" data-ev="whatsapp_click">Message us on WhatsApp</a>` : "";

export const checkForm = (id, { value = "", label = "Your website address", button = "Check my site, free", mode = "" } = {}) => `<form class="check-form" action="/lab/" method="get">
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
    <svg viewBox="0 0 40 80" aria-hidden="true"><rect x="15" y="1" width="10" height="7" fill="#13211B"/><path d="M14 8h12v9c6 4 8 10 8 18v36a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V35c0-8 2-14 8-18z" fill="#C9A244"/><path d="M9 31h22v13H9z" fill="#F8F9F5"/></svg>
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
