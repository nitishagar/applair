import { OFFERS, SITE, EMAIL, booking } from "../config.mjs";
import { bookBtn, waBtn, checkForm, offerCards, offerLd, foundingBanner, personSection, personLd } from "../parts.mjs";
import { esc } from "../layout.mjs";

const oss = [
  ["receipta", "https://github.com/nitishagar/receipta", "Signed, tamper-evident records of what an AI system was given and what it decided.", "agentic-workflows"],
  ["swapgate", "https://github.com/nitishagar/swapgate", "Tests a new AI model against your real traffic before you switch to it.", "ai-applications"],
  ["mcp-audit", "https://github.com/nitishagar/mcp-audit-platform", "Finds risky settings in AI agent configs. It powers the security scan in our Lab.", "agentic-workflows"],
  ["lumen", "https://github.com/nitishagar/lumen", "A website and SEO audit tool that runs on your own machine.", "ai-ready-websites"],
  ["SoberAI", "https://github.com/nitishagar/sober-ai", "Scores how well a website works for AI assistants.", "ai-ready-websites"],
];

const desc = "Fast websites, business apps and AI agents for clinics, shops and small teams. Try a live demo of each, then start with one small step.";

export default {
  path: "/", md: true, title: "AppLair | Websites, apps and AI agents for small businesses", description: desc,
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
<section class="hero hero-home">
  <div class="hero-inner">
    <h1>Websites, apps and AI agents for small businesses, <span class="grad">with a live demo of each.</span></h1>
    <p class="lead">See what's stopping people from finding your business online. Our free check takes a few seconds and gives you a plain list of what to fix first.</p>
      ${checkForm("home-url")}
    <div class="cta-row">
      ${bookBtn("Or book a free 30-minute call", "btn-ghost")}
      <a class="btn btn-ghost" href="/lab/">Try all six demos</a>
    </div>
    <ul class="proof-strip" aria-label="Shipped work">
      <li><a href="#clinics"><strong>2</strong> clinic websites</a></li>
      <li><a href="#products"><strong>2</strong> Shopify apps</a></li>
      <li><a href="/work/cod-rulebook/"><strong>1</strong> WooCommerce plugin</a></li>
      <li><a href="#apps"><strong>3</strong> Android apps</a></li>
    </ul>
  </div>
</section>

<section id="work">
  <div class="section-inner">
    <div class="section-head" id="clinics">
      <h2>Clinics in Ghaziabad and Noida use our websites</h2>
      <p>Patients can read about treatments in English or Hindi, see where each doctor sits, and book on WhatsApp.</p>
    </div>
    <div class="case-grid">
      <article class="case">
        <a class="case-shot" href="/work/uro-care/" tabindex="-1" aria-hidden="true"><img src="/assets/work/uro-care-hero.webp" alt="" width="960" height="600" loading="lazy"></a>
        <h3><a href="/work/uro-care/">Uro-Care</a></h3>
        <p class="app-tag">Urology practice</p>
        <p>Treatment pages patients can understand, a WhatsApp booking link for each clinic location, and text versions AI assistants can read.</p>
        <dl class="facts">
          <div><dt>Pages</dt><dd>13 pages (8 English, 5 Hindi)</dd></div>
          <div><dt>Lighthouse test, mobile</dt><dd>Accessibility 100/100, SEO 100/100</dd></div>
        </dl>
        <p class="measured">Lighthouse test run on mobile on 19 December 2026.</p>
        <p class="app-links"><a class="more" href="/work/uro-care/">Case study</a><a href="https://uro-care.com/">Live site</a></p>
      </article>
      <article class="case">
        <a class="case-shot" href="/work/sk-health/" tabindex="-1" aria-hidden="true"><img src="/assets/work/sk-health-hero.webp" alt="" width="960" height="600" loading="lazy"></a>
        <h3><a href="/work/sk-health/">SK Health</a></h3>
        <p class="app-tag">Family clinic</p>
        <p>One page for a clinic with two doctors. Patients pick the right doctor, see the hours, and call or message that doctor directly.</p>
        <dl class="facts">
          <div><dt>Languages</dt><dd>English and Hindi, one tap to switch</dd></div>
          <div><dt>Lighthouse test, mobile</dt><dd>Accessibility 98/100, SEO 100/100</dd></div>
          <div><dt>Booking</dt><dd>Phone and WhatsApp for each doctor</dd></div>
          <div><dt>Answers up front</dt><dd>Hours, walk-ins, conditions treated, directions</dd></div>
        </dl>
        <p class="measured">Lighthouse test run on mobile on 19 December 2026.</p>
        <p class="app-links"><a class="more" href="/work/sk-health/">Case study</a><a href="https://skhealth.co.in/">Live site</a></p>
      </article>
    </div>
    <p class="after-grid">Run a clinic? <a href="/for/clinics/">See what we'd do for yours</a>.</p>

    <h3 class="sub-h" id="products">Products for online shops</h3>
    <div class="work-grid">
      <article class="app-card">
        <h4><a href="/work/dualunit/">DualUnit</a></h4>
        <p class="app-tag">Shopify app</p>
        <p>Shows the price per kilo, litre or ounce that EU and US shelf-price rules ask for, worked out from one quantity.</p>
        <p class="app-links"><a class="more" href="/work/dualunit/">Case study</a><a href="https://dualunit.applair.in/">Live demo</a></p>
      </article>
      <article class="app-card">
        <h4><a href="/work/priceanchor/">PriceAnchor</a></h4>
        <p class="app-tag">Shopify app</p>
        <p>Tracks the lowest price of the last 30 days, so a sale price shown in the EU can be backed up.</p>
        <p class="app-links"><a class="more" href="/work/priceanchor/">Case study</a><a href="https://priceanchor.applair.in/">Live demo</a></p>
      </article>
      <article class="app-card">
        <h4><a href="/work/cod-rulebook/">COD Rulebook</a></h4>
        <p class="app-tag">WooCommerce plugin, free</p>
        <p>Adds cash-on-delivery fees and hides the option by pincode, cart or customer history.</p>
        <p class="app-links"><a class="more" href="/work/cod-rulebook/">Case study</a><a href="https://codrulebook.applair.in/">Product site</a></p>
      </article>
    </div>

    <h3 class="sub-h" id="apps">Android apps</h3>
    <ul class="app-row">
${[["cape", "/apps/cape/", "cape", "Nicotine taper tracker, 18+"], ["pdu", "/apps/pdutoolkit/", "Rack Power Toolkit", "Power calculators for data centres"], ["tabata", "/apps/tabata/", "Tabata Timer", "Interval timer without ads"]].map(([img, href, name, tag]) => `      <li><a href="${href}"><picture><source type="image/webp" srcset="/assets/apps/${img}-icon.webp"><img class="app-icon" src="/assets/apps/${img}-icon.png" alt="" width="56" height="56" loading="lazy"></picture><span><strong>${name}</strong><br>${tag}</span></a></li>`).join("\n")}
    </ul>
  </div>
</section>

<section id="offers">
  <div class="section-inner">
    <div class="section-head">
      <h2>Five things we build</h2>
      <p>Each one starts with a small step. We agree a quote before we begin. You see a working result before you decide on the rest.</p>
    </div>
    ${offerCards()}
  </div>
</section>

<section id="approach">
  <div class="section-inner">
    <div class="section-head">
      <h2>How it starts</h2>
    </div>
    <ol class="steps">
      <li><h3>Try it</h3><p>Run the website check or any demo in the <a href="/lab/">Lab</a>. No sign-up.</p></li>
      <li><h3>Talk for 30 minutes</h3><p>Free. You describe the problem. We tell you what we'd build and whether it's worth doing at all. If it is, you get a quote.</p></li>
      <li><h3>Take one small step</h3><p>You agree the quote before work starts. You get something that works, and then you decide about the rest.</p></li>
    </ol>
  </div>
</section>
${personSection()}
<section id="open-source">
  <div class="section-inner">
    <div class="section-head">
      <h2>Open source we built</h2>
      <p>The code is public, so your developer can judge it before you hire us.</p>
    </div>
    <ul class="oss">
${oss.map(([n, u, d, s]) => `      <li><a href="${u}"><strong>${n}</strong></a><span>${d}</span><a class="oss-offer" href="/services/${s}/">${OFFERS.find((o) => o.slug === s).name}</a></li>`).join("\n")}
    </ul>
  </div>
</section>

<section id="services">
  <div class="section-inner">
    <div class="section-head"><h2>Looking for a specific platform?</h2></div>
    <ul class="link-row">
      <li><a href="/services/website-development/">Website development</a></li>
      <li><a href="/services/mobile-app-development/">Mobile app development</a></li>
      <li><a href="/services/shopify-app-development/">Shopify app development</a></li>
      <li><a href="/services/woocommerce-development/">WooCommerce and WordPress</a></li>
    </ul>
  </div>
</section>

<section id="contact" class="closing">
  <div class="section-inner">
    <h2>Tell us what's not working</h2>
    <p>Thirty minutes, free. If a smaller fix or an off-the-shelf tool would do, we'll say so.</p>
    <div class="cta-row">
      ${bookBtn()}
      ${waBtn()}
      <a class="btn btn-ghost" href="mailto:${EMAIL}">${EMAIL}</a>
    </div>
    ${booking.replyPromise ? `<p>${esc(booking.replyPromise)}</p>` : ""}
  </div>
</section>
</main>`,
};
