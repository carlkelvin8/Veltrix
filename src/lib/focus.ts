// Focus helpers for overlays. Plain structural types, so the unit tests can pass stand-ins.

// Matches HTMLElement. Children are Elements, and only HTML ones have `inert`: others are skipped.
type InertNode = { parentElement: InertNode | null; children: ArrayLike<object> };
type Inertable = { inert: boolean };
const canBeInert = (n: object): n is Inertable => "inert" in n;

/**
 * Makes everything outside `keep` inert (unfocusable and hidden from screen readers), level by
 * level up to `root`: used while the full-screen mobile menu is open, so Tab can't wander into
 * the page hidden behind it. Returns a function that undoes exactly what it changed.
 */
export function inertOutside(keep: InertNode, root: InertNode): () => void {
  const changed: Inertable[] = [];
  // Only act when `keep` really sits inside `root`.
  let inside = false;
  for (let n: InertNode | null = keep; n; n = n.parentElement) if (n === root) inside = true;
  if (!inside) return () => {};

  for (let node = keep; node !== root && node.parentElement; node = node.parentElement) {
    for (const sib of Array.from(node.parentElement.children)) {
      if (sib !== node && canBeInert(sib) && !sib.inert) {
        sib.inert = true;
        changed.push(sib);
      }
    }
  }
  return () => {
    for (const n of changed) n.inert = false;
  };
}

type Box = { left: number; top: number; right: number; bottom: number };

/** True when two boxes share some area (edges merely touching don't count). */
export function rectsOverlap(a: Box, b: Box): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}
