"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Check, Copy, Mail } from "./Icons";

type Props = { email: string; projectTypes: string[]; budgets: string[] };
type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
type Brief = { subject: string; body: string };

const LIMITS = { name: 80, email: 120, message: 2000 } as const;
const MESSAGE_MIN = 20;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIELDS: Field[] = ["name", "email", "message"];

function checkField(f: Field, raw: string): string | undefined {
  const v = raw.trim();
  if (f === "name") return v ? undefined : "Please tell us your name.";
  if (f === "email") {
    if (!v) return "Please add your email so we can reply.";
    return EMAIL_RE.test(v) ? undefined : "That email doesn't look right. Check for typos.";
  }
  return v.length >= MESSAGE_MIN
    ? undefined
    : `A sentence or two about the project helps us reply properly (${MESSAGE_MIN} characters or more).`;
}

/**
 * Project brief form. There is no backend: on submit it opens the visitor's email app
 * with a ready-made message to the studio address, so nothing is stored or sent by the site itself.
 */
export function ContactForm({ email, projectTypes, budgets }: Props) {
  const id = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [brief, setBrief] = useState<Brief | null>(null);
  const [messageLength, setMessageLength] = useState(0);
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (copied === "idle") return;
    const t = window.setTimeout(() => setCopied("idle"), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);

  const setFieldError = (f: Field, message: string | undefined) =>
    setErrors((e) => (e[f] === message ? e : { ...e, [f]: message }));

  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const data = new FormData(form);
    const found: Errors = {};
    for (const f of FIELDS) {
      const msg = checkField(f, String(data.get(f) ?? ""));
      if (msg) found[f] = msg;
    }
    setErrors(found);
    const first = FIELDS.find((f) => found[f]);
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const name = String(data.get("name")).trim();
    const type = String(data.get("type") ?? "");
    const budget = String(data.get("budget") ?? "");
    const body = [
      `Hi Veltrix,`,
      ``,
      String(data.get("message")).trim(),
      ``,
      `Project type: ${type || "Not specified"}`,
      `Budget: ${budget || "Not specified"}`,
      ``,
      `${name}`,
      `${String(data.get("email")).trim()}`,
    ].join("\n");
    const subject = `New project${type ? `: ${type}` : ""} (from ${name})`;
    setBrief({ subject, body });
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    // Move focus to the result so keyboard and screen reader users land on the next step.
    window.requestAnimationFrame(() => statusRef.current?.focus());
  };

  const copyBrief = async () => {
    if (!brief) return;
    try {
      await navigator.clipboard.writeText(`To: ${email}\nSubject: ${brief.subject}\n\n${brief.body}`);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
  };

  const describedBy = (f: Field, ...extra: string[]) =>
    [...extra, errors[f] ? `${id}-${f}-error` : ""].filter(Boolean).join(" ") || undefined;

  const fieldProps = (f: Field) => ({
    id: `${id}-${f}`,
    name: f,
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": describedBy(f),
    // Check a field when the visitor leaves it, but don't flag fields they only tabbed through.
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (e.currentTarget.value.trim() || errors[f]) setFieldError(f, checkField(f, e.currentTarget.value));
    },
    // Once a field shows an error, re-check as they type so it clears the moment it's fixed.
    onInput: (e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (errors[f]) setFieldError(f, checkField(f, e.currentTarget.value));
    },
  });

  const error = (f: Field) =>
    errors[f] ? (
      <p className="cf-error" id={`${id}-${f}-error`}>{errors[f]}</p>
    ) : null;

  const remaining = MESSAGE_MIN - messageLength;

  return (
    <form
      className="contact-form"
      noValidate
      onSubmit={onSubmit}
      aria-labelledby={`${id}-title`}
      // Without JS the browser hands the fields to the email app instead of putting them in the page URL.
      action={`mailto:${email}`}
      method="post"
      encType="text/plain"
    >
      <div className="cf-head">
        <h3 id={`${id}-title`} className="cf-title">Project brief</h3>
        <p className="cf-sub">About two minutes. Only name, email and a short note are required.</p>
      </div>

      <div className="cf-row">
        <div className="cf-field">
          <label htmlFor={`${id}-name`}>Your name</label>
          <input type="text" autoComplete="name" maxLength={LIMITS.name} {...fieldProps("name")} />
          {error("name")}
        </div>
        <div className="cf-field">
          <label htmlFor={`${id}-email`}>Email</label>
          <input type="email" autoComplete="email" inputMode="email" spellCheck={false} maxLength={LIMITS.email} {...fieldProps("email")} />
          {error("email")}
        </div>
      </div>

      <fieldset className="cf-field">
        <legend>What are you building?</legend>
        <div className="cf-chips">
          {projectTypes.map((t, i) => (
            <label key={t} className="cf-chip">
              <input type="radio" name="type" value={t} defaultChecked={i === 0} />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="cf-field">
        <legend>Budget <span className="cf-optional">(optional)</span></legend>
        <div className="cf-chips">
          {budgets.map((b) => (
            <label key={b} className="cf-chip">
              <input type="radio" name="budget" value={b} />
              <span>{b}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="cf-field">
        <div className="cf-label-row">
          <label htmlFor={`${id}-message`}>About the project</label>
          <span className="cf-count" aria-hidden="true">
            {messageLength.toLocaleString()} / {LIMITS.message.toLocaleString()}
          </span>
        </div>
        <textarea
          rows={5}
          maxLength={LIMITS.message}
          placeholder="What's the idea, who is it for, and is there a deadline?"
          {...fieldProps("message")}
          aria-describedby={describedBy("message", errors.message ? "" : `${id}-message-hint`)}
          onChange={(e) => setMessageLength(e.currentTarget.value.length)}
        />
        {error("message") ?? (
          <p className="cf-hint" id={`${id}-message-hint`}>
            {remaining > 0
              ? `${remaining} more character${remaining === 1 ? "" : "s"} needed.`
              : <><Check size={14} /> Looks good.</>}
          </p>
        )}
      </div>

      <div className="cf-foot">
        <button type="submit" className="btn btn-lg">
          {brief ? "Open email again" : "Send project brief"} <ArrowRight size={18} />
        </button>
        <p className="cf-note">Opens your email app with the message ready to send.</p>
      </div>

      <div className="cf-status" role="status" aria-live="polite" ref={statusRef} tabIndex={-1}>
        {brief && (
          <>
            <p className="cf-status-title"><Check size={16} /> Brief ready</p>
            <p>
              Your email app should now be open with everything filled in. Just press send there.
              If nothing opened, copy the brief and email it to us yourself.
            </p>
            <div className="cf-status-actions">
              <button type="button" className="btn btn-sm" onClick={copyBrief}>
                {copied === "copied" ? <Check size={16} /> : <Copy size={16} />}
                {copied === "copied" ? "Brief copied" : copied === "failed" ? "Copy failed" : "Copy the brief"}
              </button>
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
