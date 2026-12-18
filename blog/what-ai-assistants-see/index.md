<!-- Markdown copy of https://applair.in/blog/what-ai-assistants-see/ -->

# What AI assistants see when they read your website

18 December 2026 · 3 minute read

Open your website on your phone. You see photos, colours, a menu and a button. Now imagine someone reading you only the words, in order, with the pictures taken away. That's close to what an AI assistant gets when it looks at your site.

This matters because people now ask ChatGPT, Claude or Google's AI answers things like "Which urologist near Nehru Nagar sees patients on Saturday?" If your site can't answer that in plain text, the assistant will use someone else's.

## The page before the page

When a browser opens a page, the server first sends a text file called HTML. On many modern sites that file is almost empty. It holds a title and some scripts, and the scripts then build the page you see.

Your browser runs those scripts. Google usually does too, though sometimes later. Many AI crawlers don't run them at all. They read the first file, find no words, and move on. The owner never notices, because the site looks perfect to a person.

You can test this in a minute. Open your site on a computer, right-click and choose "View page source". Press Ctrl+F and search for a sentence you know is on the page. If it isn't there, a lot of machines can't see it either.

## Five things worth fixing first

### 1. Put your main words in the HTML

What you do, where you do it, when you're open and how to reach you should all be in that first file. If your site is built with a tool that hides them, ask your developer to render the page on the server.

### 2. Make sure you haven't asked to be hidden

Websites can carry a "noindex" setting that tells search engines not to list them. Developers switch it on while a site is being built, and sometimes nobody switches it off. It can sit in the page or in a part of the server's reply you never see. It's the most expensive small mistake we know of, because everything else looks normal.

### 3. Check which address you call the original

A page can name its "canonical" address, which means the one Google should treat as the original. If the site moved and that line still points to the old address, you're sending Google to the wrong place, or to a page that no longer exists.

### 4. Write a title that answers a question

"Home" says nothing. "Urologist in Ghaziabad and Noida" says what and where. The title is often the line an assistant repeats when it mentions you.

### 5. Label the facts

There's a standard way to mark up your name, address, phone number and opening hours so that machines don't have to guess. It's called structured data. Visitors never see it, and it takes a developer an hour or two.

## What about llms.txt?

You may have read that every site needs a file called llms.txt, a short summary written for AI tools. It's cheap to add, and we publish one. But there's little sign so far that it changes who gets mentioned. Do the five things above first.

## Should you block AI crawlers?

That's your choice, and there are two separate questions in it. Some crawlers collect text to train models. Others fetch pages to answer a question someone is asking right now, and may link to you. You can block the first kind and allow the second, using a file called robots.txt. If you want to be found through AI answers, don't block the second kind by accident.

## What this doesn't promise

Nobody can guarantee that an assistant will recommend you. These fixes remove the reasons it can't. After that, it comes down to what it always has: being good at the work, saying clearly what you do, and having other people say so too.

**Try it:** [Check your own site](https://applair.in/lab/#site-check). It's free and needs no sign-up.

If it turns up something you'd like fixed, our first step is small, and you get a quote before we begin. [See the offers](https://applair.in/#offers), or talk it through with us.

---
Book a free 30-minute call: https://applair.in/book/
