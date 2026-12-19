// Lead alerts by polling: poll mode, pending/ack endpoints, and the owner's script.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, writeFileSync, readFileSync, chmodSync, existsSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { labDb, post, withFetch } from "./helpers.mjs";
import { handleApi } from "../worker/index.js";
import { leadsOn } from "../worker/leads.js";

const call = async (env, path, body, headers) => { const r = await handleApi(post(path, body, headers), env); return { status: r.status, body: r.status === 204 ? null : await r.json() }; };
const getId = (env, path, token) => handleApi(new Request("https://x.test" + path, { headers: token == null ? {} : { authorization: `Bearer ${token}` } }), env);
const POLL = { LEAD_ALERTS: "poll", LEAD_POLL_TOKEN: "poll-token-123" };
const TURN = { TURNSTILE_SECRET: "s", TURNSTILE_HOSTNAMES: "x.test" };
const makeIds = (n) => Array.from({ length: n }, (_, i) => {
  const alpha = "23456789abcdefghjkmnpqrstuvwxyz";
  let x = i + 1, s = "";
  for (let j = 0; j < 12; j++) { s = alpha[x % alpha.length] + s; x = Math.floor(x / alpha.length); }
  return alpha[0].repeat(12 - s.length) + s;
});
const insertLead = (env, id, kind, reportId, createdAt) => {
  env.DB.db.prepare("INSERT INTO leads (id, kind, email, name, website, note, report_id, consent_at, created_at, notified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)")
    .run(id, kind, "private@example.com", "Private Name", "private.example", "private note", reportId, createdAt, createdAt);
};
const fakeTurnstile = (extra = async () => { throw new Error("unexpected fetch"); }) => async (url, opts) => {
  if (String(url).includes("siteverify")) return new Response(JSON.stringify({ success: true, action: "lead", hostname: "x.test" }));
  return extra(url, opts);
};

test("leadsOn: webhook or poll mode with token, always with DB and Turnstile", () => {
  const base = { DB: labDb(), TURNSTILE_SECRET: "s" };
  assert.equal(leadsOn(base), false);
  assert.equal(leadsOn({ ...base, LEAD_WEBHOOK_URL: "https://hook.example" }), true);
  assert.equal(leadsOn({ ...base, LEAD_ALERTS: "poll" }), false);
  assert.equal(leadsOn({ ...base, LEAD_POLL_TOKEN: "tok" }), false);
  assert.equal(leadsOn({ ...base, LEAD_ALERTS: "poll", LEAD_POLL_TOKEN: "tok" }), true);
  assert.equal(leadsOn({ DB: labDb(), LEAD_ALERTS: "poll", LEAD_POLL_TOKEN: "tok" }), false);
  assert.equal(leadsOn({ TURNSTILE_SECRET: "s", LEAD_ALERTS: "poll", LEAD_POLL_TOKEN: "tok" }), false);
});

test("lead poll mode: stores unnotified lead, sends no webhook, consent still blocks", async () => {
  const env = { DB: labDb(), ...TURN, ...POLL };
  let hookCalls = 0;
  await withFetch(fakeTurnstile(async () => { hookCalls++; throw new Error("no webhook expected"); }), async () => {
    const lead = { kind: "call", email: "asha@example.com", name: "Asha", website: "asha.example", note: "Slow site", turnstile: "t" };
    assert.match((await call(env, "/api/lead", lead)).body.error, /tick the box/);
    assert.match((await call(env, "/api/lead", { ...lead, consent: false })).body.error, /tick the box/);
    assert.equal((await call(env, "/api/lead", { ...lead, consent: true })).status, 200);
    assert.equal(hookCalls, 0);
    const row = env.DB.db.prepare("SELECT * FROM leads").all()[0];
    assert.equal(row.email, "asha@example.com");
    assert.equal(row.notified, 0);
    assert.ok(row.consent_at > 0);
  });
  const h = await (await handleApi(new Request("https://x.test/api/health"), env)).json();
  assert.equal(h.leads, true);
});

