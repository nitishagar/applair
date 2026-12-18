// Agentic workflow demo: an inbox triage agent for a small online shop.
//
// It reads one customer message, classifies it, looks the customer up in a
// sandbox CRM (fake data, below), applies the shop's written policy, drafts
// a reply, checks the draft against guardrails, and stops for a person to
// approve. Nothing is ever sent: the "tools" here only read fake data.
//
// Two modes:
// - "ai": Workers AI does the classifying and drafting, inside a daily
//   budget kept in D1. Used only when both env.AI and env.DB exist.
// - "rules": keyword rules and templates. Free, deterministic, always on.

import { takeBudget } from "./guard.js";

export const MODEL = "@cf/meta/llama-3.1-8b-instruct";

const CRM = {
  "asha@example.com": { name: "Asha", tier: "repeat", orders: [{ id: "A-1042", total: 38, status: "shipped", carrier_eta_days: 2 }] },
  "dev@example.com": { name: "Dev", tier: "new", orders: [{ id: "A-1077", total: 129, status: "delivered", carrier_eta_days: 0 }] },
  "sam@example.com": { name: "Sam", tier: "prospect", orders: [] },
};

const POLICY = {
  refundAutoLimit: 50, // refunds at or under this can be proposed; above needs a person
  slaHours: { high: 4, medium: 24, low: 72 },
};

export const SAMPLES = [
  { id: "refund-small", from: "asha@example.com", text: "Hi, order A-1042 arrived with a cracked lid. Can I get a refund or a replacement? Thanks, Asha" },
  { id: "refund-big", from: "dev@example.com", text: "This is the second time the blender (order A-1077) stopped working. I want my money back today or I'm disputing the charge." },
  { id: "lead", from: "sam@example.com", text: "We run 12 cafes and want to stock your cold brew. Can someone send wholesale pricing and set up a call next week?" },
];

export async function runTriage({ from, text }, env = {}, { ipKey = "anon" } = {}) {
  const message = String(text || "").slice(0, 1200).trim();
  const sender = String(from || "").slice(0, 120).trim().toLowerCase();
  if (message.length < 10) throw new Error("Write or pick a customer message first.");

  const trace = [];
  const t0 = Date.now();
  const step = (name, tool, input, output, mode) => trace.push({ name, tool, input, output, mode, ms: Date.now() - t0 });

  let mode = "rules";
  if (env.AI && env.DB) {
    const perVisitor = await takeBudget(env, `agent:${ipKey}`, Number(env.AGENT_RUNS_PER_VISITOR || 5));
    const global = perVisitor && (await takeBudget(env, "agent:all", Number(env.AGENT_RUNS_PER_DAY || 100)));
    if (global) mode = "ai";
  }

  // 1. Classify.
  let cls = classifyRules(message);
  if (mode === "ai") {
    const ai = await classifyAI(env, message).catch(() => null);
    if (ai) cls = ai; else mode = "rules";
  }
  step("Read and classify", "classify_message", { chars: message.length }, cls, mode);

  // 2. Look up the customer (sandbox CRM, read-only).
  const customer = CRM[sender] || null;
  const orderId = (message.match(/\b[A-Z]-\d{3,6}\b/) || [])[0] || null;
  const order = customer && customer.orders.find((o) => o.id === orderId) || (customer && customer.orders[0]) || null;
  step("Look up the customer", "crm.lookup", { email: sender || "(none)", order: orderId }, customer ? { name: customer.name, tier: customer.tier, order } : { found: false }, "tool");

  // 3. Apply the written policy.
  const plan = applyPolicy(cls, order);
  step("Apply the shop's policy", "policy.decide", { intent: cls.intent, orderTotal: order ? order.total : null }, plan, "rules");

  // 4. Draft the reply.
  let draft = draftTemplate(cls, customer, order, plan);
  if (mode === "ai") {
    const ai = await draftAI(env, message, customer, order, plan).catch(() => null);
    if (ai) draft = ai;
  }
  step("Draft a reply", "draft_reply", { tone: "friendly, brief" }, { draft }, mode);

  // 5. Guardrails on the draft.
  const checks = guardrails(draft, plan, order);
  if (checks.some((c) => !c.pass)) draft = draftTemplate(cls, customer, order, plan);
  step("Check the draft", "guardrails", { rules: checks.length }, { checks, replacedWithTemplate: checks.some((c) => !c.pass) }, "rules");

  // 6. Stop for a person.
  step("Wait for approval", "human.approve", { actions: plan.actions }, { status: "waiting", note: "Nothing is sent in this demo." }, "rules");

  return {
    mode,
    model: mode === "ai" ? MODEL : null,
    classification: cls,
    plan,
    draft,
    trace,
    approval: { required: true, reason: plan.needsPerson ? plan.why : "Every outgoing message waits for a person in this demo." },
  };
}

