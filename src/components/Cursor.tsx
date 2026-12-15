"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "./Icons";

/*
 * Custom cursor.
 *
 * A dot sits on the real pointer position (so clicks stay precise); a ring follows it and
 * changes with what is underneath. The nearest matching ancestor of the hovered element wins:
 *
 *   [data-cursor-hide]   ring hides; the element is pulled toward the pointer (round CTA)
 *   [data-cursor-plain]  small default ring, so the element's own hover effect stays visible
 *   STICK                ring morphs around the element; focal buttons are also magnetic
 *   [data-cursor]        brand disc with a label, plus an icon from data-cursor-icon
 *   BIG                  large lens that washes giant headlines in the brand gradient
 *   LINK                 larger, softly tinted disc
 *   otherwise            small ring that stretches with pointer speed
 *
 * Its colour follows the surface underneath: brand blue and purple on light sections, white and
 * teal on the blue and navy ones (DARK).
 *
 * Runs only for a mouse or trackpad with motion allowed; touch and reduced-motion users
 * keep the system cursor.
 */

type Mode = "default" | "link" | "big" | "label" | "stick" | "hidden";

const STICK = ".btn, .nav-link, .to-top, .back, .case-pager-link, [data-cursor-stick]";
const MAGNET = ".btn, [data-cursor-hide]";
const BIG = ".mega, .st-line, .band, .tl-body h3, .next-title, .case h1, .not-found h1";
const LINK = "a, button, [role='button'], label, summary";

// Blue, navy and gradient surfaces, where the cursor switches to its light colours. Service rows
// count because they fill with navy on hover.
const DARK =
  ".hero-stage, .nav.is-on-blue, .footer, .work-art, .case-art, .next-art, .case-quote, .member-plate, .work-outro, .svc-row, .cf-next, .izi-head, .izi-hello";

const SIZE: Record<Exclude<Mode, "stick">, number> = { default: 34, link: 58, big: 150, label: 96, hidden: 10 };
const MAGNET_PULL = 0.3;
const MAGNET_MAX = 10;

type Target = { mode: Mode; el: HTMLElement | null; text: string; icon: string };
type Hit = Target & { dark: boolean };

function resolve(start: Element | null): Hit {
  const target = findTarget(start);
  // A ring around a button sits on what is behind it; a labelled disc goes by its whole card.
  const surface = target.mode === "stick" ? target.el?.parentElement : target.mode === "label" ? target.el : start;
  return { ...target, dark: Boolean(surface?.closest(DARK)) };
}

