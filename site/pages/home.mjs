import { OFFERS, SITE, EMAIL, booking } from "../config.mjs";
import { bookBtn, waBtn, checkForm, offerLd, foundingBanner, personSection, personLd, sparkline, firstStep } from "../parts.mjs";
import { esc } from "../layout.mjs";

const desc = "Shopify and WooCommerce development for shops and UK agencies. Unit prices, discount history and accessibility checks, from the studio behind DualUnit, PriceAnchor and COD Rulebook.";

// Price history for the PriceAnchor figure. Lower prices sit lower on the
// chart, and the marked low is computed from these values, never hand-placed.
const priceSeries = [13.4, 13.2, 13.5, 12.9, 13.1, 12.8, 13.0, 12.6, 12.7, 12.4, 12.5, 12.2, 12.35, 12.1, 12.3, 11.95, 12.2, 11.9, 12.05, 12.15, 12.0, 12.25, 12.1, 12.3, 12.2, 12.35, 12.15, 12.4, 12.3, 12.5];
const chart = sparkline(priceSeries);

const row = (label, before, after, pin) => `                  <div class="row">
                    <span class="rlabel">${label}</span>
                    <span class="rval">
                      <span class="v-before">${before}</span><span class="v-arrow">→</span><span class="v-after">${after}</span>
                    </span>
                    <span class="pin" data-d="${pin}"><span class="n">${pin}</span><span class="ok">✓</span></span>
                  </div>`;

