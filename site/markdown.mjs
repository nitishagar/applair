// Turns our own simple HTML into Markdown. Not a general converter.
import { SITE } from "./config.mjs";

const ENT = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
const decode = (s) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENT[m]);
const strip = (s) => decode(s.replace(/<\/a>\s*<(span|a)/g, "</a>: <$1").replace(/<\/span>\s*<a/g, "</span> <a").replace(/<[^>]+>/g, "").replace(/ [→←]/g, "")).replace(/\s+/g, " ").trim();
const inline = (s) => decode(s
  .replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, h, t) => { const x = strip(t); return x ? `[${x}](${h.startsWith("/") || h.startsWith("#") ? SITE + (h.startsWith("#") ? "/" : "") + h : h})` : ""; })
  .replace(/<(strong|b)>([\s\S]*?)<\/\1>/g, (_, _t, x) => `**${strip(x)}**`)
  .replace(/<br\s*\/?>/g, " ").replace(/<\/a>\s*<a/g, "</a> <a").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function blocks(html) {
  const clean = html
    .replace(/<!-- example-shop:start -->[\s\S]*?<!-- example-shop:end -->/g, " ")
    .replace(/<(script|form|picture|nav)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<ol class="crumbs"[\s\S]*?<\/ol>/g, " ")
    .replace(/<p class="(?:offer|app)-links">[\s\S]*?<\/p>/g, " ")
    .replace(/<div class="(?:k)">([\s\S]*?)<\/div><div class="v">([\s\S]*?)<\/div>/g, "<li><strong>$1:</strong> $2</li>")
    .replace(/<dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd>/g, "<li><strong>$1:</strong> $2</li>");
  const out = [];
  const re = /<(h[1-4]|p|li|tr)\b[^>]*>([\s\S]*?)(?=<\/\1>)/g;
  let m;
  while ((m = re.exec(clean))) {
    let [, tag, inner] = m;
    // A list item or card may hold its own blocks; step inside instead.
    if (tag === "li" && /<(h[1-4]|p)\b/.test(inner)) { re.lastIndex = m.index + m[0].indexOf(">") + 1; continue; }
    if (tag === "tr") inner = (inner.match(/<t[hd]\b[^>]*>[\s\S]*?(?=<\/t[hd]>)/g) || []).join(" | ");
    const text = inline(inner);
    if (text) out.push({ tag, text, plain: strip(inner) });
  }
  return out;
}

export function toMarkdown(p) {
  const lines = [];
  let prev = "";
  for (const b of blocks(p.body)) {
    const item = b.tag === "li" || b.tag === "tr";
    if (!(item && (prev === "li" || prev === "tr"))) lines.push("");
    lines.push(b.tag[0] === "h" ? "#".repeat(Number(b.tag[1])) + " " + b.text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") : item ? "- " + b.text : b.text);
    prev = b.tag;
  }
  return `<!-- Markdown copy of ${SITE}${p.path} -->\n${lines.join("\n")}\n\n---\nBook a free 30-minute call: ${SITE}/book/\n`;
}

/**
 * One entry per heading, for the assistant's index. Short pages about one
 * thing (case studies, apps) stay whole. Link lists and the homepage's offer
 * summaries are left out, so the page with the full answer is found first.
 */
export function sections(p) {
  const name = p.name || p.title.split(" | ")[0];
  const whole = /^\/(work|apps)\//.test(p.path);
  const list = [];
  let cur = null;
  for (const b of blocks(p.body)) {
    if (b.tag === "h1" || (b.tag === "h2" && !whole)) {
      cur = { url: p.path, page: name, heading: b.plain, text: "" };
      list.push(cur);
    } else if (cur) cur.text += (cur.text ? (/[.!?:)]$/.test(cur.text) ? " " : ". ") : "") + b.plain;
  }
  return list
    .filter((s) => s.text.length > 40 && !/^(Related|Other services|See it working|What it costs|Five things we build)/.test(s.heading))
    .map((s) => ({ ...s, text: s.text.slice(0, 1600) }));
}
