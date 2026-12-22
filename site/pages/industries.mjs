import { OFFERS, SITE } from "../config.mjs";
import { bookBtn, checkForm, orgRef } from "../parts.mjs";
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

export default [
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
    <article class="card"><img src="/assets/work/uro-care-hero.webp" alt="" width="960" height="600" loading="lazy"><h3><a href="/work/uro-care/">Uro-Care</a></h3><p>A urology practice in Ghaziabad and Noida. 13 pages (8 English, 5 Hindi), with WhatsApp booking for each clinic.</p><p><a class="more" href="https://uro-care.com/">Visit the live site →</a></p></article>
    <article class="card"><img src="/assets/work/sk-health-hero.webp" alt="" width="960" height="600" loading="lazy"><h3><a href="/work/sk-health/">SK Health</a></h3><p>A family clinic in Ghaziabad. Two doctors, one page, one tap between English and Hindi.</p><p><a class="more" href="https://skhealth.co.in/">Visit the live site →</a></p></article>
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
      ["Your \"was\" price can't be backed up", "In the EU, a discount has to be shown against the lowest price of the last 30 days. If you don't keep that history, you can't prove the sale was real."],
      ["Unit prices are missing or wrong", "Food, drinks and cosmetics often need a price per litre, kilo or ounce. Typed in by hand, it goes wrong the first time you run a sale."],
      ["Each channel tells a different story", "Shopify, Amazon and Instagram each have their own report. Added up by hand, returns and duplicate orders slip through."],
    ],
    proofH: "We built the tools for this",
    proof: `<div class="cards two">
    <article class="card"><h3><a href="/work/priceanchor/">PriceAnchor</a></h3><p>Tracks the lowest price of the last 30 days and exports the history as evidence.</p><p><a class="more" href="https://priceanchor.applair.in/">See the live demo →</a></p></article>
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
  make({
    slug: "agencies", name: "For agencies", offerSlug: "business-applications", checkMode: "shop",
    title: "EU shop checks and white-label build hours for agencies | AppLair",
    desc: "Run the free EU shop check on a client's store, hand over the three-valued result, and book white-label hours when the fixes need building.",
    h1: "An EU shop check you can hand to a client",
    lede: "A client's store sells into the EU and nobody on the team can say whether the withdrawal route, the discount label or the returns page holds up. The check reads the public pages and gives each duty one of three answers: found, not found, or could not tell. The last one matters: a page hidden behind JavaScript or a bot wall is never reported as a clean pass.",
    problems: [
      ["A clean-looking report that is really a guess", "Most scanners turn a page they could not read into a pass. Here an unreadable page, an unsupported language or an injected link gives could not tell, and the reason is written next to it."],
      ["The client wants the fix, not a list", "After the check you can book white-label build hours and we do the work under your name. You keep the client relationship; we keep the hours clear."],
      ["Every claim needs its page", "Each result names the URL it was seen on and quotes what was found, so you can forward it without rewriting it. It is an observation, not legal advice."],
    ],
    proofH: "What the check looks at",
    proof: `<ul class="problems">
    <li><h3>Withdrawal function</h3><p>Is there a link or button to withdraw, and does the wording match the page's language? Order status, the account area and the confirmation email are named as not checked.</p></li>
    <li><h3>Prior price</h3><p>Is a crossed-out price shown next to the lowest price of the last 30 days?</p></li>
    <li><h3>Returns and withdrawal page</h3><p>Is there a returns link, and does it answer?</p></li>
    <li><h3>Accessibility signals</h3><p>Counts of images without alt, unlabelled fields, links without a name and a missing lang. Never a verdict on the European Accessibility Act.</p></li>
  </ul>`,
    sample: "", sampleName: "",
    extra: `
  <h2>Run it now</h2>
  <p><a href="/lab/?mode=shop#site-check">Open the EU shop check</a> and paste a client's store address. It is free, needs no sign-up, and the result can be saved as a link that expires after 30 days.</p>`,
    start: `Run the check on one store first. If the fixes are more than you want to take on, book white-label hours and we build them under your name. Contact us for a quote.`,
  }),
];