function findTarget(start: Element | null): Target {
  for (let el = start as HTMLElement | null; el && el !== document.body; el = el.parentElement) {
    if (el.hasAttribute("data-cursor-hide")) return { mode: "hidden", el, text: "", icon: "" };
    if (el.hasAttribute("data-cursor-plain")) return { mode: "default", el: null, text: "", icon: "" };
    if (el.matches(STICK)) return { mode: "stick", el, text: "", icon: "" };
    if (el.dataset.cursor) return { mode: "label", el, text: el.dataset.cursor, icon: el.dataset.cursorIcon ?? "" };
    if (el.matches(BIG)) return { mode: "big", el, text: "", icon: "" };
    if (el.matches(LINK)) return { mode: "link", el, text: "", icon: "" };
  }
  return { mode: "default", el: null, text: "", icon: "" };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

export function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const ring = ringRef.current;
    const dot = dotRef.current;
    const text = textRef.current;
    if (!ring || !dot || !text) return;
    const root = document.documentElement;

    let enabled = false;
    let frame = 0;
    let x = -200, y = -200;            // pointer
    let cx = -200, cy = -200;          // ring centre (eased)
    let w = SIZE.default, h = SIZE.default, r = SIZE.default / 2;
    let stretch = 0, angle = 0;
    let hit: Hit = resolve(null);
    let needsResolve = false;
    let mode: Mode | "" = "";
    let dark = false;
    let radiusEl: HTMLElement | null = null;
    let radius = 10;
    let lastRing = "";
    let lastDot = "";

    // Magnetic elements: current offset per element, eased back to 0 after the pointer leaves.
    const magnets = new Map<HTMLElement, { mx: number; my: number }>();

    const applyMode = () => {
      if (hit.mode === mode && hit.dark === dark && text.textContent === hit.text) return;
      mode = hit.mode;
      dark = hit.dark;
      const down = ring.classList.contains("is-down");
      ring.className = `cursor-ring mode-${mode}${dark ? " on-dark" : ""}${down ? " is-down" : ""}`;
      dot.classList.toggle("on-dark", dark);
      ring.dataset.icon = hit.icon;
      text.textContent = hit.text;
      dot.classList.toggle("is-hidden", mode === "label" || mode === "stick");
    };

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (needsResolve) {
        needsResolve = false;
        hit = resolve(document.elementFromPoint(x, y));
      }
      applyMode();

      // Targets
      let tx = x, ty = y, tw: number, th: number, tr: number;
      const magnetEl = hit.el && hit.el.matches(MAGNET) ? hit.el : null;

      if (hit.mode === "stick" && hit.el) {
        const m = magnets.get(hit.el);
        const b = hit.el.getBoundingClientRect();
        const ex = b.left + b.width / 2 - (m?.mx ?? 0);
        const ey = b.top + b.height / 2 - (m?.my ?? 0);
        tx = ex + (x - ex) * 0.12 + (m?.mx ?? 0);
        ty = ey + (y - ey) * 0.12 + (m?.my ?? 0);
        tw = b.width + 16;
        th = b.height + 12;
        if (radiusEl !== hit.el) {
          radiusEl = hit.el;
          radius = parseFloat(getComputedStyle(hit.el).borderTopLeftRadius) || 10;
        }
        tr = Math.min(radius + 6, th / 2);
      } else {
        tw = th = SIZE[hit.mode as Exclude<Mode, "stick">];
        tr = tw / 2;
      }

      // Magnet pull on focal elements
      if (magnetEl && !magnets.has(magnetEl)) magnets.set(magnetEl, { mx: 0, my: 0 });
      magnets.forEach((m, el) => {
        let gx = 0, gy = 0;
        if (el === magnetEl) {
          const b = el.getBoundingClientRect();
          const strength = el.hasAttribute("data-cursor-hide") ? MAGNET_PULL * 1.4 : MAGNET_PULL;
          gx = clamp((x - (b.left + b.width / 2 - m.mx)) * strength, MAGNET_MAX * (strength / MAGNET_PULL));
          gy = clamp((y - (b.top + b.height / 2 - m.my)) * strength, MAGNET_MAX * (strength / MAGNET_PULL));
        }
        m.mx = lerp(m.mx, gx, 0.18);
        m.my = lerp(m.my, gy, 0.18);
        if (el !== magnetEl && Math.abs(m.mx) < 0.05 && Math.abs(m.my) < 0.05) {
          el.style.translate = "";
          magnets.delete(el);
        } else {
          el.style.translate = `${m.mx.toFixed(2)}px ${m.my.toFixed(2)}px`;
        }
      });

      // Ease the ring
      const px = cx, py = cy;
      const follow = hit.mode === "stick" ? 0.28 : 0.2;
      cx = lerp(cx, tx, follow);
      cy = lerp(cy, ty, follow);
      w = lerp(w, tw, 0.22);
      h = lerp(h, th, 0.22);
      r = lerp(r, tr, 0.22);

      // Squash and stretch with speed (plain ring only)
      const vx = cx - px, vy = cy - py;
      const speed = Math.hypot(vx, vy);
      const targetStretch = hit.mode === "default" ? Math.min(speed / 40, 0.5) : 0;
      stretch = lerp(stretch, targetStretch, 0.2);
      if (speed > 0.3) angle = Math.atan2(vy, vx);

      // Write only when something changed, so an idle cursor costs nothing.
      const ringKey = `${w.toFixed(1)}|${h.toFixed(1)}|${r.toFixed(1)}|${cx.toFixed(1)}|${cy.toFixed(1)}|${stretch.toFixed(3)}|${angle.toFixed(2)}`;
      if (ringKey !== lastRing) {
        lastRing = ringKey;
        ring.style.width = `${w.toFixed(2)}px`;
        ring.style.height = `${h.toFixed(2)}px`;
        ring.style.borderRadius = `${r.toFixed(2)}px`;
        ring.style.transform =
          `translate3d(${(cx - w / 2).toFixed(2)}px, ${(cy - h / 2).toFixed(2)}px, 0) ` +
          `rotate(${angle.toFixed(3)}rad) scale(${(1 + stretch).toFixed(3)}, ${(1 - stretch * 0.45).toFixed(3)}) rotate(${(-angle).toFixed(3)}rad)`;
      }
      const dotKey = `translate3d(${x}px, ${y}px, 0)`;
      if (dotKey !== lastDot) {
        lastDot = dotKey;
        dot.style.transform = dotKey;
      }
    };

    const ripple = () => {
      const el = document.createElement("div");
      el.className = `cursor-ripple${hit.dark ? " on-dark" : ""}`;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.setAttribute("aria-hidden", "true");
      el.addEventListener("animationend", () => el.remove());
      document.body.appendChild(el);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!root.classList.contains("cursor-visible")) {
        cx = x;
        cy = y;
        root.classList.add("cursor-visible");
      }
      hit = resolve(e.target as Element);
    };
    const onScroll = () => {
      needsResolve = true;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ring.classList.add("is-down");
      ripple();
    };
    const onUp = () => ring.classList.remove("is-down");
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) root.classList.remove("cursor-visible");
    };

    const enable = () => {
      if (enabled) return;
      enabled = true;
      root.classList.add("has-cursor");
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerdown", onDown, { passive: true });
      document.addEventListener("pointerup", onUp, { passive: true });
      document.addEventListener("mouseout", onOut, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      frame = requestAnimationFrame(tick);
    };
    const disable = () => {
      if (!enabled) return;
      enabled = false;
      cancelAnimationFrame(frame);
      magnets.forEach((_, el) => (el.style.translate = ""));
      magnets.clear();
      root.classList.remove("has-cursor", "cursor-visible");
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("scroll", onScroll);
    };
    const sync = () => (media.matches ? enable() : disable());

    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      disable();
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring mode-default" aria-hidden="true">
        <span className="cursor-content">
          <span ref={textRef} className="cursor-text" />
          <ArrowUpRight size={14} className="cursor-icon icon-arrow" />
          <ArrowDown size={14} className="cursor-icon icon-down" />
        </span>
      </div>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