test("GET /api/leads/pending: poller only, 404 otherwise, only id/kind/report_id, oldest first, max 20, no-store", async () => {
  const env = { DB: labDb(), STATS_TOKEN: "owner-token", ...TURN, ...POLL };
  const ids = makeIds(23);
  for (let i = 0; i < ids.length; i++) insertLead(env, ids[i], i % 2 ? "report" : "call", i % 2 ? "abcdefghjkmn" : "", 1000 + i);
  const notifiedId = ids[22];
  env.DB.db.prepare("UPDATE leads SET notified = 1 WHERE id = ?").run(notifiedId);

  const unknown = await handleApi(new Request("https://x.test/api/nope"), env);
  const noToken = await getId(env, "/api/leads/pending", null);
  assert.equal(noToken.status, 404);
  assert.equal(await noToken.text(), await unknown.text());
  assert.equal(noToken.headers.get("cache-control"), "no-store");
  assert.equal((await getId(env, "/api/leads/pending", "wrong-token")).status, 404);
  assert.equal((await getId({ ...env, LEAD_ALERTS: "webhook" }, "/api/leads/pending", POLL.LEAD_POLL_TOKEN)).status, 404);
  assert.equal((await getId({ ...env, LEAD_POLL_TOKEN: "" }, "/api/leads/pending", "")).status, 404);
  assert.equal((await getId({ DB: env.DB, LEAD_ALERTS: "poll", LEAD_POLL_TOKEN: POLL.LEAD_POLL_TOKEN }, "/api/leads/pending", POLL.LEAD_POLL_TOKEN)).status, 404, "no Turnstile secret in env must not open polling");

  const ok = await getId(env, "/api/leads/pending", POLL.LEAD_POLL_TOKEN);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("cache-control"), "no-store");
  const body = await ok.json();
  assert.equal(body.leads.length, 20);
  assert.deepEqual(body.leads[0], { id: ids[0], kind: "call", report_id: "" });
  assert.deepEqual(body.leads[1], { id: ids[1], kind: "report", report_id: "abcdefghjkmn" });
  assert.deepEqual(body.leads.map((l) => l.id), ids.slice(0, 20));
  for (const l of body.leads) assert.deepEqual(Object.keys(l).sort(), ["id", "kind", "report_id"]);
  const raw = JSON.stringify(body);
  assert.ok(!/private@example|Private Name|private\.example|private note/.test(raw));

  // LEAD_POLL_TOKEN must not open /api/stats.
  assert.equal((await getId(env, "/api/stats", POLL.LEAD_POLL_TOKEN)).status, 404);
  assert.equal((await getId(env, "/api/stats", "owner-token")).status, 200);
});

test("POST /api/leads/ack: poller only, validates and caps ids, parameterised update", async () => {
  const env = { DB: labDb(), ...TURN, ...POLL };
  const ids = makeIds(22);
  ids.forEach((id, i) => insertLead(env, id, "call", "", 1000 + i));

  const unknown = await call(env, "/api/nope", {});
  const noAuth = await call(env, "/api/leads/ack", { ids: [ids[0]] });
  assert.equal(noAuth.status, 404);
  assert.equal(JSON.stringify(noAuth.body), JSON.stringify(unknown.body));
  assert.equal((await call(env, "/api/leads/ack", { ids: [ids[0]] }, { authorization: "Bearer wrong" })).status, 404);
  assert.equal((await call({ ...env, LEAD_ALERTS: "off" }, "/api/leads/ack", { ids: [ids[0]] }, { authorization: `Bearer ${POLL.LEAD_POLL_TOKEN}` })).status, 404);

  const token = { authorization: `Bearer ${POLL.LEAD_POLL_TOKEN}` };
  const before = env.DB.db.prepare("SELECT COUNT(*) AS n FROM leads WHERE notified = 1").get().n;
  for (const bad of [
    { ids: ids.slice(0, 21) },
    { ids: "not-a-list" },
    { ids: [ids[0], "short"] },
    { ids: [ids[0], "x' OR 1=1 --"] },
    { ids: [ids[0], 5] },
  ]) {
    const r = await call(env, "/api/leads/ack", bad, token);
    assert.equal(r.status, 400, JSON.stringify(bad));
  }
  assert.equal(env.DB.db.prepare("SELECT COUNT(*) AS n FROM leads WHERE notified = 1").get().n, before);

  const good = await call(env, "/api/leads/ack", { ids: ids.slice(0, 3) }, token);
  assert.equal(good.status, 200);
  assert.deepEqual(env.DB.db.prepare("SELECT id FROM leads WHERE notified = 1 ORDER BY created_at").all().map((r) => r.id), ids.slice(0, 3));
  const check = env.DB.queries.filter((q) => /UPDATE leads SET notified = 1/.test(q));
  assert.ok(check.length >= 1);
  for (const q of check) {
    assert.match(q, /\?1/);
    for (const id of ids.slice(0, 3)) assert.ok(!q.includes(id), "ids must be bound, not interpolated");
  }
  // Pending now starts after the three acked leads.
  const pending = await (await getId(env, "/api/leads/pending", POLL.LEAD_POLL_TOKEN)).json();
  assert.equal(pending.leads[0].id, ids[3]);
});

// ---------- the shell script against a fake local server ----------

async function withServer(handler) {
  const server = createServer(handler);
  await new Promise((res) => server.listen(0, "127.0.0.1", res));
  const port = server.address().port;
  return { url: `http://127.0.0.1:${port}`, close: () => new Promise((res) => server.close(res)) };
}

