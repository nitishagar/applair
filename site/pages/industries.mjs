import { OFFERS, SITE } from "../config.mjs";
import { bookBtn, checkForm, pourSteps, orgRef } from "../parts.mjs";
import { crumbs, crumbsLd } from "../layout.mjs";

const offer = (slug) => OFFERS.find((o) => o.slug === slug);

function make({ slug, name, title, desc, h1, lede, problems, offerSlug, start, proofH, proof, sample, sampleName, checkMode = "", extra = "" }) {
  const path = `/for/${slug}/`;
  const trail = [["Home", "/"], [name, null]];
  const o = offer(offerSlug);
  return {
    path, md: true, title, description: desc,
    jsonld: [
      { "@type": "Service", name: `${o.name}: ${name.toLowerCase()}`, description: desc, url: SITE + path, provider: orgRef, audience: { "@type": "BusinessAudience", name: name.replace(/^For /, "") } },
      crumbsLd(trail, path),
    ],
    body: `
<main class="doc">
${crumbs(trail)}
  <h1>${h1}</h1>
  <p class="lede">${lede}</p>
  <div class="check-box">
      ${checkForm("industry-url", { label: "Check your website, free", button: "Check my site", mode: checkMode })}
    ${sample ? `<p>No site yet, or just curious? <a href="/lab/?url=${encodeURIComponent(sample)}#site-check">See the check on ${sampleName}</a>.</p>` : ""}
  </div>
  <h2>Three problems we see most</h2>
  <ol class="problems">
${problems.map(([h, p]) => `    <li><h3>${h}</h3><p>${p}</p></li>`).join("\n")}
  </ol>
  <h2>${proofH}</h2>
  ${proof}
${extra}
  <h2>How to start</h2>
  <p>${start} See <a href="/services/${o.slug}/">what's included in ${o.name}</a>.</p>
  <div class="work-cta">
    ${bookBtn()}
  </div>
</main>`,
  };
}


const consultingPage = {
  path: "/consulting/", md: true, name: "Consulting",
  title: "Consulting for Shopify and WooCommerce shops | AppLair",
  description: "We find what's wrong with your online shop, help you decide what to fix first, and build the fix. Shopify and WooCommerce consulting for shops, and for agencies too.",
  jsonld: [
    {
      "@type": "Service",
      name: "Shopify and WooCommerce consulting",
      description: "Consulting and development for online shops: pricing rules, checkout fixes, unit prices, discount history and accessibility.",
      url: SITE + "/consulting/",
      provider: orgRef,
      audience: { "@type": "BusinessAudience", name: "Online shops and agencies" },
    },
    crumbsLd([["Home", "/"], ["Consulting", null]], "/consulting/"),
  ],
  body: `
<main class="agencies">
<section class="hero">
  <div class="wrap hero-inner">
    <div class="hero-head">
      <div>
        <h1>Consulting for online shops.</h1>
      </div>
      <div class="hero-side">
        <p class="lead">We find what's wrong with your shop, help you decide what to fix first, and build the fix.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/check/">Check your shop, free</a>
          <a class="btn btn-ghost" href="/book/">Book a free 30-minute call</a>
        </div>
      </div>
    </div>
    ${pourSteps()}
  </div>
</section>

<section class="a-band is-blush"><div class="a-row">
  <h2>What we fix.</h2>
  <ul class="a-list">
    <li>Checkout problems and unit prices</li>
    <li>Sale labels that match the 30-day history</li>
    <li>Apps installed, configured and handed over</li>
    <li>Accessibility, one template at a time</li>
  </ul>
</div></section>

<section class="a-band is-white"><div class="a-row">
  <h2>How it works.</h2>
  <div>
    <ol class="a-list">
      <li>A free call about your shop</li>
      <li>A quote you agree first</li>
      <li>One task at a time, with written updates</li>
    </ol>
    <p>You talk to the people who do the work. Emergency cover is not included.</p>
    <p><a href="/about/">Meet the two of us</a></p>
  </div>
</div></section>

<section class="a-band is-plum"><div class="a-row">
  <h2>We work with agencies too.</h2>
  <div>
    <p>If a client's shop needs Shopify or WooCommerce work, bring us in. We agree the work with you, and we do not contact your client unless you ask.</p>
    <p>We are a two-person team in India, with no account manager in between.</p>
  </div>
</div></section>

<section class="a-band"><div class="a-row">
  <h2>Start with your shop.</h2>
  <div>
    <p>Paste the address. The free EU shop check answers <strong>found</strong>, <strong>not found</strong> or <strong>could not tell</strong>. If it can't read a page, it says so.</p>
    ${checkForm("consulting-url", { label: "Shop address", button: "Check it", mode: "shop", action: "/check/" })}
    <p>${bookBtn()}</p>
  </div>
</div></section>
</main>`,
};

