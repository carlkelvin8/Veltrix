"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, [role='button'], label, summary, input, select, textarea";

/**
 * Custom cursor: a dot pinned to the exact pointer position (so clicks stay precise)
 * and a ring that trails it. The ring grows over links and buttons and shows a label
 * over elements with `data-cursor="View"`.
 *
 * Only runs for a mouse or trackpad with motion allowed; everywhere else the native cursor stays.
 */
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    let enabled = false;
    let frame = 0;
    let x = -100, y = -100;   // pointer
    let rx = -100, ry = -100; // ring (eased)

    const render = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      frame = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(render) : 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const setState = (target: Element | null) => {
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      const interactive = target?.closest(INTERACTIVE);
      const text = labelled?.dataset.cursor ?? "";
      ring.classList.toggle("is-label", Boolean(text));
      ring.classList.toggle("is-hover", !text && Boolean(interactive));
      dot.classList.toggle("is-hidden", Boolean(text));
      if (label.textContent !== text) label.textContent = text;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!document.documentElement.classList.contains("cursor-visible")) {
        rx = x;
        ry = y;
        document.documentElement.classList.add("cursor-visible");
      }
      setState(e.target as Element);
      kick();
    };
    const onDown = () => ring.classList.add("is-down");
    const onUp = () => ring.classList.remove("is-down");
    const onLeave = () => document.documentElement.classList.remove("cursor-visible");

    const enable = () => {
      if (enabled) return;
      enabled = true;
      document.documentElement.classList.add("has-cursor");
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerdown", onDown);
      document.addEventListener("pointerup", onUp);
      document.documentElement.addEventListener("pointerleave", onLeave);
    };
    const disable = () => {
      if (!enabled) return;
      enabled = false;
      cancelAnimationFrame(frame);
      frame = 0;
      document.documentElement.classList.remove("has-cursor", "cursor-visible");
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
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
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span ref={labelRef} className="cursor-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
