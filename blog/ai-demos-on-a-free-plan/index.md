<!-- Markdown copy of https://applair.in/blog/ai-demos-on-a-free-plan/ -->

# How we run live AI demos on a free plan

18 December 2026 · 3 minute read

Putting a live AI demo on a public website sounds like a good way to get a surprising bill. Anyone can use it, including a script that calls it ten thousand times overnight. Ours is designed to run on Cloudflare's free plan, and the same four rules work for a paid product.

## Rule 1: Use AI only where it earns its place

We have six demos. Most of them don't need an AI model at all.

- The website check follows fixed rules. It either finds a page title or it doesn't.
- The spreadsheet check runs in your browser. It costs us nothing, and your file stays private.
- The security scan also runs in your browser.
- The request board sorts by simple word rules.

That leaves the inbox agent, the assistant and free-form questions about the sample data. Those are the jobs where wording varies too much for rules. Before you pay for AI, ask whether a rule would do. Rules are faster and cheaper, and they give the same answer every time.

## Rule 2: Set a limit in code, before the call

Cloudflare's free plan includes 10,000 "neurons" a day, their unit for AI work. We count every AI run in a small database before we make it. Each visitor gets a few runs a day, and all visitors together share a fixed total. If the count is over the limit, the call never happens.

The order matters. Plenty of systems add up the cost afterwards and send an alert. An alert at 3 a.m. tells you about money you've already spent.

We also decided what happens if the counter itself breaks. Our code treats "I can't check the budget" as "there is no budget". The demo gets simpler, and the bill doesn't grow.

## Rule 3: Have a mode that works without AI

When the budget is used up, nobody sees an error page. The agent switches to written rules and templates. The assistant quotes the right page word for word instead of rewording it. The data demo offers four questions with ready-made queries.

This takes more work up front, and it pays off in ways we didn't plan for. The site still works if the AI service has a bad day. We can test almost everything without spending anything. And it shows how much of the value came from the AI in the first place.

## Rule 4: Pick the smallest model that passes your tests

Bigger models cost many times more per word. Most of our demo tasks are short: put this message in one of five groups, or write three polite sentences from these facts. A small model is enough, and we check its work in code afterwards. Only one task gets a larger model, which is turning a question into a database query, because small mistakes there give wrong numbers.

You can't choose this way without tests. Write down twenty real examples with the right answers first. Then try the cheapest model and move up only when it fails.

## What this means for your project

Before you approve an AI feature, ask for three numbers: what one use costs, how many uses you expect in a day, and what the daily limit is. Multiply the first two. If the result is close to the limit on a normal day, you'll reach it on a busy one, so ask what your customers will see when that happens.

A free plan won't suit a busy product, and it doesn't need to. What should carry over is the habit: decide the most you're willing to spend, put it in the code, and make sure the thing still works when you get there.

**Try it:** [Try the demos](https://applair.in/lab/). It's free and needs no sign-up.

If it turns up something you'd like fixed, our first step is small, and you get a quote before we begin. [See the offers](https://applair.in/#offers), or talk it through with us.

---
Book a free 30-minute call: https://applair.in/book/
