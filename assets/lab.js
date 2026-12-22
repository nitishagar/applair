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
  const many = (n, one, more) => n + " " + (n === 1 ? one : more || one + "s");
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function busy(out, msg) { clear(out); out.appendChild(el("p", "lab-busy", msg)); }
  function fail(out, msg) { clear(out); out.appendChild(el("p", "lab-error", msg)); }

  const api = window.applairApi;
  const track = window.applairTrack || function () {};
  function setBusy(form, on) { form.querySelectorAll("button[type=submit]").forEach((b) => { b.disabled = on; }); }
  function chip(box, label, fn) {
    const b = el("button", "btn btn-ghost btn-sm", label);
    b.type = "button";
    b.addEventListener("click", fn);
    box.appendChild(b);
  }
  function table(caption, heads, rows) {
    const wrap = el("div", "lab-scroll");
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", caption);
    const t = el("table", "lab-table");
    t.appendChild(el("caption", null, caption));
    const hr = el("tr");
    heads.forEach((h) => hr.appendChild(el("th", null, h)));
    t.appendChild(hr);
    rows.forEach((r) => {
      const tr = el("tr");
      r.forEach((v) => tr.appendChild(el("td", null, v == null || v === "" ? "(blank)" : typeof v === "number" ? v.toLocaleString() : v)));
      t.appendChild(tr);
    });
    wrap.appendChild(t);
    return wrap;
  }
  function bookLink(label, site) {
    const a = el("a", "btn btn-primary", label);
    a.href = "/book/" + (site ? "?site=" + encodeURIComponent(site) : "");
    a.dataset.ev = "book_click";
    return a;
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
  const auditMode = document.getElementById("audit-mode");
  const modeOf = () => (auditMode && auditMode.value === "shop" ? "shop" : "");
  if (auditForm && auditOut) {
    auditForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const url = auditForm.elements.url.value.trim();
      if (!url) return;
      busy(auditOut, "Checking " + url + " …");
      setBusy(auditForm, true);
      try {
        renderAudit(await api.post("/api/audit", "audit", { url: url, mode: modeOf() }));
      } catch (err) {
        fail(auditOut, err.message);
      }
      setBusy(auditForm, false);
    });
    // /lab/?url=example.com fills the form and runs it; ?mode=shop picks the EU shop check.
    const params = new URLSearchParams(location.search);
    const asked = params.get("url");
    if (params.get("mode") === "shop" && auditMode) auditMode.value = "shop";
    if (asked) {
      auditForm.elements.url.value = asked.slice(0, 300);
      document.getElementById("site-check").scrollIntoView();
      auditForm.requestSubmit();
    }
  }

  function renderAudit(r) {
    if (r.checks) return renderShop(r);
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
      auditOut.appendChild(table("AI crawlers in your robots.txt (allowing or blocking them is your choice)", ["Crawler", "Company", "Used for", "Allowed"],
        r.agents.map((a) => [a.token, a.owner, a.kind, a.allowed ? "Yes" : "No"])));
    }

    const o = el("div", "lab-offer");
    if (r.offer) o.appendChild(el("p", null, r.offer.text));
    const row = el("div", "lab-row");
    row.appendChild(bookLink("Talk it through, free →", r.url));
    o.appendChild(row);
    const status = el("p", "lab-status");
    status.setAttribute("role", "status");
    o.appendChild(status);
    auditOut.appendChild(o);
    api.health().then((h) => { if (h && h.reports) addSave(r, row, status, o, h.leads); });
  }

  // The EU shop check: four three-valued checks, the pages read, no score.
  const SHOP_CLASS = { found: "lvl-ok", "not found": "lvl-next", "could not tell": "lvl-later" };
  function renderShop(r) {
    clear(auditOut);
    const head = el("div", "audit-head");
    const meta = el("div", "audit-meta");
    meta.appendChild(el("p", "audit-url", r.url));
    meta.appendChild(el("p", "audit-sub", "EU shop check · " + many(r.checks.length, "check") + " · observations, not legal advice · HTML in " + r.ms + " ms"));
    head.appendChild(meta);
    auditOut.appendChild(head);

    r.checks.forEach((c) => {
      const box = el("div", "audit-group " + (SHOP_CLASS[c.status] || "lvl-later"));
      box.appendChild(el("h3", null, c.title + " · " + c.status));
      const ul = el("ul");
      const li = el("li");
      li.appendChild(el("span", "f-ev", c.evidence));
      li.appendChild(el("span", "f-fix", "On " + c.page));
      if (c.note) li.appendChild(el("span", "f-fix", c.note));
      ul.appendChild(li);
      box.appendChild(ul);
      auditOut.appendChild(box);
    });

    if (r.observations && r.observations.length) {
      r.observations.forEach((o) => {
        const box = el("div", "audit-group lvl-later");
        box.appendChild(el("h3", null, o.title + " (counts, not a verdict)"));
        const ul = el("ul");
        const li = el("li");
        li.appendChild(el("span", "f-ev", o.evidence));
        li.appendChild(el("span", "f-fix", "On " + o.page));
        ul.appendChild(li);
        box.appendChild(ul);
        auditOut.appendChild(box);
      });
    }

    if (r.pages && r.pages.length) auditOut.appendChild(el("p", "audit-sub", "Pages read: " + r.pages.join(", ")));

    const o = el("div", "lab-offer");
    if (r.offer) o.appendChild(el("p", null, r.offer.text));
    const row = el("div", "lab-row");
    row.appendChild(bookLink("Talk it through, free →", r.url));
    o.appendChild(row);
    const status = el("p", "lab-status");
    status.setAttribute("role", "status");
    o.appendChild(status);
    auditOut.appendChild(o);
    api.health().then((h) => { if (h && h.reports) addSave(r, row, status, o, h.leads); });
  }

  function addSave(r, row, status, box, canEmail) {
    const save = el("button", "btn btn-ghost", "Save and share this report");
    save.type = "button";
    save.addEventListener("click", async () => {
      save.disabled = true;
      status.textContent = "Saving …";
      try {
        const rep = await api.post("/api/report", "report", { url: r.url, mode: r.mode || "" });
        const full = location.origin + rep.path;
        clear(status);
        status.append("Saved for " + rep.days + " days: ");
        const a = el("a", null, full);
        a.href = rep.path;
        status.append(a);
        save.remove();
        if (navigator.clipboard) {
          const copy = el("button", "btn btn-ghost", "Copy link");
          copy.type = "button";
          copy.addEventListener("click", () => navigator.clipboard.writeText(full).then(() => { copy.textContent = "Copied"; }));
          row.appendChild(copy);
        }
        if (canEmail) emailForm(box, rep.path.split("/").pop());
      } catch (e) { status.textContent = e.message; save.disabled = false; }
    });
    row.appendChild(save);
  }

  function emailForm(box, id) {
    const f = el("form", "lab-form");
    const lab = el("label", null, "Email me this report");
    lab.htmlFor = "rep-email";
    const input = el("input");
    input.type = "email"; input.id = "rep-email"; input.required = true; input.maxLength = 200; input.autocomplete = "email";
    const btn = el("button", "btn btn-ghost", "Send it");
    btn.type = "submit";
    const row = el("div", "lab-row");
    row.append(input, btn);
    const cl = el("label", "check");
    const cb = el("input");
    cb.type = "checkbox"; cb.required = true;
    cl.append(cb, el("span", null, "Send me this report's link. AppLair may reply to me once about it. My email is deleted after 90 days."));
    const st = el("p", "lab-status");
    st.setAttribute("role", "status");
    f.append(lab, row, cl, st);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      btn.disabled = true;
      try {
        await api.post("/api/lead", "lead", { kind: "report", email: input.value.trim(), reportId: id, consent: cb.checked });
        st.textContent = "Thanks. We'll send the link to your inbox.";
      } catch (err) { st.textContent = err.message; btn.disabled = false; }
    });
    box.appendChild(f);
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
    track("csv_run");
    const p = profile(d);
    clear(dataOut);
    dataOut.appendChild(el("p", "audit-url", label));
    dataOut.appendChild(el("p", "audit-sub", d.rows.length + " rows · " + d.header.length + " columns"));

    const issues = [];
    if (p.dupes) issues.push(many(p.dupes, "row") + " repeated. They may be counted twice in your totals.");
    if (p.ragged) issues.push(many(p.ragged, "row has", "rows have") + " the wrong number of columns.");
    p.cols.forEach((c) => {
      if (c.blanks) issues.push(c.name + ": " + many(c.blanks, "blank value") + ".");
      if (c.negatives) issues.push(c.name + ": " + many(c.negatives, "minus number") + ". Refund, or typo?");
      if (c.mixedDateFormats) issues.push(c.name + ": dates are written in more than one format.");
    });
    const box = el("div", "audit-group " + (issues.length ? "lvl-next" : "lvl-ok"));
    box.appendChild(el("h3", null, issues.length ? many(issues.length, "thing") + " to check before you trust a chart" : "We found no problems in this data"));
    if (issues.length) {
      const ul = el("ul");
      issues.slice(0, 12).forEach((t) => ul.appendChild(el("li", null, t)));
      box.appendChild(ul);
    }
    dataOut.appendChild(box);

    dataOut.appendChild(table("Columns we found", ["Column", "Type", "Different values", "Blank"], p.cols.map((c) => [c.name, c.type, c.distinct, String(c.blanks)])));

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
    const W = Math.max(280, Math.min(640, host.clientWidth || 640)), rowH = 26, labelW = W < 480 ? 96 : 150, H = entries.length * rowH + 8;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Bar chart of " + p.cols[vi].name + " by " + (kind === "date" ? "month" : p.cols[idx].name));
    entries.forEach((e, i) => {
      const y = 4 + i * rowH;
      const w = Math.max(1, (Math.abs(e[1]) / max) * (W - labelW - 70));
      const label = document.createElementNS(NS, "text");
      label.setAttribute("x", String(labelW - 8)); label.setAttribute("y", String(y + 16));
      label.setAttribute("text-anchor", "end"); label.setAttribute("class", "bar-label");
      label.textContent = e[0].length > labelW / 7 ? e[0].slice(0, Math.floor(labelW / 7) - 1) + "…" : e[0];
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
      setBusy(agentForm, true);
      try {
        renderAgent(await api.post("/api/agent", "agent", { from: agentFrom.value, text: agentText.value }));
      } catch (err) { fail(agentOut, err.message); }
      setBusy(agentForm, false);
    });
  }

  // What each step found, in plain words.
  const KINDS = { refund: "a refund request", order_status: "a question about an order", sales_lead: "a possible new customer", bug_report: "a fault report", other: "a general message" };
  function sayStep(s) {
    const o = s.output;
    switch (s.tool) {
      case "classify_message":
        return "This looks like " + (KINDS[o.intent] || KINDS.other) + ". Urgency: " + o.urgency + ". The customer sounds " + o.sentiment + ".";
      case "crm.lookup":
        if (o.found === false) return "This sender isn't in the customer list.";
        return "Found " + o.name + (o.order ? ", with order " + o.order.id + " for $" + o.order.total + ", " + o.order.status + "." : ". No orders yet.");
      case "policy.decide":
        return (o.needsPerson ? "A person has to decide. " + o.why : "The policy allows this: " + o.actions.join(", ") + ".") + " Reply within " + o.replyWithinHours + " hours.";
      case "draft_reply":
        return "Wrote a reply. You can read it below.";
      case "guardrails": {
        const failed = o.checks.filter((c) => !c.pass).map((c) => c.rule.toLowerCase());
        return failed.length ? "The draft broke a rule (" + failed.join("; ") + "), so a safe standard reply took its place." : "Passed all " + o.checks.length + " checks: no extra money, no promised delivery date, short, and no other customer's details.";
      }
      default:
        return "Stopped here. Nothing goes out until a person says yes.";
    }
  }

  function renderAgent(r) {
    clear(agentOut);
    agentOut.appendChild(el("p", "audit-sub", r.mode === "ai" ? "Mode: AI (" + r.model + "), inside a daily budget" : "Mode: written rules, no AI call."));
    const ol = el("ol", "trace");
    r.trace.forEach((s) => {
      const li = el("li");
      li.appendChild(el("strong", null, s.name));
      li.appendChild(el("p", "trace-say", sayStep(s)));
      const more = el("details");
      const sum = el("summary", null, "Technical detail");
      more.appendChild(sum);
      more.appendChild(el("pre", null, s.tool + "\n" + JSON.stringify(s.output, null, 2)));
      li.appendChild(more);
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
    status.setAttribute("role", "status");
    row.appendChild(ok); row.appendChild(no);
    draft.appendChild(row);
    draft.appendChild(status);
    agentOut.appendChild(draft);
    const next = el("div", "lab-row");
    next.appendChild(bookLink("Talk about your inbox, free →"));
    agentOut.appendChild(next);
  }

  // ---------- Questions over the sample data ----------
  const dqForm = document.getElementById("data-ask-form");
  const dqOut = document.getElementById("data-ask-out");
  if (dqForm && dqOut) {
    const go = (q) => { dqForm.elements.question.value = q; dqForm.requestSubmit(); };
    ["How much revenue came from each channel?", "How many returns were there each month?", "Which city brings in the most revenue?", "Are there any duplicate orders?"]
      .forEach((q) => chip(document.getElementById("data-examples"), q, () => go(q)));
    dqForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      busy(dqOut, "Working it out …");
      setBusy(dqForm, true);
      try {
        const r = await api.post("/api/data/ask", "data", { question: dqForm.elements.question.value });
        clear(dqOut);
        dqOut.appendChild(el("p", "answer", r.summary));
        if (r.rows.length) dqOut.appendChild(table("Answer", Object.keys(r.rows[0]), r.rows.map((x) => Object.values(x))));
        if (r.sql) {
          dqOut.appendChild(el("p", "audit-sub", r.mode === "ai" ? "The query an AI model wrote, checked by our guard before it ran:" : "The query behind this answer:"));
          dqOut.appendChild(el("pre", "sql", r.sql));
        }
      } catch (err) { fail(dqOut, err.message); }
      setBusy(dqForm, false);
    });
  }

  // ---------- Ask AppLair ----------
  const askForm = document.getElementById("ask-form");
  const askOut = document.getElementById("ask-out");
  if (askForm && askOut) {
    ["What's included in a website?", "How long does a data platform take?", "Have you built websites for doctors?", "What's the capital of France?"]
      .forEach((q) => chip(document.getElementById("ask-examples"), q, () => { askForm.elements.question.value = q; askForm.requestSubmit(); }));
    askForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      busy(askOut, "Looking through our pages …");
      setBusy(askForm, true);
      try {
        const r = await api.post("/api/ask", "ask", { question: askForm.elements.question.value });
        clear(askOut);
        const box = el("div", "lab-offer");
        box.appendChild(el("p", "answer", r.answer));
        if (r.sources.length) {
          box.appendChild(el("p", "audit-sub", r.mode === "ai" ? "Written by AI from these pages:" : "Quoted from our pages:"));
          const ul = el("ul", "sources");
          r.sources.forEach((s) => { const li = el("li"); const a = el("a", null, s.title); a.href = s.url; li.appendChild(a); ul.appendChild(li); });
          box.appendChild(ul);
        }
        const row = el("div", "lab-row");
        row.appendChild(bookLink("Ask us on a free call →"));
        box.appendChild(row);
        askOut.appendChild(box);
      } catch (err) { fail(askOut, err.message); }
      setBusy(askForm, false);
    });
  }

  // ---------- Request board ----------
  const boardForm = document.getElementById("board-form");
  const board = document.getElementById("board");
  const boardStatus = document.getElementById("board-status");
  if (boardForm && board) {
    let state = null;
    const draw = (mine) => {
      clear(board);
      state.columns.forEach((c) => {
        const col = el("section", "board-col");
        const cards = state.cards.filter((x) => x.col === c);
        col.appendChild(el("h3", null, c + " (" + cards.length + ")"));
        cards.forEach((x) => {
          const card = el("div", "board-card" + (x === mine ? " mine" : ""));
          card.appendChild(el("span", "board-who", x.initials));
          card.appendChild(el("span", null, x.type));
          card.appendChild(el("time", null, new Date(x.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })));
          if (x === mine) card.appendChild(el("span", "board-mine", "Yours"));
          col.appendChild(card);
        });
        board.appendChild(col);
      });
    };
    fetch("/api/board").then((r) => r.json()).then((j) => {
      state = j.result;
      draw();
      if (!state.shared) boardStatus.textContent = "Right now the board is private to this page and clears when you leave.";
    }).catch(() => { boardStatus.textContent = "The board isn't answering right now. Please try again later."; });
    boardForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = boardForm.elements;
      setBusy(boardForm, true);
      boardStatus.textContent = "Sorting …";
      try {
        const r = await api.post("/api/board", "board", { name: f.name.value, type: f.type.value, message: f.message.value });
        state.cards.unshift(r.card);
        draw(r.card);
        boardStatus.textContent = "Sorted into \u201c" + r.card.col + "\u201d. " + r.why;
        f.message.value = "";
      } catch (err) { boardStatus.textContent = err.message; }
      setBusy(boardForm, false);
    });
  }

  // ---------- MCP config scan: in this page only, no requests ----------
  const scanForm = document.getElementById("scan-form");
  const scanOut = document.getElementById("scan-out");
  const scanText = document.getElementById("scan-text");
  if (scanForm && scanOut && scanText) {
    const SAMPLE = {
      mcpServers: {
        files: { command: "npx", args: ["-y", "@modelcontextprotocol/server-filesystem", "/"] },
        billing: { url: "http://billing.example.com/mcp", env: { BILLING_API_KEY: "live-key-9f8e7d6c5b4a" } },
      },
    };
    // Fetched when the visitor reaches the form, so pressing Scan sends nothing.
    let mod = null;
    const load = () => (mod = mod || import("/assets/vendor/mcp-scan.js"));
    scanForm.addEventListener("focusin", load, { once: true });
    document.getElementById("scan-sample").addEventListener("click", () => { load(); scanText.value = JSON.stringify(SAMPLE, null, 2); scanForm.requestSubmit(); });
    scanForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      busy(scanOut, "Scanning …");
      let m;
      try { m = await load(); } catch (err) { mod = null; fail(scanOut, "The scanner couldn't load. Please reload the page."); return; }
      const r = m.scan(scanText.value);
      if (!r.result) { fail(scanOut, "We couldn't read that: " + (r.gateError || "unknown format") + "."); return; }
      renderScan(r.result, m.summaryCounts(r.result));
    });
  }

  function renderScan(result, counts) {
    clear(scanOut);
    const fails = [];
    result.checks.forEach((c) => c.findings.forEach((f) => { if (f.status === "fail") fails.push(f); }));
    scanOut.appendChild(el("p", "answer", fails.length ? many(fails.length, "thing") + " to fix." : "We found nothing risky in these settings."));
    scanOut.appendChild(el("p", "audit-sub", counts));
    [["fix", "Fix first", ["critical", "high"]], ["next", "Plan next", ["medium"]], ["later", "Fine for now", ["low", "info"]]].forEach((g) => {
      const items = fails.filter((f) => g[2].indexOf(f.severity) >= 0);
      if (!items.length) return;
      const box = el("div", "audit-group lvl-" + g[0]);
      box.appendChild(el("h3", null, g[1] + " (" + items.length + ")"));
      const ul = el("ul");
      items.forEach((f) => {
        const li = el("li");
        li.appendChild(el("span", "f-area", f.checkId + " · " + f.severity));
        li.appendChild(el("strong", null, f.detail));
        li.appendChild(el("span", "f-ev", f.pointer));
        ul.appendChild(li);
      });
      box.appendChild(ul);
      scanOut.appendChild(box);
    });
    const row = el("div", "lab-row");
    row.appendChild(bookLink("Get your agents reviewed →"));
    scanOut.appendChild(row);
  }
})();
