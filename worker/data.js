// Plain-English questions over the sample orders, with the SQL shown.
//
// Model-written SQL only ever runs on ORDERS_DB, a separate D1 database that
// holds nothing but the made-up orders table. checkSql() is the second wall.

import { takeBoth } from "./guard.js";
import { runModel, SQL_MODEL } from "./ai.js";
import { EXAMPLES } from "./orders-examples.js";

const COLS = ["date", "channel", "city", "product", "qty", "revenue_inr", "returned"];
const WORDS = new Set(("select from where group by order having limit as and or not in is null like between case when then else end distinct asc desc on join left inner cast integer real text " +
  "sum count avg min max round substr strftime coalesce nullif lower upper abs orders " + COLS.join(" ")).split(" "));
const MAX_ROWS = 50;

/** Returns SQL that is safe to run, or throws. One SELECT, known words only. */
export function checkSql(raw) {
  const no = (why) => { throw new Error("That query was refused: " + why); };
  const sql = String(raw || "").replace(/^\s*```(?:sql)?/i, "").replace(/```\s*$/, "").trim().replace(/;\s*$/, "");
  if (!sql || sql.length > 1200) no("it is empty or too long.");
  if (!/^select\b/i.test(sql)) no("only SELECT is allowed.");
  const re = /\s+|'(?:[^']|'')*'|[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|\|\||<>|[<>!]=|[(),.*=<>+\-/%]/gy;
  const toks = [];
  while (re.lastIndex < sql.length) {
    const m = re.exec(sql);
    if (!m) no("it contains a character that isn't allowed.");
    if (m[0].trim()) toks.push(m[0]);
  }
  const aliases = new Set();
  toks.forEach((t, i) => {
    if (i && /^as$/i.test(toks[i - 1]) && /^[a-z_]/i.test(t)) {
      if (/^(_|sqlite|d1|pragma)/i.test(t)) no("that name isn't allowed.");
      aliases.add(t.toLowerCase());
    }
  });
  let tables = 0;
  toks.forEach((t, i) => {
    if ((t === "-" && toks[i + 1] === "-") || (t === "/" && toks[i + 1] === "*")) no("comments aren't allowed.");
    if (!/^[a-z_]/i.test(t)) return;
    const w = t.toLowerCase();
    if (!WORDS.has(w) && !aliases.has(w)) no(`"${t.slice(0, 30)}" isn't part of the sample table.`);
    if (w === "select" && i > 0) no("only one SELECT is allowed.");
    if (w === "orders") tables++;
    if ((w === "from" || w === "join") && String(toks[i + 1]).toLowerCase() !== "orders") no("only the orders table can be read.");
  });
  if (tables !== 1) no("it must read the orders table once.");
  return /\blimit\b/i.test(sql) ? sql : `${sql} LIMIT ${MAX_ROWS}`;
}

export function summarise(rows) {
  if (!rows.length) return "No rows matched.";
  const keys = Object.keys(rows[0]);
  const fmt = (v) => (v === null || v === "" ? "(blank)" : typeof v === "number" ? v.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : String(v));
  if (rows.length === 1) return keys.map((k) => `${k}: ${fmt(rows[0][k])}`).join(", ") + ".";
  return `${rows.length} rows. First: ${keys.map((k) => `${k} ${fmt(rows[0][k])}`).join(", ")}.`;
}

export function matchExample(q) {
  const t = String(q).toLowerCase().trim();
  return EXAMPLES.find((e) => e.q.toLowerCase() === t) || EXAMPLES.find((e) => e.words.every((w) => t.includes(w))) || null;
}

const SYSTEM = `You write one SQLite SELECT for a table called orders with columns: date (TEXT, YYYY-MM-DD), channel (TEXT: Website, Amazon, Instagram, Wholesale), city (TEXT, may be NULL), product (TEXT), qty (INTEGER), revenue_inr (INTEGER), returned (TEXT: yes or no). No subqueries, no joins, no comments. Name each computed column with AS. Answer with the SQL only. If the table can't answer the question, answer NO.`;

export async function askData(env, question, { ipKey }) {
  const q = String(question || "").trim().slice(0, 300);
  if (q.length < 5) throw new Error("Type a question about the orders.");
  const ex = matchExample(q);
  if (ex) {
    if (!env.ORDERS_DB) return { mode: "example", question: ex.q, sql: ex.sql, rows: ex.rows, summary: ex.summary };
    const rows = await run(env, ex.sql);
    // Same data, same query: if the rows match, the plain-words answer still holds.
    const same = JSON.stringify(rows) === JSON.stringify(ex.rows);
    return { mode: "example", question: ex.q, sql: ex.sql, rows, summary: same ? ex.summary : summarise(rows) };
  }
  const offline = { mode: "off", question: q, sql: null, rows: [], summary: "Free-form questions use an AI model with a daily limit, and it's off or used up right now. The four example questions always work." };
  if (!env.AI || !env.ORDERS_DB) return offline;
  if (!(await takeBoth(env, "data", ipKey, Number(env.DATA_RUNS_PER_VISITOR || 5), Number(env.DATA_RUNS_PER_DAY || 50)))) return offline;
  let sql;
  try {
    const out = await runModel(env, env.SQL_MODEL || SQL_MODEL, { max_tokens: 200, temperature: 0, messages: [{ role: "system", content: SYSTEM }, { role: "user", content: q }] });
    if (/^\W*no\b/i.test(out)) return { mode: "ai", question: q, sql: null, rows: [], summary: "The sample orders can't answer that. They hold date, channel, city, product, quantity, revenue and returns." };
    sql = checkSql(out);
  } catch (e) {
    return { mode: "ai", question: q, sql: null, rows: [], summary: /refused/.test(e.message) ? `${e.message} Our guard stopped it before it reached the database.` : "The model didn't answer. Please try one of the examples." };
  }
  try {
    const rows = await run(env, sql);
    return { mode: "ai", question: q, sql, rows, summary: summarise(rows) };
  } catch {
    return { mode: "ai", question: q, sql, rows: [], summary: "The database couldn't run that query. Try wording the question another way." };
  }
}

async function run(env, sql) {
  const { results } = await env.ORDERS_DB.prepare(checkSql(sql)).all();
  return results.slice(0, MAX_ROWS);
}
