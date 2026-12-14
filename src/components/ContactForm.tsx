"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Calendar, Check, Copy, Mail, Pencil, Plus, Server, ServiceGlyph, Sparkle, User } from "./Icons";
import { copyText } from "@/lib/copyText";
import { Izi } from "./Izi";
import { track } from "@vercel/analytics";
import { BRIEF_EVENT, BRIEF_KEY, mergeBrief } from "@/lib/chat-brief";

// `direct`: the server can send briefs itself (see app/api/contact). Otherwise the email app opens.
type Props = { email: string; projectTypes: string[]; budgets: string[]; direct?: boolean };
type Field = "type" | "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
type Values = { type: string; budget: string; message: string; name: string; email: string };
type Brief = { subject: string; body: string };

const LIMITS = { name: 80, email: 120, message: 2000 } as const;
const MESSAGE_MIN = 20;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// The questions, in order. The review screen comes after the last one.
const STEPS: { label: string; title: string; text: string; fields: Field[] }[] = [
  { label: "Project", title: "What are you building?", text: "Pick the closest match. We can refine it together later.", fields: ["type"] },
  { label: "Budget", title: "What's your budget?", text: "Optional. A rough range helps us suggest the right scope.", fields: [] },
  { label: "Details", title: "Tell us about the project", text: "What's the idea, who is it for, and is there a deadline?", fields: ["message"] },
  { label: "You", title: "Where should we reply?", text: "We only use this to answer your brief.", fields: ["name", "email"] },
];
const REVIEW = STEPS.length;

// The icon on each project-type tile, matched on the option's wording so the list in data/site can
// change freely: anything unrecognised gets the plus.
function TypeIcon({ type }: { type: string }) {
  const t = type.toLowerCase();
  if (t.includes("dashboard")) return <ServiceGlyph name="dashboard" size={20} />;
  if (/\b(backend|api)\b/.test(t)) return <Server size={20} />;
  if (/\bai\b/.test(t)) return <Sparkle size={20} />;
  if (/\b(web|app|saas)\b/.test(t)) return <ServiceGlyph name="app" size={20} />;
  return <Plus size={20} />;
}

// Buttons under the details box that add a labelled line, to help people who don't know where to start.
const STARTERS = [
  { label: "The idea", text: "The idea: ", Icon: Sparkle },
  { label: "Who it's for", text: "Who it's for: ", Icon: User },
  { label: "Deadline", text: "Deadline: ", Icon: Calendar },
];

// Common email providers, used to catch typos such as "gmial.com" before the reply bounces.
const EMAIL_DOMAINS = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com", "live.com", "ymail.com", "proton.me"];
// Real providers that sit close to the ones above; never "correct" these.
const KNOWN_DOMAINS = new Set(["mail.com", "aol.com", "me.com", "msn.com", "gmx.com", "zoho.com", "yandex.com", "pm.me", "protonmail.com"]);

function editDistance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = temp;
    }
  }
  return row[b.length];
}

/** Returns a corrected address when the domain looks like a typo of a common provider, otherwise null. */
function suggestEmail(raw: string): string | null {
  const v = raw.trim();
  const at = v.lastIndexOf("@");
  if (at < 1) return null;
  const local = v.slice(0, at);
  const domain = v.slice(at + 1).toLowerCase();
  if (!domain || EMAIL_DOMAINS.includes(domain) || KNOWN_DOMAINS.has(domain)) return null;
  if (!domain.includes(".") && EMAIL_DOMAINS.includes(`${domain}.com`)) return `${local}@${domain}.com`;
  let best: string | null = null;
  let bestDistance = 3;
  for (const d of EMAIL_DOMAINS) {
    const dist = editDistance(domain, d);
    if (dist > 0 && dist < bestDistance) {
      best = d;
      bestDistance = dist;
    }
  }
  return best ? `${local}@${best}` : null;
}

// The visitor's own words, without the starter labels, so labels alone can't meet the minimum.
function ownWords(v: string) {
  return STARTERS.reduce((t, p) => t.split(p.text.trim()).join(""), v).trim();
}

