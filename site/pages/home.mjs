import { OFFERS, SITE, EMAIL, booking } from "../config.mjs";
import { offerLd, personLd, firstStep, hoursBottles, waBtn } from "../parts.mjs";
import { esc } from "../layout.mjs";

const desc = "Shopify and WooCommerce development for shops and agencies, from the studio behind DualUnit, PriceAnchor and COD Rulebook.";

export default {
  path: "/", md: true, bare: true,
  title: "AppLair: online shops, beautifully finished",
  description: desc,
  headJs: ["/assets/js-class.js"],
  css: ["/assets/home.min.css"],
  moduleJs: ["/assets/home.min.js"],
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
<a class="skip" href="#main">Skip to content</a>

<main id="main">
<!-- example-shop:start -->
<section class="film" id="film" aria-labelledby="hero-title">
  <div class="film-stage" id="filmStage">
    <div class="blush" id="blush" aria-hidden="true"></div>

    <div class="stage" id="stage" aria-hidden="true">
      <div class="shop" id="shop">
        <div class="lift">
        <div class="l page">
          <div class="top">Your shop<span><i>Wash</i><i>Refills</i><i>Basket</i></span></div>
        </div>
        <div class="l pic"></div>
        <div class="l shade"></div>

        <div class="l bottle">
          <svg viewBox="0 0 236 532" width="236" height="532" role="presentation" focusable="false">
            <defs>
              <linearGradient id="gl" x1="0" x2="1">
                <stop offset="0" stop-color="#fff" stop-opacity=".82"/>
                <stop offset=".07" stop-color="#ffeef4" stop-opacity=".5"/>
                <stop offset=".28" stop-color="#fff" stop-opacity=".12"/>
                <stop offset=".62" stop-color="#ffe3ee" stop-opacity=".14"/>
                <stop offset=".9" stop-color="#fff" stop-opacity=".42"/>
                <stop offset="1" stop-color="#fff" stop-opacity=".86"/>
              </linearGradient>
              <linearGradient id="lq" x1="0" x2="1">
                <stop offset="0" stop-color="#370a2d"/>
                <stop offset=".13" stop-color="#a8326f"/>
                <stop offset=".34" stop-color="#7d1f58"/>
                <stop offset=".62" stop-color="#5a1240"/>
                <stop offset=".86" stop-color="#b03c78"/>
                <stop offset="1" stop-color="#330828"/>
              </linearGradient>
              <linearGradient id="lqv" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="#ff8fb0" stop-opacity=".4"/>
                <stop offset=".16" stop-color="#ff8fb0" stop-opacity="0"/>
                <stop offset=".7" stop-color="#2a0626" stop-opacity=".08"/>
                <stop offset="1" stop-color="#2a0626" stop-opacity=".62"/>
              </linearGradient>
              <linearGradient id="pm" x1="0" x2="1">
                <stop offset="0" stop-color="#160a18"/>
                <stop offset=".22" stop-color="#6b5570"/>
                <stop offset=".42" stop-color="#2e1a32"/>
                <stop offset=".8" stop-color="#1d0f20"/>
                <stop offset="1" stop-color="#4a384f"/>
              </linearGradient>
              <linearGradient id="pt" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="#7b6581"/>
                <stop offset=".3" stop-color="#35203a"/>
                <stop offset="1" stop-color="#160a18"/>
              </linearGradient>
              <linearGradient id="lb" x1="0" x2="1">
                <stop offset="0" stop-color="#dfd0b8"/>
                <stop offset=".09" stop-color="#fffdf6"/>
                <stop offset=".5" stop-color="#fbf5e7"/>
                <stop offset=".91" stop-color="#fffdf6"/>
                <stop offset="1" stop-color="#d8c8ae"/>
              </linearGradient>
              <linearGradient id="lbv" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="#fff" stop-opacity=".65"/>
                <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
                <stop offset="1" stop-color="#6a4a2a" stop-opacity=".14"/>
              </linearGradient>
              <linearGradient id="wn" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="#fff" stop-opacity=".95"/>
                <stop offset=".5" stop-color="#fff" stop-opacity=".38"/>
                <stop offset="1" stop-color="#fff" stop-opacity=".02"/>
              </linearGradient>
              <linearGradient id="bs" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="#fff" stop-opacity=".8"/>
                <stop offset="1" stop-color="#fff" stop-opacity="0"/>
              </linearGradient>
              <clipPath id="in">
                <path d="M88 150H148V196C148 220 168 230 188 238C202 244 208 252 208 266V494C208 514 198 524 178 524H58C38 524 28 514 28 494V266C28 252 34 244 48 238C68 230 88 220 88 196Z"/>
              </clipPath>
              <clipPath id="lbclip"><rect x="42" y="308" width="152" height="152" rx="13"/></clipPath>
            </defs>

            <!-- glass body -->
            <path d="M88 150H148V196C148 220 168 230 188 238C202 244 208 252 208 266V494C208 514 198 524 178 524H58C38 524 28 514 28 494V266C28 252 34 244 48 238C68 230 88 220 88 196Z" fill="url(#gl)"/>

            <!-- liquid, one line in the neck -->
            <g clip-path="url(#in)">
              <rect x="24" y="196" width="190" height="336" fill="url(#lq)"/>
              <rect x="24" y="196" width="190" height="336" fill="url(#lqv)"/>
              <ellipse cx="118" cy="196" rx="30" ry="4.5" fill="#d96a9b"/>
              <ellipse cx="118" cy="195" rx="27" ry="3" fill="#f09abb" opacity=".7"/>
              <path d="M118 190v330" stroke="#fff" stroke-opacity=".12" stroke-width="10"/>
            </g>

            <!-- dip tube -->
            <path d="M118 182v300c0 12 6 19 15 21" fill="none" stroke="#f6dcea" stroke-opacity=".55" stroke-width="9" stroke-linecap="round"/>
            <path d="M116 186v292" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M120 186v290" fill="none" stroke="#4a1747" stroke-opacity=".4" stroke-width="1.5" stroke-linecap="round"/>

            <!-- label -->
            <g clip-path="url(#lbclip)">
              <rect x="42" y="308" width="152" height="152" fill="url(#lb)"/>
              <rect x="42" y="308" width="152" height="152" fill="url(#lbv)"/>
            </g>
            <g fill="#2B1030" text-anchor="middle" font-family="Archivo">
              <text x="118" y="378" font-size="62" font-weight="680" letter-spacing="-4">Fig</text>
              <text x="118" y="408" font-size="16" font-weight="540" letter-spacing="-.2">hand wash</text>
              <text x="118" y="444" font-size="14" font-weight="560">500 ml</text>
            </g>

            <!-- glass edges, window, base -->
            <path d="M33 270v216c0 16 5 25 16 30-6-8-9-17-9-30V274c0-15 3-25 10-33-10 7-17 16-17 29z" fill="#fff" opacity=".5"/>
            <path d="M201 274v206" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
            <rect x="52" y="252" width="23" height="228" rx="11.5" fill="url(#wn)" opacity=".55" transform="rotate(3.2 63 366)"/>
            <rect x="63" y="264" width="6" height="192" rx="3" fill="#fff" opacity=".35" transform="rotate(3.2 66 360)"/>
            <path d="M60 512h116c15 0 26-5 31-14-9 5-18 7-31 7H59c-13 0-22-2-31-7 5 9 17 14 32 14z" fill="url(#bs)"/>
            <path d="M58 518h120c14 0 24-4 28-11-8 4-16 6-28 6H58c-12 0-20-2-28-6 4 7 14 11 28 11z" fill="#2a0626" opacity=".32"/>

            <!-- pump -->
            <rect x="80" y="140" width="76" height="46" rx="7" fill="url(#pm)"/>
            <path d="M80 151h76" stroke="#8d7593" stroke-opacity=".6"/>
            <rect x="96" y="122" width="44" height="22" rx="5" fill="url(#pm)"/>
            <rect x="110" y="84" width="16" height="42" fill="url(#pm)"/>
            <path d="M34 62c0-9 6-15 16-16l74-5c22-1 38 8 38 23v13c0 9-6 13-14 13h-52c-12 0-17-9-28-10l-18-1v10c0 6-16 6-16 0z" fill="url(#pt)"/>
            <path d="M52 51l74-5c13-1 22 3 27 9" stroke="#cdb8d2" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M38 60h82" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>
          </svg>
        </div>

        <div class="l name">Fig<br>hand wash</div>
        <div class="l size"><b>250 ml</b><b>500 ml</b><b>1 litre</b></div>

        <div class="l price" id="priceTag">
          <span class="price-face" id="priceFace" aria-hidden="true"></span>
          <strong>€12.50</strong>
          <small class="unit" id="unitLine">
            <span class="reel" aria-hidden="true"><span class="reel-track" id="reelTrack"><span>€0.00</span><span>€1.25</span><span>€2.50</span></span></span> per 100 ml
          </small>
          <small class="low" id="lowLine">30-day low €14.00</small>
        </div>

        <div class="l buy" id="buy">
          <span class="buy-fill" id="buyFill" aria-hidden="true"></span>
          <span class="buy-cap" id="buyCap" aria-hidden="true"></span>
          <span class="buy-ico" aria-hidden="true">
            <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 3h2l1.6 8.2h8.2L16 5H5"/><circle cx="7" cy="15" r="1.2" fill="currentColor" stroke="none"/><circle cx="13" cy="15" r="1.2" fill="currentColor" stroke="none"/></svg>
          </span>
          <span class="buy-label" id="buyLabel">Add to basket</span>
        </div>
        <div class="l ring" id="ring">
          <span class="rs top" id="ringTop"></span><span class="rs right" id="ringRight"></span><span class="rs bottom" id="ringBottom"></span><span class="rs left" id="ringLeft"></span>
          <span class="rc tr" id="ringTr"></span><span class="rc br" id="ringBr"></span><span class="rc bl" id="ringBl"></span><span class="rc tl" id="ringTl"></span>
        </div>
        </div>
      </div>
    </div>

    <div class="captions" id="captions">
      <p class="cap" data-cap="1">Unit price, set.</p>
      <p class="cap" data-cap="2">The honest earlier low.</p>
      <p class="cap" data-cap="3">A button with a name.</p>
      <p class="cap" data-cap="4">Focus you can see.</p>
      <p class="cap" data-cap="5">Now it’s finished.</p>
    </div>

    <p class="note">Example shop. <span class="drag">Drag it.</span></p>
  </div>

  <div class="hero-copy">
    <header>
      <a class="mark" href="#main"><i aria-hidden="true"></i>AppLair</a>
      <nav aria-label="Primary"><a href="/for/agencies/">For agencies</a><a href="/#work">Work</a><a href="/book/">Book a call</a></nav>
    </header>
    <div class="copy">
      <h1 id="hero-title" aria-label="Online shops, beautifully finished."><span>Online shops,</span><span>beautifully</span><span>finished.</span></h1>
      <p class="sub">We're the two developers behind your agency. Shopify and WooCommerce work, done under your name.</p>
      <a class="go" href="#check">Check a shop, free <svg viewBox="0 0 20 14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M0 7h18M12 1l6 6-6 6"/></svg></a>
    </div>
  </div>
</section>

<!-- ── Scene 3a: DualUnit, the fill level ─────────────────────────── -->
<section class="toy-screen toy-screen-unit" id="toyDualUnit">
  <div class="toy-stage">
    <div class="toy-head">
      <a class="app-link" href="/work/dualunit/">DualUnit</a>
      <span class="toy-tip" id="fillTip">Drag the level</span>
    </div>
    <div class="toy-body">
      <div class="big-bottle" id="fillSurface">
        <svg viewBox="0 36 236 496" role="presentation" focusable="false"><path d="M88 150H148V196C148 220 168 230 188 238C202 244 208 252 208 266V494C208 514 198 524 178 524H58C38 524 28 514 28 494V266C28 252 34 244 48 238C68 230 88 220 88 196Z" fill="url(#gl)"/>
            <g clip-path="url(#in)">
              <rect id="toyLiquid" x="24" y="393" width="190" height="131" fill="url(#lq)"/>
              <rect id="toyDeep" x="24" y="393" width="190" height="262" fill="url(#lqv)"/>
              <ellipse id="toyMeniscus" cx="118" cy="393" rx="90" ry="6" fill="#d96a9b"/>
              <ellipse id="toyMeniscus2" cx="118" cy="392" rx="86" ry="4" fill="#f09abb" opacity=".7"/>
            </g>
            <path d="M118 182v300c0 12 6 19 15 21" fill="none" stroke="#f6dcea" stroke-opacity=".55" stroke-width="9" stroke-linecap="round"/>
            <path d="M116 186v292" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M120 186v290" fill="none" stroke="#4a1747" stroke-opacity=".4" stroke-width="1.5" stroke-linecap="round"/>
            <clipPath id="toyInk"><rect id="toyInkRect" x="0" y="393" width="236" height="300"/></clipPath>
            <g text-anchor="middle" font-family="Archivo"><g fill="#4A1747"><text x="118" y="382" font-size="78" font-weight="680" letter-spacing="-5">Fig</text><text x="118" y="412" font-size="18" font-weight="560">hand wash</text></g><g fill="#fff" clip-path="url(#toyInk)"><text x="118" y="382" font-size="78" font-weight="680" letter-spacing="-5">Fig</text><text x="118" y="412" font-size="18" font-weight="560">hand wash</text></g></g>
            <path d="M33 270v216c0 16 5 25 16 30-6-8-9-17-9-30V274c0-15 3-25 10-33-10 7-17 16-17 29z" fill="#fff" opacity=".5"/>
            <path d="M201 274v206" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
            <rect x="52" y="252" width="23" height="228" rx="11.5" fill="url(#wn)" opacity=".55" transform="rotate(3.2 63 366)"/>
            <rect x="63" y="264" width="6" height="192" rx="3" fill="#fff" opacity=".35" transform="rotate(3.2 66 360)"/>
            <path d="M60 512h116c15 0 26-5 31-14-9 5-18 7-31 7H59c-13 0-22-2-31-7 5 9 17 14 32 14z" fill="url(#bs)"/>
            <path d="M58 518h120c14 0 24-4 28-11-8 4-16 6-28 6H58c-12 0-20-2-28-6 4 7 14 11 28 11z" fill="#2a0626" opacity=".32"/>
            <rect x="80" y="140" width="76" height="46" rx="7" fill="url(#pm)"/>
            <path d="M80 151h76" stroke="#8d7593" stroke-opacity=".6"/>
            <rect x="96" y="122" width="44" height="22" rx="5" fill="url(#pm)"/>
            <rect x="110" y="84" width="16" height="42" fill="url(#pm)"/>
            <path d="M34 62c0-9 6-15 16-16l74-5c22-1 38 8 38 23v13c0 9-6 13-14 13h-52c-12 0-17-9-28-10l-18-1v10c0 6-16 6-16 0z" fill="url(#pt)"/>
            <path d="M52 51l74-5c13-1 22 3 27 9" stroke="#cdb8d2" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M38 60h82" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>
          </svg>
        <span class="grab" id="fillGrab" aria-hidden="true"><i></i></span>
        <input class="toy-range" id="fillRange" type="range" min="250" max="1000" step="10" value="500" aria-label="Fill level, millilitres">
      </div>
      <div class="toy-numbers">
        <p class="num-row"><span class="num-label">EU</span><b id="euOut">€2.50</b><span class="num-unit">/ 100 ml</span></p>
        <p class="num-row"><span class="num-label">US</span><b id="usOut">€0.74</b><span class="num-unit">/ fl oz</span></p>
        <p class="num-vol" aria-live="polite"><b id="volOut">500 ml</b></p>
      </div>
    </div>
  </div>
</section>

<!-- ── Scene 3b: PriceAnchor, the tag against the earlier low ──────── -->
<section class="toy-screen toy-screen-price" id="toyPriceAnchor">
  <div class="price-tint" id="priceTint" aria-hidden="true"></div>
  <div class="toy-stage price-stage">
    <div class="toy-head">
      <a class="app-link" href="/work/priceanchor/">PriceAnchor</a>
      <span class="toy-tip" id="priceTip">Drag the price</span>
    </div>
    <div class="price-field" id="priceSurface">
      <svg class="dayline" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <line class="day-low" x1="0" y1="373.3" x2="1000" y2="373.3"/>
        <polyline class="day-path" points="0.0,170.7 34.5,196.0 69.0,183.3 103.4,221.3 137.9,208.7 172.4,246.7 206.9,234.0 241.4,259.3 275.9,272.0 310.3,297.3 344.8,284.7 379.3,310.0 413.8,297.3 448.3,322.7 482.8,335.3 517.2,310.0 551.7,348.0 586.2,373.3 620.7,335.3 655.2,360.7 689.7,322.7 724.1,348.0 758.6,310.0 793.1,335.3 827.6,297.3 862.1,322.7 896.6,310.0 931.0,335.3 965.5,297.3 1000.0,322.7"/>
      </svg>
      <span class="day-low-label">30-day low €14.00</span>
      <div class="tag big" id="tag"><strong id="saleOut">€12.50</strong></div>
      <input class="toy-range" id="priceRange" type="range" min="10" max="16" step="0.25" value="12.5" aria-label="Sale price, euro">
    </div>
    <p class="verdict" id="verdict" aria-live="polite">Real discount</p>
  </div>
</section>

<!-- example-shop:end -->

<!-- ── Scene 4: for agencies ───────────────────────────────────────── -->
<section class="agency" id="agency">
  <h2 class="sr-only">For agencies</h2>
  <p class="agency-line">Eight hours a month, under your name.</p>
  ${hoursBottles()}
  <a class="go agency-go" href="/for/agencies/">For agencies <svg viewBox="0 0 20 14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M0 7h18M12 1l6 6-6 6"/></svg></a>
</section>

<!-- ── Scene 5: close ─────────────────────────────────────────────── -->
<section class="close" id="check">
  <h2>Check your shop.</h2>
  <form class="big-check" action="/check/" method="get">
    <input type="hidden" name="mode" value="shop">
    <label class="sr-only" for="shop-url">Shop address</label>
    <input id="shop-url" name="url" type="text" inputmode="url" autocomplete="url" placeholder="your-shop.com" maxlength="300" required>
    <button type="submit">Check it</button>
  </form>
</section>

<section class="more" id="more">
  <div class="section-inner">
    <div class="more-grid" id="offers">
      <div>
        <h2>Five ways we help</h2>
        <ol class="more-list">
${OFFERS.map((o, i) => `          <li><a href="/services/${o.slug}/"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="t">${o.name}</span><span class="d">${firstStep(o)}</span></a></li>`).join("\n")}
        </ol>
      </div>
      <div id="work">
        <h2>Work you can look at</h2>
        <ul class="more-list plain">
          <li><a href="/work/dualunit/"><span class="t">DualUnit</span><span class="d">Shopify unit prices</span></a></li>
          <li><a href="/work/priceanchor/"><span class="t">PriceAnchor</span><span class="d">30-day price history</span></a></li>
          <li><a href="/work/cod-rulebook/"><span class="t">COD Rulebook</span><span class="d">WooCommerce cash on delivery</span></a></li>
          <li><a href="/work/uro-care/"><span class="t">Uro-Care</span><span class="d">Urologist, Ghaziabad and Noida</span></a></li>
          <li><a href="/work/sk-health/"><span class="t">SK Health</span><span class="d">Family clinic, Ghaziabad</span></a></li>
        </ul>
      </div>
    </div>
    <div class="more-foot" id="services">
      <p>Looking for a specific platform?</p>
      <ul class="link-row">
        <li><a href="/services/website-development/">Website development</a></li>
        <li><a href="/services/mobile-app-development/">Mobile app development</a></li>
        <li><a href="/services/shopify-app-development/">Shopify app development</a></li>
        <li><a href="/services/woocommerce-development/">WooCommerce and WordPress</a></li>
      </ul>
      <div class="cta-row"><a class="btn btn-primary" href="/book/" data-ev="book_click">Book a free 30-minute call</a>${waBtn()}</div>
      <p class="more-mail"><a href="mailto:${EMAIL}">${EMAIL}</a>${booking.replyPromise ? ` · ${esc(booking.replyPromise)}` : ""}</p>
    </div>
  </div>
</section>
</main>`,
};