export default {
  path: "/", md: true, title: "AppLair | Shop work for shops and agencies", description: desc,
  js: ["/assets/inspect.js"],
  jsonld: [
    {
      "@type": "ProfessionalService", "@id": SITE + "/#org", name: "AppLair", url: SITE + "/", email: "hello@applair.in",
      logo: SITE + "/apple-touch-icon.png", image: SITE + "/assets/og-image.png", description: desc,
      makesOffer: OFFERS.map(offerLd),
      sameAs: ["https://dualunit.applair.in/", "https://priceanchor.applair.in/", "https://codrulebook.applair.in/", "https://github.com/nitishagar/cod-rulebook"],
    },
    { "@type": "WebSite", "@id": SITE + "/#site", name: "AppLair", url: SITE + "/", publisher: { "@id": SITE + "/#org" } },
    ...personLd(),
  ],
  body: `
<main>
${foundingBanner()}
<section class="hero">
  <div class="wrap">
    <div class="hero-head">
      <div>
        <p class="eyebrow">Shopify &amp; WooCommerce · agencies and shops</p>
        <h1>Shop work, with the evidence attached.</h1>
      </div>
      <div class="hero-side">
        <p class="lead">White-label development hours for UK agencies, from the studio that builds DualUnit, PriceAnchor and COD Rulebook. One task at a time, async, with the checks written down.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/lab/?mode=shop#site-check">Check one shop, free <span aria-hidden="true">→</span></a>
          <a class="btn btn-text" href="#tools">See the tools <span aria-hidden="true">→</span></a>
        </div>
        <p class="small-note">Running the shop yourself? We work directly too. <a href="#services">Five general services</a>.</p>
      </div>
    </div>

    <figure class="inspect" id="inspection">
      <div class="inspect-top">
        <span class="tag"><span class="dot" aria-hidden="true"></span> Inspection 01 · example shop · storefront pass</span>
        <div class="controls" hidden>
          <div class="seg" role="group" aria-label="Inspection view">
            <button type="button" data-state="before" aria-pressed="false">Before</button>
            <button type="button" class="primary" data-state="inspect" aria-pressed="true">Inspect</button>
            <button type="button" data-state="after" aria-pressed="false">After</button>
          </div>
        </div>
      </div>

      <div class="stage">
        <div class="browser" aria-hidden="true">
          <div class="chrome">
            <span class="dots"><b></b><b></b><b></b></span>
            <span class="addr">your-shop.example/products/cold-pressed-oil</span>
            <span class="ex">Example</span>
          </div>
          <!-- example-shop:start -->
          <div class="shop" data-example="shop">
            <div class="shop-head">
              <span class="shop-name">Your Shop</span>
              <span class="shop-nav"><span>Shop</span><span>Journal</span><span>Stockists</span><span>Contact</span></span>
              <span class="shop-bag">BAG · 0</span>
            </div>
            <div class="product">
              <div class="gallery">
                <div class="shot">
                  <svg viewBox="0 0 60 120" role="presentation">
                    <rect x="23" y="2" width="14" height="11" rx="1.5" fill="#13211B"/>
                    <path d="M21 13h18v15c10 6 14 16 14 30v47a8 8 0 0 1-8 8H15a8 8 0 0 1-8-8V58c0-14 4-24 14-30z" fill="#C9A244"/>
                    <path d="M17 48c8 4 18 4 26 0v21c-8 4-18 4-26 0z" fill="#F8F9F5"/>
                    <rect x="22" y="53" width="16" height="2" fill="#13211B" opacity=".55"/>
                    <rect x="22" y="58" width="11" height="2" fill="#13211B" opacity=".35"/>
                    <rect x="22" y="63" width="14" height="1" fill="#13211B" opacity=".25"/>
                  </svg>
                  <span class="vol">500 ml</span>
                </div>
                <div class="thumbs"><span></span><span></span><span></span></div>
              </div>
              <div class="details">
                <p class="crumb">Shop / Oils / Cold-pressed</p>
                <h2 class="ptitle">Cold-pressed rapeseed oil</h2>
                <p class="psub">500 ml · glass bottle</p>
                <div class="pricerow">
                  <span class="amount">€12.50</span>
                  <span class="badge">Sale</span>
                  <span class="blanknote">example price</span>
                </div>
${row("Unit price", "missing", "€2.50 / 100 ml", 1)}
${row("30-day lowest", "not shown", "€11.90", 2)}
                <div class="buyrow">
                  <span class="buybtn">
                    <span class="ico"></span>
                    <span class="rval"><span class="v-before">no label</span><span class="v-arrow">→</span><span class="v-after blabel">Add to basket</span></span>
                  </span>
                  <span class="pin" data-d="3"><span class="n">3</span><span class="ok">✓</span></span>
                </div>
                <div class="row focus">
                  <span class="rlabel c-text">Delivery and returns</span>
                  <span class="focus-box fb"></span>
                  <span class="v-arrow focus-arrow">→</span>
                  <span class="focus-box fa"></span>
                  <span class="pin" data-d="4"><span class="n">4</span><span class="ok">✓</span></span>
                </div>
              </div>
            </div>
            <div class="scan"></div>
          </div>
          <!-- example-shop:end -->
        </div>

        <div class="findings">
          <div class="fh"><span>Findings</span><span>4 checked</span></div>
          <ol>
            <li><span class="n">1</span><div><strong>Unit price is missing</strong><p><span class="b">Before</span> no price per 100 ml. <span class="a">After</span> shown beside the total.</p><span class="tool">DualUnit</span></div></li>
            <li><span class="n">2</span><div><strong>The sale has no 30-day reference</strong><p><span class="b">Before</span> no prior low. <span class="a">After</span> the lowest of the last 30 days is shown.</p><span class="tool">PriceAnchor</span></div></li>
            <li><span class="n">3</span><div><strong>The button has no label</strong><p><span class="b">Before</span> an icon only. <span class="a">After</span> "Add to basket", for everyone.</p><span class="tool">Site work</span></div></li>
            <li><span class="n">4</span><div><strong>The focus ring is too faint</strong><p><span class="b">Before</span> almost invisible. <span class="a">After</span> a clear ring on keyboard focus.</p><span class="tool">Site work</span></div></li>
          </ol>
        </div>
      </div>
      <figcaption class="inspect-cap">A made-up example shop, drawn to show the checks. Not a client's site; the EUR prices are fictional examples. With motion on, press <strong>Inspect</strong>; without JavaScript or with reduced motion, the before and after states are both shown.</figcaption>
    </figure>
  </div>
</section>

<div class="strip">
  <div class="wrap">
    <span class="lbl">Shipped for shops</span>
    <span><strong>DualUnit</strong> · Shopify app</span>
    <span><strong>PriceAnchor</strong> · Shopify app</span>
    <span><strong>COD Rulebook</strong> · WooCommerce plugin</span>
    <span><strong>2</strong> clinic websites</span>
  </div>
</div>

<section class="block" id="tools">
  <div class="wrap">
    <div class="sec-head">
      <h2>Three shop tools, three exact jobs.</h2>
      <p class="side">All three are live at their own sites: two Shopify apps and one free WooCommerce plugin.</p>
    </div>

    <article class="tool-block">
      <div class="tool-vis">
        <div class="dual">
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
        <p class="vis-cap">One stored quantity, the shelf labels the EU and US ask for, recomputed when the price changes. <span class="mono">PAngV §4</span></p>
      </div>
      <div class="tool-copy">
        <p class="tool-kicker">01 · Shopify app</p>
        <h3><a href="/work/dualunit/">DualUnit</a></h3>
        <p>EU Grundpreis and US per-ounce shelf prices from one quantity. It computes from the current price, so a sale stays right, and ships as a theme extension.</p>
        <div class="links"><a href="/work/dualunit/">Case study</a><a href="https://dualunit.applair.in/">Live demo</a></div>
      </div>
    </article>

    <article class="tool-block rev">
      <div class="tool-vis">
        <div class="chart-wrap">
          <svg class="price-chart" viewBox="0 0 420 190" role="img" aria-labelledby="price-chart-h" data-series="${priceSeries.join(",")}">
            <title id="price-chart-h">A 30-day price line. The lowest point is marked in red and today's sale price in green.</title>
            <g stroke="#D2D9D0" stroke-width="1">
              <line x1="24" y1="30" x2="404" y2="30"/><line x1="24" y1="70" x2="404" y2="70"/><line x1="24" y1="110" x2="404" y2="110"/><line x1="24" y1="150" x2="404" y2="150"/>
            </g>
            <line x1="24" y1="20" x2="24" y2="150" stroke="#BBC5BA"/>
            <line x1="24" y1="150" x2="404" y2="150" stroke="#BBC5BA"/>
            <polyline fill="none" stroke="#13211B" stroke-width="2" points="${chart.points}"/>
            <circle class="chart-low" cx="${chart.low.x}" cy="${chart.low.y}" r="5" fill="#B03250"/>
            <circle class="chart-today" cx="${chart.today.x}" cy="${chart.today.y}" r="4" fill="#0E6747"/>
          </svg>
          <div class="chart-axis"><span>Day 1</span><span>Day 30</span></div>
          <div class="chart-key"><span class="low">● lowest of 30 days</span><span class="today">● today's sale</span><span>price history · no amounts</span></div>
        </div>
        <div class="files"><span>evidence.csv</span><span>evidence.pdf</span><span>auto-clear when stale</span></div>
        <p class="vis-cap">The sale is measured against the low, and the history leaves as evidence you can keep.</p>
      </div>
      <div class="tool-copy">
        <p class="tool-kicker">02 · Shopify app</p>
        <h3><a href="/work/priceanchor/">PriceAnchor</a></h3>
        <p>EU 30-day lowest-price tracking (Omnibus Art 6a) and a US 90-day former-price guard with §17501-safe framing. It clears a stale sale and exports the history as CSV or PDF.</p>
        <div class="links"><a href="/work/priceanchor/">Case study</a><a href="https://priceanchor.applair.in/">Live demo</a></div>
      </div>
    </article>

    <div class="small-item">
      <span class="nm"><a href="/work/cod-rulebook/">COD Rulebook</a></span>
      <p>A free WooCommerce plugin for cash-on-delivery fees and hide-rules by cart, pincode or customer history. Blocks and classic checkout, HPOS-ready, per-order audit trail.</p>
      <span class="tagline">WooCommerce plugin · free<br>Source on GitHub</span>
    </div>
  </div>
</section>

<section class="agency" id="agency">
  <div class="wrap">
    <div>
      <p class="eyebrow"><a href="/for/agencies/">For agencies</a></p>
      <h2>White-label hours, one task at a time.</h2>
      <p class="lead">You keep the client. We do the shop work in the background: pricing rules, checkout fixes, unit prices, discount history, accessibility, the odd app. Async, written down, no surprises.</p>
      <p class="fine">We build software. We don't give legal advice or certify compliance, and we can't guarantee a sale will be lawful. We're happy to work alongside your client's lawyer. <a href="/for/agencies/">How the agency work runs →</a></p>
      ${checkForm("agency-url", { label: "Client's shop address", button: "Check it", mode: "shop" })}
      <p class="fine">The free check reads public pages only and answers <strong>found</strong>, <strong>not found</strong> or <strong>could not tell</strong> for each item. No login, no sign-up.</p>
    </div>
    <div>
      <div class="cap-card">
        <div class="cap-head"><span>Month 01 · white-label</span><span class="stamp">8 h</span></div>
        <div class="hourbar" aria-hidden="true">
          <span class="on"></span><span class="on"></span><span class="on"></span><span class="task"></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="cap-legend"><span>used 3 h</span><span>one task in progress</span><span>5 h left</span></div>
        <dl class="cap-rows">
          <div><dt>Capacity</dt><dd>8 hours a month</dd></div>
          <div><dt>Cadence</dt><dd>One task at a time</dd></div>
          <div><dt>First response</dt><dd>2 working days</dd></div>
          <div><dt>Mode</dt><dd>Async, written updates</dd></div>
          <div><dt>Emergency cover</dt><dd>Not included</dd></div>
          <div><dt>Term</dt><dd>Month to month</dd></div>
        </dl>
      </div>
    </div>
  </div>
</section>

<section class="block" id="work">
  <div class="wrap">
    <div class="sec-head" id="clinics">
      <h2>Further proof: two clinic sites.</h2>
      <p class="side">Live in Ghaziabad and Noida, tested on a phone. The work is the same: plain pages, real details, booking where people look for it.</p>
    </div>
    <div class="clinic-list">
      <article class="clinic">
        <div>
          <h3><a href="/work/uro-care/">Uro-Care</a></h3>
          <p class="kind">Urology practice · two locations</p>
        </div>
        <p>Treatment pages patients can understand, a WhatsApp booking link for each clinic, and text versions AI assistants can read.</p>
        <p class="scores">Pages: <strong>13 pages</strong> (8 English, 5 Hindi) · Lighthouse test, mobile · accessibility <strong>100</strong> · SEO <strong>100</strong>
          <span class="date">Test run 19 December 2026 · <a href="/work/uro-care/">Case study</a> · <a href="https://uro-care.com/">Live site</a></span>
        </p>
      </article>
      <article class="clinic">
        <div>
          <h3><a href="/work/sk-health/">SK Health</a></h3>
          <p class="kind">Family clinic · two doctors</p>
        </div>
        <p>One page that helps a patient pick the right doctor, see the hours, and call or message that doctor directly.</p>
        <p class="scores">Languages <strong>English / Hindi</strong>, one tap · Lighthouse test, mobile · accessibility <strong>98</strong> · SEO <strong>100</strong>
          <span class="date">Test run 19 December 2026 · <a href="/work/sk-health/">Case study</a> · <a href="https://skhealth.co.in/">Live site</a></span>
        </p>
      </article>
    </div>
    <p class="after-grid">Run a clinic? <a href="/for/clinics/">See what we'd do for yours</a>.</p>
  </div>
</section>

<section class="block" id="services">
  <div class="wrap">
    <div class="sec-head">
      <h2>Five general services.</h2>
      <p class="side">For shops, clinics and small teams. Each starts with one small step; we quote before work starts.</p>
    </div>
    <div class="services-compact" id="offers">
      <ol class="svc">
${OFFERS.map((o, i) => `        <li><a href="/services/${o.slug}/"><span class="no">${String(i + 1).padStart(2, "0")}</span><span class="nm">${o.name}</span><span class="tm">${o.time}</span><span class="fs">Start: ${firstStep(o)}</span></a></li>`).join("\n")}
      </ol>
    </div>
    <div class="sec-head spaced">
      <h2>Looking for a specific platform?</h2>
    </div>
    <ul class="link-row">
      <li><a href="/services/website-development/">Website development</a></li>
      <li><a href="/services/mobile-app-development/">Mobile app development</a></li>
      <li><a href="/services/shopify-app-development/">Shopify app development</a></li>
      <li><a href="/services/woocommerce-development/">WooCommerce and WordPress</a></li>
    </ul>
  </div>
</section>
${personSection()}
<section class="closing" id="contact">
  <div class="wrap">
    <div>
      <p class="next-label">Next step</p>
      <h2>Send us the shop that worries you.</h2>
      <p>Thirty minutes, free. Bring one client shop or your own. We'll look at it together and tell you what we'd fix first, or that you don't need us.</p>
    </div>
    <div>
      <div class="links">
        ${bookBtn("Book a free 30-minute call →", "btn-primary")}
        ${waBtn()}
        <a class="btn" href="/lab/">Try the demos</a>
      </div>
      <p class="mail"><a href="mailto:${EMAIL}">${EMAIL}</a></p>
      ${booking.replyPromise ? `<p class="mail">${esc(booking.replyPromise)}</p>` : ""}
    </div>
  </div>
</section>
</main>`,
};
