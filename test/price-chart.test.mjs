// The shop arithmetic, the drawn chart and the example shop must agree.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { priceChart, exampleHistory, exampleSale, exampleUnit, eur } from "../site/parts.mjs";
import { unitPrice, perFlOz, isRealDiscount, FL_OZ } from "../assets/shop-logic.js";

const home = readFileSync("index.html", "utf8");

test("the unit price formula: a 500 ml bottle at €12.50 is €2.50 per 100 ml", () => {
  assert.equal(unitPrice(12.5, 500), 2.5);
  assert.equal(unitPrice(12.5, 250), 5);
  assert.equal(unitPrice(12.5, 1000), 1.25);
  assert.equal(unitPrice(12.5, 500), exampleUnit);
  assert.ok(Math.abs(perFlOz(12.5, 500) - 12.5 / (500 / FL_OZ)) < 1e-9);
  assert.throws(() => unitPrice(12.5, 0), /more than zero/);
});

test("the 30-day rule: €14.00 is the boundary, equal is not a discount", () => {
  assert.equal(isRealDiscount(13.99, 14), true);
  assert.equal(isRealDiscount(14, 14), false, "equal to the earlier low is not a discount");
  assert.equal(isRealDiscount(14.01, 14), false);
  assert.equal(isRealDiscount(exampleSale, 14), true, "the example sale is a real discount");
});

test("the PriceAnchor chart marks the prior 30-day low, with the sale below it", () => {
  const chart = priceChart(exampleHistory, exampleSale);
  assert.equal(exampleHistory.length, 30, "30 days of history before the sale");
  assert.equal(chart.priorLow, 14);
  assert.equal(chart.sale.value, 12.5);
  assert.ok(chart.sale.value < chart.priorLow, "the sale is below the prior low");
  assert.ok(isRealDiscount(chart.sale.value, chart.priorLow));

  // Lower prices sit lower on the chart, so the prior low is the largest y
  // among the history points.
  const lowPoint = chart.history.reduce((a, p) => (p[1] > a[1] ? p : a), chart.history[0]);
  assert.deepEqual(lowPoint, [chart.low.x, chart.low.y]);
  assert.equal(exampleHistory.indexOf(chart.priorLow), chart.low.index);
  assert.ok(chart.sale.y > chart.low.y, "the sale is drawn below the low");
});

test("the home toy uses the same €14.00 boundary", () => {
  const js = readFileSync("assets/home.js", "utf8");
  assert.match(js, /const LOW = 14;/);
  assert.match(js, /isRealDiscount\(sale, LOW\)/);
  assert.match(readFileSync("assets/shop-logic.js", "utf8"), /return sale < priorLow;/);
});

test("the example shop's fictional prices agree with each other", () => {
  const block = home.match(/<!-- example-shop:start -->([\s\S]*?)<!-- example-shop:end -->/);
  assert.ok(block, "the example shop is marked");
  const text = block[1];
  assert.match(text, /€12\.50/);
  assert.match(text, /per 100 ml/);
  assert.match(text, /30-day low €14\.00/);
  assert.equal(eur(exampleUnit), "€2.50");
  assert.ok(exampleSale < 14, "the sale is below the prior 30-day low, so the discount is real");
  assert.match(text, /500 ml/);
});
