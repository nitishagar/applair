# Outreach kit

One useful, personal email at a time. You send each one yourself.

1. Copy `targets.example.csv` to `private/targets.csv` and add businesses.
   Use only contact details the business publishes on its own site.
   `private/` is ignored by Git, because this repository is public.
2. Run `node scripts/outreach.mjs`. It checks each website once and writes a
   draft per business to `private/drafts/`, with their top three findings.
3. Open each site yourself and confirm every finding. Delete the draft if
   there's nothing worth fixing. A wrong finding costs you the client.
4. If saved reports are switched on, press "Save and share this report" in the
   Lab and swap the link in the draft for that one.
5. Send it from your own inbox, then fill in `private/tracking.csv`.

## Rules

- No bulk sending, no bought lists, no follow-up after a "no".
- One follow-up at most, about a week later.
- India, the EU and the UK treat unasked business email differently. In
  Germany you generally need consent first, so use a contact form or LinkedIn.
- For clinics, write about the website only. Never mention patients.

## What to track

`sent`, `replied`, `booked`, `won`, with dates. After the first 20, keep the
opening line that got replies and drop the rest. If nobody in 20 replies,
change who you're writing to before you change the words.
