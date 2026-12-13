// Unit tests for the face Izi pulls in the chat after each reply or error.
import { test } from "node:test";
import assert from "node:assert/strict";
import { reactionForReply, reactionForError, REACTIONS } from "../src/lib/izi-reaction.ts";

test("thanks makes Izi cheerful, in English and Tagalog", () => {
  assert.equal(reactionForReply("Thanks, that helps!"), "cheerful");
  assert.equal(reactionForReply("salamat po"), "cheerful");
  assert.equal(reactionForReply("ty"), "cheerful");
});

test("talk of starting a project, prices or quotes makes Izi excited", () => {
  assert.equal(reactionForReply("How do I get a quote?"), "excited");
  assert.equal(reactionForReply("I want to start a project"), "excited");
  assert.equal(reactionForReply("Magkano po ang website?"), "excited");
  assert.equal(reactionForReply("what's the budget for an MVP"), "excited");
});

test("a greeting makes Izi wave", () => {
  assert.equal(reactionForReply("hello!"), "waving");
  assert.equal(reactionForReply("Hi there"), "waving");
  assert.equal(reactionForReply("kumusta"), "waving");
});

test("thanks wins over project words, so a grateful client is not read as a new lead", () => {
  assert.equal(reactionForReply("Thanks for the quote!"), "cheerful");
});

test("anything else gets a plain happy face", () => {
  assert.equal(reactionForReply("What do you build?"), "happy");
  assert.equal(reactionForReply("How does a project work?"), "happy");
  assert.equal(reactionForReply(""), "happy");
});

test("words are matched whole, so 'this' is not a greeting and 'party' is not thanks", () => {
  assert.equal(reactionForReply("Is this possible?"), "happy");
  assert.equal(reactionForReply("third party login"), "happy");
});

test("when the chat is off or resting Izi is sleepy; other failures puzzle him", () => {
  assert.equal(reactionForError("CHAT_UNAVAILABLE"), "sleepy");
  assert.equal(reactionForError("RATE_LIMITED"), "sleepy");
  assert.equal(reactionForError("STOPPED"), "neutral");
  assert.equal(reactionForError("VALIDATION_ERROR"), "thinking");
  assert.equal(reactionForError(undefined), "thinking");
});

test("every reaction has an avatar file name", () => {
  for (const r of ["neutral", "happy", "thinking", "working", "sleepy", "excited", "waving", "cheerful"]) {
    assert.ok(REACTIONS.includes(r), r);
  }
});
