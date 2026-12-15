"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { contentHeight, shouldUnpin } from "@/lib/stage-fit";

/**
 * Page-wide progressive enhancements:
 * - `data-reveal`: fades elements in as they scroll into view
 * - `data-scrub`: writes the scroll progress through a tall section to `--p` (0 to 1),
 *   which the CSS uses to drive pinned, scroll-linked scenes, and `--enter` (0 to 1) as it slides in
 * - `data-hscroll`: also writes `--shift`, the horizontal distance its `.hscroll-track` must travel
 *   and `--x` on each gallery card: -1 at the left edge of the screen, 0 centred, 1 at the right
 * - `.band`: gets `--vel`, the scroll speed, so the marquee leans into a fast scroll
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

    // A pinned stage is one screen (100svh) tall and clips what doesn't fit. Scenes marked
    // `data-fit` are unpinned (`data-unpinned`, see the CSS) when their content is taller than that,
    // so a small phone or a phone held sideways can still read all of it.
    const fitScenes = scenes.filter((el) => el.hasAttribute("data-fit"));
    // 100svh measured directly: unlike innerHeight it doesn't grow while phone toolbars slide away
    const probe = document.createElement("div");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none";
    if (fitScenes.length) document.body.append(probe);
    const typing = () => (document.activeElement as HTMLElement | null)?.matches?.("input, textarea, select, [contenteditable]") ?? false;
    let decided = false;
    let pending = false;
    const fit = () => {
      // An on-screen keyboard can shrink the viewport: never re-decide while someone is typing.
      if (decided && typing()) return;
      for (const el of fitScenes) {
        const stage = el.querySelector<HTMLElement>(".stage");
        if (!stage) continue;
        // Unpinning or re-pinning changes the scene's height and moves everything below it, so
        // after the first decision it only changes while the scene is at the top of the screen.
        if (decided && el.getBoundingClientRect().top < -2) { pending = true; continue; }
        const cs = getComputedStyle(stage);
        const kids = Array.from(stage.children).filter((kid): kid is HTMLElement => {
          const s = getComputedStyle(kid);
          return kid instanceof HTMLElement && s.display !== "none" && s.position !== "absolute" && s.position !== "fixed";
        });
        // offsetHeight, not getBoundingClientRect: the scene scales its content while scrolling
        const needed = contentHeight(
          kids.map((kid) => {
            const m = getComputedStyle(kid);
            return kid.offsetHeight + (parseFloat(m.marginTop) || 0) + (parseFloat(m.marginBottom) || 0);
          }),
          parseFloat(cs.rowGap) || 0,
          parseFloat(cs.paddingTop) || 0, // clears the fixed nav, so all of it counts
          // the bottom padding is breathing room: only a strip of it has to stay on screen
          Math.min(parseFloat(cs.paddingBottom) || 0, 16),
        );
        el.toggleAttribute("data-unpinned", shouldUnpin(needed, probe.offsetHeight));
      }
      decided = true;
    };
    // The CSS can also unpin a stage by itself (a first pass for phones held sideways, before this
    // script runs), so "pinned" is read from the stage, not only from the attribute.
    const isPinned = (el: HTMLElement) => {
      if (el.hasAttribute("data-unpinned")) return false;
      const stage = el.hasAttribute("data-fit") ? el.querySelector<HTMLElement>(".stage") : null;
      return !stage || getComputedStyle(stage).position === "sticky";
    };

    // Gallery cards and where their centres sit along the track. Layout offsets, not
    // getBoundingClientRect: the CSS turns the cards in 3D, which would feed back into the numbers.
    let cards: { el: HTMLElement; scene: HTMLElement; centre: number; shift: number }[] = [];

    const update = () => {
      frame = 0;
      const half = window.innerWidth / 2;
      const vh = window.innerHeight;
      for (const el of scenes) {
        const r = el.getBoundingClientRect();
        if (pending && el.hasAttribute("data-fit") && r.top >= -2) { pending = false; fit(); }
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const travel = r.height - vh;
        // An unpinned scene holds its opening frame: it scrolls past like any other section.
        const p = travel > 0 && isPinned(el) ? Math.min(1, Math.max(0, -r.top / travel)) : 0;
        el.style.setProperty("--p", p.toFixed(4));
        // 0 while the section's top is below the screen, 1 once it reaches the top (before pinning).
        el.style.setProperty("--enter", Math.min(1, Math.max(0, 1 - r.top / vh)).toFixed(4));
        // Lets CSS hide controls that have faded out, so invisible buttons can't be clicked.
        el.toggleAttribute("data-past", p > 0.3);
        for (const c of cards) {
          if (c.scene !== el) continue;
          const x = (c.centre - p * c.shift - half) / half;
          c.el.style.setProperty("--x", Math.min(1.4, Math.max(-1.4, x)).toFixed(4));
        }
      }
    };
    const measure = () => {
      fit();
      cards = [];
      for (const el of scenes) {
        const track = el.querySelector<HTMLElement>(".hscroll-track");
        if (!track) continue;
        const shift = Math.max(0, track.scrollWidth - window.innerWidth);
        el.style.setProperty("--shift", String(shift));
        for (const card of track.querySelectorAll<HTMLElement>(".work-card, .work-outro")) {
          const left = card.offsetLeft + (card.offsetParent === track ? 0 : track.offsetLeft);
          cards.push({ el: card, scene: el, centre: left + card.offsetWidth / 2, shift });
        }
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
      // The content's own size changes too (the display font loading, a wrap at a new width).
      // Every child is watched, hidden ones included, so one that appears later still counts.
      const stage = el.hasAttribute("data-fit") ? el.querySelector<HTMLElement>(".stage") : null;
      if (stage) Array.from(stage.children).forEach((kid) => ro.observe(kid));
    });
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      probe.remove();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, [pathname]);

  // Marquee lean: follows the scroll speed, then eases back upright. Runs only while it moves.
  useEffect(() => {
    const band = document.querySelector<HTMLElement>(".band");
    if (!band || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = window.scrollY;
    let vel = 0;
    const tick = () => {
      const y = window.scrollY;
      const target = Math.min(16, Math.max(-16, (y - last) * 0.25));
      last = y;
      vel += (target - vel) * 0.14;
      const still = Math.abs(vel) < 0.02 && target === 0;
      if (still) vel = 0;
      band.style.setProperty("--vel", vel.toFixed(2));
      frame = still ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (frame) return;
      const r = band.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) { last = window.scrollY; return; }
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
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
