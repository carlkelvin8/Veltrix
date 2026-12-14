// Unit tests for the text on each case study's share image.
import { test } from "node:test";
import assert from "node:assert/strict";
import { shareAlt, fitText } from "../src/lib/share-card.ts";

test("the alt text names the project, the studio and the kind of work", () => {
  assert.equal(
    shareAlt({ title: "LeSgo", category: "Mobile app and backend" }),
    "LeSgo case study by IzipCore: mobile app and backend.",
  );
});

test("short text is left alone", () => {
  assert.equal(fitText("A short summary.", 40), "A short summary.");
});

test("long text is cut at a word boundary and ends with an ellipsis", () => {
  const out = fitText("one two three four five six seven", 16);
  assert.equal(out, "one two three…");
  assert.ok(out.length <= 16);
});

test("trailing punctuation is dropped before the ellipsis", () => {
  assert.equal(fitText("Fast, simple, done and dusted", 14), "Fast, simple…");
});

test("a single word longer than the limit is cut hard", () => {
  assert.equal(fitText("Supercalifragilistic", 8), "Superca…");
});
