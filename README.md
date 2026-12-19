# applair.in

Source for **[applair.in](https://applair.in)**: the AppLair studio site, the AI
Lab demos, and the privacy policies for apps published under AppLair.

- `/` home · `/lab/` six live demos · `/book/` free call
- `/services/<offer>/` five offers, plus four older platform pages
- `/for/clinics/` · `/for/shopify-brands/` · `/for/woocommerce-india/`
- `/work/…` case studies · `/blog/…` posts · `/trust/` · `/privacy/…`

## Changing the site

Offers, the booking link, the founding-client banner and the "who builds this"
section are all set in **`site/config.mjs`**. Copy for generated pages is in
`site/pages/`.

```sh
npm run build   # rewrites pages, Markdown copies, sitemap, llms.txt, assistant index
npm test        # 50-odd tests, no dependencies; also fails if a build was forgotten
```

The output is committed, so Cloudflare Pages needs no build command. Pages not
listed in `site/build.mjs` (apps, privacy policies, older service pages) are
edited by hand. The build only updates their header, footer and asset version.
After changing CSS or JS, raise `ASSET_V` in `site/config.mjs`.

## Running it locally

```sh
npm run db:local                  # once: creates two local test databases
npm run dev -- --port 8799        # the site, demos and database at localhost:8799
node test/e2e.mjs                 # optional browser test, needs Playwright
```

`python3 -m http.server` also works for looking at pages, but has no demos,
headers or redirects.

## The demo API

`functions/` holds thin Pages Functions that call `worker/`.

| Endpoint | What it does | Needs |
|---|---|---|
| `GET /whatsapp` | Redirects our own visitors to WhatsApp, everyone else to `/book/` | `WHATSAPP_NUMBER` secret (digits only, 8-15) |
| `POST /api/audit` | Website check | nothing |
| `POST /api/agent` | Inbox agent | nothing; `AI` + `DB` for AI mode |
| `POST /api/ask` | Assistant over our own pages | nothing; `AI` + `DB` for AI mode |
| `POST /api/data/ask` | Questions about the sample orders | nothing for the four examples; `AI` + `DB` + `ORDERS_DB` for free questions |
| `GET/POST /api/board` | Request board | nothing; `DB` to share it between visitors |
| `POST /api/report`, `/lab/r/<id>` | Saved reports, 30 days | `DB` |
| `POST /api/lead` | Call requests, emailed reports | `DB` + `TURNSTILE_SECRET` + either `LEAD_WEBHOOK_URL` or `LEAD_ALERTS=poll` with `LEAD_POLL_TOKEN` |
| `GET /api/leads/pending` | Up to 20 eldest unnotified leads: only `{id, kind, report_id}` | Poll mode; `Authorization: Bearer LEAD_POLL_TOKEN` |
| `POST /api/leads/ack` | Marks up to 20 lead ids notified: `{ids:[...]}` | Poll mode; same Bearer token |
| `POST /api/event`, `GET /api/stats` | Anonymous daily totals, owner's view | `DB`; `STATS_TOKEN` to read |

Anything that costs money or stores something is off until its binding exists.

With `LEAD_ALERTS=poll` and `LEAD_POLL_TOKEN` set, leads are saved unnotified and no
webhook is sent. The owner's computer runs **`scripts/lead-alerts.sh`** with the path
to a mode-600 env file holding `LEAD_POLL_TOKEN` and `ALERT_CMD`. It fetches pending
leads, runs `ALERT_CMD` with one message argument for each, and acknowledges each only
after the command succeeds. The token is read from curl's config on stdin, never in
argv, output or logs. No D1 migration is needed.

## Switching features on

See **[docs/owner-checklist.md](docs/owner-checklist.md)**.

## Deployment — Cloudflare Pages

The site is served by Cloudflare Pages from this repository's `main` branch.

Project settings:

- **Project name:** `applair`
- **Production branch:** `main`
- **Framework preset:** None
- **Build command:** _(none: the built files are committed)_
- **Build output directory:** `.`

Configuration files:

- `wrangler.jsonc` — only for a possible later move to Workers. Pages ignores it.
- `_headers` — security headers (HSTS, CSP, X-Frame-Options) + cache rules.
- `_redirects` — clean-URL rules and legacy path fallbacks.
- `404.html` — branded not-found page.

### First-time Cloudflare Pages setup

1. Cloudflare Dashboard → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Authorize GitHub access to `nitishagar/applair` (after repo rename) and select it.
3. Framework preset: None. Build command: empty. Output directory: `.`.
4. Save and deploy. The site is reachable at `https://applair.pages.dev`.

### Custom domain

1. In the Pages project → **Custom domains** → **Set up a domain**.
2. Enter `applair.in` (and repeat for `www.applair.in`).
3. Because the zone is on Cloudflare, DNS is configured automatically.
   TLS certificates are provisioned within a minute or two.

### Contact addresses (Cloudflare Email Routing)

The landing page links to three `@applair.in` addresses. Set them up once
via Cloudflare → **Email** → **Email Routing** for the `applair.in` zone:

| Address | Forwards to |
|---|---|
| `hello@applair.in` | _(your personal inbox)_ |
| `projects@applair.in` | _(your personal inbox)_ |
| `privacy@applair.in` | _(your personal inbox)_ |

Cloudflare Email Routing provisions MX/TXT/SPF records automatically.

## Migration notes (historical)

This repository was originally `nitishagar/privacy` — a Jekyll site served by
GitHub Pages at `nitishagar.github.io/privacy/`. It was repurposed to host
the AppLair consulting presence at `applair.in`, with existing privacy
policies moved under `/privacy/…`.

Cutover order for the Play Store privacy URL (important):

1. Deploy this repo to Cloudflare Pages at `applair.in`.
2. Verify `https://applair.in/privacy/cape/` renders.
3. Update the cape Play Store listing privacy URL to `https://applair.in/privacy/cape/`.
4. Rename the GitHub repo `nitishagar/privacy` → `nitishagar/applair`.
5. Update the local remote: `git remote set-url origin git@github.com:nitishagar/applair.git`
   (adjust for your ssh alias).
6. Disable GitHub Pages on the repo after traffic has settled.

## License

© AppLair. Site content all rights reserved. Privacy policies are
informational and specific to the named apps.
