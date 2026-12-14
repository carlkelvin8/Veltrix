// Motion math for Izi's launcher, kept pure so it can be unit tested.

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Magnetic pull toward the pointer. `dx`/`dy` run from the launcher's resting centre to the
 * pointer. Inside `reach` px the launcher drifts toward it, harder the closer it gets, by at most
 * `max` px; `near` (0 at the edge of reach, 1 on the centre) drives Izi's excitement. The pull
 * also shrinks right at the centre, so a pointer resting on the button doesn't make it jitter.
 */
export function magnet(dx: number, dy: number, reach: number, max: number) {
  const d = Math.hypot(dx, dy);
  if (d >= reach) return { x: 0, y: 0, near: 0 };
  const near = 1 - d / reach;
  if (d === 0) return { x: 0, y: 0, near };
  // sqrt: the pull is felt early in the approach instead of only at the last moment.
  const pull = Math.min(max, d * 0.35) * Math.sqrt(near);
  return { x: (dx / d) * pull + 0, y: (dy / d) * pull + 0, near };
}

/** Tilt in degrees for a scroll speed in px per ms: Izi leans back against the motion, up to `max`. */
export function lean(velocity: number, max: number) {
  return clamp(-velocity * 6, -max, max) + 0;
}

/** One frame (`dt` ms) of easing a tilt back to upright; tiny values snap to zero so it stops. */
export function settle(value: number, dt: number) {
  const next = value * Math.pow(0.88, dt / 16);
  return Math.abs(next) < 0.05 ? 0 : next;
}
