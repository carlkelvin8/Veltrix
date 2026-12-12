// Unit tests for the contact endpoint's validation and email building.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateBrief, buildEmail, CONTACT_LIMITS } from "../src/lib/contact-guard.ts";

const options = { projectTypes: ["Web app or SaaS", "Dashboard"], budgets: ["Under $5k", "Not sure yet"] };
const good = {
  type: "Dashboard",
  budget: "Under $5k",
  message: "We need an admin dashboard for our clinic bookings.",
  name: "Ana Cruz",
  email: "ana@example.com",
  company: "",
};

test("accepts a complete brief and trims fields", () => {
  const r = validateBrief({ ...good, name: "  Ana Cruz  ", email: " ana@example.com " }, options);
  assert.equal(r.ok, true);
  assert.equal(r.brief.name, "Ana Cruz");
  assert.equal(r.brief.email, "ana@example.com");
  assert.equal(r.spam, false);
});

test("budget is optional", () => {
  const r = validateBrief({ ...good, budget: "" }, options);
  assert.equal(r.ok, true);
  assert.equal(r.brief.budget, "");
});

test("a filled honeypot is flagged as spam, not as an error", () => {
  const r = validateBrief({ ...good, company: "Acme" }, options);
  assert.equal(r.ok, true);
  assert.equal(r.spam, true);
});

for (const [name, patch, field] of [
  ["an unknown project type", { type: "Crypto casino" }, "type"],
  ["an unknown budget", { budget: "$1" }, "budget"],
  ["a short message", { message: "Hi" }, "message"],
  ["an overlong message", { message: "x".repeat(CONTACT_LIMITS.message + 1) }, "message"],
  ["a missing name", { name: " " }, "name"],
  ["an overlong name", { name: "x".repeat(CONTACT_LIMITS.name + 1) }, "name"],
  ["a bad email", { email: "ana@" }, "email"],
  ["an email with a newline", { email: "ana@example.com\nBcc: x@y.com" }, "email"],
  ["a non-string field", { message: ["array"] }, "message"],
]) {
  test(`rejects ${name}`, () => {
    const r = validateBrief({ ...good, ...patch }, options);
    assert.equal(r.ok, false);
    assert.equal(r.code, "VALIDATION_ERROR");
    assert.ok(r.fields.includes(field), `expected ${field} in ${r.fields}`);
  });
}

test("rejects a body that isn't an object", () => {
  assert.equal(validateBrief(null, options).ok, false);
  assert.equal(validateBrief("hi", options).ok, false);
});

test("buildEmail makes a plain-text email with the visitor as reply-to", () => {
  const r = validateBrief(good, options);
  const mail = buildEmail(r.brief, { to: "team@izipcore.com", from: "IzipCore <brief@izipcore.com>" });
  assert.deepEqual(mail.to, ["team@izipcore.com"]);
  assert.equal(mail.reply_to, "ana@example.com");
  assert.equal(mail.subject, "New project: Dashboard (from Ana Cruz)");
  assert.match(mail.text, /admin dashboard/);
  assert.match(mail.text, /Budget: Under \$5k/);
  assert.equal("html" in mail, false);
});

test("buildEmail keeps line breaks out of the subject", () => {
  const r = validateBrief({ ...good, name: "Ana\r\nBcc: evil@example.com" }, options);
  assert.equal(r.ok, true);
  const mail = buildEmail(r.brief, { to: "t@x.com", from: "f@x.com" });
  assert.equal(/[\r\n]/.test(mail.subject), false);
});
