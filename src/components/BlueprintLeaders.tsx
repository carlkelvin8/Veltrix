"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Izi } from "@/components/Izi";

type Path = { d: string; x: number; y: number };

/**
 * The blueprint hero's leader lines: a dotted, right-angled line from the end of each headline line
 * to its callout. Positions come from the real layout (measured on resize and once the display font
 * has loaded), so the lines stay attached whatever the screen size or font metrics. On load each
 * line is inked in from the headline outwards (a solid stroke in a mask reveals the dotted one).
 * Purely decorative: the callouts are a normal list for screen readers.
 */
export function BlueprintLeaders() {
  const ref = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<Path[]>([]);
  const id = useId().replace(/:/g, "");

  useEffect(() => {
    const svg = ref.current;
    const box = svg?.parentElement;
    if (!svg || !box) return;

    const measure = () => {
      const lines = Array.from(box.querySelectorAll<HTMLElement>(".hero-title .ht"));
      const notes = Array.from(box.querySelectorAll<HTMLElement>(".bp-note b"));
      // Phones and tablets show the callouts as a list under the headline, with no lines.
      if (getComputedStyle(svg).display === "none" || lines.length !== notes.length) {
        setPaths([]);
        return;
      }
      // Layout offsets, not getBoundingClientRect: the hero comes apart while scrolling (scroll.css),
      // and a page reloaded halfway down must still measure the drawing at rest.
      const at = (el: HTMLElement) => {
        let x = 0;
        let y = 0;
        for (let n: HTMLElement | null = el; n && n !== box; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        return { x, y, w: el.offsetWidth, h: el.offsetHeight };
      };
      const ends = lines.map((l) => {
        const r = at(l);
        return { x: r.x + r.w + 14, y: r.y + r.h * 0.42 };
      });
      const targets = notes.map((n) => {
        const r = at(n);
        return { x: r.x - 10, y: r.y + r.h / 2 };
      });
      // Each line turns at its own x, staggered so the vertical runs don't sit on top of each other
      const right = Math.max(...ends.map((e) => e.x));
      setPaths(
        ends.map((e, i) => {
          const t = targets[i];
          const turn = Math.min(t.x - 24, Math.max(e.x + 24, right + 24 + i * 26));
          const d = Math.abs(e.y - t.y) < 2 ? `M${e.x} ${e.y} H${t.x}` : `M${e.x} ${e.y} H${turn} V${t.y} H${t.x}`;
          return { d, x: e.x, y: e.y };
        }),
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  return (
    <svg ref={ref} className="bp-leaders" aria-hidden="true" focusable="false">
      {paths.map((p, i) => (
        <g key={i} className="bp-leader" style={{ ["--i" as string]: i }}>
          <mask id={`${id}-${i}`} maskUnits="userSpaceOnUse">
            <path className="bp-ink" d={p.d} pathLength={1} />
          </mask>
          <path d={p.d} mask={`url(#${id}-${i})`} />
          <circle cx={p.x} cy={p.y} r="4" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Izi at a laptop, perched on the drawing's title block (Izi "drew" it). It is the chat's second
 * door: pressing it opens the same chat as the launcher in the corner.
 */
export function BlueprintIzi() {
  const open = () => document.querySelector<HTMLButtonElement>(".izi-launcher")?.click();
  return (
    <button type="button" className="bp-izi" onClick={open} aria-label="Ask Izi a question" data-cursor-plain>
      <Izi pose="working" className="bp-izi-pic" eager />
      <span className="bp-izi-tip" aria-hidden="true">Ask me anything</span>
    </button>
  );
}
