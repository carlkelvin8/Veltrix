"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "./Icons";
import { copyText } from "@/lib/copyText";
import { track } from "@vercel/analytics";

export function CopyEmail({ email, className = "btn btn-ghost" }: { email: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(() => setState("idle"), 2200);
    return () => window.clearTimeout(t);
  }, [state]);

  const copy = async () => {
    const ok = await copyText(email);
    setState(ok ? "copied" : "failed");
    if (ok) track("Email copied");
  };

  return (
    <button type="button" className={className} onClick={copy}>
      {state === "copied" ? <Check size={18} /> : <Copy size={18} />}
      <span>{state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy email"}</span>
      <span className="sr-only" role="status" aria-live="polite">
        {state === "copied" ? "Email address copied to clipboard" : state === "failed" ? "Could not copy the email address" : ""}
      </span>
    </button>
  );
}
