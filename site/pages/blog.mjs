import { SITE, UPDATED } from "../config.mjs";
import { bookBtn, orgRef } from "../parts.mjs";
import { crumbs, crumbsLd, esc } from "../layout.mjs";

const POSTS = [
  {
    slug: "what-ai-assistants-see", title: "What AI assistants see when they read your website",
    desc: "Many AI assistants read only the plain text a server sends. Here's how to see what they see, and the five fixes that matter most.",
    demo: ["/lab/#site-check", "Check your own site"],
    html: `
  <p>Open your website on your phone. You see photos, colours, a menu and a button. Now imagine someone reading you only the words, in order, with the pictures taken away. That's close to what an AI assistant gets when it looks at your site.</p>
  <p>This matters because people now ask ChatGPT, Claude or Google's AI answers things like "Which urologist near Nehru Nagar sees patients on Saturday?" If your site can't answer that in plain text, the assistant will use someone else's.</p>
  <h2>The page before the page</h2>
  <p>When a browser opens a page, the server first sends a text file called HTML. On many modern sites that file is almost empty. It holds a title and some scripts, and the scripts then build the page you see.</p>
  <p>Your browser runs those scripts. Google usually does too, though sometimes later. Many AI crawlers don't run them at all. They read the first file, find no words, and move on. The owner never notices, because the site looks perfect to a person.</p>
  <p>You can test this in a minute. Open your site on a computer, right-click and choose "View page source". Press Ctrl+F and search for a sentence you know is on the page. If it isn't there, a lot of machines can't see it either.</p>
  <h2>Five things worth fixing first</h2>
  <h3>1. Put your main words in the HTML</h3>
  <p>What you do, where you do it, when you're open and how to reach you should all be in that first file. If your site is built with a tool that hides them, ask your developer to render the page on the server.</p>
  <h3>2. Make sure you haven't asked to be hidden</h3>
  <p>Websites can carry a "noindex" setting that tells search engines not to list them. Developers switch it on while a site is being built, and sometimes nobody switches it off. It can sit in the page or in a part of the server's reply you never see. It's the most expensive small mistake we know of, because everything else looks normal.</p>
  <h3>3. Check which address you call the original</h3>
  <p>A page can name its "canonical" address, which means the one Google should treat as the original. If the site moved and that line still points to the old address, you're sending Google to the wrong place, or to a page that no longer exists.</p>
  <h3>4. Write a title that answers a question</h3>
  <p>"Home" says nothing. "Urologist in Ghaziabad and Noida" says what and where. The title is often the line an assistant repeats when it mentions you.</p>
  <h3>5. Label the facts</h3>
  <p>There's a standard way to mark up your name, address, phone number and opening hours so that machines don't have to guess. It's called structured data. Visitors never see it, and it takes a developer an hour or two.</p>
  <h2>What about llms.txt?</h2>
  <p>You may have read that every site needs a file called llms.txt, a short summary written for AI tools. It's cheap to add, and we publish one. But there's little sign so far that it changes who gets mentioned. Do the five things above first.</p>
  <h2>Should you block AI crawlers?</h2>
  <p>That's your choice, and there are two separate questions in it. Some crawlers collect text to train models. Others fetch pages to answer a question someone is asking right now, and may link to you. You can block the first kind and allow the second, using a file called robots.txt. If you want to be found through AI answers, don't block the second kind by accident.</p>
  <h2>What this doesn't promise</h2>
  <p>Nobody can guarantee that an assistant will recommend you. These fixes remove the reasons it can't. After that, it comes down to what it always has: being good at the work, saying clearly what you do, and having other people say so too.</p>`,
  },
  {
    slug: "three-spreadsheet-problems", title: "Three data problems hiding in most spreadsheets",
    desc: "Duplicate rows, blanks and mixed-up dates make charts wrong without any warning. How to find each one in a few minutes.",
    demo: ["/lab/#data-demo", "Check a spreadsheet"],
    html: `
  <p>A chart looks certain. It has clean bars and round numbers, and it goes straight into a decision. The spreadsheet behind it might have the same order in it twice, and the chart will never tell you.</p>
  <p>We built a small checker that looks for this kind of problem before drawing anything. Our sample file holds six months of made-up orders for a coffee brand: 133 rows, seven columns, nothing unusual. It still has every problem below, because we put them there. They're the ones that turn up in real files.</p>
  <h2>1. The same row, twice</h2>
  <p>Duplicates usually come from good intentions. Someone exports January to March, someone else exports March to May, and both are pasted into one sheet. Now March counts double. Or a payment is retried and the order is saved again.</p>
  <p>The total goes up, so it feels like good news. That's why nobody questions it.</p>
  <p><strong>How to find it:</strong> in Excel or Google Sheets, select the whole table and use "Remove duplicates" on a copy. It tells you how many rows it removed. If the answer isn't zero, find out why before you delete anything. Two customers really can buy the same thing on the same day, so an order number is the only safe way to tell.</p>
  <h2>2. Blanks that aren't zero</h2>
  <p>A blank cell can mean "none", "we don't know" or "nobody filled it in". A spreadsheet treats them all the same way, and not always the way you'd expect. An average skips blanks. A count may or may not include them. A chart by city either drops those rows or puts them in a bar with no name.</p>
  <p>In our sample, three orders have no city. If you ask which city sells best, those orders belong to none of them, and the city totals no longer add up to the real total.</p>
  <p><strong>How to find it:</strong> filter each column for blanks and count them. Then decide what a blank means in that column and write it down. "No city = phone order" is a useful fact. An unexplained gap is a question somebody will ask in the worst possible meeting.</p>
  <h2>3. Dates and signs that mean two things</h2>
  <p>Is 03/04/2026 the third of April or the fourth of March? It depends on who typed it. When one file mixes both styles, some orders jump to another month. Nothing turns red. The monthly chart is simply wrong.</p>
  <p>Minus signs cause the same kind of trouble. Our sample has an order with a quantity of minus two. Is it a refund or a typo? If refunds are sometimes a minus and sometimes a "returned: yes" in another column, you'll either subtract them twice or not at all.</p>
  <p><strong>How to find it:</strong> sort by date and look at the first and last rows. Wrong dates often collect at the ends. Then sort each number column and look at the smallest values. Choose one date style, year first (2026-04-03), because it can't be misread. Choose one way to record a refund.</p>
  <h2>Why it keeps coming back</h2>
  <p>You can clean a file by hand this afternoon. Next month there'll be a new export with new problems, and you'll be busier. The lasting fix is to make the check automatic: run the same tests every time new data arrives, and get a message when something looks wrong. The dashboard should also say when its data was last checked.</p>
  <p>That's what people mean by a data platform, and it doesn't have to be large. For a small shop it can be two or three sources, a nightly check and one page of charts.</p>
  <h2>Where to begin</h2>
  <p>Take the one spreadsheet you use to make decisions. Look for duplicates, blanks and odd dates, in that order. If you find nothing, good: you can trust that chart a little more. If you find something, work out how long it's been there. That tells you how much the problem is worth fixing.</p>`,
  },
  {
    slug: "why-ai-agents-need-approval", title: "Why an AI agent needs an approval step",
    desc: "An AI agent that can act can also act wrongly. Where to put the human check, what it should show, and when you can remove it.",
    demo: ["/lab/#agent-demo", "Run the inbox agent"],
    html: `
  <p>A chatbot that gets something wrong gives you a bad answer. An agent that gets something wrong sends the email, issues the refund or changes the record. The difference is that an agent can act. That's why it's useful, and it's also why it needs a place to stop.</p>
  <h2>A short example</h2>
  <p>Our demo agent looks after the inbox of a made-up shop. One message says: "This is the second time the blender stopped working. I want my money back today or I'm disputing the charge."</p>
  <p>A quick and friendly AI might write back at once: "So sorry! I've refunded your $129." That's kind, fast, and against this shop's rules, which say any refund above $50 goes to the owner.</p>
  <p>Our agent finds the order, reads the policy and sees that the amount is over the limit. It drafts a reply that promises nothing except that the owner will be in touch, and then it waits. A person reads the draft and presses Approve or Send back.</p>
  <h2>Three layers, not one</h2>
  <p>The approval button is the last of three protections. Each one catches what the others miss.</p>
  <h3>The policy is written down</h3>
  <p>The $50 limit isn't a suggestion in the AI's instructions. It's a rule in ordinary code that runs whatever the AI says. If something must never happen, don't leave it to a model's judgement.</p>
  <h3>The draft is checked</h3>
  <p>Before a person sees the reply, simple tests run on it. Does it offer more money than the policy allows? Does it promise a delivery date? Does it mention another customer? If any test fails, the draft is thrown away and a safe standard reply takes its place.</p>
  <h3>A person decides</h3>
  <p>Rules and tests only catch the mistakes you thought of. A person catches the rest: the regular customer who deserves an exception, or the message that's really a cry for help.</p>
  <h2>What makes a good approval step</h2>
  <p>A bad one is a pop-up that says "Continue?" People press yes without reading, and you've added a click and no safety. A good one has four things:</p>
  <ul>
    <li><strong>The exact action.</strong> Show the full reply and the amount, not "The agent wants to respond".</li>
    <li><strong>The reason.</strong> Say which facts it used and which rule applied.</li>
    <li><strong>An easy no.</strong> Sending it back should take one click and leave room to say why. Those reasons become your next set of tests.</li>
    <li><strong>The right number of stops.</strong> If everything needs approval, people stop reading. Save it for money, customers and anything you can't undo.</li>
  </ul>
  <h2>When can you take it away?</h2>
  <p>For some actions, quite soon. Keep a record of every draft and what the person did with it. If people approve one type of reply hundreds of times without changing a word, that type can go out alone. Replies to "Where is my order?" often get there first.</p>
  <p>Widen it slowly. Start with one type of message, watch it for a month, and keep checking a sample after that. Policies change, products change, and a reply that was right in June can be wrong in October.</p>
  <p>For others, never. Large refunds, legal complaints and anything about someone's health should always reach a person. You aren't aiming for zero approvals. You want your staff's attention spent where it changes the result.</p>
  <h2>Questions to ask anyone selling you an agent</h2>
  <ol>
    <li>What can it do without asking me?</li>
    <li>Where is that limit set, in the AI's instructions or in code?</li>
    <li>Can I see every step it took last Tuesday?</li>
    <li>What happens when it reaches its spending limit?</li>
    <li>How do I switch it off?</li>
  </ol>
  <p>If the answers are vague, the agent isn't ready for your customers. Clear answers are a good sign that whoever built it has seen one go wrong.</p>`,
  },
  {
    slug: "ai-demos-on-a-free-plan", title: "How we run live AI demos on a free plan",
    desc: "Six public demos, anyone can use them, and a hosting bill of zero. The four rules that keep an AI feature from costing more than it earns.",
    demo: ["/lab/", "Try the demos"],
    html: `
  <p>Putting a live AI demo on a public website sounds like a good way to get a surprising bill. Anyone can use it, including a script that calls it ten thousand times overnight. Ours is designed to run on Cloudflare's free plan, and the same four rules work for a paid product.</p>
  <h2>Rule 1: Use AI only where it earns its place</h2>
  <p>We have six demos. Most of them don't need an AI model at all.</p>
  <ul>
    <li>The website check follows fixed rules. It either finds a page title or it doesn't.</li>
    <li>The spreadsheet check runs in your browser. It costs us nothing, and your file stays private.</li>
    <li>The security scan also runs in your browser.</li>
    <li>The request board sorts by simple word rules.</li>
  </ul>
  <p>That leaves the inbox agent, the assistant and free-form questions about the sample data. Those are the jobs where wording varies too much for rules. Before you pay for AI, ask whether a rule would do. Rules are faster and cheaper, and they give the same answer every time.</p>
  <h2>Rule 2: Set a limit in code, before the call</h2>
  <p>Cloudflare's free plan includes 10,000 "neurons" a day, their unit for AI work. We count every AI run in a small database before we make it. Each visitor gets a few runs a day, and all visitors together share a fixed total. If the count is over the limit, the call never happens.</p>
  <p>The order matters. Plenty of systems add up the cost afterwards and send an alert. An alert at 3 a.m. tells you about money you've already spent.</p>
  <p>We also decided what happens if the counter itself breaks. Our code treats "I can't check the budget" as "there is no budget". The demo gets simpler, and the bill doesn't grow.</p>
  <h2>Rule 3: Have a mode that works without AI</h2>
  <p>When the budget is used up, nobody sees an error page. The agent switches to written rules and templates. The assistant quotes the right page word for word instead of rewording it. The data demo offers four questions with ready-made queries.</p>
  <p>This takes more work up front, and it pays off in ways we didn't plan for. The site still works if the AI service has a bad day. We can test almost everything without spending anything. And it shows how much of the value came from the AI in the first place.</p>
  <h2>Rule 4: Pick the smallest model that passes your tests</h2>
  <p>Bigger models cost many times more per word. Most of our demo tasks are short: put this message in one of five groups, or write three polite sentences from these facts. A small model is enough, and we check its work in code afterwards. Only one task gets a larger model, which is turning a question into a database query, because small mistakes there give wrong numbers.</p>
  <p>You can't choose this way without tests. Write down twenty real examples with the right answers first. Then try the cheapest model and move up only when it fails.</p>
  <h2>What this means for your project</h2>
  <p>Before you approve an AI feature, ask for three numbers: what one use costs, how many uses you expect in a day, and what the daily limit is. Multiply the first two. If the result is close to the limit on a normal day, you'll reach it on a busy one, so ask what your customers will see when that happens.</p>
  <p>A free plan won't suit a busy product, and it doesn't need to. What should carry over is the habit: decide the most you're willing to spend, put it in the code, and make sure the thing still works when you get there.</p>`,
  },
];

