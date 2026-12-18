# Owner checklist

What only you can decide or switch on. The site works without any of it.

## Before merging

- [ ] **Prices.** Check the five offers in `site/config.mjs`. They are in US dollars, including on the pages aimed at India.
- [ ] **Copy.** Read `/`, `/trust/` and the four blog posts. The trust page makes promises: clients own the code and accounts, and you never train AI on their data.
- [ ] **Hindi.** Read the Hindi section on `/for/clinics/`.
- [ ] **The doctors.** Make sure Dr. Keshav Agarwal and Dr. Sanjeev Agarwal are happy to be named, with a screenshot of their site.
- [ ] **Client sites.** Run the Lab's check on every site we link to as proof, and fix what it finds first. Prospects will do the same.

## Edit `site/config.mjs`, then `npm run build`

- [ ] **Booking link** (`booking.url`): sign up for a free booking tool with a name, email, website and "what to fix" form. Until then `/book/` writes an email for the visitor.
- [ ] **WhatsApp** (`booking.whatsapp`): most clinics and shops in India will prefer it to email.
- [ ] **Reply promise** (`booking.replyPromise`): only if you will keep it.
- [ ] **Who builds this** (`person`): name, three-line bio, photo, links.
- [ ] **Founding offer** (`founding`): price, number of places, end date. The banner hides itself after the end date.

## In the Cloudflare dashboard

Create the databases once, from a terminal that is logged in to Cloudflare:

```sh
npx wrangler d1 create applair-lab
npx wrangler d1 create applair-orders
npx wrangler d1 execute applair-lab --remote --file migrations/0001_usage.sql
npx wrangler d1 execute applair-lab --remote --file migrations/0002_lab.sql
npx wrangler d1 execute applair-orders --remote --file migrations-orders/0001_orders.sql
```

Then open the `applair` Pages project → **Settings**, and redeploy after each change.

| Add | Kind | Switches on |
|---|---|---|
| `DB` → `applair-lab` | D1 binding | Saved reports, shared board, visit and click counts |
| `ORDERS_DB` → `applair-orders` | D1 binding | Live queries. Keep it separate: AI-written SQL runs here |
| `AI` | Workers AI binding | AI mode for the agent, assistant and data questions |
| `AI_GATEWAY_ID` | Variable | Caching and rate limits. Create the gateway first |
| `TURNSTILE_SITEKEY`, `TURNSTILE_SECRET` | Variable, secret | Human check. Add both together, or every demo is refused. Use a managed widget for `applair.in` |
| `TURNSTILE_HOSTNAMES` | Variable | Only if a form runs somewhere other than `applair.in` or `www.applair.in`. For previews, set it in the Preview environment to the preview's hostname |
| `LEAD_WEBHOOK_URL` | Secret | Call requests and emailed reports, with an alert to you. Any URL that accepts `{"text": "…"}`, such as a Slack webhook |
| `STATS_TOKEN` | Secret | `/api/stats`. Use a long random value |
| `IP_SALT` | Secret | Makes the daily visitor codes impossible to guess. Use a long random value |

Check the result at `/api/health`. Never set `TURNSTILE_TEST` in production.

**Your weekly numbers and leads:**

```sh
curl -H "Authorization: Bearer $STATS_TOKEN" https://applair.in/api/stats
```

Reports asked for by email are not sent automatically. The alert tells you, and
you send the link yourself.

**AI use on the free plan.** The daily limits are 100 agent runs, 100 assistant
answers and 50 data questions. By Cloudflare's published prices that is roughly
3,500 of the 10,000 free neurons. Check the dashboard after the first busy day.

## Elsewhere

- [ ] **AI crawlers.** `robots.txt` allows everything today, including crawlers that train AI models. Decide whether you want that.
- [ ] **Listings.** Copy for each profile is in [listings.md](listings.md).
- [ ] **Outreach.** Drafts are ready on your computer. See [outreach/README.md](outreach/README.md).
- [ ] **PR #1.** It restyles the whole site and predates this work. The open-source section here covers its idea, so I suggest closing it.
