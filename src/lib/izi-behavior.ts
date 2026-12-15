/**
 * Izi's behaviour core: the one place that decides which face and gesture the launcher shows.
 *
 * Everything that makes Izi react (arriving, the pointer, scrolling into a section, a quiet spell,
 * the chat) becomes an event for `step`, and `view` turns the state into what is on screen. Only
 * one reaction plays at a time, ranked by priority, so animations never fight over the mascot.
 * Pure functions with an injected clock and random source, no imports: the tests run them under
 * plain Node, and LivingIzi.tsx does the timers and DOM listening.
 */

/** Every expression the launcher can show; each has a launcher-framed render in public/izi. */
export const MOODS = ["neutral", "happy", "thinking", "working", "sleepy", "excited", "waving", "cheerful"] as const;
export type IziMood = (typeof MOODS)[number];

/**
 * One-shot body movements (CSS keyframes in globals.css, .robot-act[data-gesture]); "drowsy" and
 * "doze" are the slow loops for the tired and sleeping phases.
 */
export const GESTURES = ["none", "hop", "nod", "tilt", "wiggle", "bounce", "wave", "stretch", "look", "drowsy", "doze"] as const;
export type IziGesture = (typeof GESTURES)[number];

export type IziPhase = "awake" | "drowsy" | "asleep";

export type IziReaction = {
  mood: IziMood;
  gesture: IziGesture;
  /** How long it shows, ms. */
  ms: number;
  priority: number;
  /** What caused it, for debugging (data-cause on the launcher). */
  cause: string;
};

/** Higher wins. A reaction only interrupts one of lower or equal priority. */
export const PRIORITY = { idle: 1, section: 2, curious: 2, welcome: 3, wake: 3, touch: 4 } as const;

export const TIMING = {
  /** Quiet ms before Izi gets drowsy, then before he falls asleep. */
  drowsyAfter: 35_000,
  sleepAfter: 75_000,
  /** Gap between random idle reactions, ms. */
  idleMin: 7_000,
  idleMax: 17_000,
  /** Quiet ms after any reaction before a random idle one, so Izi never fidgets. */
  cooldown: 4_000,
  /** Shorter quiet ms before a small reaction to the visitor (a section, a lingering pointer). */
  gap: 1_500,
} as const;

/** Moods loaded with the page; the rest load once the page is idle (see shownMood). */
export const EAGER_MOODS: readonly IziMood[] = ["neutral", "happy", "thinking", "working", "waving"];

// Until its picture has loaded, a lazy mood shows the closest eager one rather than a blank.
const FALLBACK: Record<IziMood, IziMood> = {
  neutral: "neutral",
  happy: "happy",
  thinking: "thinking",
  working: "working",
  waving: "waving",
  sleepy: "neutral",
  excited: "happy",
  cheerful: "happy",
};

/**
 * The mood to actually show, given which pictures are ready: the mood, else its close fallback,
 * else neutral, else any ready one, so a slow or failed image never leaves Izi blank. With
 * nothing ready yet, neutral (the first image to load).
 */
export function shownMood(mood: IziMood, ready: ReadonlySet<IziMood>): IziMood {
  for (const m of [mood, FALLBACK[mood], "neutral"] as const) if (ready.has(m)) return m;
  for (const m of MOODS) if (ready.has(m)) return m;
  return "neutral";
}

export type IziState = {
  reaction: (IziReaction & { until: number }) | null;
  phase: IziPhase;
  near: boolean;
  /** The face the open chat wants, or null while the chat is closed. */
  chat: IziMood | null;
  lastActiveAt: number;
  /** When the last reaction ended, for the quiet gap before the next small one. */
  quietSince: number;
  /** Counts accepted reactions, so the same gesture twice in a row still replays. */
  seq: number;
};

export type IziEvent =
  | { type: "react"; reaction: IziReaction; now: number }
  | { type: "activity"; now: number }
  | { type: "near"; near: boolean; now: number }
  | { type: "chat"; mood: IziMood | null; now: number }
  | { type: "tick"; now: number };

export function initialState(now: number): IziState {
  return { reaction: null, phase: "awake", near: false, chat: null, lastActiveAt: now, quietSince: -Infinity, seq: 0 };
}

const WAKE: IziReaction = { mood: "excited", gesture: "stretch", ms: 1500, priority: PRIORITY.wake, cause: "wake" };

function phaseAt(s: IziState, now: number): IziPhase {
  if (s.chat) return "awake";
  const quiet = now - s.lastActiveAt;
  return quiet >= TIMING.sleepAfter ? "asleep" : quiet >= TIMING.drowsyAfter ? "drowsy" : "awake";
}

/** Drops a finished reaction, noting when it ended. */
function expire(s: IziState, now: number): IziState {
  if (!s.reaction || s.reaction.until > now) return s;
  return { ...s, reaction: null, quietSince: s.reaction.until };
}

function accept(s: IziState, r: IziReaction, now: number): IziState {
  return { ...s, reaction: { ...r, until: now + r.ms }, seq: s.seq + 1 };
}