export default [consultingPage, ...([
  make({
    slug: "clinics", name: "For clinics", offerSlug: "ai-ready-websites",
    title: "Websites for doctors and clinics, in English and Hindi | AppLair",
    desc: "Clinic websites that patients can read in English or Hindi, with WhatsApp booking for each location. See two live clinic sites and check yours free.",
    h1: "Clinic websites that patients can read, find and book from",
    lede: "When someone searches for a doctor nearby, they want to know three things: can this doctor treat my problem, where and when can I see them, and how do I book. We build sites that answer those first.",
    problems: [
      ["Patients can't find you on Google", "A clinic site can look fine and still be hidden. We've seen a single leftover setting tell Google not to list a whole website. Our free check looks for exactly that."],
      ["The site doesn't speak the patient's language", "Many patients, or the family members searching for them, are more comfortable in Hindi. A proper Hindi page helps them, and it can show up in Hindi searches too."],
      ["Booking takes too many steps", "If you sit at two hospitals, patients need to know which days and which number. One WhatsApp button for each location, with the message already filled in, saves your front desk a lot of calls."],
    ],
    proofH: "Two clinics already using our work",
    proof: `<div class="cards two">
    <article class="card"><h3><a href="/work/uro-care/">Uro-Care</a></h3><p>A urology practice in Ghaziabad and Noida. 13 pages (8 English, 5 Hindi), with WhatsApp booking for each clinic.</p><p><a class="more" href="https://uro-care.com/">Visit the live site →</a></p></article>
    <article class="card"><h3><a href="/work/sk-health/">SK Health</a></h3><p>A family clinic in Ghaziabad. Two doctors, one page, one tap between English and Hindi.</p><p><a class="more" href="https://skhealth.co.in/">Visit the live site →</a></p></article>
  </div>`,
    sample: "uro-care.com", sampleName: "a urologist's site",
    extra: `
  <section class="hindi" lang="hi">
    <h2>हिंदी में</h2>
    <p>हम डॉक्टरों और क्लीनिकों के लिए वेबसाइट बनाते हैं। आपके मरीज़ हिंदी या अंग्रेज़ी में पढ़ सकते हैं कि आप किन बीमारियों का इलाज करते हैं, आप कब और कहाँ बैठते हैं, और सीधे WhatsApp पर अपॉइंटमेंट ले सकते हैं।</p>
    <p>अपनी वेबसाइट की जाँच मुफ़्त में करें, या हमसे 30 मिनट की मुफ़्त बातचीत का समय लें। काम शुरू होने से पहले हम आपको कोटेशन देते हैं।</p>
    <p><a class="btn btn-ghost" href="/book/" data-ev="book_click">मुफ़्त बातचीत का समय लें</a></p>
  </section>
  <h2>What we leave to you</h2>
  <p>You approve every medical statement before it goes live. We don't write claims about cures or results, and we don't publish patient details or photos.</p>`,
    start: `If you already have a site, start with a tune-up. We fix what's hiding you or losing patients. If you need a new one, it usually takes one to two weeks. Contact us for a quote. You agree the quote before we start.`,
  }),
  make({
    slug: "shopify-brands", name: "For Shopify brands", offerSlug: "data-platforms",
    title: "For Shopify brands selling in the EU and US | AppLair",
    desc: "Sale prices and unit prices that follow EU and US rules, and one honest view of sales across channels. From the makers of PriceAnchor and DualUnit.",
    h1: "Sell in the EU and US without price-label worries",
    lede: "We've built two Shopify apps for the pricing rules that trip up growing brands. We know where the theme, the discount and the law meet, and we can fix it in your store.",
    problems: [
      ["Your \"was\" price can't be backed up", "In the EU, a discount has to be shown against the lowest price of the 30 days before it. If you don't keep that history, you can't prove the sale was real."],
      ["Unit prices are missing or wrong", "Food, drinks and cosmetics often need a price per litre, kilo or ounce. Typed in by hand, it goes wrong the first time you run a sale."],
      ["Each channel tells a different story", "Shopify, Amazon and Instagram each have their own report. Added up by hand, returns and duplicate orders slip through."],
    ],
    proofH: "We built the tools for this",
    proof: `<div class="cards two">
    <article class="card"><h3><a href="/work/priceanchor/">PriceAnchor</a></h3><p>Tracks the lowest price of the 30 days before a sale and exports the history as evidence.</p><p><a class="more" href="https://priceanchor.applair.in/">See the live demo →</a></p></article>
    <article class="card"><h3><a href="/work/dualunit/">DualUnit</a></h3><p>Works out EU and US unit prices from one quantity, so they stay right during a sale.</p><p><a class="more" href="https://dualunit.applair.in/">See the live demo →</a></p></article>
  </div>
  <p class="dim">We build software. We don't give legal advice, so please check the rules for your products with a lawyer.</p>`,
    sample: "dualunit.applair.in", sampleName: "one of our own product sites",
    start: `Start with a data health check and one dashboard. Contact us for a quote. If it's the storefront that needs work, see <a href="/services/shopify-app-development/">Shopify app development</a>.`,
  }),
  make({
    slug: "woocommerce-india", name: "For WooCommerce stores in India", offerSlug: "ai-ready-websites",
    title: "For WooCommerce stores in India: fewer COD returns | AppLair",
    desc: "Control cash on delivery by pincode, cart value and customer history. From the makers of COD Rulebook, a free WooCommerce plugin.",
    h1: "Keep cash on delivery, lose fewer orders to it",
    lede: "Cash on delivery brings in buyers who won't pay online. It also brings refused parcels. The answer is rules about who gets offered it, and where.",
    problems: [
      ["COD is offered to everyone", "Some pincodes, order sizes and repeat refusers cost more than they earn. You can hide COD for those and keep it for everyone else."],
      ["The COD fee surprises people", "A fee that appears late makes buyers leave. Show it clearly at checkout, and let it differ by zone."],
      ["Checkout is slow on a phone", "Every extra plugin adds weight. Most of your buyers are on mobile data, and a slow checkout loses them."],
    ],
    proofH: "We built COD Rulebook",
    proof: `<p><a href="/work/cod-rulebook/">COD Rulebook</a> is our free WooCommerce plugin. It adds COD fees, hides COD by pincode, cart or customer history, and works with both the classic and the new block checkout. Every decision is noted on the order, so your team can see why COD was or wasn't offered.</p>
  <p><a href="https://codrulebook.applair.in/">Product site</a> · <a href="https://github.com/nitishagar/cod-rulebook">Source code on GitHub</a></p>`,
    sample: "codrulebook.applair.in", sampleName: "our plugin's site",
    start: `The plugin is free. If you'd like the rules set up for you along with a faster checkout, start with a site tune-up. Contact us for a quote.`,
  }),
])];