const words = (h) => h.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
const nice = new Date(UPDATED).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const posts = POSTS.map((p) => ({ ...p, words: words(p.html) }));

const index = {
  path: "/blog/", md: true, title: "Blog: websites, data and AI in plain words | AppLair",
  description: "Short, practical posts for business owners on websites, spreadsheets and AI agents. Each one comes with a live demo you can try.",
  jsonld: [{ "@type": "Blog", name: "AppLair blog", url: SITE + "/blog/", publisher: orgRef }, crumbsLd([["Home", "/"], ["Blog", null]], "/blog/")],
  body: `
<main class="doc">
${crumbs([["Home", "/"], ["Blog", null]])}
  <h1>Blog</h1>
  <p class="lede">For business owners, in plain words. Each post comes with a demo you can try.</p>
  <ul class="apps-list">
${posts.map((p) => `    <li><a href="/blog/${p.slug}/"><span class="name">${esc(p.title)}</span><span class="desc">${esc(p.desc)}</span></a></li>`).join("\n")}
  </ul>
</main>`,
};

export default [index, ...posts.map((p) => {
  const path = `/blog/${p.slug}/`;
  const trail = [["Home", "/"], ["Blog", "/blog/"], [p.title, null]];
  return {
    path, md: true, type: "article", title: `${p.title} | AppLair`, description: p.desc,
    jsonld: [
      { "@type": "Article", headline: p.title, description: p.desc, url: SITE + path, mainEntityOfPage: SITE + path, datePublished: UPDATED, dateModified: UPDATED, image: SITE + "/assets/og-image.png", author: orgRef, publisher: orgRef },
      crumbsLd(trail, path),
    ],
    body: `
<main class="doc post">
${crumbs(trail)}
  <h1>${esc(p.title)}</h1>
  <p class="updated">${nice} · ${Math.max(1, Math.round(p.words / 220))} minute read</p>${p.html}
  <aside class="post-end">
    <p><strong>Try it:</strong> <a href="${p.demo[0]}">${p.demo[1]}</a>. It's free and needs no sign-up.</p>
    <p>If it turns up something you'd like fixed, our first step is small, and you get a quote before we begin. <a href="/#offers">See the offers</a>, or talk it through with us.</p>
    ${bookBtn()}
  </aside>
</main>`,
  };
})];
