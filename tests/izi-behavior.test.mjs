// Unit tests for Izi's behaviour core: which face and gesture the launcher shows, how reactions
// queue and expire, and how Izi dozes off and wakes up.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MOODS,
  PRIORITY,
  TIMING,
  initialState,
  step,
  view,
  nextChange,
  idleReaction,
  idleDelay,
  sectionReaction,
  shownMood,
  EAGER_MOODS,
} from "../src/lib/izi-behavior.ts";

const wave = { mood: "waving", gesture: "wave", ms: 2000, priority: PRIORITY.welcome, cause: "welcome" };
const blink = { mood: "happy", gesture: "hop", ms: 1000, priority: PRIORITY.idle, cause: "idle" };
const section = { mood: "excited", gesture: "bounce", ms: 1500, priority: PRIORITY.section, cause: "section" };

test("at rest Izi looks neutral, with no gesture", () => {
  const s = initialState(0);
  assert.deepEqual(view(s, 0), { mood: "neutral", gesture: "none", phase: "awake", seq: 0, cause: "" });
});

test("a reaction shows until it runs out, then Izi goes back to rest", () => {
  let s = step(initialState(0), { type: "react", reaction: wave, now: 100 });
  assert.equal(view(s, 100).mood, "waving");
  assert.equal(view(s, 100).gesture, "wave");
  assert.equal(view(s, 100).cause, "welcome");
  assert.equal(view(s, 2099).mood, "waving");
  s = step(s, { type: "tick", now: 2100 });
  assert.equal(view(s, 2100).mood, "neutral");
  assert.equal(s.reaction, null);
});

test("a weaker reaction never cuts off a stronger one", () => {
  let s = step(initialState(0), { type: "react", reaction: wave, now: 0 });
  s = step(s, { type: "react", reaction: blink, now: 500 });
  assert.equal(view(s, 500).mood, "waving");
});

test("a stronger reaction takes over from a weaker one", () => {
  let s = step(initialState(0), { type: "react", reaction: blink, now: 0 });
  s = step(s, { type: "react", reaction: wave, now: 200 });
  assert.equal(view(s, 200).mood, "waving");
});

test("random idle reactions keep a long quiet gap after any reaction, so Izi never fidgets", () => {
  let s = step(initialState(0), { type: "react", reaction: wave, now: 0 });
  s = step(s, { type: "tick", now: 2000 });
  s = step(s, { type: "react", reaction: blink, now: 2000 + TIMING.cooldown - 1 });
  assert.equal(view(s, 2000 + TIMING.cooldown - 1).mood, "neutral", "too soon after the last one");
  s = step(s, { type: "react", reaction: blink, now: 2000 + TIMING.cooldown });
  assert.equal(view(s, 2000 + TIMING.cooldown).mood, "happy");
});

test("reactions to what the visitor does need only a short gap", () => {
  let s = step(initialState(0), { type: "react", reaction: wave, now: 0 });
  s = step(s, { type: "tick", now: 2000 });
  s = step(s, { type: "react", reaction: section, now: 2000 + TIMING.gap - 1 });
  assert.equal(view(s, 2000 + TIMING.gap - 1).mood, "neutral");
  s = step(s, { type: "react", reaction: section, now: 2000 + TIMING.gap });
  assert.equal(view(s, 2000 + TIMING.gap).mood, "excited");
  assert.ok(TIMING.gap < TIMING.cooldown);
});

test("each accepted reaction gets a new sequence number, so its gesture can replay", () => {
  let s = step(initialState(0), { type: "react", reaction: wave, now: 0 });
  const first = view(s, 0).seq;
  s = step(s, { type: "tick", now: 5000 });
  s = step(s, { type: "react", reaction: wave, now: 9000 });
  assert.ok(view(s, 9000).seq > first);
});

test("a nearby pointer makes Izi smile when nothing else is going on", () => {
  const s = step(initialState(0), { type: "near", near: true, now: 0 });
  assert.equal(view(s, 0).mood, "happy");
  assert.equal(view(step(s, { type: "near", near: false, now: 10 }), 10).mood, "neutral");
});

test("Izi gets drowsy, then falls asleep, after a long quiet spell", () => {
  let s = initialState(0);
  s = step(s, { type: "tick", now: TIMING.drowsyAfter + 1 });
  assert.equal(view(s, TIMING.drowsyAfter + 1).phase, "drowsy");
  assert.equal(view(s, TIMING.drowsyAfter + 1).gesture, "drowsy");
  s = step(s, { type: "tick", now: TIMING.sleepAfter + 1 });
  assert.deepEqual(
    { mood: view(s, TIMING.sleepAfter + 1).mood, phase: view(s, TIMING.sleepAfter + 1).phase },
    { mood: "sleepy", phase: "asleep" },
  );
});

test("while asleep, idle and section reactions are ignored", () => {
  let s = step(initialState(0), { type: "tick", now: TIMING.sleepAfter + 1 });
  s = step(s, { type: "react", reaction: section, now: TIMING.sleepAfter + 5000 });
  assert.equal(view(s, TIMING.sleepAfter + 5000).mood, "sleepy");
});

test("activity wakes Izi with a stretch, then he settles back to neutral", () => {
  const t = TIMING.sleepAfter + 1;
  let s = step(initialState(0), { type: "tick", now: t });
  s = step(s, { type: "activity", now: t + 10 });
  const v = view(s, t + 10);
  assert.equal(v.phase, "awake");
  assert.equal(v.gesture, "stretch");
  assert.equal(v.mood, "excited");
  s = step(s, { type: "tick", now: t + 5000 });
  assert.equal(view(s, t + 5000).mood, "neutral");
});

