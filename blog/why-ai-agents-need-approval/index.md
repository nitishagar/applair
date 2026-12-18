<!-- Markdown copy of https://applair.in/blog/why-ai-agents-need-approval/ -->

# Why an AI agent needs an approval step

18 December 2026 · 3 minute read

A chatbot that gets something wrong gives you a bad answer. An agent that gets something wrong sends the email, issues the refund or changes the record. The difference is that an agent can act. That's why it's useful, and it's also why it needs a place to stop.

## A short example

Our demo agent looks after the inbox of a made-up shop. One message says: "This is the second time the blender stopped working. I want my money back today or I'm disputing the charge."

A quick and friendly AI might write back at once: "So sorry! I've refunded your $129." That's kind, fast, and against this shop's rules, which say any refund above $50 goes to the owner.

Our agent finds the order, reads the policy and sees that the amount is over the limit. It drafts a reply that promises nothing except that the owner will be in touch, and then it waits. A person reads the draft and presses Approve or Send back.

## Three layers, not one

The approval button is the last of three protections. Each one catches what the others miss.

### The policy is written down

The $50 limit isn't a suggestion in the AI's instructions. It's a rule in ordinary code that runs whatever the AI says. If something must never happen, don't leave it to a model's judgement.

### The draft is checked

Before a person sees the reply, simple tests run on it. Does it offer more money than the policy allows? Does it promise a delivery date? Does it mention another customer? If any test fails, the draft is thrown away and a safe standard reply takes its place.

### A person decides

Rules and tests only catch the mistakes you thought of. A person catches the rest: the regular customer who deserves an exception, or the message that's really a cry for help.

## What makes a good approval step

A bad one is a pop-up that says "Continue?" People press yes without reading, and you've added a click and no safety. A good one has four things:

- **The exact action.** Show the full reply and the amount, not "The agent wants to respond".
- **The reason.** Say which facts it used and which rule applied.
- **An easy no.** Sending it back should take one click and leave room to say why. Those reasons become your next set of tests.
- **The right number of stops.** If everything needs approval, people stop reading. Save it for money, customers and anything you can't undo.

## When can you take it away?

For some actions, quite soon. Keep a record of every draft and what the person did with it. If people approve one type of reply hundreds of times without changing a word, that type can go out alone. Replies to "Where is my order?" often get there first.

Widen it slowly. Start with one type of message, watch it for a month, and keep checking a sample after that. Policies change, products change, and a reply that was right in June can be wrong in October.

For others, never. Large refunds, legal complaints and anything about someone's health should always reach a person. You aren't aiming for zero approvals. You want your staff's attention spent where it changes the result.

## Questions to ask anyone selling you an agent

- What can it do without asking me?
- Where is that limit set, in the AI's instructions or in code?
- Can I see every step it took last Tuesday?
- What happens when it reaches its spending limit?
- How do I switch it off?

If the answers are vague, the agent isn't ready for your customers. Clear answers are a good sign that whoever built it has seen one go wrong.

**Try it:** [Run the inbox agent](https://applair.in/lab/#agent-demo). It's free and needs no sign-up.

If it turns up something you'd like fixed, our first step is small, and you get a quote before we begin. [See the offers](https://applair.in/#offers), or talk it through with us.

---
Book a free 30-minute call: https://applair.in/book/