const script = join(process.cwd(), "scripts/lead-alerts.sh");

function setupScriptEnv(dir, url, token, alertCmd, extraEnvFile = "") {
  const envFile = join(dir, "alerts.env");
  writeFileSync(envFile, `LEAD_POLL_TOKEN=${token}\nALERT_CMD=${alertCmd}\n${extraEnvFile}`);
  chmodSync(envFile, 0o600);
  const log = join(dir, "alerts.log");
  const failFlag = join(dir, "fail-alert");
  const alert = join(dir, "alert.sh");
  writeFileSync(alert, `#!/bin/sh\nprintf '%s\\n' "$1" >> '${log}'\n[ ! -f '${failFlag}' ]\n`);
  chmodSync(alert, 0o755);
  const stateDir = join(dir, "state");
  mkdirSync(stateDir, { recursive: true });
  return { envFile, alert, log, failFlag, stateDir, token };
}

function runScript(setup, url, extraEnv = {}) {
  // Async so the in-process fake HTTP server can answer while the script runs.
  return new Promise((resolve) => {
    const child = spawn(script, [setup.envFile], {
      env: {
        ...process.env,
        ALERT_BASE_URL: url,
        ALERT_STATE_DIR: setup.stateDir,
        ALERT_LOCK_FILE: join(setup.stateDir, "lock"),
        TMPDIR: setup.stateDir,
        PATH: extraEnv.PATH || process.env.PATH,
        ...extraEnv,
      },
    });
    let stdout = "", stderr = "";
    child.stdout.on("data", (c) => { stdout += c; });
    child.stderr.on("data", (c) => { stderr += c; });
    const timer = setTimeout(() => child.kill("SIGKILL"), 25000);
    child.on("close", (status, signal) => {
      clearTimeout(timer);
      resolve({ status, signal, stdout, stderr });
    });
  });
}

test("script: fetches pending, alerts with exact messages, acks only after success, quiet when empty", async () => {
  const dir = mkdtempSync(join(tmpdir(), "applair-alerts-"));
  const token = "poll-token-script-123";
  const leads = [
    { id: "23456789abcd", kind: "call", report_id: "" },
    { id: "3456789abcde", kind: "report", report_id: "abcdefghjkmn" },
  ];
  const acked = [];
  let pendingCalls = 0;
  let badAuth = 0;
  const server = await withServer((req, res) => {
    let body = "";
    req.on("data", (c) => { body += c; });
    req.on("end", () => {
      if (req.headers.authorization !== `Bearer ${token}`) badAuth++;
      if (req.method === "GET" && req.url === "/api/leads/pending") {
        pendingCalls++;
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ leads: leads.filter((l) => !acked.includes(l.id)) }));
      } else if (req.method === "POST" && req.url === "/api/leads/ack") {
        const ids = JSON.parse(body).ids;
        acked.push(...ids);
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
      } else {
        res.writeHead(404); res.end();
      }
    });
  });
  try {
    const setup = setupScriptEnv(dir, server.url, token, "");
    // The setup wrote an empty ALERT_CMD; point it at the fake alert command.
    writeFileSync(setup.envFile, `LEAD_POLL_TOKEN=${token}\nALERT_CMD=${setup.alert}\n`);
    chmodSync(setup.envFile, 0o600);

    // Wrap curl to prove the token is never passed in argv.
    const realCurl = spawnSync("sh", ["-c", "command -v curl"], { encoding: "utf8" }).stdout.trim();
    const argvLog = join(dir, "curl-argv.log");
    const wrapper = join(dir, "curl");
    writeFileSync(wrapper, `#!/bin/sh\nprintf '%s\\n' "$*" >> '${argvLog}'\nexec '${realCurl}' "$@"\n`);
    chmodSync(wrapper, 0o755);
    const result = await runScript(setup, server.url, { PATH: `${dir}:${process.env.PATH}` });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr, "");
    assert.equal(badAuth, 0);
    assert.deepEqual(acked, leads.map((l) => l.id));
    assert.equal(pendingCalls, 1);
    const messages = readFileSync(setup.log, "utf8").trim().split("\n");
    assert.deepEqual(messages, [
      "AppLair: new call request (lead 23456789abcd). Read it on your stats page.",
      "AppLair: someone asked for report https://applair.in/lab/r/abcdefghjkmn by email (lead 3456789abcde).",
    ]);
    assert.ok(!messages.join("\n").includes(token));
    assert.ok(!readFileSync(argvLog, "utf8").includes(token), "token must not be in curl argv");
    for (const f of [setup.log, argvLog]) assert.ok(!readFileSync(f, "utf8").includes(token));

    // Next run: nothing new, quiet, no more alerts.
    const again = await runScript(setup, server.url);
    assert.equal(again.status, 0, again.stderr);
    assert.equal(again.stdout + again.stderr, "");
    assert.equal(readFileSync(setup.log, "utf8").trim().split("\n").length, 2);
  } finally { await server.close(); rmSync(dir, { recursive: true, force: true }); }
});

