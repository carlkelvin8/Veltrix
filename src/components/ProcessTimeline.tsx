"use client";

import { useEffect, useRef } from "react";

type Step = { title: string; when: string; text: string; deliverables: string[] };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Vertical timeline whose gold line fills as the reader scrolls past it.
 * Each step lights up once its marker crosses the reading line (60% down the screen).
 * Without JS, or with reduced motion, the line is shown full and every step lit.
 */
export function ProcessTimeline({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>(".tl-step"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      list.style.setProperty("--fill", "1");
      items.forEach((el) => el.classList.add("is-on"));
      return;
    }
    list.classList.add("is-live");
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.6;
      const r = list.getBoundingClientRect();
      const fill = Math.min(1, Math.max(0, (line - r.top) / r.height));
      list.style.setProperty("--fill", fill.toFixed(4));
      for (const el of items) {
        const dot = el.querySelector<HTMLElement>(".tl-dot");
        if (dot) el.classList.toggle("is-on", dot.getBoundingClientRect().top < line);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ol className="timeline" ref={ref}>
      {steps.map((s, i) => (
        <li key={s.title} className="tl-step">
          <span className="tl-dot" aria-hidden="true" />
          <div className="tl-meta">
            <span className="tl-num" aria-hidden="true">{pad(i + 1)}</span>
            <span className="tl-when">{s.when}</span>
          </div>
          <div className="tl-body">
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <ul className="tl-chips" aria-label={`${s.title} deliverables`}>
              {s.deliverables.map((d) => <li key={d}>{d}</li>)}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
