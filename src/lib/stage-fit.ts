// Does a pinned scene's content fit on screen? A pinned stage is exactly one screen (100svh) tall
// with overflow hidden, so on a short screen (a small phone, any phone held sideways) whatever
// doesn't fit would be cut off for good. Effects.tsx uses these to unpin such a scene instead.

/** Height a column of children needs: the children (margins included), the gaps between them, and the padding. */
export function contentHeight(heights: number[], gap: number, padTop: number, padBottom: number): number {
  const kids = heights.reduce((sum, h) => sum + h, 0);
  return kids + gap * Math.max(0, heights.length - 1) + padTop + padBottom;
}

/** True when the content is taller than the screen (allowing a pixel or two of rounding). */
export function shouldUnpin(needed: number, screen: number): boolean {
  return needed > screen + 2;
}
