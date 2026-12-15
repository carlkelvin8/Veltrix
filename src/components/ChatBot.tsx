"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type RobotMood } from "./Robot";
import { LivingIzi, type IziControl } from "./LivingIzi";
import { Izi } from "./Izi";
import { LIMITS, toChatPayload, type HistoryMessage } from "@/lib/chat-guard";
import { REACTIONS, hasProjectIntent, reactionForError, reactionForReply, type IziReaction } from "@/lib/izi-reaction";
import { CHAT_KEY, restoreChat, saveChat } from "@/lib/chat-store";
import { BRIEF_EVENT, BRIEF_KEY, briefFromChat } from "@/lib/chat-brief";
import { rectsOverlap } from "@/lib/focus";
import { lean, magnet, settle } from "@/lib/izi-motion";
import { track } from "@vercel/analytics";
import { HOME_GREETING, cannedQuestions, iziContext, type IziProject } from "@/lib/izi-context";

/** A chat line, plus the face Izi pulled with it and the error code when a reply failed. */
type Msg = HistoryMessage & { reaction?: IziReaction; code?: string };

const MAX_USER_CHARS = LIMITS.userChars;


// sessionStorage throws when the browser blocks storage (for example with all cookies blocked).
// The chat must keep working then, so every read and write goes through these.
function readSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeSession(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Blocked or full: carry on without saving.
  }
}

/** Izi's face for one reaction. Keyed by the reaction, so a new face pops in rather than swaps. */
function Face({ reaction, className = "" }: { reaction: IziReaction; className?: string }) {
  return (
    <span className={`izi-face ${className}`} aria-hidden="true">
      <img key={reaction} src={`/izi/face/${reaction}.webp`} alt="" width={128} height={128} decoding="async" draggable={false} />
    </span>
  );
}

/** Plain text in, React out (never HTML): lines starting with "- " become a list. */
function Reply({ text }: { text: string }) {
  const blocks: (string | string[])[] = [];
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t) continue;
    const item = /^[-*•]\s+(.*)/.exec(t);
    if (item) {
      const last = blocks[blocks.length - 1];
      if (Array.isArray(last)) last.push(item[1]);
      else blocks.push([item[1]]);
    } else blocks.push(t);
  }
  return (
    <>
      {blocks.map((b, i) =>
        Array.isArray(b) ? (
          <ul key={i}>{b.map((li, j) => <li key={j}>{li}</li>)}</ul>
        ) : (
          <p key={i}>{b}</p>
        ),
      )}
    </>
  );
}

