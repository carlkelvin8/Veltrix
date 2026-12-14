// Unit tests for the launcher's motion math: the magnetic pull toward the pointer and the lean
// Izi takes when the page scrolls fast.
import { test } from "node:test";
import assert from "node:assert/strict";
import { magnet, lean, settle } from "../src/lib/izi-motion.ts";

const R = 160; // reach, px
const MAX = 10; // furthest pull, px

test("magnet: nothing happens outside the reach", () => {
  assert.deepEqual(magnet(200, 0, R, MAX), { x: 0, y: 0, near: 0 });
  assert.deepEqual(magnet(160, 0, R, MAX), { x: 0, y: 0, near: 0 });
});

test("magnet: pulls toward the pointer, harder the closer it gets", () => {
  const far = magnet(-120, 0, R, MAX);
  const close = magnet(-60, 0, R, MAX);
  assert.ok(far.x < 0 && close.x < 0, "toward a pointer on the left");
  assert.ok(Math.abs(close.x) > Math.abs(far.x), "closer pulls harder");
  assert.equal(far.y, 0);
  assert.ok(close.near > far.near);
  assert.ok(close.near > 0 && close.near < 1);
});

test("magnet: the pull never passes the limit", () => {
  for (const [dx, dy] of [[-150, 0], [0, -150], [-100, -100], [30, 20], [-5, 5]]) {
    const m = magnet(dx, dy, R, MAX);
    assert.ok(Math.hypot(m.x, m.y) <= MAX + 1e-9, `pull at ${dx},${dy}`);
  }
});

test("magnet: a pointer right on the centre doesn't move it (no jitter)", () => {
  const m = magnet(0, 0, R, MAX);
  assert.equal(m.x, 0);
  assert.equal(m.y, 0);
  assert.equal(m.near, 1);
});

test("lean: tilts against the scroll and is capped", () => {
  assert.ok(lean(2, 8) < 0, "scrolling down leans back");
  assert.ok(lean(-2, 8) > 0, "scrolling up leans forward");
  assert.equal(lean(0, 8), 0);
  assert.equal(lean(500, 8), -8);
  assert.equal(lean(-500, 8), 8);
});

test("settle: eases back toward zero and snaps when tiny", () => {
  const a = settle(8, 16);
  assert.ok(a > 0 && a < 8);
  const b = settle(a, 16);
  assert.ok(b < a);
  assert.equal(settle(0.01, 16), 0);
  assert.equal(settle(-0.01, 16), 0);
  assert.ok(settle(-8, 16) < 0 && settle(-8, 16) > -8);
});
