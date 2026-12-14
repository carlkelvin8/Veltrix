// Unit tests for turning a chat with Izi into a project brief for the contact form.
import { test } from "node:test";
import assert from "node:assert/strict";
import { briefFromChat, mergeBrief } from "../src/lib/chat-brief.ts";
import { hasProjectIntent } from "../src/lib/izi-reaction.ts";

const SKIP = ["What do you build?", "How do I get a quote?"];
const user = (content) => ({ role: "user", content });
const izi = (content) => ({ role: "assistant", content });

test("project talk counts as intent, in English and Tagalog", () => {
  assert.equal(hasProjectIntent("magkano po?"), true);
  assert.equal(hasProjectIntent("I want to start a project"), true);
  assert.equal(hasProjectIntent("hello"), false);
});

test("only the visitor's own lines carry over, in order", () => {
  const brief = briefFromChat(
    [user("We need a booking app for clinics"), izi("Sounds great!"), user("  Budget around $10k  ")],
    SKIP,
  );
  assert.equal(brief, "We need a booking app for clinics\nBudget around $10k");
});

test("canned suggestions are left out", () => {
  assert.equal(briefFromChat([user("How do I get a quote?"), user("A dashboard for sales")], SKIP), "A dashboard for sales");
});

test("a chat of only suggestions gives an empty brief", () => {
  assert.equal(briefFromChat([user("What do you build?"), izi("Web apps.")], SKIP), "");
});

test("a long chat is cut to the limit", () => {
  const brief = briefFromChat([user("a".repeat(30)), user("b".repeat(30))], SKIP, 40);
  assert.ok(brief.length <= 40);
  assert.ok(brief.startsWith("a".repeat(30)));
});

test("merging fills an empty box", () => {
  assert.equal(mergeBrief("", "From chat"), "From chat");
  assert.equal(mergeBrief("   ", "From chat"), "From chat");
});

test("merging adds below what the visitor already wrote", () => {
  assert.equal(mergeBrief("My notes", "From chat"), "My notes\n\nFrom chat");
});

test("merging the same text twice adds it once", () => {
  assert.equal(mergeBrief("My notes\n\nFrom chat", "From chat"), "My notes\n\nFrom chat");
});

test("a second handoff adds only the new lines", () => {
  assert.equal(mergeBrief("A\nB", "A\nB\nC"), "A\nB\n\nC");
});

test("lines the visitor already has are not added again, even after edits elsewhere", () => {
  assert.equal(mergeBrief("My notes\nA\nB (fixed typo)", "A\nB"), "My notes\nA\nB (fixed typo)\n\nB");
  assert.equal(mergeBrief("A\nB", "B\nA"), "A\nB");
});

test("merging never goes over the limit", () => {
  assert.ok(mergeBrief("x".repeat(15), "y".repeat(15), 20).length <= 20);
});
