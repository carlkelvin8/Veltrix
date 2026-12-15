"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EAGER_MOODS, MOODS, shownMood, type IziGesture, type IziMood } from "@/lib/izi-behavior";

/** The chat's own moods while it is open; ChatBot maps them onto Izi's expressions. */
export type RobotMood = "idle" | "thinking" | "talking" | "happy";

// One official render per expression, all framed in the same 256px box so Izi keeps his size and
// position across moods. The first four are the original launcher renders; the rest were cut from
// the official poses (public/izi/izi-*.webp) on the same face box as the chat avatars.
const MOOD_IMAGES: Record<IziMood, string> = {
  neutral: "/izi/izi-neutral.webp",
  happy: "/izi/izi-happy.webp",
  thinking: "/izi/izi-thinking.webp",
  working: "/izi/izi-working.webp",
  waving: "/izi/launcher/waving.webp",
  sleepy: "/izi/launcher/sleepy.webp",
  excited: "/izi/launcher/excited.webp",
  cheerful: "/izi/launcher/cheerful.webp",
};

const LAZY = MOODS.filter((m) => !EAGER_MOODS.includes(m));

/**
 * Izi, the IzipCore AI companion, drawn from the official mascot renders. Every loaded mood image
 * stays in the page and CSS (.robot-*) shows the one matching data-mood, so a change is a crossfade
 * with nothing to load and no shift. Moods used often load with the page; the rest load once the
 * browser is idle, and until then the closest loaded mood stands in (shownMood).
 *
 * `gesture` plays a one-shot body movement on its own layer (.robot-act), apart from the float and
 * the pointer lean, so the movements never overwrite each other; `seq` replays it. On the neutral
 * face Izi blinks now and then through two eyelids drawn over the render's eyes. Izi leans toward
 * the pointer through --look-x / --look-y (-1..1) set by the parent. Decorative: the launcher
 * button carries the accessible name.
 */
export function Robot({
  mood = "neutral",
  gesture = "none",
  seq = 0,
  blink = true,
  className,
}: {
  mood?: IziMood;
  gesture?: IziGesture;
  seq?: number;
  /** Off while asleep, with reduced motion, or when the tab is hidden. */
  blink?: boolean;
  className?: string;
}) {
  const [ready, setReady] = useState<ReadonlySet<IziMood>>(() => new Set());
  const [loadLazy, setLoadLazy] = useState(false);
  const actRef = useRef<HTMLSpanElement>(null);
  const lidsRef = useRef<HTMLSpanElement>(null);

  const markReady = (m: IziMood) => setReady((prev) => (prev.has(m) ? prev : new Set(prev).add(m)));

  // Nonessential moods wait until the page has loaded and the main thread is free.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 2500));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    let id = 0;
    const start = () => (id = idle(() => setLoadLazy(true), { timeout: 5000 }) as number);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (id) cancel(id);
    };
  }, []);

  // Same gesture again (a new seq): restart its animation instead of letting it sit finished.
  useLayoutEffect(() => {
    const el = actRef.current;
    if (!el || typeof el.getAnimations !== "function") return;
    for (const a of el.getAnimations()) {
      a.cancel();
      a.play();
    }
  }, [seq]);

  // Blinking: a short timer chain toggling a class, no React renders. Irregular gaps, and now and
  // then a double blink, like a person.
  useEffect(() => {
    const lids = lidsRef.current;
    if (!blink || !lids) return;
    let timer = 0;
    const shut = (then: () => void) => {
      lids.classList.add("is-blink");
      timer = window.setTimeout(() => {
        lids.classList.remove("is-blink");
        then();
      }, 150);
    };
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (document.hidden) return schedule();
        shut(() => (Math.random() < 0.18 ? (timer = window.setTimeout(() => shut(schedule), 160)) : schedule()));
      }, 2600 + Math.random() * 4200);
    };
    schedule();
    return () => {
      clearTimeout(timer);
      lids.classList.remove("is-blink");
    };
  }, [blink]);

  // Only moods whose image is ready; before any is, neutral, which paints as soon as it arrives.
  const shown = shownMood(mood, ready);
  const mounted = loadLazy ? MOODS : EAGER_MOODS;

  return (
    <span className={className ? `robot ${className}` : "robot"} data-mood={shown} aria-hidden="true">
      <span className="robot-float">
        <span ref={actRef} className="robot-act" data-gesture={gesture}>
          {mounted.map((m) => (
            // Plain <img>: small, already-optimised files that must be ready for a crossfade.
            <img
              key={m}
              className={`robot-img robot-img-${m}`}
              src={MOOD_IMAGES[m]}
              alt=""
              width={256}
              height={256}
              decoding="async"
              fetchPriority={LAZY.includes(m) ? "low" : undefined}
              draggable={false}
              onLoad={() => markReady(m)}
              ref={(img) => {
                // Already cached: onLoad may have fired before React attached it.
                if (img?.complete && img.naturalWidth) markReady(m);
              }}
            />
          ))}
          <span ref={lidsRef} className="robot-lids">
            <i />
            <i />
          </span>
        </span>
      </span>
    </span>
  );
}