test("activity while drowsy just brings Izi back, without a show", () => {
  let s = step(initialState(0), { type: "tick", now: TIMING.drowsyAfter + 1 });
  s = step(s, { type: "activity", now: TIMING.drowsyAfter + 2 });
  assert.deepEqual(view(s, TIMING.drowsyAfter + 2).phase, "awake");
  assert.equal(view(s, TIMING.drowsyAfter + 2).gesture, "none");
});

test("activity resets the sleep clock", () => {
  let s = initialState(0);
  s = step(s, { type: "activity", now: TIMING.drowsyAfter - 10 });
  s = step(s, { type: "tick", now: TIMING.drowsyAfter + 10 });
  assert.equal(view(s, TIMING.drowsyAfter + 10).phase, "awake");
});

test("the open chat decides Izi's face, overrides reactions, and keeps him awake", () => {
  let s = step(initialState(0), { type: "react", reaction: wave, now: 0 });
  s = step(s, { type: "chat", mood: "thinking", now: 10 });
  assert.deepEqual(view(s, 10), { mood: "thinking", gesture: "none", phase: "awake", seq: view(s, 10).seq, cause: "chat" });
  s = step(s, { type: "react", reaction: section, now: 9000 });
  s = step(s, { type: "tick", now: TIMING.sleepAfter * 3 });
  assert.equal(view(s, TIMING.sleepAfter * 3).mood, "thinking");
  assert.equal(view(s, TIMING.sleepAfter * 3).phase, "awake");
  s = step(s, { type: "chat", mood: null, now: TIMING.sleepAfter * 3 + 1 });
  assert.equal(view(s, TIMING.sleepAfter * 3 + 1).mood, "neutral", "closing the chat restarts the sleep clock");
});

test("nextChange says when the scheduler must look again", () => {
  let s = step(initialState(0), { type: "react", reaction: wave, now: 0 });
  assert.equal(nextChange(s, 0), 2000);
  s = step(s, { type: "tick", now: 2000 });
  assert.equal(nextChange(s, 2000), TIMING.drowsyAfter - 2000);
  s = step(s, { type: "tick", now: TIMING.drowsyAfter });
  assert.equal(nextChange(s, TIMING.drowsyAfter), TIMING.sleepAfter - TIMING.drowsyAfter);
  s = step(s, { type: "tick", now: TIMING.sleepAfter });
  assert.equal(nextChange(s, TIMING.sleepAfter), Infinity, "asleep: nothing to wait for");
  const chat = step(initialState(0), { type: "chat", mood: "happy", now: 0 });
  assert.equal(nextChange(chat, 0), Infinity, "the chat drives Izi while it is open");
});

test("idle reactions are varied, real moods, and calm", () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const r = idleReaction(() => (i + 0.5) / 200);
    assert.ok(MOODS.includes(r.mood));
    assert.equal(r.priority, PRIORITY.idle);
    assert.ok(r.ms >= 600 && r.ms <= 2600, `${r.cause} lasts ${r.ms}`);
    seen.add(r.mood);
  }
  assert.ok(seen.size >= 4, `only ${[...seen]}`);
});

test("idle gaps are irregular and stay in range", () => {
  const a = idleDelay(() => 0);
  const b = idleDelay(() => 0.999);
  assert.ok(a >= TIMING.idleMin && b <= TIMING.idleMax && b > a);
});

test("each page section has a fitting expression; unknown ones get none", () => {
  assert.equal(sectionReaction("services").mood, "working");
  assert.equal(sectionReaction("work").mood, "excited");
  assert.equal(sectionReaction("team").mood, "cheerful");
  assert.equal(sectionReaction("process").mood, "thinking");
  assert.equal(sectionReaction("contact").mood, "waving");
  assert.equal(sectionReaction("results").mood, "cheerful");
  assert.equal(sectionReaction("challenge").mood, "thinking");
  assert.equal(sectionReaction("nope"), null);
  assert.equal(sectionReaction("hero-title"), null, "the hero already gets the welcome");
});

test("every mood is used somewhere: idle, sections, sleep, wake or chat", () => {
  const used = new Set(["neutral", "sleepy", "excited", "thinking", "working", "happy"]);
  for (let i = 0; i < 200; i++) used.add(idleReaction(() => i / 200).mood);
  for (const k of ["services", "work", "team", "process", "contact", "overview", "approach", "features", "results"])
    used.add(sectionReaction(k)?.mood);
  for (const m of MOODS) assert.ok(used.has(m), `${m} never shows`);
});

test("a mood whose picture hasn't loaded falls back to one that has, never to a blank", () => {
  const ready = new Set(EAGER_MOODS);
  for (const m of MOODS) assert.ok(ready.has(shownMood(m, ready)), m);
  assert.equal(shownMood("sleepy", new Set([...EAGER_MOODS, "sleepy"])), "sleepy");
  assert.equal(shownMood("happy", ready), "happy");
});

test("an eager mood still loading (or failed) falls back too, so Izi never goes blank", () => {
  const onlyNeutral = new Set(["neutral"]);
  for (const m of MOODS) assert.equal(shownMood(m, onlyNeutral), "neutral", m);
  assert.equal(shownMood("excited", new Set(["neutral", "happy"])), "happy", "the close fallback first");
  assert.equal(shownMood("waving", new Set(["thinking"])), "thinking", "any ready mood beats a blank");
  assert.equal(shownMood("waving", new Set()), "neutral", "nothing ready: neutral, which loads first");
});
