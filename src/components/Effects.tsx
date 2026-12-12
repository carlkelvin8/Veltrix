"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Page-wide progressive enhancements:
 * - `data-reveal`: fades elements in as they scroll into view
 * - `data-scrub`: writes the scroll progress through a tall section to `--p` (0 to 1),
 *   which the CSS uses to drive pinned, scroll-linked scenes, and `--enter` (0 to 1) as it slides in
 * - `data-hscroll`: also writes `--shift`, the horizontal distance its `.hscroll-track` must travel
 * - `.spot` / `[data-pointer]`: feeds the pointer position (--mx, --my) for hover lighting
 * Without JavaScript, or with reduced motion, the CSS falls back to a static, fully readable layout.
 */
export function Effects() {
  const pathname = usePathname();

  // Scroll reveal.
  // Elements can mount after this effect runs (a page segment committing after a client-side
  // navigation, or a remount), and a re-render can drop the `in` class. Both are watched,
  // otherwise those elements would stay at opacity 0 forever.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supported = "IntersectionObserver" in window;
    const io = supported
      ? new IntersectionObserver(
          (entries) => {
            // Elements entering together (kicker, heading, intro) cascade in reading order
            // instead of all at once. An inline --d set in the markup wins.
            let step = 0;
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const el = entry.target as HTMLElement;
              if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", `${Math.min(step, 5) * 110}ms`);
              step++;
              el.classList.add("in");
              io?.unobserve(el);
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
        )
      : null;

    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.in)").forEach((el) => {
        // Observing an element that is already observed is a no-op.
        if (reduce || !io) el.classList.add("in");
        else io.observe(el);
      });
    };

    let frame = 0;
    const mo = new MutationObserver((records) => {
      const relevant = records.some(
        (r) => r.type === "childList" || (r.target as Element).hasAttribute?.("data-reveal"),
      );
      if (relevant && !frame) frame = requestAnimationFrame(() => { frame = 0; scan(); });
    });
    scan();
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      io?.disconnect();
    };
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
        // 0 while the section's top is below the screen, 1 once it reaches the top (before pinning).
        el.style.setProperty("--enter", Math.min(1, Math.max(0, 1 - r.top / vh)).toFixed(4));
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
