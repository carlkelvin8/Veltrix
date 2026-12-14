// Unit tests for splitting a case study's challenge into a lead sentence and the rest.
import { test } from "node:test";
import assert from "node:assert/strict";
import { splitLead } from "../src/lib/lead-sentence.ts";

test("the first sentence becomes the lead", () => {
  assert.deepEqual(splitLead("Students needed practice. That meant a question bank."), {
    lead: "Students needed practice.",
    rest: "That meant a question bank.",
  });
});

test("question and exclamation marks end a sentence too", () => {
  assert.deepEqual(splitLead("Why build it? Because nothing fit."), { lead: "Why build it?", rest: "Because nothing fit." });
  assert.deepEqual(splitLead("It worked! Then it grew."), { lead: "It worked!", rest: "Then it grew." });
});

test("a single sentence has no rest", () => {
  assert.deepEqual(splitLead("Just one sentence here."), { lead: "Just one sentence here.", rest: "" });
  assert.deepEqual(splitLead("No full stop at all"), { lead: "No full stop at all", rest: "" });
});

test("dots inside a sentence don't split it", () => {
  assert.deepEqual(splitLead("Built on Next.js and v2.5 of the API. Then launched."), {
    lead: "Built on Next.js and v2.5 of the API.",
    rest: "Then launched.",
  });
  assert.deepEqual(splitLead("Tools, e.g. dashboards, were slow. So we rebuilt them."), {
    lead: "Tools, e.g. dashboards, were slow.",
    rest: "So we rebuilt them.",
  });
});

test("surrounding whitespace is trimmed", () => {
  assert.deepEqual(splitLead("  First one.   Second one.  "), { lead: "First one.", rest: "Second one." });
});
