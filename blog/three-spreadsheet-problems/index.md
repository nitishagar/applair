<!-- Markdown copy of https://applair.in/blog/three-spreadsheet-problems/ -->

# Three data problems hiding in most spreadsheets

18 December 2026 · 3 minute read

A chart looks certain. It has clean bars and round numbers, and it goes straight into a decision. The spreadsheet behind it might have the same order in it twice, and the chart will never tell you.

We built a small checker that looks for this kind of problem before drawing anything. Our sample file holds six months of made-up orders for a coffee brand: 133 rows, seven columns, nothing unusual. It still has every problem below, because we put them there. They're the ones that turn up in real files.

## 1. The same row, twice

Duplicates usually come from good intentions. Someone exports January to March, someone else exports March to May, and both are pasted into one sheet. Now March counts double. Or a payment is retried and the order is saved again.

The total goes up, so it feels like good news. That's why nobody questions it.

**How to find it:** in Excel or Google Sheets, select the whole table and use "Remove duplicates" on a copy. It tells you how many rows it removed. If the answer isn't zero, find out why before you delete anything. Two customers really can buy the same thing on the same day, so an order number is the only safe way to tell.

## 2. Blanks that aren't zero

A blank cell can mean "none", "we don't know" or "nobody filled it in". A spreadsheet treats them all the same way, and not always the way you'd expect. An average skips blanks. A count may or may not include them. A chart by city either drops those rows or puts them in a bar with no name.

In our sample, three orders have no city. If you ask which city sells best, those orders belong to none of them, and the city totals no longer add up to the real total.

**How to find it:** filter each column for blanks and count them. Then decide what a blank means in that column and write it down. "No city = phone order" is a useful fact. An unexplained gap is a question somebody will ask in the worst possible meeting.

## 3. Dates and signs that mean two things

Is 03/04/2026 the third of April or the fourth of March? It depends on who typed it. When one file mixes both styles, some orders jump to another month. Nothing turns red. The monthly chart is simply wrong.

Minus signs cause the same kind of trouble. Our sample has an order with a quantity of minus two. Is it a refund or a typo? If refunds are sometimes a minus and sometimes a "returned: yes" in another column, you'll either subtract them twice or not at all.

**How to find it:** sort by date and look at the first and last rows. Wrong dates often collect at the ends. Then sort each number column and look at the smallest values. Choose one date style, year first (2026-04-03), because it can't be misread. Choose one way to record a refund.

## Why it keeps coming back

You can clean a file by hand this afternoon. Next month there'll be a new export with new problems, and you'll be busier. The lasting fix is to make the check automatic: run the same tests every time new data arrives, and get a message when something looks wrong. The dashboard should also say when its data was last checked.

That's what people mean by a data platform, and it doesn't have to be large. For a small shop it can be two or three sources, a nightly check and one page of charts.

## Where to begin

Take the one spreadsheet you use to make decisions. Look for duplicates, blanks and odd dates, in that order. If you find nothing, good: you can trust that chart a little more. If you find something, work out how long it's been there. That tells you how much the problem is worth fixing.

**Try it:** [Check a spreadsheet](https://applair.in/lab/#data-demo). It's free and needs no sign-up.

If it turns up something you'd like fixed, our first step is small, and you get a quote before we begin. [See the offers](https://applair.in/#offers), or talk it through with us.

---
Book a free 30-minute call: https://applair.in/book/