function checkField(f: Field, raw: string): string | undefined {
  const v = raw.trim();
  if (f === "type") return v ? undefined : "Pick the option that fits best, or choose Something else.";
  if (f === "name") return v ? undefined : "Please tell us your name.";
  if (f === "email") {
    if (!v) return "Please add your email so we can reply.";
    return EMAIL_RE.test(v) ? undefined : "That email doesn't look right. Check for typos.";
  }
  return ownWords(v).length >= MESSAGE_MIN
    ? undefined
    : `A sentence or two about the project helps us reply properly (${MESSAGE_MIN} characters or more).`;
}

function buildBrief(v: Values): Brief {
  const name = v.name.trim();
  const body = [
    `Hi IzipCore,`,
    ``,
    v.message.trim(),
    ``,
    `Project type: ${v.type || "Not specified"}`,
    `Budget: ${v.budget || "Not specified"}`,
    ``,
    name,
    v.email.trim(),
  ].join("\n");
  return { subject: `New project${v.type ? `: ${v.type}` : ""} (from ${name})`, body };
}

/**
 * Project brief, asked one question at a time. When sending is set up (`direct`), the brief goes to
 * POST /api/contact and is emailed to the team; nothing is stored. Otherwise, or if that fails, it
 * opens the visitor's email app with a ready-made message. Before JavaScript loads, every question
 * shows at once and the form posts to the email app.
 */
