// Unit tests for the history the chat widget sends back to POST /api/chat.
// Every payload it builds must pass the server's validation.
import { test } from "node:test";
import assert from "node:assert/strict";
import { toChatPayload, validateChatRequest, LIMITS } from "../src/lib/chat-guard.ts";

const user = (content) => ({ role: "user", content });
const bot = (content) => ({ role: "assistant", content });
const failed = (content) => ({ role: "assistant", content, error: true });

const accepted = (messages) => validateChatRequest({ messages }).ok;

test("sends a normal conversation unchanged", () => {
  const history = [user("Hi"), bot("Hello!"), user("What do you build?")];
  const payload = toChatPayload(history);
  assert.deepEqual(payload, history);
  assert.ok(accepted(payload));
});

test("drops a question whose reply failed, so the next question is still accepted", () => {
  const history = [user("What do you build?"), failed("My chat isn't switched on yet."), user("How much is a dashboard?")];
  const payload = toChatPayload(history);
  assert.deepEqual(payload, [user("How much is a dashboard?")]);
  assert.ok(accepted(payload));
});

test("keeps earlier good turns around a failed one", () => {
  const history = [user("Hi"), bot("Hello!"), user("Q1"), failed("Stopped."), user("Q2"), failed("Lost connection."), user("Q3")];
  const payload = toChatPayload(history);
  assert.deepEqual(payload, [user("Hi"), bot("Hello!"), user("Q3")]);
  assert.ok(accepted(payload));
});

test("skips empty messages", () => {
  const payload = toChatPayload([user("Hi"), bot("   "), user("Again")]);
  assert.deepEqual(payload, [user("Again")]);
  assert.ok(accepted(payload));
});

test("keeps at most the server's message limit and starts with the visitor", () => {
  const history = [];
  for (let i = 0; i < 20; i++) history.push(user(`Q${i}`), bot(`A${i}`));
  history.push(user("Last"));
  const payload = toChatPayload(history);
  assert.ok(payload.length <= LIMITS.messages);
  assert.equal(payload[0].role, "user");
  assert.deepEqual(payload.at(-1), user("Last"));
  assert.ok(accepted(payload));
});

test("cuts each message to the server's character limits", () => {
  const payload = toChatPayload([user("a".repeat(5000)), bot("b".repeat(5000)), user("c".repeat(5000))]);
  assert.equal(payload[0].content.length, LIMITS.userChars);
  assert.equal(payload[1].content.length, LIMITS.assistantChars);
  assert.ok(accepted(payload));
});

test("a long conversation is trimmed from the oldest turns to fit the server's total limit", () => {
  const history = [];
  for (let i = 0; i < 8; i++) history.push(user(`q${i} ` + "u".repeat(700)), bot(`a${i} ` + "b".repeat(2300)));
  history.push(user("latest question"));
  const payload = toChatPayload(history);
  const total = payload.reduce((n, m) => n + m.content.length, 0);
  assert.ok(total <= LIMITS.totalChars, `total ${total} is over ${LIMITS.totalChars}`);
  assert.equal(validateChatRequest({ messages: payload }).ok, true);
  assert.equal(payload[0].role, "user");
  assert.equal(payload.at(-1).content, "latest question");
});
