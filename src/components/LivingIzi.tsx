"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Robot, type RobotMood } from "./Robot";
import {
  PRIORITY,
  idleDelay,
  idleReaction,
  initialState,
  nextChange,
  sectionReaction,
  step,
  view,
  type IziEvent,
  type IziMood,
  type IziReaction,
  type IziView,
} from "@/lib/izi-behavior";

/** What ChatBot can tell Izi directly; set on the `control` ref while LivingIzi is mounted. */
export type IziControl = { near: (near: boolean) => void };

const CHAT_FACE: Record<RobotMood, IziMood> = { idle: "neutral", thinking: "thinking", talking: "working", happy: "happy" };

const WELCOME: IziReaction = { mood: "waving", gesture: "wave", ms: 2200, priority: PRIORITY.welcome, cause: "welcome" };
// A visitor already greeted this tab session gets a smaller hello on the next page load.
const WELCOME_AGAIN: IziReaction = { mood: "happy", gesture: "nod", ms: 1400, priority: PRIORITY.welcome, cause: "welcome-again" };
const GREETING: IziReaction = { mood: "waving", gesture: "wave", ms: 2400, priority: PRIORITY.welcome, cause: "greeting" };
const CURIOUS: IziReaction = { mood: "thinking", gesture: "tilt", ms: 2000, priority: PRIORITY.curious, cause: "curious" };

/** Ms the pointer must stay near before Izi gets curious, and an absence worth a "welcome back". */
const CURIOUS_AFTER = 2500;
const AWAY_FOR = 30_000;
/** Ms a section must stay in the middle of the screen before Izi reacts to it. */
const SECTION_DWELL = 700;

const same = (a: IziView, b: IziView) =>
  a.mood === b.mood && a.gesture === b.gesture && a.phase === b.phase && a.seq === b.seq && a.cause === b.cause;

function sessionFlag(key: string): boolean {
  try {
    if (sessionStorage.getItem(key)) return true;
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage blocked: treat every load as the first.
  }
  return false;
}

/**
 * Izi as a living companion in the chat launcher. All of his automatic behaviour runs here and
 * goes through the pure state machine in izi-behavior.ts, one reaction at a time:
 *
 * - a welcome wave on arrival, and a wave with the greeting bubble or after a long absence;
 * - random, irregular idle reactions (glances, nods, a thought, a little hop);
 * - a fitting expression when a page section settles in the middle of the screen;
 * - a smile when the pointer comes near (ChatBot measures that), curiosity if it lingers;
 * - drowsy, then asleep after a long quiet spell, and a stretch on waking;
 * - while the chat is open, the chat's own face.
 *
 * It costs little: one timer for the next state change, one for the next idle reaction, passive
 * listeners that only note the time, and an IntersectionObserver. Everything pauses while the tab
 * is hidden. With reduced motion Izi still changes expression, but CSS drops the movements and he
 * doesn't blink or follow the scroll.
 */