export function step(state: IziState, e: IziEvent): IziState {
  let s = expire(state, e.now);
  switch (e.type) {
    case "tick":
      return { ...s, phase: phaseAt(s, e.now) };

    case "near":
      return s.near === e.near ? s : { ...s, near: e.near };

    case "chat":
      // Opening the chat hands Izi's face to it; closing restarts the sleep clock.
      return { ...s, chat: e.mood, reaction: e.mood ? null : s.reaction, phase: "awake", lastActiveAt: e.now };

    case "activity": {
      const wasAsleep = s.phase === "asleep";
      s = { ...s, lastActiveAt: e.now, phase: "awake" };
      return wasAsleep && !s.chat ? accept(s, WAKE, e.now) : s;
    }

    case "react": {
      const r = e.reaction;
      if (s.chat) return s;
      // Asleep or nodding off, only something meant for the visitor (a wave, a tap) gets through.
      if (s.phase !== "awake" && r.priority < PRIORITY.welcome) return s;
      if (s.reaction && r.priority < s.reaction.priority) return s;
      if (r.priority <= PRIORITY.section) {
        const quiet = r.priority === PRIORITY.idle ? TIMING.cooldown : TIMING.gap;
        if (s.reaction || e.now - s.quietSince < quiet) return s;
      }
      return accept(s, r, e.now);
    }
  }
}

/** `cause` names the reaction on screen ("" at rest), for debugging via data-cause. */
export type IziView = { mood: IziMood; gesture: IziGesture; phase: IziPhase; seq: number; cause: string };

/** What the launcher shows: chat, else the current reaction, else the resting pose for the phase. */
export function view(state: IziState, now: number): IziView {
  const s = expire(state, now);
  const base = { phase: s.phase, seq: s.seq, cause: "" };
  if (s.chat) return { mood: s.chat, gesture: "none", ...base, cause: "chat" };
  if (s.reaction) return { mood: s.reaction.mood, gesture: s.reaction.gesture, ...base, cause: s.reaction.cause };
  if (s.phase === "asleep") return { mood: "sleepy", gesture: "doze", ...base };
  if (s.phase === "drowsy") return { mood: "neutral", gesture: "drowsy", ...base };
  return { mood: s.near ? "happy" : "neutral", gesture: "none", ...base };
}

/**
 * Ms until the state changes on its own (a reaction ends, Izi tires or falls asleep), so the
 * scheduler sets one timer instead of polling. Infinity: nothing will change without an event.
 */
export function nextChange(s: IziState, now: number): number {
  if (s.chat) return Infinity;
  const times: number[] = [];
  if (s.reaction) times.push(s.reaction.until);
  if (s.phase === "awake") times.push(s.lastActiveAt + TIMING.drowsyAfter);
  else if (s.phase === "drowsy") times.push(s.lastActiveAt + TIMING.sleepAfter);
  if (!times.length) return Infinity;
  return Math.max(0, Math.min(...times) - now);
}

// The idle repertoire, weighted toward small things: most often a glance or a nod, now and then a
// smile or a thought, rarely a full wave. Weights sum to 1.
const IDLE: readonly (readonly [number, Omit<IziReaction, "priority">])[] = [
  [0.22, { mood: "neutral", gesture: "look", ms: 1800, cause: "glance" }],
  [0.18, { mood: "happy", gesture: "nod", ms: 1200, cause: "smile" }],
  [0.14, { mood: "thinking", gesture: "tilt", ms: 2200, cause: "ponder" }],
  [0.12, { mood: "happy", gesture: "hop", ms: 1000, cause: "hop" }],
  [0.1, { mood: "cheerful", gesture: "wiggle", ms: 1400, cause: "cheer" }],
  [0.09, { mood: "working", gesture: "nod", ms: 2400, cause: "busy" }],
  [0.08, { mood: "excited", gesture: "bounce", ms: 1100, cause: "sparkle" }],
  [0.07, { mood: "waving", gesture: "wave", ms: 1800, cause: "wave" }],
];

/** A random idle reaction; `rand` returns [0, 1). */
export function idleReaction(rand: () => number): IziReaction {
  let x = rand();
  for (const [w, r] of IDLE) {
    if (x < w) return { ...r, priority: PRIORITY.idle };
    x -= w;
  }
  return { ...IDLE[0][1], priority: PRIORITY.idle };
}

/** An irregular wait before the next idle reaction, ms. */
export function idleDelay(rand: () => number): number {
  // Squared, so short gaps are more common than long ones but the long ones still happen.
  const t = rand() ** 1.6;
  return Math.round(TIMING.idleMin + t * (TIMING.idleMax - TIMING.idleMin));
}

// Keyed by the section's id (or, without one, its aria-labelledby). The hero gets the welcome
// instead, so it has none here.
const SECTIONS: Record<string, Omit<IziReaction, "priority" | "cause">> = {
  // home page
  "statement-title": { mood: "thinking", gesture: "tilt", ms: 1800 },
  services: { mood: "working", gesture: "nod", ms: 2200 },
  work: { mood: "excited", gesture: "bounce", ms: 1400 },
  "principles-title": { mood: "happy", gesture: "nod", ms: 1400 },
  team: { mood: "cheerful", gesture: "wiggle", ms: 1600 },
  process: { mood: "thinking", gesture: "tilt", ms: 1800 },
  contact: { mood: "waving", gesture: "wave", ms: 2000 },
  // case studies
  overview: { mood: "happy", gesture: "nod", ms: 1400 },
  challenge: { mood: "thinking", gesture: "tilt", ms: 1800 },
  approach: { mood: "working", gesture: "nod", ms: 2000 },
  features: { mood: "excited", gesture: "bounce", ms: 1400 },
  results: { mood: "cheerful", gesture: "wiggle", ms: 1600 },
};

/** Izi's reaction to a section scrolling into view, or null when he has none for it. */
export function sectionReaction(key: string): IziReaction | null {
  const r = Object.hasOwn(SECTIONS, key) ? SECTIONS[key] : undefined;
  return r ? { ...r, priority: PRIORITY.section, cause: `section:${key}` } : null;
}
