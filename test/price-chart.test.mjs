// The home page's drawn figures must agree with their own data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const home = readFileSync("index.html", "utf8");

test("the PriceAnchor chart marks the prior 30-day low, with the sale below it", () => {
  const svg = home.match(/<svg class="price-chart"[\s\S]*?<\/svg>/);
  assert.ok(svg, "price chart is on the home page");
  const history = svg[0].match(/data-series="([^"]+)"/)[1].split(",").map(Number);
  const sale = Number(svg[0].match(/data-sale="([\d.]+)"/)[1]);
  assert.equal(history.length, 30, "30 days of history before the sale");
  const priorLow = Math.min(...history);

  // The reference is the lowest price of the 30 days before the reduction,
  // and a real reduction is below it (Omnibus Art 6a).
  assert.equal(priorLow, 14);
  assert.equal(sale, 12.5);
  assert.ok(sale < priorLow, "the sale is below the prior low");

  const points = svg[0].match(/<polyline[^>]*points="([^"]+)"/)[1].split(" ").map((p) => p.split(",").map(Number));
  assert.equal(points.length, history.length + 1);

  // Lower prices sit lower on the chart, so the prior low is the largest y
  // among the history points.
  const lowPoint = points.slice(0, history.length).reduce((a, p) => (p[1] > a[1] ? p : a), points[0]);
  assert.equal(history.indexOf(priorLow), points.slice(0, history.length).indexOf(lowPoint));
  const low = svg[0].match(/<circle class="chart-low" cx="([\d.]+)" cy="([\d.]+)"/);
  assert.ok(low, "the low marker is drawn");
  assert.deepEqual([Number(low[1]), Number(low[2])], lowPoint);

  const saleMark = svg[0].match(/<circle class="chart-sale" cx="([\d.]+)" cy="([\d.]+)"/);
  assert.deepEqual([Number(saleMark[1]), Number(saleMark[2])], points[points.length - 1]);
  assert.ok(Number(saleMark[2]) > Number(low[2]), "the sale is drawn below the low");
});

test("the example shop's fictional prices agree with each other", () => {
  const block = home.match(/<!-- example-shop:start -->([\s\S]*?)<!-- example-shop:end -->/);
  assert.ok(block, "the example shop is marked");
  const text = block[1];
  const total = Number(text.match(/<span class="amount">€([\d.]+)</)[1]);
  const unit = Number(text.match(/€([\d.]+) \/ 100 ml/)[1]);
  const priorLow = Number(text.match(/Lowest before sale[\s\S]*?€([\d.]+)/)[1]);
  assert.equal(total, 12.5);
  assert.equal(unit, total / 5, "500 ml at the total price gives the 100 ml unit price");
  assert.ok(total < priorLow, "the sale is below the prior 30-day low, so the discount is real");
  assert.match(text, /500 ml/);
});
