# Izi to contact form handoff (short design)

## Why
Visitors who tell Izi about a project have to type it all again in the contact form. Carrying their
words over removes that step, so more chats turn into briefs.

## Goals
- When a visitor talks about a project, Izi offers to turn the chat into a brief.
- The contact form opens with their own chat messages already in Details.
- Works from every page Izi appears on, including the case study pages, which have no form.

## Non-goals and anti-goals
- No AI summary or guessing of project type or budget (approach B, not chosen).
- Nothing is sent or stored on a server by the handoff. The visitor still reviews and sends the brief.
- Never overwrite something the visitor already typed in the form.

## Approaches
- **A. The visitor's own words (chosen).** The visitor's chat messages go into Details as written.
  This needs no extra AI call and has no cost, and nothing leaves the browser. It can read a bit
  rough, but the visitor edits it at review.
- B. Izi writes a summary, guessing type and budget. It reads cleaner but costs an API call per
  handoff and can add details the visitor never said.

## Design
- **When the button shows:** once any visitor message shows project intent (the same words that make
  Izi excited: quote, budget, magkano, start, and so on), a "Send this as a brief" button sits under
  Izi's latest reply. It doesn't show on error replies, which keep their own contact link.
- **What carries over:** the visitor's messages only, never Izi's. The canned suggestion buttons
  ("What do you build?" and the rest) are left out. Lines are joined with line breaks and cut to the
  form's 2,000-character limit. No label is added, so the form's 20-character minimum still counts
  only the visitor's own words.
- **How it travels:** the text goes into sessionStorage. The chat closes and goes to `/#contact`.
  On the home page, an event tells the form to pick it up right away. From another page, the form
  picks it up when the home page loads. The form removes it from sessionStorage once read.
- **In the form:** if Details is empty, the text fills it. If the visitor already wrote something,
  the text is added below with a blank line between. A short note in the Details step says it came
  from the chat and can be edited. The form still starts at step 1 (project type), which is required.
- **The other chat links:** "Talk to the team" and the error replies' "Open the contact form" also
  point to `/#contact`, so they work on case study pages too.
- **Analytics:** a "Brief from chat" event, with no message content.

## Left to the builder
The exact button and note styling (following the chat's existing look), and focus handling after the
jump: focus moves to the form's first question.
