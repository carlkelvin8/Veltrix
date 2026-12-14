import test from "node:test";
import assert from "node:assert/strict";
import { contentHeight, shouldUnpin } from "../src/lib/stage-fit.ts";

test("contentHeight adds the children, the gaps between them and the padding", () => {
  assert.equal(contentHeight([30, 200, 300], 40, 108, 32), 30 + 200 + 300 + 40 * 2 + 108 + 32);
});

test("contentHeight of a single child has no gap, and of none is just the padding", () => {
  assert.equal(contentHeight([120], 40, 10, 10), 140);
  assert.equal(contentHeight([], 40, 10, 10), 20);
});

test("contentHeight lets a negative margin (a child tucked under the next) reduce the total", () => {
  // the caller passes each child's height with its margins included
  assert.equal(contentHeight([30 - 12, 200], 40, 0, 0), 258);
});

test("shouldUnpin only when the content is taller than the screen", () => {
  assert.equal(shouldUnpin(636, 553), true);
  assert.equal(shouldUnpin(636, 667), false);
  assert.equal(shouldUnpin(668, 667), false, "a pixel of rounding is not an overflow");
  assert.equal(shouldUnpin(670, 667), true);
});
