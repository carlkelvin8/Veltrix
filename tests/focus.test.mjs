// Unit tests for the focus helpers: shutting the page behind the mobile menu, and spotting
// when Izi's greeting covers the element a keyboard user just moved to.
import { test } from "node:test";
import assert from "node:assert/strict";
import { inertOutside, rectsOverlap } from "../src/lib/focus.ts";

// A tiny stand-in for DOM elements: only what inertOutside touches.
function el(name, kids = []) {
  const node = { name, inert: false, parentElement: null, children: kids };
  for (const k of kids) k.parentElement = node;
  return node;
}

test("everything outside the kept element becomes inert, and restore undoes it", () => {
  const header = el("header");
  const skip = el("skip");
  const main = el("main");
  const footer = el("footer");
  const chat = el("chat");
  const body = el("body", [skip, header, main, footer, chat]);

  const restore = inertOutside(header, body);
  assert.deepEqual([skip, main, footer, chat].map((n) => n.inert), [true, true, true, true]);
  assert.equal(header.inert, false);
  assert.equal(body.inert, false);

  restore();
  assert.deepEqual([skip, main, footer, chat].map((n) => n.inert), [false, false, false, false]);
});

test("siblings are shut at every level between the kept element and the root", () => {
  const menu = el("menu");
  const aside = el("aside");
  const wrap = el("wrap", [aside, menu]);
  const main = el("main");
  const body = el("body", [wrap, main]);

  const restore = inertOutside(menu, body);
  assert.equal(aside.inert, true);
  assert.equal(main.inert, true);
  assert.equal(wrap.inert, false);
  assert.equal(menu.inert, false);
  restore();
  assert.equal(aside.inert, false);
  assert.equal(main.inert, false);
});

test("an element that was already inert stays inert after restore", () => {
  const header = el("header");
  const dialog = el("dialog");
  dialog.inert = true;
  const body = el("body", [header, dialog]);

  const restore = inertOutside(header, body);
  restore();
  assert.equal(dialog.inert, true);
});

test("a kept element outside the root changes nothing", () => {
  const stray = el("stray");
  const main = el("main");
  const body = el("body", [main]);
  inertOutside(stray, body)();
  assert.equal(main.inert, false);
});

test("rectsOverlap: overlapping, touching and separate boxes", () => {
  const a = { left: 0, top: 0, right: 100, bottom: 50 };
  assert.equal(rectsOverlap(a, { left: 90, top: 40, right: 200, bottom: 80 }), true);
  assert.equal(rectsOverlap(a, { left: 100, top: 0, right: 150, bottom: 50 }), false, "edges touching");
  assert.equal(rectsOverlap(a, { left: 0, top: 60, right: 100, bottom: 90 }), false);
  assert.equal(rectsOverlap(a, { left: 20, top: 10, right: 30, bottom: 20 }), true, "inside");
});