export function classifyRules(text) {
  const t = text.toLowerCase();
  let intent = "other";
  if (/(refund|money back|replace|replacement|broken|cracked|damaged|stopped working)/.test(t)) intent = "refund";
  else if (/(where is|tracking|delivery|arrive|shipped)/.test(t)) intent = "order_status";
  else if (/(wholesale|pricing|quote|stock your|partnership|bulk|call next week)/.test(t)) intent = "sales_lead";
  else if (/(bug|error|can't log in|cannot log in|crash)/.test(t)) intent = "bug_report";
  let urgency = "low";
  if (/(today|asap|urgent|dispute|chargeback|lawyer|second time)/.test(t)) urgency = "high";
  else if (intent === "refund" || intent === "sales_lead") urgency = "medium";
  const sentiment = /(second time|dispute|angry|terrible|worst)/.test(t) ? "upset" : "neutral";
  return { intent, urgency, sentiment };
}

function applyPolicy(cls, order) {
  const actions = [];
  let needsPerson = false;
  let why = "";
  if (cls.intent === "refund") {
    if (!order) { needsPerson = true; why = "No matching order was found."; actions.push("ask for the order number"); }
    else if (order.total <= POLICY.refundAutoLimit) actions.push(`propose a refund of $${order.total} or a free replacement`);
    else { needsPerson = true; why = `The order is $${order.total}, above the $${POLICY.refundAutoLimit} limit for automatic offers.`; actions.push("escalate to the owner with the order history"); }
  } else if (cls.intent === "sales_lead") {
    actions.push("create a lead in the CRM", "offer two call times", "attach the wholesale price sheet");
  } else if (cls.intent === "order_status") {
    actions.push(order ? "share the carrier status" : "ask for the order number");
  } else {
    actions.push("route to the shared inbox");
  }
  if (cls.urgency === "high") { needsPerson = true; why = why || "The message is urgent and the customer is upset."; }
  return { actions, needsPerson, why, replyWithinHours: POLICY.slaHours[cls.urgency] || 72 };
}

function draftTemplate(cls, customer, order, plan) {
  const name = customer ? customer.name : "there";
  if (cls.intent === "refund" && order && !plan.needsPerson) {
    return `Hi ${name}, I'm sorry order ${order.id} arrived damaged. I can refund the $${order.total} or send a replacement at no cost, whichever you prefer. Just reply with your choice.`;
  }
  if (cls.intent === "refund") {
    return `Hi ${name}, I'm sorry about the trouble with ${order ? "order " + order.id : "your order"}. I've passed this to the owner, who will reply to you directly today.`;
  }
  if (cls.intent === "sales_lead") {
    return `Hi ${name}, thanks for reaching out. I've attached our wholesale price sheet. Would Tuesday at 11am or Thursday at 3pm work for a short call?`;
  }
  if (cls.intent === "order_status" && order) {
    return `Hi ${name}, order ${order.id} is ${order.status}. The carrier shows about ${order.carrier_eta_days} more day(s).`;
  }
  return `Hi ${name}, thanks for your message. Someone from the team will reply within ${plan.replyWithinHours} hours.`;
}

export function guardrails(draft, plan, order) {
  const d = String(draft || "");
  const amounts = (d.match(/\$\s?(\d+(?:\.\d+)?)/g) || []).map((x) => Number(x.replace(/[^\d.]/g, "")));
  const maxAllowed = plan.needsPerson || !order ? 0 : Math.min(order.total, POLICY.refundAutoLimit);
  return [
    { rule: "No money offered beyond what policy allows", pass: amounts.every((a) => a <= maxAllowed) },
    { rule: "No promised delivery date", pass: !/\b(guarantee|by (monday|tuesday|wednesday|thursday|friday|tomorrow))\b/i.test(d) || /(tuesday at 11am|thursday at 3pm)/i.test(d) },
    { rule: "Under 80 words", pass: d.split(/\s+/).length <= 80 },
    { rule: "No other customer's email", pass: !Object.keys(CRM).some((e) => d.includes(e)) },
  ];
}

async function classifyAI(env, message) {
  const r = await env.AI.run(MODEL, {
    max_tokens: 60,
    messages: [
      { role: "system", content: "Classify a customer message for a small online shop. Answer with JSON only: {\"intent\": one of refund|order_status|sales_lead|bug_report|other, \"urgency\": low|medium|high, \"sentiment\": neutral|upset|happy}." },
      { role: "user", content: message },
    ],
  });
  const j = JSON.parse(String(r.response || "").match(/\{[\s\S]*\}/)[0]);
  const intents = ["refund", "order_status", "sales_lead", "bug_report", "other"];
  if (!intents.includes(j.intent)) return null;
  return { intent: j.intent, urgency: ["low", "medium", "high"].includes(j.urgency) ? j.urgency : "medium", sentiment: String(j.sentiment || "neutral").slice(0, 12) };
}

async function draftAI(env, message, customer, order, plan) {
  const facts = JSON.stringify({ customer: customer ? { name: customer.name } : null, order, allowedActions: plan.actions, needsPerson: plan.needsPerson });
  const r = await env.AI.run(MODEL, {
    max_tokens: 140,
    messages: [
      { role: "system", content: "You write short, warm replies for a small shop. Use only the facts given. Never offer money or dates beyond allowedActions. If needsPerson is true, say the owner will reply today and offer nothing else. Under 70 words. Reply text only." },
      { role: "user", content: `Facts: ${facts}\n\nCustomer message: ${message}` },
    ],
  });
  const out = String(r.response || "").trim();
  return out ? out.slice(0, 600) : null;
}
