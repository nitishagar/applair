import { SITE, EMAIL, booking } from "../config.mjs";
import { bookBtn, waBtn, orgRef, personSection, personLd } from "../parts.mjs";
import { crumbs, crumbsLd, esc } from "../layout.mjs";

const doc = (p) => ({ md: true, ...p, jsonld: [...(p.jsonld || []), crumbsLd(p.trail, p.path)], body: `\n<main class="doc${p.big ? " is-big" : ""}">\n${crumbs(p.trail)}\n${p.html}\n</main>${p.after || ""}` });

const wa = waBtn();

export default [
  doc({
    big: true, path: "/about/", title: "Two people, no layers | About AppLair",
    description: "AppLair is Nitish Agarwal and Neha Agarwal, a two-person team in India. You talk to the people who do the work.",
    trail: [["Home", "/"], ["About", null]],
    jsonld: [{ "@type": "AboutPage", name: "About AppLair", url: SITE + "/about/", publisher: orgRef }, {
      "@type": "Organization", "@id": SITE + "/#org", name: "AppLair", url: SITE + "/",
      member: [{ "@type": "Person", name: "Nitish Agarwal" }, { "@type": "Person", name: "Neha Agarwal" }],
    }],
    html: `  <h1>Two people. No layers.</h1>
  <p class="lede">AppLair is Nitish Agarwal and Neha Agarwal, a two-person team in India. You talk to the people who do the work.</p>
  <div class="people">
    <article class="person">
      <h2>Nitish Agarwal</h2>
      <p><strong>Web and shops</strong>Nitish builds Shopify and WooCommerce features, AppLair's own shop apps and the tools on this site.</p>
    </article>
    <article class="person">
      <h2>Neha Agarwal</h2>
      <p><strong>Mobile apps</strong>Neha leads our mobile work and builds the apps for both iOS and Android.</p>
    </article>
  </div>
  <h2>How to reach us</h2>
  <p>Write to <a href="mailto:${EMAIL}">${EMAIL}</a>, or <a href="/book/" data-ev="book_click">book a free 30-minute call</a>. We read and answer our own mail.</p>`,
  }),
  doc({
    big: true, path: "/check/", title: "Check your shop, free | AppLair",
    description: "Run the free EU shop check on your store: withdrawal, prices, returns and accessibility signals, answered found, not found or could not tell.",
    ogImage: "/assets/share-check.png",
    css: ["/assets/lab.css"], js: ["/assets/turnstile.js", "/assets/lab.js"],
    trail: [["Home", "/"], ["Check a shop", null]],
    html: `  <h1>Check your shop.</h1>
  <p class="lede">Paste your store address. The check reads public pages and answers <strong>found</strong>, <strong>not found</strong> or <strong>could not tell</strong> for each EU shop item, and counts accessibility signals. Free, no sign-up.</p>
  <section class="lab-demo check-demo" id="site-check">
    <form class="lab-form" id="audit-form" autocomplete="off">
      <label for="audit-url">Shop address</label>
      <div class="lab-row">
        <input id="audit-url" name="url" type="text" inputmode="url" placeholder="your-shop.com" required maxlength="300">
        <button class="btn btn-primary" type="submit">Check it</button>
      </div>
      <select id="audit-mode" hidden><option value="shop" selected>An EU shop</option></select>
      <div class="ts-slot" data-turnstile="audit"></div>
    </form>
    <div class="lab-out" id="audit-out" aria-live="polite"></div>
    <div class="ts-slot" data-turnstile="report"></div>
    <div class="ts-slot" data-turnstile="lead"></div>
    <p class="lab-note">We don't store the result unless you press Save. The check reads public pages only: no login, no sign-up. Looking for the other demos? <a href="/lab/">Open the AI Lab</a>.</p>
  </section>`,
  }),
  doc({
    path: "/book/", title: "Book a free 30-minute call | AppLair", css: ["/assets/lab.css"], js: ["/assets/turnstile.js", "/assets/book.js"],
    description: "Thirty minutes, free. Tell us what's not working and leave with a clear next step and an honest view on whether you need us.",
    trail: [["Home", "/"], ["Book a call", null]], jsonld: [{ "@type": "ContactPage", name: "Book a free 30-minute call", url: SITE + "/book/", publisher: orgRef }, ...personLd()],
    html: `  <h1>Book a free 30-minute call</h1>
  <p class="lede">Tell us what's not working. You'll leave with a clear next step, whether or not you hire us. If you'd like us to do the work, we'll send a quote.</p>
${booking.url ? `  <div class="work-cta"><a class="btn btn-primary" href="${esc(booking.url)}" data-ev="book_click" id="book-tool">Pick a time →</a>${wa}</div>
  <p>Can't find a time that suits? Send us the details below instead.</p>` : ""}
  <form class="lab-form book-form" id="book-form">
    <label for="b-name">Your name</label>
    <input id="b-name" name="name" type="text" autocomplete="name" maxlength="100" required>
    <label for="b-email">Email</label>
    <input id="b-email" name="email" type="email" autocomplete="email" maxlength="200" required>
    <label for="b-site">Website, if you have one</label>
    <input id="b-site" name="website" type="text" inputmode="url" autocomplete="url" maxlength="300" placeholder="yourbusiness.com">
    <label for="b-note">What would you like to fix?</label>
    <textarea id="b-note" name="note" rows="4" maxlength="1000" required></textarea>
    <div id="book-consent" hidden><label class="check"><input type="checkbox" name="consent"> <span>You may reply to me about this request. Details are kept for 90 days. <a href="/privacy/website/">How we handle them</a>.</span></label></div>
    <div class="ts-slot" data-turnstile="lead"></div>
    <div class="lab-row">
      <button class="btn btn-primary" type="submit" id="book-submit">Write the email for me →</button>
      ${booking.url ? "" : wa}
    </div>
    <p class="lab-status" id="book-status" role="status"></p>
  </form>
  <p>Prefer to write it yourself? <a href="mailto:${EMAIL}?subject=Free%2030-minute%20call" data-ev="book_click">${EMAIL}</a>${booking.replyPromise ? `. ${esc(booking.replyPromise)}` : ""}</p>
  <h2>What happens on the call</h2>
  <ol>
    <li>You describe the problem and what it costs you in time, money or lost customers.</li>
    <li>We tell you what we'd do first and what could go wrong. Then we send a quote if you want one.</li>
    <li>If you don't need us, we say so and point you to something simpler.</li>
  </ol>
  <h2>Before you book</h2>
  <p>Running the free <a href="/lab/#site-check">website check</a> first gives us both something concrete to talk about. You can also look through the <a href="/#offers">five offers</a>.</p>`,
    after: personSection(),
  }),
  doc({
    path: "/trust/", title: "How we use AI safely with your data | AppLair",
    description: "Where your data lives, what AI may and may not do with it, who approves what, and how costs are capped. Each point links to a demo you can test.",
    trail: [["Home", "/"], ["Trust", null]],
    html: `  <h1>How we use AI safely with your data</h1>
  <p class="lede">People ask us the same things before they let AI near their business. Will it leak something? Will it make something up? Will it run up a bill? Here is how we handle each one, with a demo you can test where we have one.</p>
  <h2>Your data stays in your accounts</h2>
  <p>We build in hosting, database and AI accounts that belong to you. When the project ends, you remove our access and everything keeps running. You own the code we write for you.</p>
  <p>You can see the same habit in the Lab. The <a href="/lab/#data-demo">spreadsheet check</a> reads your file in your browser and never uploads it.</p>
  <h2>We don't train AI on your data</h2>
  <p>We never use your data to train a model. Before we pick an AI provider for your project, we show you its terms on training and storage, and you choose.</p>
  <h2>A person approves what matters</h2>
  <p>Anything that spends money, reaches a customer or can't be undone waits for a person. The <a href="/lab/#agent-demo">inbox agent</a> drafts the reply and then stops. Try the message about the $129 blender: the shop's limit is $50, so the agent won't offer a refund and passes it to the owner.</p>
  <h2>It shows its sources, or says it doesn't know</h2>
  <p><a href="/lab/#ask-demo">Our assistant</a> answers from our own pages and links to them. Ask it about something we've never written about and it will tell you it can't answer.</p>
  <h2>Every AI feature has tests</h2>
  <p>We write down questions with known answers and run them before each change. This site does the same: the assistant, the agent and the database guard are tested whenever we change the code. You can read those tests in <a href="https://github.com/nitishagar/applair/tree/main/test">our public repository</a>.</p>
  <h2>Costs have a ceiling</h2>
  <p>Each AI feature gets a daily limit. When the limit is reached, it switches to a simpler mode without AI. The Lab works this way, and <a href="/blog/ai-demos-on-a-free-plan/">we've written up how</a>.</p>
  <h2>What we don't claim</h2>
  <p>We hold no security certifications. AI can still be wrong, which is why the approval step and the tests exist. If your industry has its own rules, for example for patient records, tell us on the first call so we can plan for them or say it's not a job for us.</p>
  <div class="work-cta">
    ${bookBtn("Ask us about your case, free →")}
  </div>`,
  }),
  doc({
    path: "/work/sk-health/", title: "SK Health | Clinic website case study | AppLair",
    description: "A one-page website for a two-doctor family clinic in Ghaziabad, in English and Hindi, with phone and WhatsApp booking for each doctor.",
    trail: [["Home", "/"], ["Work", "/#work"], ["SK Health", null]],
    html: `  <h1>SK Health</h1>
  <p class="lede">A one-page website for a family clinic in Ghaziabad.</p>
  <div class="fact-grid">
    <div class="fact"><div class="k">Type</div><div class="v">Clinic website</div></div>
    <div class="fact"><div class="k">Languages</div><div class="v">English and Hindi</div></div>
    <div class="fact"><div class="k">Lighthouse test, mobile</div><div class="v">Accessibility 98/100, SEO 100/100</div></div>
  </div>
  <p class="measured">Lighthouse test run on the live home page on mobile on 19 December 2026.</p>
  
  <h2>The problem</h2>
  <p>Two doctors, different days and numbers. A patient needs the right one without calling twice.</p>
  <h2>What we built</h2>
  <ul>
    <li>One page, no page builder.</li>
    <li>A card per doctor: days, phone, WhatsApp.</li>
    <li>Hindi one tap away.</li>
    <li>Hours, walk-ins, directions.</li>
  </ul>
  <h2>How it grew</h2>
  <p>One doctor in October 2025, two in April 2026, Hindi in May 2026.</p>
  <div class="work-cta">
    <a class="btn btn-primary" href="https://skhealth.co.in/">Visit the live site →</a>
    <a class="btn btn-ghost" href="/for/clinics/">Websites for clinics</a>
    ${bookBtn("Book a free call", "btn-ghost")}
  </div>`,
  }),
  doc({
    path: "/work/uro-care/", title: "Uro-Care | Clinic website case study | AppLair",
    description: "A urologist's website with 13 pages (8 English, 5 Hindi), WhatsApp booking for each clinic and text versions AI assistants can read. Live at uro-care.com.",
    trail: [["Home", "/"], ["Work", "/#work"], ["Uro-Care", null]],
    html: `  <h1>Uro-Care</h1>
  <p class="lede">The website of a urologist who sees patients in Ghaziabad and Noida.</p>
  <div class="fact-grid">
    <div class="fact"><div class="k">Pages</div><div class="v">13 (8 English, 5 Hindi)</div></div>
    <div class="fact"><div class="k">Lighthouse test, mobile</div><div class="v">Accessibility 100/100, SEO 100/100</div></div>
  </div>
  <p class="measured">Lighthouse test run on the live home page on mobile on 19 December 2026. <a href="/lab/?url=uro-care.com#site-check">Run the check yourself</a>.</p>
  
  <h2>The problem</h2>
  <p>Worried patients, on a phone, sometimes in Hindi. They need the treatment and which clinic on which day.</p>
  <h2>What we built</h2>
  <ul>
    <li>Treatment pages in English and Hindi.</li>
    <li>A WhatsApp button per clinic, message pre-filled.</li>
        <li>Details Google can read about the doctor and clinics.</li>
      </ul>
  <h2>How we keep it right</h2>
  <p>Automatic checks keep the English and Hindi pages in step and the facts Google reads true.</p>
  <div class="work-cta">
    <a class="btn btn-primary" href="https://uro-care.com/">Visit the live site →</a>
    <a class="btn btn-ghost" href="/for/clinics/">Websites for clinics</a>
    ${bookBtn("Book a free call", "btn-ghost")}
  </div>`,
  }),
  doc({
    path: "/privacy/website/", title: "Website and Lab privacy | AppLair",
    description: "What applair.in and the AI Lab demos store, for how long, and what they never store. We run no ads; Cloudflare Web Analytics counts visits and page speed without cookies.",
    trail: [["Home", "/"], ["Privacy", "/privacy/"], ["Website and Lab", null]],
    html: `  <h1>Website and Lab privacy</h1>
  <p class="updated">Last updated: 19 December 2026</p>
  <p>This page covers applair.in and the demos in the <a href="/lab/">AI Lab</a>. Our apps have <a href="/privacy/">their own policies</a>.</p>
  <h2>In short</h2>
  <ul>
    <li>We run no ads and set no cookies of our own. Cloudflare Web Analytics, from our hosting provider, counts visits and measures page speed without cookies.</li>
    <li>Your CSV file and your AI agent config never leave your browser.</li>
    <li>We keep personal details only when you send them to us and tick the box.</li>
  </ul>
  <p>The WhatsApp button opens WhatsApp, whose own privacy policy applies to messages you send there.</p>
  <h2>What each demo stores</h2>
  <table>
    <thead><tr><th>Feature</th><th>What we store</th><th>For how long</th></tr></thead>
    <tbody>
      <tr><td>Website check</td><td>A short-lived copy of the result, so a repeat check doesn't load the site again</td><td>15 minutes</td></tr>
      <tr><td>Saved report</td><td>The address checked and the findings. Nothing about you</td><td>30 days</td></tr>
      <tr><td>Spreadsheet check and agent scan</td><td>Nothing. They run in your browser</td><td>Not stored</td></tr>
      <tr><td>Inbox agent, assistant, data questions</td><td>We don't save your text. When AI mode is on, the text goes to an AI model at Cloudflare, our hosting provider, to write the answer, and an identical request may be answered from a cached copy</td><td>Up to 1 hour in the cache</td></tr>
      <tr><td>Request board</td><td>Initials, request type, column and time. The message is dropped after sorting</td><td>Until the day ends (UTC)</td></tr>
      <tr><td>Call request or emailed report</td><td>The name, email, website and note you type in on the booking form, or your email and the report you ask for by email, plus when you ticked consent</td><td>90 days, or longer if you become a client</td></tr>
    </tbody>
  </table>
  <p>When a call request or emailed report arrives, the owner gets an alert. It carries only the kind of request, the lead ID and, for an emailed report, the report ID. It never includes your name, email, website or note.</p>
  <h2>Counting visits</h2>
  <p>We use Cloudflare Web Analytics, from our hosting provider, to count visits and measure page speed. Per Cloudflare's documentation, its beacon collects timing metrics from the browser, does not store or access cookies or browser storage, does not fingerprint visitors, and Cloudflare does not use it to track individual visitors across sites or collect personal data. We run no ads.</p>
  <p>We also count how often a page is opened and how often a demo or booking button is used in our own counters. These are daily totals with nothing about you in them. If your browser sends a Do Not Track or Global Privacy Control signal, your page views and clicks are left out of our own counters. That opt-out does not apply to Cloudflare's Web Analytics beacon.</p>
  <h2>Daily limits</h2>
  <p>To stop one visitor using up a demo, we turn your network address into a scrambled code that changes every day, and count uses against it. We don't store the address. The codes are deleted after about a week.</p>
  <h2>Human check</h2>
  <p>Some forms may use Cloudflare Turnstile to tell people from bots. It looks at technical signals from your browser. See <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare's privacy policy</a>.</p>
  <h2>Your choices</h2>
  <p>To see, correct or delete what you've sent us, email <a href="mailto:privacy@applair.in">privacy@applair.in</a>.</p>`,
  }),
];
