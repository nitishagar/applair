// The home page's drawn figures must agree with their own data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const home = readFileSync("index.html", "utf8");

test("the PriceAnchor LOW marker is on the lowest point of the plotted line", () => {
  const svg = home.match(/<svg class="price-chart"[\s\S]*?<\/svg>/);
  assert.ok(svg, "price chart is on the home page");
  const series = svg[0].match(/data-series="([^"]+)"/)[1].split(",").map(Number);
  const points = svg[0].match(/<polyline[^>]*points="([^"]+)"/)[1].split(" ").map((p) => p.split(",").map(Number));
  assert.equal(points.length, series.length);

  // Lower prices sit lower on the chart, so the lowest price is the largest y.
  const lowest = points.reduce((a, p) => (p[1] > a[1] ? p : a), points[0]);
  const low = svg[0].match(/<circle class="chart-low" cx="([\d.]+)" cy="([\d.]+)"/);
  assert.ok(low, "the low marker is drawn");
  assert.deepEqual([Number(low[1]), Number(low[2])], lowest);

  // And it is the minimum of the data, not today's point.
  assert.equal(series.indexOf(Math.min(...series)), points.indexOf(lowest));
  assert.notEqual(points.indexOf(lowest), points.length - 1, "the low is not today's sale");
  const today = svg[0].match(/<circle class="chart-today" cx="([\d.]+)" cy="([\d.]+)"/);
  assert.deepEqual([Number(today[1]), Number(today[2])], points[points.length - 1]);
});

test("the example shop's fictional prices agree with each other", () => {
  const block = home.match(/<!-- example-shop:start -->([\s\S]*?)<!-- example-shop:end -->/);
  assert.ok(block, "the example shop is marked");
  const text = block[1];
  const total = Number(text.match(/<span class="amount">€([\d.]+)</)[1]);
  const unit = Number(text.match(/€([\d.]+) \/ 100 ml/)[1]);
  const low = Number(text.match(/30-day lowest[\s\S]*?€([\d.]+)/)[1]);
  assert.equal(total, 12.5);
  assert.equal(unit, total / 5, "500 ml at the total price gives the 100 ml unit price");
  assert.ok(low < total, "the 30-day low is below today's sale price");
  assert.match(text, /500 ml/);
});
