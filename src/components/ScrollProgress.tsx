"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Thin gold bar fixed to the top of the viewport that fills as the page is scrolled.
 * Decorative (aria-hidden): it repeats what the scrollbar already tells assistive tech.
 */
export function ScrollProgress() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      root.style.setProperty("--progress", p.toFixed(4));
      root.classList.toggle("is-active", p > 0.002);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Page height changes as images load and scenes resize.
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
    };
  }, [pathname]);

  return (
    <div ref={rootRef} className="scroll-progress" aria-hidden="true">
      <div className="scroll-progress-bar" />
      <div className="scroll-progress-tip" />
    </div>
  );
}
