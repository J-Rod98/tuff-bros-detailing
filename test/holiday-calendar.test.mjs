import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { existsSync, readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");
const block = html.slice(html.indexOf("<!-- HOLIDAY LOOKS"), html.indexOf("<!-- END HOLIDAY LOOKS -->"));
const source = block.match(/<script>([\s\S]*?)<\/script>/)[1];
const rows = [...source.matchAll(/\['(\d{4}-\d\d-\d\d)', '(\d{4}-\d\d-\d\d)', '(\w+)'\]/g)].map((m) => m.slice(1));

function lookAt(iso, search = "") {
  const attributes = {};
  class FakeDate extends Date { constructor() { super(iso); } }
  const window = {};
  vm.runInNewContext(source, {
    window, Intl, Date: FakeDate, location: { search }, addEventListener() {}, setTimeout() {},
    document: { documentElement: { setAttribute: (k, v) => { attributes[k] = v; } } }
  });
  return attributes;
}

test("holiday dates are in order, never overlap, and every look has its style and show", () => {
  assert.ok(rows.length > 0);
  rows.forEach(([first, last, look], i) => {
    assert.ok(first <= last, look);
    if (i) assert.ok(rows[i - 1][1] < first, `${look} starts before the one above it ends`);
    assert.ok(block.includes(`html[data-holiday="${look}"] {`), look);
    const still = "data-holiday-still" in lookAt(`${first}T18:00:00Z`);
    assert.equal(existsSync(new URL(`holiday/${look}.js`, root)), !still, look);
  });
});

test("each look turns on at midnight in Little Rock and off after its last day", () => {
  const offset = (day) => {
    const name = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", timeZoneName: "shortOffset" }).formatToParts(new Date(`${day}T12:00:00Z`)).find((p) => p.type === "timeZoneName").value;
    return name === "GMT-5" ? "-05:00" : "-06:00";
  };
  rows.forEach(([first, last, look], i) => {
    assert.equal(lookAt(`${first}T00:00:30${offset(first)}`)["data-holiday"], look);
    assert.equal(lookAt(`${last}T23:59:30${offset(last)}`)["data-holiday"], look);
    const after = new Date(Date.parse(`${last}T23:59:30${offset(last)}`) + 60_000).toISOString();
    const next = rows[i + 1];
    const day = new Date(Date.parse(`${last}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
    assert.equal(lookAt(after)["data-holiday"], next && next[0] === day ? next[2] : undefined);
  });
});

test("plain days have no look, and ?look= previews one without trusting other values", () => {
  assert.deepEqual(lookAt("2027-01-15T18:00:00Z"), {});
  assert.equal(lookAt("2027-01-15T18:00:00Z", "?look=christmas")["data-holiday"], "christmas");
  assert.deepEqual(lookAt("2027-01-15T18:00:00Z", "?look=nothing"), {});
});
