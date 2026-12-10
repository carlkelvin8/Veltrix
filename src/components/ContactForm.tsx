"use client";

import { useId, useState } from "react";
import { ArrowRight, Check } from "./Icons";

type Props = { email: string; projectTypes: string[]; budgets: string[] };
type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;

const LIMITS = { name: 80, email: 120, message: 2000 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Project brief form. There is no backend: on submit it opens the visitor's email app
 * with a ready-made message to the studio address, so nothing is stored or sent by the site itself.
 */
export function ContactForm({ email, projectTypes, budgets }: Props) {
  const id = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const validate = (data: FormData): Errors => {
    const e: Errors = {};
    const name = String(data.get("name") ?? "").trim();
    const mail = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!name) e.name = "Please tell us your name.";
    if (!mail) e.email = "Please add your email so we can reply.";
    else if (!EMAIL_RE.test(mail)) e.email = "That email doesn't look right. Check for typos.";
    if (message.length < 20) e.message = "A sentence or two about the project helps us reply properly (20 characters or more).";
    return e;
  };

  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    const first = (Object.keys(found) as Field[])[0];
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
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const fieldProps = (f: Field) => ({
    id: `${id}-${f}`,
    name: f,
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": errors[f] ? `${id}-${f}-error` : undefined,
    onInput: () => errors[f] && setErrors((e) => ({ ...e, [f]: undefined })),
  });

  const error = (f: Field) =>
    errors[f] ? (
      <p className="cf-error" id={`${id}-${f}-error`}>{errors[f]}</p>
    ) : null;

  return (
    <form
      className="contact-form"
      noValidate
      onSubmit={onSubmit}
      aria-label="Project brief"
      // Without JS the browser hands the fields to the email app instead of putting them in the page URL.
      action={`mailto:${email}`}
      method="post"
      encType="text/plain"
    >
      <div className="cf-row">
        <div className="cf-field">
          <label htmlFor={`${id}-name`}>Your name</label>
          <input type="text" autoComplete="name" maxLength={LIMITS.name} {...fieldProps("name")} />
          {error("name")}
        </div>
        <div className="cf-field">
          <label htmlFor={`${id}-email`}>Email</label>
          <input type="email" autoComplete="email" inputMode="email" maxLength={LIMITS.email} {...fieldProps("email")} />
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

      <div className="cf-field">
        <label htmlFor={`${id}-budget`}>Budget <span className="cf-optional">(optional)</span></label>
        <select id={`${id}-budget`} name="budget" defaultValue="">
          <option value="">Choose a range</option>
          {budgets.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      <div className="cf-field">
        <label htmlFor={`${id}-message`}>About the project</label>
        <textarea rows={5} maxLength={LIMITS.message} placeholder="What's the idea, who is it for, and is there a deadline?" {...fieldProps("message")} />
        {error("message")}
      </div>

      <div className="cf-foot">
        <button type="submit" className="btn btn-lg">
          Send project brief <ArrowRight size={18} />
        </button>
        <p className="cf-note">Opens your email app with the message ready to send.</p>
      </div>

      <p className="cf-status" role="status" aria-live="polite">
        {sent && (
          <>
            <Check size={16} />
            <span>
              Your email app should now be open with the brief filled in. If nothing opened, write to{" "}
              <a href={`mailto:${email}`}>{email}</a>.
            </span>
          </>
        )}
      </p>
    </form>
  );
}
