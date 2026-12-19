# Owner checklist

What only you can decide or switch on. The site works without any of it.

## Before merging

- [x] **Prices.** None are shown. Every offer says "Contact us for a quote".
- [ ] **Copy.** Read `/`, `/trust/` and the four blog posts. The trust page makes promises: clients own the code and accounts, and you never train AI on their data.
- [ ] **Hindi.** Read the Hindi section on `/for/clinics/`.
- [x] **Client names.** Projects are shown as Uro-Care and SK Health, without the doctors' names or photos.
- [ ] **Client sites.** Run the Lab's check on every site we link to as proof, and fix what it finds first. Prospects will do the same.

## Edit `site/config.mjs`, then `npm run build`

- [ ] **Booking link** (`booking.url`): sign up for a free booking tool with a name, email, website and "what to fix" form. Until then `/book/` writes an email for the visitor.
- [x] **WhatsApp button** (`booking.whatsapp`): boolean switch. `true` shows the button on /book/, the home closing call to action and the five offer pages. The number itself is the secret `WHATSAPP_NUMBER` in Cloudflare, never in the repo.
- [x] **Reply promise** (`booking.replyPromise`): shown on `/book/` and beside the home closing call to action. Only keep it if you will keep it.
- [ ] **Who builds this** (`person`): name, three-line bio, photo, links.
- [ ] **Founding offer** (`founding`): price, number of places, end date. The banner hides itself after the end date.

## In the Cloudflare dashboard

Both databases were created and loaded on 18 December 2026. To rebuild them from scratch:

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
| `LEAD_WEBHOOK_URL` | Secret | Call requests and emailed reports, with an alert to you. Any URL that accepts `{"text": "…"}`, such as a Slack webhook. Leave this alternative off if you use polling |
| `LEAD_ALERTS` | Variable | Set to `poll` to switch call-request and emailed-report alerts to polling instead of a webhook. Add `LEAD_POLL_TOKEN` too |
| `LEAD_POLL_TOKEN` | Secret | Bearer token for `/api/leads/pending` and `/api/leads/ack`, and for `scripts/lead-alerts.sh`. Use a long random value. It does not open `/api/stats` |
| `STATS_TOKEN` | Secret | `/api/stats`. Use a long random value |
| `IP_SALT` | Secret | Makes the daily visitor codes impossible to guess. Use a long random value |
| `WHATSAPP_NUMBER` | Secret | WhatsApp button. Digits only with country code, 8 to 15 digits. Never put it in the repo |

Check the result at `/api/health`. Never set `TURNSTILE_TEST` in production.

**Your weekly numbers and leads:**

```sh
curl -H "Authorization: Bearer $STATS_TOKEN" https://applair.in/api/stats
```

Reports asked for by email are not sent automatically. The alert tells you, and
you send the link yourself.

**Alerts by polling, without a webhook:** set `LEAD_ALERTS=poll` and
`LEAD_POLL_TOKEN` (a long random secret), and leave `LEAD_WEBHOOK_URL` unset. New
leads are stored unnotified and no webhook is sent. On your computer, create an
alerts env file with mode 600 containing `LEAD_POLL_TOKEN` and `ALERT_CMD` (the
command to run for each alert; it receives one message argument), then run
`scripts/lead-alerts.sh /path/to/alerts.env` from a scheduler. A line looks like:

```sh
LEAD_POLL_TOKEN=your-long-random-token
ALERT_CMD=/path/to/your-alert-command
```

The script uses curl and Python 3 only, holds a lock so runs do not overlap, fetches
up to 20 pending leads at a time, alerts oldest first, and acknowledges each lead
only after `ALERT_CMD` succeeds. It leaves the token out of argv, output and logs,
stays quiet when there is nothing new, and exits non-zero on failure. After 30
failed runs in a row it sends one "can't reach applair.in" message and resets after
a successful run. You can check `/api/health` for `"leads": true`; no D1 migration
is needed.

**AI use on the free plan.** The daily limits are 100 agent runs, 100 assistant
answers and 50 data questions. By Cloudflare's published prices that is roughly
3,500 of the 10,000 free neurons. Check the dashboard after the first busy day.

## Elsewhere

- [ ] **AI crawlers.** `robots.txt` allows everything today, including crawlers that train AI models. Decide whether you want that.
- [ ] **Listings.** Copy for each profile is in [listings.md](listings.md).
- [ ] **Outreach.** Drafts are ready on your computer. See [outreach/README.md](outreach/README.md).
- [ ] **PR #1.** It restyles the whole site and predates this work. The open-source section here covers its idea, so I suggest closing it.
