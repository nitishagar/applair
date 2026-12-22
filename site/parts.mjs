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
 * A price-history line and its markers, computed from the values so a label
 * can never point at a point that is not the lowest. Lower prices sit lower
 * on the chart. Coordinates are rounded to one decimal for stable markup.
 */
export function sparkline(values, { left = 24, right = 404, top = 20, bottom = 150 } = {}) {
  if (!Array.isArray(values) || values.length < 2) throw new Error("sparkline needs at least two values");
  const min = Math.min(...values);
  const max = Math.max(...values);
  const round = (n) => Math.round(n * 10) / 10;
  const pts = values.map((v, i) => [
    round(left + ((right - left) * i) / (values.length - 1)),
    round(bottom - (max === min ? 0.5 : (v - min) / (max - min)) * (bottom - top)),
  ]);
  const lowIndex = values.indexOf(min);
  return {
    points: pts.map((p) => p.join(",")).join(" "),
    pts,
    low: { index: lowIndex, value: min, x: pts[lowIndex][0], y: pts[lowIndex][1] },
    today: { index: values.length - 1, value: values[values.length - 1], x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] },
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
