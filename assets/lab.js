// AppLair Lab: client code for the three demos.
// Everything is built with textContent, never innerHTML, so nothing a
// visited site or a CSV says can run as markup on this page.
(function () {
  "use strict";

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function busy(out, msg) { clear(out); out.appendChild(el("p", "lab-busy", msg)); }
  function fail(out, msg) { clear(out); out.appendChild(el("p", "lab-error", msg)); }

  async function post(path, payload) {
    const r = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    let j = null;
    try { j = await r.json(); } catch (e) { /* not JSON: the demo server isn't there */ }
    if (!j) throw new Error("The demo server isn't answering right now. Please try again later.");
    if (!r.ok) throw new Error(j.error || "Something went wrong.");
    return j.result;
  }

  // ---------- Demo 1: website check ----------
  const LEVELS = [
    { key: "fix", label: "Fix first", cls: "lvl-fix" },
    { key: "next", label: "Plan next", cls: "lvl-next" },
    { key: "later", label: "Fine for now", cls: "lvl-later" },
    { key: "ok", label: "Passing", cls: "lvl-ok" },
  ];

  const auditForm = document.getElementById("audit-form");
  const auditOut = document.getElementById("audit-out");
  if (auditForm && auditOut) {
    auditForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const url = auditForm.elements.url.value.trim();
      if (!url) return;
      busy(auditOut, "Checking " + url + " …");
      try {
        renderAudit(await post("/api/audit", { url: url }));
      } catch (err) {
        fail(auditOut, err.message);
      }
    });
  }

  function renderAudit(r) {
    clear(auditOut);
    const head = el("div", "audit-head");
    const score = el("div", "audit-score");
    score.appendChild(el("span", "n", r.score));
    score.appendChild(el("span", "of", "/ 100"));
    head.appendChild(score);
    const meta = el("div", "audit-meta");
    meta.appendChild(el("p", "audit-url", r.url));
    meta.appendChild(el("p", "audit-sub", r.counts.fix + " to fix first · " + r.counts.next + " to plan next · " + r.counts.later + " fine for now · HTML in " + r.ms + " ms"));
    head.appendChild(meta);
    auditOut.appendChild(head);

    LEVELS.forEach((lv) => {
      const items = r.findings.filter((f) => f.level === lv.key);
      if (!items.length) return;
      const box = el("div", "audit-group " + lv.cls);
      box.appendChild(el("h3", null, lv.label + " (" + items.length + ")"));
      const ul = el("ul");
      items.forEach((f) => {
        const li = el("li");
        li.appendChild(el("span", "f-area", f.area));
        li.appendChild(el("strong", null, f.title));
        li.appendChild(el("span", "f-ev", f.evidence));
        if (f.fix) li.appendChild(el("span", "f-fix", f.fix));
        ul.appendChild(li);
      });
      box.appendChild(ul);
      auditOut.appendChild(box);
    });

    if (r.agents && r.agents.length) {
      const t = el("table", "lab-table");
      const cap = el("caption", null, "AI crawlers in your robots.txt (allowing or blocking training crawlers is your call)");
      t.appendChild(cap);
      const hr = el("tr");
      ["Crawler", "Company", "Used for", "Allowed"].forEach((h) => hr.appendChild(el("th", null, h)));
      t.appendChild(hr);
      r.agents.forEach((a) => {
        const tr = el("tr");
        tr.appendChild(el("td", null, a.token));
        tr.appendChild(el("td", null, a.owner));
        tr.appendChild(el("td", null, a.kind));
        tr.appendChild(el("td", a.allowed ? "yes" : "no", a.allowed ? "Yes" : "No"));
        t.appendChild(tr);
      });
      auditOut.appendChild(t);
    }

    if (r.offer) {
      const o = el("div", "lab-offer");
      o.appendChild(el("p", null, r.offer.text));
      const a = el("a", "btn btn-primary", "Talk it through, free →");
      a.href = "mailto:projects@applair.in?subject=" + encodeURIComponent("Website check: " + r.url);
      o.appendChild(a);
      auditOut.appendChild(o);
    }
  }

  // ---------- Demo 2: data ----------
  const dataOut = document.getElementById("data-out");
  const dataSample = document.getElementById("data-sample");
  const dataFile = document.getElementById("data-file");
  if (dataOut && dataSample && dataFile) {
    dataSample.addEventListener("click", async () => {
      busy(dataOut, "Loading sample orders …");
      try {
        const r = await fetch("/data/sample-orders.csv");
        if (!r.ok) throw new Error("Couldn't load the sample.");
        renderData(parseCSV(await r.text()), "Sample: six months of orders for a small coffee brand (made-up data)");
      } catch (e) { fail(dataOut, e.message); }
    });
    dataFile.addEventListener("change", () => {
      const f = dataFile.files && dataFile.files[0];
      if (!f) return;
      if (f.size > 5 * 1024 * 1024) { fail(dataOut, "Please pick a CSV under 5 MB for this demo."); return; }
      const rd = new FileReader();
      rd.onload = () => {
        try { renderData(parseCSV(String(rd.result)), f.name + " (read on your device only)"); }
        catch (e) { fail(dataOut, "That file couldn't be read as CSV."); }
      };
      rd.readAsText(f);
    });
  }

  function parseCSV(text) {
    const rows = [];
    let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); cell = "";
        if (row.length > 1 || row[0] !== "") rows.push(row);
        row = [];
      } else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    if (rows.length < 2) throw new Error("Not enough rows.");
    const header = rows[0].map((h, i) => h.trim() || "column_" + (i + 1));
    return { header: header, rows: rows.slice(1, 50001) };
  }

  function profile(d) {
    const cols = d.header.map((name, i) => {
      const vals = d.rows.map((r) => (r[i] == null ? "" : String(r[i]).trim()));
      const filled = vals.filter((v) => v !== "");
      const nums = filled.filter((v) => /^-?\d+(\.\d+)?$/.test(v.replace(/,/g, "")));
      const dates = filled.filter((v) => /^\d{4}-\d{2}-\d{2}/.test(v) || /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(v));
      let type = "text";
      if (filled.length && nums.length / filled.length > 0.9) type = "number";
      else if (filled.length && dates.length / filled.length > 0.9) type = "date";
      const distinct = new Set(filled).size;
      const negatives = type === "number" ? nums.filter((v) => Number(v.replace(/,/g, "")) < 0).length : 0;
      return { name: name, i: i, type: type, blanks: vals.length - filled.length, distinct: distinct, negatives: negatives, mixedDateFormats: type === "date" && dates.some((v) => !/^\d{4}-/.test(v)) && dates.some((v) => /^\d{4}-/.test(v)) };
    });
    const seen = new Set();
    let dupes = 0;
    d.rows.forEach((r) => { const k = r.join("\u0001"); if (seen.has(k)) dupes++; else seen.add(k); });
    const ragged = d.rows.filter((r) => r.length !== d.header.length).length;
    return { cols: cols, dupes: dupes, ragged: ragged };
  }

  function renderData(d, label) {
    const p = profile(d);
    clear(dataOut);
    dataOut.appendChild(el("p", "audit-url", label));
    dataOut.appendChild(el("p", "audit-sub", d.rows.length + " rows · " + d.header.length + " columns"));

    const issues = [];
    if (p.dupes) issues.push(p.dupes + " duplicate row(s). Totals will be counted twice.");
    if (p.ragged) issues.push(p.ragged + " row(s) have the wrong number of columns.");
    p.cols.forEach((c) => {
      if (c.blanks) issues.push(c.name + ": " + c.blanks + " blank value(s).");
      if (c.negatives) issues.push(c.name + ": " + c.negatives + " negative value(s). Refunds, or typos?");
      if (c.mixedDateFormats) issues.push(c.name + ": dates are written in more than one format.");
    });
    const box = el("div", "audit-group " + (issues.length ? "lvl-next" : "lvl-ok"));
    box.appendChild(el("h3", null, issues.length ? "Data health: " + issues.length + " thing(s) to check before you trust a chart" : "Data health: no problems found"));
    if (issues.length) {
      const ul = el("ul");
      issues.slice(0, 12).forEach((t) => ul.appendChild(el("li", null, t)));
      box.appendChild(ul);
    }
    dataOut.appendChild(box);

    const t = el("table", "lab-table");
    t.appendChild(el("caption", null, "Columns we found"));
    const hr = el("tr");
    ["Column", "Type", "Distinct", "Blank"].forEach((h) => hr.appendChild(el("th", null, h)));
    t.appendChild(hr);
    p.cols.forEach((c) => {
      const tr = el("tr");
      [c.name, c.type, c.distinct, c.blanks].forEach((v) => tr.appendChild(el("td", null, v)));
      t.appendChild(tr);
    });
    dataOut.appendChild(t);

    const cats = p.cols.filter((c) => c.type === "text" && c.distinct >= 2 && c.distinct <= 24);
    const nums = p.cols.filter((c) => c.type === "number");
    const dateCol = p.cols.find((c) => c.type === "date");
    if (!nums.length || (!cats.length && !dateCol)) return;

    const ctl = el("div", "lab-row lab-controls");
    const groupSel = el("select");
    groupSel.setAttribute("aria-label", "Group by");
    if (dateCol) { const o = el("option", null, "month (" + dateCol.name + ")"); o.value = "date:" + dateCol.i; groupSel.appendChild(o); }
    cats.forEach((c) => { const o = el("option", null, c.name); o.value = "cat:" + c.i; groupSel.appendChild(o); });
    const valSel = el("select");
    valSel.setAttribute("aria-label", "Sum of");
    nums.forEach((c) => { const o = el("option", null, "sum of " + c.name); o.value = String(c.i); valSel.appendChild(o); });
    valSel.value = String(nums[nums.length - 1].i);
    ctl.appendChild(el("span", null, "Chart"));
    ctl.appendChild(valSel);
    ctl.appendChild(el("span", null, "by"));
    ctl.appendChild(groupSel);
    dataOut.appendChild(ctl);
    const chart = el("div", "lab-chart");
    dataOut.appendChild(chart);
    const draw = () => drawBars(chart, d, groupSel.value, Number(valSel.value), p);
    groupSel.addEventListener("change", draw);
    valSel.addEventListener("change", draw);
    draw();
  }

  function drawBars(host, d, group, vi, p) {
    const [kind, gi] = group.split(":");
    const idx = Number(gi);
    const sums = new Map();
    d.rows.forEach((r) => {
      let k = String(r[idx] || "").trim() || "(blank)";
      if (kind === "date") k = k.slice(0, 7);
      const v = Number(String(r[vi] || "").replace(/,/g, ""));
      if (!isFinite(v)) return;
      sums.set(k, (sums.get(k) || 0) + v);
    });
    let entries = Array.from(sums.entries());
    if (kind === "date") entries.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    else entries.sort((a, b) => b[1] - a[1]);
    entries = entries.slice(0, 16);
    const max = Math.max.apply(null, entries.map((e) => Math.abs(e[1]))) || 1;
    const NS = "http://www.w3.org/2000/svg";
    const W = 640, rowH = 26, labelW = 150, H = entries.length * rowH + 8;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Bar chart of " + p.cols[vi].name + " by " + (kind === "date" ? "month" : p.cols[idx].name));
    entries.forEach((e, i) => {
      const y = 4 + i * rowH;
      const w = Math.max(1, (Math.abs(e[1]) / max) * (W - labelW - 90));
      const label = document.createElementNS(NS, "text");
      label.setAttribute("x", String(labelW - 8)); label.setAttribute("y", String(y + 16));
      label.setAttribute("text-anchor", "end"); label.setAttribute("class", "bar-label");
      label.textContent = e[0].length > 22 ? e[0].slice(0, 21) + "…" : e[0];
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", String(labelW)); rect.setAttribute("y", String(y + 4));
      rect.setAttribute("width", String(w)); rect.setAttribute("height", "16"); rect.setAttribute("rx", "3");
      rect.setAttribute("class", e[1] < 0 ? "bar neg" : "bar");
      const val = document.createElementNS(NS, "text");
      val.setAttribute("x", String(labelW + w + 6)); val.setAttribute("y", String(y + 16));
      val.setAttribute("class", "bar-val");
      val.textContent = Math.round(e[1]).toLocaleString();
      svg.appendChild(label); svg.appendChild(rect); svg.appendChild(val);
    });
    clear(host);
    host.appendChild(svg);
  }

  // ---------- Demo 3: agent ----------
  const agentForm = document.getElementById("agent-form");
  const agentOut = document.getElementById("agent-out");
  const agentText = document.getElementById("agent-text");
  const agentFrom = document.getElementById("agent-from");
  const samplesBox = document.getElementById("agent-samples");
  const LABELS = { "refund-small": "Damaged item, small order", "refund-big": "Angry customer, bigger refund", lead: "Wholesale enquiry" };

  if (samplesBox && agentText && agentFrom) {
    fetch("/api/agent/samples").then((r) => r.json()).then((j) => {
      (j.samples || []).forEach((s) => {
        const b = el("button", "btn btn-ghost btn-sm", LABELS[s.id] || s.id);
        b.type = "button";
        b.addEventListener("click", () => { agentText.value = s.text; agentFrom.value = s.from; });
        samplesBox.appendChild(b);
      });
    }).catch(() => { samplesBox.appendChild(el("p", "lab-note", "Samples load when the demo server is running.")); });
  }

  if (agentForm && agentOut) {
    agentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      busy(agentOut, "The agent is working …");
      try {
        renderAgent(await post("/api/agent", { from: agentFrom.value, text: agentText.value }));
      } catch (err) { fail(agentOut, err.message); }
    });
  }

  function renderAgent(r) {
    clear(agentOut);
    agentOut.appendChild(el("p", "audit-sub", r.mode === "ai" ? "Mode: AI (" + r.model + "), inside a daily budget" : "Mode: rules (free, no AI call). The AI mode turns on within a daily budget."));
    const ol = el("ol", "trace");
    r.trace.forEach((s) => {
      const li = el("li");
      const top = el("div", "trace-top");
      top.appendChild(el("strong", null, s.name));
      top.appendChild(el("code", null, s.tool));
      top.appendChild(el("span", "trace-ms", s.ms + " ms"));
      li.appendChild(top);
      const pre = el("pre", null, JSON.stringify(s.output, null, 2));
      li.appendChild(pre);
      ol.appendChild(li);
    });
    agentOut.appendChild(ol);

    const draft = el("div", "lab-offer");
    draft.appendChild(el("h3", null, "Draft reply, waiting for a person"));
    draft.appendChild(el("p", "draft", r.draft));
    draft.appendChild(el("p", "audit-sub", r.approval.reason));
    const row = el("div", "lab-row");
    const ok = el("button", "btn btn-primary", "Approve");
    const no = el("button", "btn btn-ghost", "Send back");
    ok.type = no.type = "button";
    const status = el("p", "audit-sub");
    ok.addEventListener("click", () => { status.textContent = "Approved. In a real setup the reply would go out now and the CRM would be updated. In this demo nothing is sent."; });
    no.addEventListener("click", () => { status.textContent = "Sent back. In a real setup the agent would log the reason so it can be tested next time."; });
    row.appendChild(ok); row.appendChild(no);
    draft.appendChild(row);
    draft.appendChild(status);
    agentOut.appendChild(draft);
  }
})();
