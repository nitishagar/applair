import { OFFERS, SITE } from "../config.mjs";
import { bookBtn, checkForm, capacityCard, orgRef } from "../parts.mjs";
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


const agenciesPage = {
  path: "/for/agencies/", md: true, name: "For agencies",
  title: "White-label Shopify and WooCommerce hours for agencies | AppLair",
  description: "White-label Shopify and WooCommerce development hours under your agency's name. 8 hours a month, one task at a time, a paid trial task first. Run the free EU shop check on a client's store.",
  jsonld: [
    {
      "@type": "Service",
      name: "White-label Shopify and WooCommerce development hours",
      description: "Shop development hours for agencies, delivered under the agency's name: pricing rules, checkout fixes, unit prices, discount history and accessibility.",
      url: SITE + "/for/agencies/",
      provider: orgRef,
      audience: { "@type": "BusinessAudience", name: "Agencies" },
    },
    crumbsLd([["Home", "/"], ["For agencies", null]], "/for/agencies/"),
  ],
  body: `
<main class="agencies">
<section class="hero">
  <div class="wrap">
    <div class="hero-head">
      <div>
        <p class="eyebrow">For agencies</p>
        <h1>White-label Shopify and WooCommerce hours, under your name.</h1>
      </div>
      <div class="hero-side">
        <p class="lead">You keep the client and the relationship. We do the shop work in the background, one task at a time, and you decide what to pass on.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/lab/?mode=shop#site-check">Check a client's shop, free <span aria-hidden="true">→</span></a>
          <a class="btn" href="/book/">Book a free 30-minute call</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap agency-grid">
    <div class="agency-main">
      <h2>What 8 hours covers</h2>
      <p class="lead">Eight hours is a month of small, exact shop work. It is not a storefront rebuild, and we will tell you when a job is too big.</p>
      <div class="fits-grid">
        <div class="fits">
          <p class="mono fits-h fix">Fits in a month</p>
          <ul>
            <li>A checkout fix plus unit prices on the products that need them</li>
            <li>A 30-day price-history audit and the sale labels corrected</li>
            <li>One app installed, configured and handed over in writing</li>
            <li>An accessibility pass on one template, with the fixes listed</li>
          </ul>
        </div>
        <div class="fits">
          <p class="mono fits-h flag">Does not fit</p>
          <ul>
            <li>A full storefront rebuild or a new theme</li>
            <li>Emergency cover or a same-day promise</li>
            <li>Legal advice or a compliance certificate</li>
            <li>Daily support across many clients</li>
          </ul>
        </div>
      </div>

      <h2>How it works</h2>
      <ol class="steps">
        <li><h3>A paid trial task first</h3><p>One small job, paid, so you see how we work and how we write it up before you commit to a month.</p></li>
        <li><h3>Then month to month</h3><p>Continue while there is work. Stop at the end of any month.</p></li>
        <li><h3>Paid in advance</h3><p>The month's hours are paid before the work starts.</p></li>
        <li><h3>Quoted first</h3><p>Contact us for a quote. No amounts are published, and no work starts before you agree the quote.</p></li>
      </ol>

      <h2>What your client sees</h2>
      <p>Nothing of us. Your name goes on the work and your address goes on the email. The client's site gets no badge from us. We do not contact your client unless you ask us to, and the scope is agreed with you in writing first.</p>

      <h2>Who does the work</h2>
      <p>One independent developer in India. There is no account manager and no bench: the person who reads your brief does the work and writes the update. You get the same person each month, working asynchronously around your time zone.</p>

      <h2>The free EU shop check</h2>
      <p>Paste a client's store address. The check reads public pages and answers <strong>found</strong>, <strong>not found</strong> or <strong>could not tell</strong>, and counts accessibility signals. The third answer matters: a page behind JavaScript or a bot wall is never reported as a clean pass. It is free, needs no sign-up, and the result is only stored if you save it.</p>
      ${checkForm("agency-url", { label: "Client's shop address", button: "Open the shop check", mode: "shop" })}
      <p class="small-note">You can also <a href="/lab/?mode=shop#site-check">open the EU shop check directly</a>.</p>

      <div class="check-example" data-example="check">
        <div class="ex-head"><span class="mono">Example result · your-shop.example</span><span class="ex-badge mono">Example</span></div>
        <div class="ex-grid">
          <div class="ex-item"><span class="ex-k">Withdrawal link or wording</span><span class="ex-v found">found</span><p>A withdrawal link is on the product page, in the page's language. The order status page and the confirmation email are named as not checked.</p></div>
          <div class="ex-item"><span class="ex-k">Prior price</span><span class="ex-v notfound">not found</span><p>A crossed-out price is shown, but no statement of the lowest price of the 30 days before the reduction was on the same page.</p></div>
          <div class="ex-item"><span class="ex-k">Returns and withdrawal page</span><span class="ex-v unknown">could not tell</span><p>The returns link answered with a challenge page, so the wording could not be read. It is not reported as a pass.</p></div>
          <div class="ex-item"><span class="ex-k">Accessibility signals</span><span class="ex-v">counted</span><p>A count of images without alt, unlabelled fields, links without a name and a missing lang. A count, not a verdict.</p></div>
        </div>
        <p class="ex-note mono">Made up for this page · not a client's shop</p>
      </div>
    </div>
    <aside class="agency-rail">
      ${capacityCard()}
      <div class="rail-card">
        <p class="mono rail-h">Start here</p>
        <p>Run the check on one store, then a paid trial task if the fixes need building.</p>
        <p><a href="/book/" data-ev="book_click">Book a free 30-minute call →</a></p>
      </div>
    </aside>
  </div>
</section>
</main>`,
};

export default [agenciesPage, ...([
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