/** `projects`: slug and title of each case study (from the layout), for page-aware greetings. */
export function ChatBot({ projects }: { projects: readonly IziProject[] }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const router = useRouter();
  // Greeting and suggested questions for the page the visitor is on (a case study gets its own).
  const pathname = usePathname();
  const page = iziContext(pathname, projects);
  // Tapping a suggested question (on any page) isn't the visitor describing their project.
  const canned = cannedQuestions(projects);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState<RobotMood>("idle");
  const [hello, setHello] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Izi's behaviour engine (LivingIzi) hears from the pointer code below when it comes near.
  const iziRef = useRef<IziControl | null>(null);

  // Read by the pointer effect below, which is set up once. Opening the chat lets go of the pull.
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
    const root = rootRef.current;
    if (open && root) {
      root.style.setProperty("--pull-x", "0");
      root.style.setProperty("--pull-y", "0");
      root.classList.remove("is-near");
      iziRef.current?.near(false);
    }
  }, [open]);

  // The robot's eyes follow the pointer, and as the pointer comes near, the launcher drifts toward
  // it and Izi perks up (skipped for reduced motion and touch-only devices).
  useEffect(() => {
    const root = rootRef.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    let pull = { x: 0, y: 0 };
    let near = false;
    const setNear = (v: boolean) => {
      root.classList.toggle("is-near", v);
      if (v !== near) iziRef.current?.near(v);
      near = v;
    };
    const onMove = (e: PointerEvent) => {
      // A finger dragging on a touch laptop shouldn't tug at Izi.
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bot = root.querySelector<HTMLElement>(".robot");
        const launcher = launcherRef.current;
        if (!bot || !launcher) return;
        const r = bot.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.4);
        const d = Math.max(1, Math.hypot(dx, dy));
        const k = Math.min(1, d / 260);
        root.style.setProperty("--look-x", ((dx / d) * k).toFixed(3));
        root.style.setProperty("--look-y", ((dy / d) * k).toFixed(3));

        // Measured from where the launcher rests, not where the pull has moved it, so it can't chase itself.
        const l = launcher.getBoundingClientRect();
        const m = openRef.current
          ? { x: 0, y: 0, near: 0 }
          : magnet(e.clientX - (l.left + l.width / 2 - pull.x), e.clientY - (l.top + l.height / 2 - pull.y), 200, 12);
        pull = m;
        root.style.setProperty("--pull-x", m.x.toFixed(2));
        root.style.setProperty("--pull-y", m.y.toFixed(2));
        setNear(m.near > 0.3);
      });
    };
    // Leaving the window lets go.
    const onLeave = () => {
      // A frame queued by the last move would otherwise put the pull back after this.
      cancelAnimationFrame(frame);
      pull = { x: 0, y: 0 };
      root.style.setProperty("--pull-x", "0");
      root.style.setProperty("--pull-y", "0");
      setNear(false);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Izi leans back when the page scrolls fast and springs upright again (all devices, not with
  // reduced motion).
  useEffect(() => {
    const root = rootRef.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lastY = window.scrollY;
    let scrollT = performance.now();
    let frameT = scrollT;
    let tilt = 0;
    let frame = 0;
    const step = (t: number) => {
      tilt = settle(tilt, Math.min(64, Math.max(0, t - frameT)));
      frameT = t;
      root.style.setProperty("--lean", tilt.toFixed(2));
      frame = tilt ? requestAnimationFrame(step) : 0;
    };
    const onScroll = () => {
      const now = performance.now();
      const v = (window.scrollY - lastY) / Math.max(8, now - scrollT);
      lastY = window.scrollY;
      scrollT = now;
      if (!frame) frameT = now;
      const target = lean(v, 9);
      // Take the stronger of the current tilt and the new one, so a flick registers.
      if (Math.abs(target) > Math.abs(tilt)) tilt = target;
      if (!frame) frame = requestAnimationFrame(step);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // A one-time "hi" bubble a few seconds after arriving, unless already dismissed this visit.
  useEffect(() => {
    if (readSession("izi-hello")) return;
    const show = setTimeout(() => setHello(true), 6000);
    const hide = setTimeout(() => setHello(false), 16000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  // The greeting floats over the page's bottom corner. When keyboard focus lands on something it
  // covers (a footer link, a button), it steps aside so the focused element stays visible.
  // focusin fires before the browser scrolls the element into view, so the check runs again once
  // that scroll ends (scrollend, with a timer for browsers without it).
  useEffect(() => {
    if (!hello) return;
    let timer = 0;
    let pending: (() => void) | null = null;
    const watch = (target: Element | null) => {
      if (!(target instanceof HTMLElement) || rootRef.current?.contains(target) || !target.matches(":focus-visible")) return;
      const check = () => {
        const bubble = rootRef.current?.querySelector(".izi-hello");
        if (!bubble || document.activeElement !== target) return;
        if (rectsOverlap(target.getBoundingClientRect(), bubble.getBoundingClientRect())) setHello(false);
      };
      check();
      if (pending) window.removeEventListener("scrollend", pending);
      pending = check;
      window.addEventListener("scrollend", check, { once: true });
      clearTimeout(timer);
      timer = window.setTimeout(check, 800);
    };
    const onFocus = (e: FocusEvent) => watch(e.target as Element | null);
    document.addEventListener("focusin", onFocus);
    // Focus may already sit where the bubble just appeared: check once it has laid out.
    const frame = requestAnimationFrame(() => watch(document.activeElement));
    return () => {
      document.removeEventListener("focusin", onFocus);
      if (pending) window.removeEventListener("scrollend", pending);
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [hello]);

  const dismissHello = () => {
    setHello(false);
    writeSession("izi-hello", "1");
  };

  const openChat = () => {
    dismissHello();
    setOpen(true);
    // A pop as the chat opens: restart the burst animation even on a quick second open.
    const launcher = launcherRef.current;
    // With reduced motion there is no animation to end it, so the class would linger: skip it.
    if (launcher && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      launcher.classList.remove("is-burst");
      void launcher.offsetWidth;
      launcher.classList.add("is-burst");
    }
  };

  const closeChat = useCallback(() => {
    abortRef.current?.abort();
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Keep the latest message in view, also on opening, so a restored chat opens where it left off.
  useEffect(() => {
    if (open) logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, busy, open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // The chat lives in the layout, so it already survives moving between pages; sessionStorage
  // carries it across reloads too, until the tab closes. `restored` holds saving back until the
  // saved chat is loaded, so the empty first render can't overwrite it.
  const [restored, setRestored] = useState(false);
  // How many messages came back from storage: an old "offline" reply among them says nothing
  // about whether the chat works now.
  const restoredCount = useRef(0);
  useEffect(() => {
    // Storage blocked: readSession gives null and the chat starts fresh after a reload.
    const back = restoreChat(readSession(CHAT_KEY), REACTIONS) as Msg[];
    restoredCount.current = back.length;
    if (back.length) setMessages(back);
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    // While a reply streams in, save everything but that reply, so a reload keeps the question.
    writeSession(CHAT_KEY, saveChat(busy ? messages.slice(0, -1) : messages));
  }, [messages, busy, restored]);

  // Sending removes the button that was pressed (the suggestions go, Send turns into Stop), which
  // would drop focus to the page and leave Escape and the keyboard dead. Move focus first: to the
  // message box, or on touch screens to the conversation so the on-screen keyboard stays down.
  function keepFocusInPanel() {
    if (document.activeElement === inputRef.current) return;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    (touch ? logRef.current : inputRef.current)?.focus({ preventScroll: true });
  }

  async function send(text: string) {
    const content = text.trim().slice(0, MAX_USER_CHARS);
    if (!content || busy) return;
    const history: Msg[] = [...messages, { role: "user", content }];
    keepFocusInPanel();
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    setMood("thinking");

    const controller = new AbortController();
    abortRef.current = controller;
    const update = (patch: Partial<Msg>) =>
      setMessages((prev) => {
        const next = prev.slice();
        next[next.length - 1] = { ...next[next.length - 1], ...patch };
        return next;
      });

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The page's project slug: the server checks it against its own list before using it.
        body: JSON.stringify({ messages: toChatPayload(history), page: page.slug ?? undefined }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as { error?: { code?: string } } | null;
        const code = data?.error?.code;
        const message =
          code === "RATE_LIMITED"
            ? "I need a short break. Please try again in a few minutes, or use the contact form."
            : code === "CHAT_UNAVAILABLE"
              ? "My chat isn't switched on yet. You can reach the team through the contact form."
              : code === "VALIDATION_ERROR"
                ? "That was a bit long for me. Could you shorten it?"
                : "Something went wrong on my side. Please try again, or use the contact form.";
        update({ content: message, error: true, code, reaction: reactionForError(code) });
        setMood("idle");
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        if (reply) setMood("talking");
        update({ content: reply });
      }
      reply += decoder.decode();
      update({ content: reply.trim() || "Sorry, I didn't catch that. Could you ask again?", reaction: reactionForReply(content) });
      setMood("happy");
      setTimeout(() => setMood("idle"), 1600);
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        update({ content: "Stopped.", error: true, code: "STOPPED", reaction: reactionForError("STOPPED") });
      } else {
        update({ content: "I lost the connection. Please try again.", error: true, reaction: reactionForError(undefined) });
      }
      setMood("idle");
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  };

  const onPanelKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeChat();
    }
  };

  // The header face follows the conversation: working while a reply streams, thinking while
  // waiting, then whatever face Izi pulled with his last message (waving before the first).
  const lastBot = [...messages].reverse().find((m) => m.role === "assistant" && m.content);
  const headFace: IziReaction = busy ? (mood === "talking" ? "working" : "thinking") : (lastBot?.reaction ?? "waving");
  const offline = !busy && lastBot?.code === "CHAT_UNAVAILABLE" && messages.lastIndexOf(lastBot) >= restoredCount.current;

  // Once the visitor talks about a project, offer to carry their own words into the contact form.
  const brief = briefFromChat(messages, canned);
  // Canned suggestions ("How do I get a quote?") don't count: they never reach the brief either.
  const offerBrief =
    !busy && !!brief && messages.some((m) => m.role === "user" && !canned.includes(m.content.trim()) && hasProjectIntent(m.content));

  // Hands the chat to the contact form (ContactForm picks it up): the event reaches a form on this
  // page, and sessionStorage carries it to the home page when the visitor is on a case study.
  // Nothing leaves the browser here; the visitor still reviews and sends the brief.
  const sendBrief = () => {
    // If storage is blocked, the event below still fills a form on this page.
    writeSession(BRIEF_KEY, brief);
    track("Brief from chat");
    setOpen(false);
    if (window.location.pathname !== "/") {
      // A client-side move keeps the chat (it lives in the layout); the form reads the brief on load.
      router.push("/#contact");
      return;
    }
    // Jump first, then hand over, so the form's focus move comes after the browser's own.
    window.location.hash = "contact";
    window.dispatchEvent(new CustomEvent(BRIEF_EVENT, { detail: brief }));
  };

  return (
    <div ref={rootRef} className={`izi ${open ? "is-open" : ""}`} data-cursor-plain>
      {open && (
        <div
          className="izi-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="izi-title"
          onKeyDown={onPanelKeyDown}
        >
          <header className="izi-head" data-offline={offline || undefined}>
            <Face reaction={headFace} className="izi-face-head" />
            <div className="izi-head-text">
              <p id="izi-title" className="izi-name">Izi</p>
              <p className="izi-status">
                <span className="izi-dot" aria-hidden="true" />
                {busy ? (mood === "talking" ? "Typing…" : "Thinking…") : offline ? "Chat is offline for now" : "IzipCore's AI assistant"}
              </p>
            </div>
            <button type="button" className="izi-icon-btn" onClick={closeChat} aria-label="Close chat">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </header>

          <div ref={logRef} className="izi-log" tabIndex={-1} role="log" aria-live="polite" aria-label="Conversation with Izi">
            <div className="izi-row">
              <Face reaction="waving" />
              <div className="izi-msg izi-bot">
                {/* A chat carried over from another page keeps the general greeting above it */}
                <p>{messages.length ? HOME_GREETING : page.greeting}</p>
              </div>
            </div>
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="izi-msg izi-user">
                  <p>{m.content}</p>
                </div>
              ) : (
                <div key={i} className="izi-row">
                  <Face reaction={m.content ? (m.reaction ?? (mood === "talking" ? "working" : "happy")) : "thinking"} />
                  <div className={`izi-msg izi-bot ${m.error ? "izi-error" : ""}`}>
                    {!m.content ? (
                      <span className="izi-typing" aria-label="Izi is thinking"><i /><i /><i /></span>
                    ) : (
                      <Reply text={m.content} />
                    )}
                    {m.error && m.code !== "STOPPED" && (
                      <Link className="izi-error-cta" href="/#contact" onClick={() => setOpen(false)}>
                        Open the contact form
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </Link>
                    )}
                    {offerBrief && !m.error && i === messages.length - 1 && (
                      <button type="button" className="izi-brief-cta" onClick={sendBrief}>
                        Send this as a brief
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                    )}
                  </div>
                </div>
              ),
            )}
            {messages.length === 0 && (
              <div className="izi-suggest" aria-label="Suggested questions">
                {page.suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => void send(s)}>{s}</button>
                ))}
              </div>
            )}
          </div>

          <form className="izi-form" onSubmit={onSubmit}>
            <label htmlFor="izi-input" className="sr-only">Message Izi</label>
            <textarea
              id="izi-input"
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX_USER_CHARS}
              placeholder="Ask about your project…"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
            />
            {busy ? (
              <button type="button" className="izi-send" onClick={() => abortRef.current?.abort()} aria-label="Stop the reply">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" /></svg>
              </button>
            ) : (
              <button type="submit" className="izi-send" disabled={!input.trim()} aria-label="Send message">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            )}
          </form>
          <p className="izi-foot">
            AI answers can be wrong; please don&apos;t share private info.{" "}
            <Link href="/#contact" onClick={() => setOpen(false)}>Talk to the team</Link>
          </p>
        </div>
      )}

      {hello && !open && (
        <div className="izi-hello" role="status">
          <Izi pose="waving" className="izi-hello-izi" eager />
          <button type="button" className="izi-hello-text" onClick={openChat}>Hi! Need help with a project?</button>
          <button type="button" className="izi-hello-x" onClick={dismissHello} aria-label="Dismiss Izi's greeting">×</button>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        className="izi-launcher"
        data-cursor-plain
        onClick={() => (open ? closeChat() : openChat())}
        aria-expanded={open}
        aria-label={open ? "Close chat with Izi" : "Chat with Izi, IzipCore's AI assistant"}
        onAnimationEnd={(e) => {
          if (e.animationName === "izi-burst") e.currentTarget.classList.remove("is-burst");
        }}
      >
        {/* Visual only: the button's own label already says this to screen readers. */}
        <span className="izi-launcher-tip" aria-hidden="true">Ask Izi anything</span>
        <LivingIzi open={open} chatMood={mood} greeting={hello && !open} pathname={pathname} control={iziRef} />
      </button>
    </div>
  );
}