export function ContactForm({ email, projectTypes, budgets, direct = false }: Props) {
  const id = useId();
  const [enhanced, setEnhanced] = useState(false);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "back">("next");
  const [fromReview, setFromReview] = useState(false);
  const [values, setValues] = useState<Values>({ type: "", budget: "", message: "", name: "", email: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [brief, setBrief] = useState<Brief | null>(null);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const [sending, setSending] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [sendError, setSendError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [fromChat, setFromChat] = useState(false);
  // The send state, for the chat handoff listener below (registered once, so it can't read state).
  const sendingRef = useRef(sending);
  useEffect(() => {
    sendingRef.current = sending;
  }, [sending]);
  const formRef = useRef<HTMLFormElement>(null);
  const moved = useRef(false);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => setEnhanced(true), []);

  // Izi's chat can hand over the visitor's own words (see ChatBot): by event when the form is on the
  // same page, or through sessionStorage when they came from another page. The text is added below
  // anything already typed, never over it, and removed from storage once read.
  useEffect(() => {
    // On phones the form sits below the section's intro, so bring the form itself into view and
    // start them on the first question. Two frames: after the browser's own jump to #contact.
    let frame = 0;
    const showForm = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const form = formRef.current;
          if (!form) return;
          const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
          form.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
          form.querySelector<HTMLElement>(`[data-step]:not([hidden]) .cf-step-title`)?.focus({ preventScroll: true });
        });
      });
    };
    const take = (text: string) => {
      try {
        sessionStorage.removeItem(BRIEF_KEY);
      } catch {
        // Storage blocked: nothing to clear.
      }
      if (!text.trim()) return false;
      // A brief was already sent this visit: start a fresh one, or the text would land in the old,
      // sent values behind the confirmation and be wiped by "Send another brief".
      const fresh = sendingRef.current === "sent";
      if (fresh) {
        setValues({ type: "", budget: "", name: "", email: "", message: mergeBrief("", text) });
        setTouched({});
        setFromReview(false);
        moved.current = true;
        setDir("back");
        setStep(0);
      } else {
        setValues((s) => ({ ...s, message: mergeBrief(s.message, text) }));
      }
      setErrors((e) => ({ ...e, message: undefined }));
      setBrief(null);
      setSending((st) => (st === "sent" || st === "failed" ? "idle" : st));
      setSendError("");
      setFromChat(true);
      return true;
    };
    let stored = "";
    try {
      stored = sessionStorage.getItem(BRIEF_KEY) ?? "";
    } catch {
      // Storage blocked: only the event can bring a brief.
    }
    if (stored && take(stored)) showForm();
    const onBrief = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      if (typeof text === "string" && take(text)) showForm();
    };
    window.addEventListener(BRIEF_EVENT, onBrief);
    // The pending frame is left to run: it does nothing once the form is gone, and cancelling it
    // here would lose the scroll when React re-runs this effect in development.
    return () => window.removeEventListener(BRIEF_EVENT, onBrief);
  }, []);

  // After a step change, move focus to the new question so keyboard and screen reader users follow along.
  useEffect(() => {
    if (!moved.current) return;
    formRef.current?.querySelector<HTMLElement>(`[data-step="${step}"] .cf-step-title`)?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (copied === "idle") return;
    const t = window.setTimeout(() => setCopied("idle"), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);

  const set = (k: keyof Values, v: string) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (k === "email") setEmailSuggestion(null);
    setBrief(null);
    if (sending === "failed") setSending("idle");
    // Once a field shows an error, re-check as they type so it clears the moment it's fixed.
    if (k !== "budget" && errors[k]) setErrors((e) => ({ ...e, [k]: checkField(k, v) }));
  };

  const goTo = (next: number, direction: "next" | "back") => {
    moved.current = true;
    setDir(direction);
    setStep(next);
  };

  const checkStep = (i: number) => {
    const found: Errors = {};
    for (const f of STEPS[i].fields) {
      const msg = checkField(f, values[f]);
      if (msg) found[f] = msg;
    }
    setErrors((e) => ({ ...e, ...Object.fromEntries(STEPS[i].fields.map((f) => [f, found[f]])) }));
    const first = STEPS[i].fields.find((f) => found[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !first;
  };

  const send = () => {
    // Re-check everything in case a field was edited out of order.
    for (let i = 0; i < STEPS.length; i++) {
      if (STEPS[i].fields.some((f) => checkField(f, values[f]))) {
        goTo(i, "back");
        window.requestAnimationFrame(() => checkStep(i));
        return;
      }
    }
    if (direct) void sendDirect();
    else openMail();
  };

  const openMail = () => {
    const b = buildBrief(values);
    setBrief(b);
    // Only the chosen options are sent, never the visitor's name, email or message.
    track("Brief sent", { type: values.type || "Not set", budget: values.budget || "Not set", method: "email app" });
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(b.subject)}&body=${encodeURIComponent(b.body)}`;
  };

  const sendDirect = async () => {
    if (sending === "sending") return;
    setSending("sending");
    setSendError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, company: honeypot }),
      });
      if (res.ok) {
        setSending("sent");
        track("Brief sent", { type: values.type || "Not set", budget: values.budget || "Not set", method: "direct" });
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: { code?: string; details?: { fields?: string[] } } } | null;
      const code = data?.error?.code;
      if (code === "CONTACT_UNAVAILABLE") {
        setSending("idle");
        openMail();
        return;
      }
      if (code === "VALIDATION_ERROR") {
        // The server disagreed with a field: send them back to the first step that has it.
        const fields = data?.error?.details?.fields ?? [];
        const i = STEPS.findIndex((st) => st.fields.some((f) => fields.includes(f)));
        setSending("idle");
        if (i >= 0) {
          goTo(i, "back");
          window.requestAnimationFrame(() => checkStep(i));
          return;
        }
      }
      setSendError(
        code === "RATE_LIMITED"
          ? "You've sent a few briefs already. Please wait a bit, or open it in your email app instead."
          : "We couldn't send your brief just now. Try again, or open it in your email app instead.",
      );
      setSending("failed");
    } catch {
      setSendError("You seem to be offline. Try again, or open it in your email app instead.");
      setSending("failed");
    }
  };

  const reset = () => {
    setValues({ type: "", budget: "", message: "", name: "", email: "" });
    setErrors({});
    setTouched({});
    setBrief(null);
    setSending("idle");
    setFromReview(false);
    setFromChat(false);
    goTo(0, "back");
  };

  // Enter in a text field, and the main button, both land here.
  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (step === REVIEW) return sending === "sent" ? reset() : send();
    if (!checkStep(step)) return;
    if (fromReview) {
      setFromReview(false);
      goTo(REVIEW, "next");
    } else {
      goTo(step + 1, "next");
    }
  };

  const addStarter = (text: string) => {
    const current = values.message;
    const next = `${current}${current && !current.endsWith("\n") ? "\n" : ""}${text}`;
    if (next.length > LIMITS.message) return;
    set("message", next);
    // Put the caret after the new label so they can keep typing.
    window.requestAnimationFrame(() => {
      const el = messageRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(next.length, next.length);
    });
  };

  const isValid = (f: "name" | "email") => !!touched[f] && !errors[f] && !checkField(f, values[f]);

  const applySuggestion = (fixed: string) => {
    set("email", fixed);
    setErrors((e) => ({ ...e, email: checkField("email", fixed) }));
    setTouched((t) => ({ ...t, email: true }));
    formRef.current?.querySelector<HTMLInputElement>('[name="email"]')?.focus();
  };

  const edit = (i: number) => {
    setFromReview(true);
    goTo(i, "back");
  };

  const copyBrief = async () => {
    const b = buildBrief(values);
    const ok = await copyText(`To: ${email}\nSubject: ${b.subject}\n\n${b.body}`);
    setCopied(ok ? "copied" : "failed");
    if (ok) track("Brief copied");
  };

  const errorId = (f: Field) => `${id}-${f}-error`;
  const error = (f: Field) =>
    errors[f] ? <p className="cf-error" id={errorId(f)}>{errors[f]}</p> : null;

  const textProps = (f: "name" | "email" | "message") => ({
    id: `${id}-${f}`,
    name: f,
    value: values[f],
    maxLength: LIMITS[f],
    "aria-invalid": errors[f] ? true : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(f, e.currentTarget.value),
    // Check a field when the visitor leaves it, but don't flag fields they only tabbed through.
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      // Read the value now: the event's target is gone by the time a state updater runs.
      const value = e.currentTarget.value;
      // Moving to a starter button inside the same box isn't leaving the field.
      if (e.relatedTarget instanceof HTMLElement && e.relatedTarget.closest(".cf-textbox, .cf-prompts")) return;
      if (value.trim()) setTouched((t) => (t[f] ? t : { ...t, [f]: true }));
      if (f === "email") setEmailSuggestion(suggestEmail(value));
      if (value.trim() || errors[f]) setErrors((s) => ({ ...s, [f]: checkField(f, value) }));
    },
  });

  const stepProps = (i: number) => ({
    "data-step": i,
    className: `cf-step${enhanced ? ` cf-step-${dir}` : ""}`,
    hidden: enhanced && step !== i,
  });

  const heading = (i: number) => (
    <div className="cf-step-head">
      <h3 className="cf-step-title" id={`${id}-step-${i}`} tabIndex={-1}>
        {enhanced && <span className="cf-step-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>}
        {STEPS[i].title}
      </h3>
      <p className="cf-step-text" id={`${id}-step-${i}-text`}>{STEPS[i].text}</p>
    </div>
  );

  const ownLength = ownWords(values.message).length;
  const preview = buildBrief(values);
  const detailsLong = values.message.trim().length > 220 || values.message.trim().split("\n").length > 4;
  const remaining = MESSAGE_MIN - ownLength;
  const usedStarter = (p: (typeof STARTERS)[number]) => values.message.toLowerCase().includes(p.text.trim().toLowerCase());
  const progress = Math.min(step, REVIEW);

  return (
    <form
      ref={formRef}
      className={`contact-form${enhanced ? " is-stepped" : ""}`}
      noValidate
      onSubmit={onSubmit}
      aria-labelledby={`${id}-title`}
      // Without JS the browser hands the fields to the email app instead of putting them in the page URL.
      action={`mailto:${email}`}
      method="post"
      encType="text/plain"
    >
      <div className="cf-top">
        <h3 id={`${id}-title`} className="cf-title">Project brief</h3>
        {enhanced && (
          <p className="cf-count-steps">
            {step === REVIEW ? (
              "Review"
            ) : (
              <>
                <span className="sr-only">Step {step + 1} of {STEPS.length}</span>
                <span aria-hidden="true">
                  <b>{String(step + 1).padStart(2, "0")}</b> / {String(STEPS.length).padStart(2, "0")}
                </span>
              </>
            )}
          </p>
        )}
      </div>

      {enhanced && (
        <ol className="cf-progress" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li
              key={s.label}
              className={i < progress ? "is-done" : i === progress ? "is-current" : undefined}
              aria-current={i === step ? "step" : undefined}
            >
              <span className="cf-progress-bar" aria-hidden="true" />
              <span className="cf-progress-label">
                {s.label}
                <span className="sr-only">{i < progress ? " (done)" : ""}</span>
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="cf-stage">
        <fieldset
          {...stepProps(0)}
          aria-labelledby={`${id}-step-0`}
          aria-describedby={errors.type ? errorId("type") : `${id}-step-0-text`}
        >
          {heading(0)}
          <div className="cf-tiles">
            {projectTypes.map((t) => (
              <label key={t} className="cf-tile">
                <input
                  type="radio"
                  name="type"
                  value={t}
                  checked={values.type === t}
                  onChange={() => set("type", t)}
                  aria-invalid={errors.type ? true : undefined}
                />
                <span className="cf-tile-box">
                  <span className="cf-tile-icon" aria-hidden="true"><TypeIcon type={t} /></span>
                  <span className="cf-tile-label">{t}</span>
                  <span className="cf-tile-check" aria-hidden="true"><Check size={14} /></span>
                </span>
              </label>
            ))}
          </div>
          {error("type")}
        </fieldset>

        <fieldset {...stepProps(1)} aria-labelledby={`${id}-step-1`} aria-describedby={`${id}-step-1-text`}>
          {heading(1)}
          <div className="cf-tiles cf-tiles-compact">
            {budgets.map((b) => (
              <label key={b} className="cf-tile">
                <input type="radio" name="budget" value={b} checked={values.budget === b} onChange={() => set("budget", b)} />
                <span className="cf-tile-box">
                  <span className="cf-tile-label">{b}</span>
                  <span className="cf-tile-check" aria-hidden="true"><Check size={14} /></span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div {...stepProps(2)}>
          {heading(2)}
          {fromChat && (
            <p className="cf-from-chat">
              <Izi pose="cheerful" className="cf-from-chat-izi" eager />
              Filled in from your chat with Izi. Edit anything you like.
            </p>
          )}
          <div className="cf-field">
            {/* Prompt cards: each adds a labelled line to start from, and shows a tick once used */}
            <div className="cf-prompts" role="group" aria-label="Starter lines">
              {STARTERS.map((p) => {
                const used = usedStarter(p);
                return (
                  <button
                    key={p.label}
                    type="button"
                    className={`cf-prompt${used ? " is-used" : ""}`}
                    onClick={() => addStarter(p.text)}
                    disabled={used}
                    aria-label={used ? `${p.label} (added)` : `Add a line for ${p.label.toLowerCase()}`}
                  >
                    <span className="cf-prompt-icon" aria-hidden="true">{used ? <Check size={15} /> : <p.Icon size={16} />}</span>
                    <span className="cf-prompt-label">{p.label}</span>
                  </button>
                );
              })}
            </div>
            <label htmlFor={`${id}-message`} className="sr-only">About the project</label>
            <div
              className={`cf-textbox${errors.message ? " is-invalid" : ""}${remaining <= 0 ? " is-ready" : ""}`}
              style={{ ["--fill" as string]: Math.min(1, ownLength / MESSAGE_MIN) }}
            >
              <textarea
                ref={messageRef}
                rows={5}
                placeholder="Tell us in your own words. A few sentences is plenty."
                {...textProps("message")}
                aria-describedby={errors.message ? errorId("message") : `${id}-message-hint`}
              />
              {/* Fills toward the minimum length; the count only appears near the limit */}
              <div className="cf-textbox-foot">
                <span className="cf-fillbar" aria-hidden="true" />
                <p className={`cf-msg-status${remaining <= 0 ? " is-ok" : ""}`} id={`${id}-message-hint`}>
                  {remaining <= 0 && <Check size={14} />}
                  {remaining > 0 ? `${remaining} more character${remaining === 1 ? "" : "s"} to go` : "Looks good"}
                  {values.message.length > LIMITS.message * 0.8 && (
                    <span className="cf-count"> · {values.message.length.toLocaleString()} / {LIMITS.message.toLocaleString()}</span>
                  )}
                </p>
              </div>
            </div>
            {error("message")}
          </div>
        </div>

        <div {...stepProps(3)}>
          {heading(3)}
          <div className="cf-contact-fields">
            <div className="cf-field">
              <label htmlFor={`${id}-name`}>Your name</label>
              <div className={`cf-input${isValid("name") ? " is-valid" : ""}`}>
                <User size={18} className="cf-input-icon" />
                <input
                  type="text"
                  autoComplete="name"
                  autoCapitalize="words"
                  placeholder="Full name"
                  {...textProps("name")}
                  aria-describedby={errors.name ? errorId("name") : undefined}
                />
                <Check size={18} className="cf-input-ok" />
              </div>
              {error("name")}
            </div>
            <div className="cf-field">
              <label htmlFor={`${id}-email`}>Email</label>
              <div className={`cf-input${isValid("email") && !emailSuggestion ? " is-valid" : ""}`}>
                <Mail size={18} className="cf-input-icon" />
                <input
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder="you@company.com"
                  {...textProps("email")}
                  aria-describedby={
                    [errors.email ? errorId("email") : "", emailSuggestion ? `${id}-email-suggest` : ""]
                      .filter(Boolean)
                      .join(" ") || undefined
                  }
                />
                <Check size={18} className="cf-input-ok" />
              </div>
              {error("email")}
              <div aria-live="polite" className="cf-suggest-region">
                {emailSuggestion && (
                  <p className="cf-suggest" id={`${id}-email-suggest`}>
                    Did you mean{" "}
                    <button type="button" onClick={() => applySuggestion(emailSuggestion)}>
                      {emailSuggestion}
                    </button>
                    ?
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {enhanced && (
          <div data-step={REVIEW} className={`cf-step cf-step-${dir}`} hidden={step !== REVIEW}>
            <div className="cf-step-head">
              <h3 className="cf-step-title" tabIndex={-1}>Review your brief</h3>
              <p className="cf-step-text">
                {direct
                  ? "This is what we'll send to the team. Change anything before sending."
                  : "This is the email we'll open for you. Change anything before sending."}
              </p>
            </div>
            <div className="cf-mail">
              <dl className="cf-mail-head">
                <div><dt>To</dt><dd>{direct ? "The IzipCore team" : email}</dd></div>
                <div><dt>Subject</dt><dd>{preview.subject}</dd></div>
              </dl>
              <div className="cf-mail-body">
                <div className="cf-mail-part">
                  <p className="cf-mail-label">Project</p>
                  <div className="cf-mail-chips">
                    <button type="button" className="cf-mail-chip" onClick={() => edit(0)}>
                      <span className="sr-only">Change project type, now </span>
                      {values.type}
                      <Pencil size={14} />
                    </button>
                    <button type="button" className={`cf-mail-chip${values.budget ? "" : " is-empty"}`} onClick={() => edit(1)}>
                      <span className="sr-only">Change budget, now </span>
                      {values.budget || "No budget given"}
                      <Pencil size={14} />
                    </button>
                  </div>
                </div>
                <div className="cf-mail-part">
                  <div className="cf-mail-label-row">
                    <p className="cf-mail-label">Details</p>
                    <button type="button" className="cf-edit" onClick={() => edit(2)}>
                      Edit<span className="sr-only"> details</span>
                    </button>
                  </div>
                  <p id={`${id}-review-details`} className={`cf-mail-text${detailsLong && !detailsOpen ? " is-clamped" : ""}`}>
                    {values.message.trim()}
                  </p>
                  {detailsLong && (
                    <button
                      type="button"
                      className="cf-more"
                      aria-expanded={detailsOpen}
                      aria-controls={`${id}-review-details`}
                      onClick={() => setDetailsOpen((o) => !o)}
                    >
                      {detailsOpen ? "Show less" : "Show all"}
                    </button>
                  )}
                </div>
                <div className="cf-mail-part">
                  <div className="cf-mail-label-row">
                    <p className="cf-mail-label">From</p>
                    <button type="button" className="cf-edit" onClick={() => edit(3)}>
                      Edit<span className="sr-only"> name and email</span>
                    </button>
                  </div>
                  <p className="cf-mail-from">
                    <strong>{values.name.trim()}</strong>
                    <span>{values.email.trim()}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="cf-foot">
        {enhanced && step > 0 && !fromReview && sending !== "sent" && (
          <button type="button" className="cf-back" onClick={() => goTo(step - 1, "back")}>
            <ArrowLeft size={18} /> Back
          </button>
        )}
        {enhanced && step === REVIEW && sending !== "sent" && (
          <button type="button" className="cf-copy" onClick={copyBrief}>
            {copied === "copied" ? <Check size={18} /> : <Copy size={18} />}
            {copied === "copied" ? "Copied" : copied === "failed" ? "Copy failed" : "Copy"}
            <span className="sr-only"> the brief</span>
          </button>
        )}
        <button type="submit" className="btn btn-lg cf-next" disabled={sending === "sending"} aria-busy={sending === "sending" || undefined}>
          {!enhanced
            ? "Send project brief"
            : step === REVIEW
              ? sending === "sent"
                ? "Send another brief"
                : sending === "sending"
                  ? "Sending…"
                  : direct && !brief
                    ? sending === "failed" ? "Try again" : "Send brief"
                    : brief ? "Open email again" : "Open in email app"
              : fromReview
                ? "Save and review"
                : step === 1 && !values.budget
                  ? "Skip"
                  : step === REVIEW - 1
                    ? "Review brief"
                    : "Next"}
          <ArrowRight size={18} />
        </button>
      </div>
      {(!enhanced || step === REVIEW) && !brief && sending === "idle" && (
        <p className="cf-note">
          {!enhanced
            ? "Opens your email app with the message ready to send."
            : direct
              ? "Sent straight to our inbox. We reply by email."
              : "Nothing is sent until you press send in your email app."}
        </p>
      )}

      {/* Honeypot: hidden from people and screen readers; bots that fill it are quietly ignored. */}
      <div className="cf-hp" aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>

      <div className="cf-status" role="status" aria-live="polite">
        {sending === "sent" && (
          <div className="cf-status-sent">
            <Izi pose="excited" className="cf-status-izi" eager />
            <div>
              <p className="cf-status-title"><Check size={16} /> Brief sent</p>
              <p>Thanks, {values.name.trim().split(/\s+/)[0]}! The team has your brief and will reply to {values.email.trim()}.</p>
            </div>
          </div>
        )}
        {sending === "failed" && (
          <div className="cf-status-error">
            <p>{sendError}</p>
            <div className="cf-status-actions">
              <button type="button" className="cf-status-mail" onClick={openMail}>
                <Mail size={16} /> Open in email app
              </button>
            </div>
          </div>
        )}
        {brief && (
          <>
            <p className="cf-status-title"><Check size={16} /> Brief ready</p>
            <p>
              Your email app should now be open with everything filled in. Just press send there.
              If nothing opened, press Copy and paste the brief into an email to us.
            </p>
            <div className="cf-status-actions">
              <a className="cf-status-mail" href={`mailto:${email}`}>
                <Mail size={16} /> {email}
              </a>
            </div>
          </>
        )}
      </div>
    </form>
  );
}