test("script: alert command failure means no ack, non-zero exit, and a retry next run", async () => {
  const dir = mkdtempSync(join(tmpdir(), "applair-alerts-"));
  const token = "poll-token-script-fail";
  const lead = { id: "456789abcdef", kind: "call", report_id: "" };
  let acked = false;
  let pendingCalls = 0;
  const server = await withServer((req, res) => {
    let body = "";
    req.on("data", (c) => { body += c; });
    req.on("end", () => {
      if (req.method === "GET" && req.url === "/api/leads/pending") {
        pendingCalls++;
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ leads: acked ? [] : [lead] }));
      } else if (req.method === "POST" && req.url === "/api/leads/ack") {
        acked = JSON.parse(body).ids.includes(lead.id);
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
      } else { res.writeHead(404); res.end(); }
    });
  });
  try {
    const setup = setupScriptEnv(dir, server.url, token, "");
    writeFileSync(setup.envFile, `LEAD_POLL_TOKEN=${token}\nALERT_CMD=${setup.alert}\n`);
    chmodSync(setup.envFile, 0o600);
    writeFileSync(setup.failFlag, "1");
    const failed = await runScript(setup, server.url);
    assert.notEqual(failed.status, 0);
    assert.equal(acked, false, "must not ack after the alert command fails");
    assert.equal(pendingCalls, 1);

    rmSync(setup.failFlag);
    const retried = await runScript(setup, server.url);
    assert.equal(retried.status, 0, retried.stderr);
    assert.equal(acked, true);
    const messages = readFileSync(setup.log, "utf8").trim().split("\n");
    assert.equal(messages.length, 2, "the lead is alerted again on the retry");
    assert.equal(messages[0], messages[1]);
  } finally { await server.close(); rmSync(dir, { recursive: true, force: true }); }
});

test("script: requires a mode-600 env file and sends one reachability message after 30 failed runs, resetting on success", async () => {
  const dir = mkdtempSync(join(tmpdir(), "applair-alerts-"));
  const token = "poll-token-many";
  let healthy = false;
  let pendingCalls = 0;
  const server = await withServer((req, res) => {
    if (req.method === "GET" && req.url === "/api/leads/pending") {
      pendingCalls++;
      res.writeHead(healthy ? 200 : 500, { "content-type": "application/json" });
      res.end(JSON.stringify({ leads: [] }));
    } else { res.writeHead(healthy ? 200 : 500); res.end(); }
  });
  try {
    const setup = setupScriptEnv(dir, server.url, token, "");
    writeFileSync(setup.envFile, `LEAD_POLL_TOKEN=${token}\nALERT_CMD=${setup.alert}\n`);
    chmodSync(setup.envFile, 0o644);
    const badMode = await runScript(setup, server.url);
    assert.notEqual(badMode.status, 0);
    assert.equal(pendingCalls, 0, "must refuse an env file readable by others");
    assert.ok(!(badMode.stdout + badMode.stderr).includes(token));

    chmodSync(setup.envFile, 0o600);
    for (let i = 1; i <= 30; i++) {
      const r = await runScript(setup, server.url);
      assert.notEqual(r.status, 0, `run ${i}`);
      assert.ok(!(r.stdout + r.stderr).includes(token));
    }
    let lines = existsSync(setup.log) ? readFileSync(setup.log, "utf8").trim().split("\n").filter(Boolean) : [];
    assert.equal(lines.length, 1);
    assert.match(lines[0], /can't reach applair\.in/);
    const extraFail = await runScript(setup, server.url);
    assert.notEqual(extraFail.status, 0);
    lines = readFileSync(setup.log, "utf8").trim().split("\n").filter(Boolean);
    assert.equal(lines.length, 1, "only one reachability message for a run of failures");

    healthy = true;
    const ok = await runScript(setup, server.url);
    assert.equal(ok.status, 0, ok.stderr);
    assert.equal(ok.stdout + ok.stderr, "");

    healthy = false;
    for (let i = 1; i <= 30; i++) assert.notEqual((await runScript(setup, server.url)).status, 0);
    lines = readFileSync(setup.log, "utf8").trim().split("\n").filter(Boolean);
    assert.equal(lines.length, 2, "success resets the failure count for the next run of 30");
  } finally { await server.close(); rmSync(dir, { recursive: true, force: true }); }
});
