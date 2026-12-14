# Izi to contact form handoff Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Send this as a brief" button in Izi's chat carries the visitor's own chat messages into the contact form's Details field.

**Architecture:** Pure helpers (no imports, so `node --test` runs them) decide when to offer the handoff and build or merge the text. ChatBot writes the text to sessionStorage, fires an event and goes to `/#contact`. ContactForm reads it on mount and on the event, then clears it.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, node:test.

**Spec:** `docs/superpowers/specs/2026-12-14-izi-brief-handoff-design.md`

## Global Constraints
- Visitor messages only; never Izi's. Skip the canned `SUGGESTIONS` texts.
- No label added to the text. Cut to 2,000 characters (the form's `LIMITS.message`).
- Never overwrite form text: append below a blank line.
- Nothing is sent to a server by the handoff. Analytics event `"Brief from chat"` carries no content.
- sessionStorage key `izi-brief`; window event `izi:brief`.
- All chat links to the form point to `/#contact`.

## Review Focus
- sessionStorage unavailable (blocked storage throws): the handoff still goes to the form, and the form still works. Covered by try/catch in Tasks 2 and 3.
- Pressing the button twice, or after the form already holds the same text: no duplicate block (`mergeBrief` test).
- Chat longer than 2,000 characters: the result is cut at the limit, never longer (`briefFromChat` test).
- A chat that is only canned suggestions: empty brief, so the button doesn't show (`briefFromChat` test).
- A case study page (no form there): the button goes to `/#contact` on the home page, and the form picks the text up on load (browser check).

---

### Task 1: Handoff helpers

**Files:**
- Modify: `src/lib/izi-reaction.ts` (export `hasProjectIntent`)
- Create: `src/lib/chat-brief.ts`
- Test: `tests/chat-brief.test.mjs`

**Interfaces:**
- Produces: `hasProjectIntent(text: string): boolean` (same words as the `excited` reaction); `briefFromChat(messages: { role: "user" | "assistant"; content: string }[], skip: readonly string[], max?: number): string`; `mergeBrief(current: string, incoming: string, max?: number): string`. `max` defaults to 2000.

- [ ] Write the tests: intent is true for "magkano po?" and "I want to start a project", false for "hello". `briefFromChat` keeps only user lines in order, joined by "\n", drops lines equal to a `skip` entry, trims, returns "" when nothing is left, and never exceeds `max`. `mergeBrief("", "x")` is "x"; `mergeBrief("a", "b")` is "a\n\nb"; `mergeBrief("a\n\nb", "b")` stays "a\n\nb" (already present); the result never exceeds `max`.
- [ ] Run `node --test tests/chat-brief.test.mjs`: it fails (module missing).
- [ ] Implement. `reactionForReply` uses `hasProjectIntent`.
- [ ] Run `npm test`: all pass.

### Task 2: Chat side

**Files:** Modify `src/components/ChatBot.tsx`, `src/app/globals.css`

**Interfaces:** Consumes Task 1's helpers.

- [ ] Compute `brief = briefFromChat(messages, SUGGESTIONS)` and `intent = messages.some(user && hasProjectIntent)`. When `intent && brief && !busy`, show a "Send this as a brief" button under the latest non-error Izi reply.
- [ ] `sendBrief()`: try `sessionStorage.setItem("izi-brief", brief)`; `track("Brief from chat")`; close the chat; dispatch `new CustomEvent("izi:brief", { detail: brief })`; if on `/`, set `location.hash = "contact"` (scroll), else `location.assign("/#contact")`.
- [ ] Change "Talk to the team" and the error link `href` to `/#contact`.
- [ ] Style the button like `.izi-error-cta`, on the brand gradient.

### Task 3: Form side

**Files:** Modify `src/components/ContactForm.tsx`, `src/app/globals.css`

- [ ] On mount and on `izi:brief`: read the text (event `detail`, else sessionStorage in try/catch), `set("message", mergeBrief(values.message, text))` using the functional update, remove the storage key, and set `fromChat = true`.
- [ ] When `fromChat`, show a note in the Details step: "Filled in from your chat with Izi. Edit anything you like."
- [ ] After pickup from the event, focus the first question without scrolling past the form.
- [ ] Browser check: home page chat to form; a case study page to the home page form; text already in the form gets appended once.
- [ ] `npm test` and `npm run build` (with no dev server running) pass. Commit.