export function LivingIzi({
  open,
  chatMood,
  greeting,
  pathname,
  control,
}: {
  open: boolean;
  chatMood: RobotMood;
  /** The "Hi!" bubble is showing. */
  greeting: boolean;
  /** Re-scans the page's sections after client-side navigation. */
  pathname: string;
  control: RefObject<IziControl | null>;
}) {
  const hostRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef(initialState(0));
  const [shown, setShown] = useState<IziView>(() => view(stateRef.current, 0));
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hidden, setHidden] = useState(false);
  /** Sends an event to the engine; true when it started a new reaction. */
  const dispatchRef = useRef<(e: IziEvent) => boolean>(() => false);

  // The engine: every event goes through step(), then one timer is set for the next change.
  useEffect(() => {
    stateRef.current = initialState(performance.now());
    let changeTimer = 0;
    let idleTimer = 0;

    const render = () => {
      const v = view(stateRef.current, performance.now());
      setShown((prev) => (same(prev, v) ? prev : v));
    };
    const scheduleChange = () => {
      clearTimeout(changeTimer);
      const wait = nextChange(stateRef.current, performance.now());
      if (Number.isFinite(wait) && !document.hidden) {
        changeTimer = window.setTimeout(() => dispatch({ type: "tick", now: performance.now() }), wait + 16);
      }
    };
    const scheduleIdle = () => {
      clearTimeout(idleTimer);
      if (document.hidden) return;
      idleTimer = window.setTimeout(() => {
        dispatch({ type: "react", reaction: idleReaction(Math.random), now: performance.now() });
        scheduleIdle();
      }, idleDelay(Math.random));
    };
    const dispatch = (e: IziEvent): boolean => {
      const before = stateRef.current;
      const after = step(before, e);
      if (after === before) return false;
      stateRef.current = after;
      render();
      // Activity that changes nothing but the clock (the common case) needs no new timer: the
      // pending tick re-reads the clock when it fires.
      if (e.type !== "activity" || after.phase !== before.phase || after.reaction !== before.reaction) scheduleChange();
      return after.seq !== before.seq;
    };
    dispatchRef.current = dispatch;

    // Curious: the pointer has stayed near Izi for a while without opening the chat. If Izi is
    // busy just then, he tries again a little later while the pointer is still there.
    let curiousTimer = 0;
    const beCurious = (tries: number) => {
      curiousTimer = window.setTimeout(() => {
        const s = stateRef.current;
        if (!s.near || s.chat) return;
        if (!dispatch({ type: "react", reaction: CURIOUS, now: performance.now() }) && tries > 1) beCurious(tries - 1);
      }, tries === 3 ? CURIOUS_AFTER : 1000);
    };
    control.current = {
      near: (near) => {
        dispatch({ type: "near", near, now: performance.now() });
        clearTimeout(curiousTimer);
        if (near && !stateRef.current.chat) beCurious(3);
      },
    };

    // Any sign of the visitor, at most a few times a second.
    let lastActivity = 0;
    const onActivity = () => {
      const now = performance.now();
      if (now - lastActivity < 250) return;
      lastActivity = now;
      dispatch({ type: "activity", now });
    };
    const kinds = ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart"] as const;
    for (const k of kinds) window.addEventListener(k, onActivity, { passive: true });

    // Hidden tab: stop everything. Back after a while: a welcome-back wave.
    let hiddenAt = 0;
    const onVisibility = () => {
      setHidden(document.hidden);
      if (document.hidden) {
        hiddenAt = performance.now();
        clearTimeout(changeTimer);
        clearTimeout(idleTimer);
        return;
      }
      const now = performance.now();
      dispatch({ type: "activity", now });
      if (hiddenAt && now - hiddenAt > AWAY_FOR) dispatch({ type: "react", reaction: WELCOME, now });
      scheduleChange();
      scheduleIdle();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Arriving: wave once the launcher has popped in (izi-launch-in ends at about 1.35s). A tab
    // opened in the background waits until it is first shown, so the wave isn't missed.
    let welcome = 0;
    const greet = () => {
      welcome = window.setTimeout(() => {
        const again = sessionFlag("izi-welcomed");
        dispatch({ type: "react", reaction: again ? WELCOME_AGAIN : WELCOME, now: performance.now() });
      }, 1600);
    };
    const greetWhenShown = () => {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", greetWhenShown);
      greet();
    };
    if (document.hidden) document.addEventListener("visibilitychange", greetWhenShown);
    else greet();

    scheduleChange();
    scheduleIdle();
    return () => {
      clearTimeout(changeTimer);
      clearTimeout(idleTimer);
      clearTimeout(welcome);
      clearTimeout(curiousTimer);
      for (const k of kinds) window.removeEventListener(k, onActivity);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("visibilitychange", greetWhenShown);
      control.current = null;
      dispatchRef.current = () => false;
    };
  }, [control]);

  // Reduced motion, followed live.
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // The chat drives Izi's face while it is open.
  useEffect(() => {
    dispatchRef.current({ type: "chat", mood: open ? CHAT_FACE[chatMood] : null, now: performance.now() });
  }, [open, chatMood]);

  // Wave along with the greeting bubble.
  useEffect(() => {
    if (greeting) dispatchRef.current({ type: "react", reaction: GREETING, now: performance.now() });
  }, [greeting]);

  // Sections: when one settles in the middle band of the screen, Izi reacts to it, once per
  // section per page view, so scrolling back and forth stays calm.
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("main section");
    if (!sections.length || typeof IntersectionObserver === "undefined") return;
    const seen = new Set<string>();
    // Sections in the middle band right now; a section scrolled straight past never gets a turn.
    const current = new Set<string>();
    let timer = 0;
    const keyOf = (el: Element) => el.id || el.getAttribute("aria-labelledby") || "";
    // If Izi is busy (another reaction, or the quiet gap after one), try again while the visitor
    // is still on that section, a few times at most.
    const attempt = (key: string, tries: number) => {
      const r = sectionReaction(key);
      if (!r || !current.has(key)) return;
      if (dispatchRef.current({ type: "react", reaction: r, now: performance.now() })) seen.add(key);
      else if (tries > 1) timer = window.setTimeout(() => attempt(key, tries - 1), 1000);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) current[e.isIntersecting ? "add" : "delete"](keyOf(e.target));
        const entered = entries.filter((e) => e.isIntersecting).pop();
        if (!entered) return;
        const key = keyOf(entered.target);
        clearTimeout(timer);
        if (!seen.has(key)) timer = window.setTimeout(() => attempt(key, 6), SECTION_DWELL);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [pathname]);

  // Without a mouse to watch, Izi looks the way the page scrolls, then back ahead.
  useEffect(() => {
    const root = hostRef.current?.closest<HTMLElement>(".izi");
    if (!root || reducedMotion || matchMedia("(pointer: fine)").matches) return;
    let lastY = window.scrollY;
    let timer = 0;
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (Math.abs(dy) < 2) return;
      root.style.setProperty("--look-y", dy > 0 ? "0.8" : "-0.8");
      clearTimeout(timer);
      timer = window.setTimeout(() => root.style.setProperty("--look-y", "0"), 220);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [reducedMotion]);

  const gesture = reducedMotion ? "none" : shown.gesture;
  return (
    <span ref={hostRef} className="izi-living" data-phase={shown.phase} data-cause={shown.cause || undefined}>
      <Robot mood={shown.mood} gesture={gesture} seq={shown.seq} blink={!reducedMotion && !hidden && shown.phase !== "asleep"} />
    </span>
  );
}
