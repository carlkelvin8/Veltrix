"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Page-wide progressive enhancements:
 * - `data-reveal`: fades elements in as they scroll into view
 * - `data-scrub`: writes the scroll progress through a tall section to `--p` (0 to 1),
 *   which the CSS uses to drive pinned, scroll-linked scenes
 * - `data-hscroll`: also writes `--shift`, the horizontal distance its `.hscroll-track` must travel
 * - `.spot` / `[data-pointer]`: feeds the pointer position (--mx, --my) for hover lighting
 * Without JavaScript, or with reduced motion, the CSS falls back to a static, fully readable layout.
 */
export function Effects() {
  const pathname = usePathname();

  // Scroll reveal
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.in)"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  // Scroll-linked scenes
  useEffect(() => {
    const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-scrub]"));
    if (!scenes.length) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of scenes) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const travel = r.height - vh;
        const p = travel > 0 ? Math.min(1, Math.max(0, -r.top / travel)) : 0;
        el.style.setProperty("--p", p.toFixed(4));
        // Lets CSS hide controls that have faded out, so invisible buttons can't be clicked.
        el.toggleAttribute("data-past", p > 0.3);
      }
    };
    const measure = () => {
      for (const el of scenes) {
        const track = el.querySelector<HTMLElement>(".hscroll-track");
        if (track) el.style.setProperty("--shift", String(Math.max(0, track.scrollWidth - window.innerWidth)));
      }
      update();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const ro = new ResizeObserver(measure);
    scenes.forEach((el) => {
      const track = el.querySelector<HTMLElement>(".hscroll-track");
      if (track) ro.observe(track);
    });
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, [pathname]);

  // Card spotlight
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const card = (e.target as Element | null)?.closest?.<HTMLElement>(".spot, [data-pointer]");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}
