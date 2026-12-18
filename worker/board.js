// Intake-to-board demo. A request sorts itself into a column on a shared board.
// Other visitors see initials, type and time only. The message text is used
// for sorting and then dropped, so nobody can publish text on our site.
//
// Pages Functions can't run cron jobs, so the nightly reset works by date:
// the board shows today's rows only (UTC) and each write deletes older ones.

import { takeBoth, today } from "./guard.js";

export const TYPES = ["Booking", "Quote", "Question", "Problem"];
export const COLUMNS = ["Needs a reply today", "Bookings", "Quotes", "Questions"];

export function sortRequest(type, message) {
  const t = String(message).toLowerCase();
  if (type === "Problem" || /(urgent|asap|today|emergency|broken|not working|refund|complain|severe|pain)/.test(t)) return { column: COLUMNS[0], why: "It reads as urgent or as a problem." };
  if (type === "Booking" || /(book|appointment|slot|visit|reschedul|table for)/.test(t)) return { column: COLUMNS[1], why: "It asks for a time." };
  if (type === "Quote" || /(price|quote|cost|how much|rate card|bulk|wholesale)/.test(t)) return { column: COLUMNS[2], why: "It asks about price." };
  return { column: COLUMNS[3], why: "Nothing urgent, no time and no price, so it's a question." };
}

export const initials = (name) => (String(name).normalize("NFC").match(/\p{L}+/gu) || []).slice(0, 2).map((w) => [...w][0].toUpperCase()).join("") || "?";

export async function listBoard(env) {
  if (!env.DB) return { shared: false, columns: COLUMNS, cards: [] };
  const { results } = await env.DB.prepare("SELECT id, initials, type, col, created_at FROM board WHERE day = ?1 ORDER BY id DESC LIMIT 50").bind(today()).all();
  return { shared: true, columns: COLUMNS, cards: results };
}

export async function addRequest(env, body, { ipKey }) {
  const name = String(body.name || "").trim().slice(0, 60);
  const message = String(body.message || "").trim().slice(0, 500);
  const type = TYPES.includes(body.type) ? body.type : "Question";
  if (!name) throw new Error("Add a name. A made-up one is fine.");
  if (message.length < 5) throw new Error("Write a short message.");
  const { column, why } = sortRequest(type, message);
  const card = { initials: initials(name), type, col: column, created_at: Date.now() };
  if (!env.DB) return { shared: false, card, why };
  if (!(await takeBoth(env, "board", ipKey, 10, Number(env.BOARD_PER_DAY || 200)))) {
    throw new Error("The board is full for today. It clears at midnight UTC, so please try tomorrow.");
  }
  await env.DB.prepare("DELETE FROM board WHERE day < ?1").bind(today()).run();
  const row = await env.DB.prepare("INSERT INTO board (day, initials, type, col, created_at) VALUES (?1, ?2, ?3, ?4, ?5) RETURNING id")
    .bind(today(), card.initials, card.type, card.col, card.created_at).first();
  return { shared: true, card: { id: row.id, ...card }, why };
}
