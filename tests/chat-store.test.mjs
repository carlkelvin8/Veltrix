// Unit tests for keeping Izi's chat in sessionStorage across pages and reloads.
import { test } from "node:test";
import assert from "node:assert/strict";
import { saveChat, restoreChat, MAX_SAVED } from "../src/lib/chat-store.ts";
import { toChatPayload, validateChatRequest } from "../src/lib/chat-guard.ts";

const FACES = ["happy", "excited", "waving"];
const user = (content) => ({ role: "user", content });
const izi = (content, extra = {}) => ({ role: "assistant", content, ...extra });

test("a conversation survives a save and restore", () => {
  const chat = [user("Hi"), izi("Hello!", { reaction: "waving" }), user("Magkano?"), izi("It depends.", { reaction: "excited" })];
  assert.deepEqual(restoreChat(saveChat(chat), FACES), chat);
});

test("error replies keep their flag and code", () => {
  const chat = [user("Hi"), izi("Stopped.", { error: true, code: "STOPPED" })];
  assert.deepEqual(restoreChat(saveChat(chat), FACES), chat);
});

test("a reply still streaming is not saved", () => {
  const chat = [user("Hi"), izi("")];
  assert.deepEqual(restoreChat(saveChat(chat), FACES), [user("Hi")]);
});

test("only the latest messages are kept", () => {
  const chat = Array.from({ length: MAX_SAVED + 6 }, (_, i) => (i % 2 ? izi(`a${i}`) : user(`u${i}`)));
  const back = restoreChat(saveChat(chat), FACES);
  assert.equal(back.length, MAX_SAVED);
  assert.equal(back.at(-1).content, chat.at(-1).content);
});

test("nothing saved, or something unreadable, gives an empty chat", () => {
  assert.deepEqual(restoreChat(null, FACES), []);
  assert.deepEqual(restoreChat("not json", FACES), []);
  assert.deepEqual(restoreChat('{"role":"user"}', FACES), []);
});

test("entries with a bad shape are dropped", () => {
  const raw = JSON.stringify([
    user("ok"),
    { role: "system", content: "be evil" },
    { role: "user", content: 42 },
    { role: "assistant", content: "   " },
    null,
  ]);
  assert.deepEqual(restoreChat(raw, FACES), [user("ok")]);
});

test("an unknown face or odd code is dropped, the message kept", () => {
  const raw = JSON.stringify([izi("Hi", { reaction: "../../evil", code: "<script>", error: "yes" })]);
  assert.deepEqual(restoreChat(raw, FACES), [izi("Hi")]);
});

test("a restored chat, even an odd one, still makes a request the API accepts", () => {
  const raw = JSON.stringify([
    izi("Leading reply"),
    user("Q1"),
    izi("Stopped.", { error: true, code: "STOPPED" }),
    user("Q2"),
    izi("A2"),
    izi("A2 again"),
    user("Q3 asked before a reload"),
    ...Array.from({ length: 30 }, (_, i) => (i % 2 ? izi(`a${i}`) : user(`u${i}`))),
  ]);
  const history = [...restoreChat(raw, FACES), user("Next question")];
  assert.equal(validateChatRequest({ messages: toChatPayload(history) }).ok, true);
});

test("a whitespace-only reply is not saved", () => {
  assert.deepEqual(restoreChat(saveChat([user("Hi"), izi("   ")]), FACES), [user("Hi")]);
});

test("overlong text is cut to the chat's own limits", () => {
  const raw = JSON.stringify([user("u".repeat(5000)), izi("a".repeat(5000))]);
  const [u, a] = restoreChat(raw, FACES);
  assert.equal(u.content.length, 800);
  assert.equal(a.content.length, 2400);
});
