// // @vitest-environment node
// import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
// import fs from "node:fs";
// import path from "node:path";
// import {
//   onRequestPost,
//   resetProviderCooldownsForTests,
//   sanitizeAiReplyText,
// } from "../../functions/api/gemini";
//
// describe("Secret-Backed Multi-Provider AI Router (functions/api/gemini.ts)", () => {
//   beforeEach(() => {
//     resetProviderCooldownsForTests();
//   });
//
//   afterEach(() => {
//     vi.restoreAllMocks();
//   });
//
//   it("strips <think> reasoning tags cleanly", () => {
//     expect(sanitizeAiReplyText("<think>internal thought</think>\nحلقة for ممتازة")).toBe("حلقة for ممتازة");
//     expect(sanitizeAiReplyText("  clean reply  ")).toBe("clean reply");
//   });
//
//   it("contains zero hardcoded API keys in functions/api/gemini.ts or src/lib/gemini.ts", () => {
//     const workerSrc = fs.readFileSync(path.resolve(__dirname, "../../functions/api/gemini.ts"), "utf8");
//     const clientSrc = fs.readFileSync(path.resolve(__dirname, "../lib/gemini.ts"), "utf8");
//     for (const src of [workerSrc, clientSrc]) {
//       expect(src).not.toMatch(/gsk_[A-Za-z0-9]{20,}/);
//       expect(src).not.toMatch(/sk-or-v1-[A-Za-z0-9]{20,}/);
//       expect(src).not.toMatch(/csk-[A-Za-z0-9]{20,}/);
//       expect(src).not.toMatch(/AIzaSy[A-Za-z0-9_-]{20,}/);
//       expect(src).not.toMatch(/fromHex\s*\(/);
//     }
//   });
//
//   it("automatically fails over Groq (429) -> Gemini (429) -> OpenRouter (200) seamlessly", async () => {
//     const calledUrls: string[] = [];
//     vi.stubGlobal(
//       "fetch",
//       vi.fn(async (url: string) => {
//         calledUrls.push(String(url));
//         if (String(url).includes("api.groq.com")) {
//           return new Response(JSON.stringify({ error: { message: "rate limited" } }), { status: 429 });
//         }
//         if (String(url).includes("generativelanguage.googleapis.com")) {
//           return new Response(JSON.stringify({ error: { message: "quota exceeded" } }), { status: 429 });
//         }
//         if (String(url).includes("openrouter.ai")) {
//           return new Response(
//             JSON.stringify({
//               choices: [{ message: { content: "<think>checking</think>الإجابة الصحيحة هي 24." } }],
//             }),
//             { status: 200, headers: { "Content-Type": "application/json" } }
//           );
//         }
//         return new Response("unexpected", { status: 500 });
//       })
//     );
//
//     const req = new Request("https://cic-cloud.com/api/gemini", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         prompt: "(130)_10 -> (82)_16 ازاي",
//         listContent: "كود الطالب: int main() { long fact = 1; }",
//       }),
//     });
//
//     const res = await onRequestPost({
//       request: req,
//       env: {
//         GROQ_API_KEY: "gsk_test_secret_1234567890",
//         GEMINI_API_KEYS: "test_gemini_secret_1234567890",
//         OPENROUTER_API_KEY: "sk-or-test_secret_1234567890",
//         CEREBRAS_API_KEY: "csk-test_secret_1234567890",
//       },
//     });
//
//     expect(res.status).toBe(200);
//     const json = (await res.json()) as { text: string; provider?: string; model?: string };
//     expect(json.text).toBe("الإجابة الصحيحة هي 24.");
//     // Never leaks internal provider/model details to client UI
//     expect(json.provider).toBeUndefined();
//     expect(json.model).toBeUndefined();
//     expect(calledUrls.some((u) => u.includes("api.groq.com"))).toBe(true);
//     expect(calledUrls.some((u) => u.includes("generativelanguage.googleapis.com"))).toBe(true);
//     expect(calledUrls.some((u) => u.includes("openrouter.ai"))).toBe(true);
//   });
//
//   it("caches 402 billing/quota keys on cooldown and falls through to healthy providers cleanly", async () => {
//     let cerebrasCalls = 0;
//     vi.stubGlobal(
//       "fetch",
//       vi.fn(async (url: string) => {
//         if (String(url).includes("api.cerebras.ai")) {
//           cerebrasCalls++;
//           return new Response(JSON.stringify({ message: "payment required" }), { status: 402 });
//         }
//         if (String(url).includes("openrouter.ai")) {
//           return new Response(
//             JSON.stringify({ choices: [{ message: { content: "شغال بنجاح" } }] }),
//             { status: 200 }
//           );
//         }
//         return new Response("not found", { status: 404 });
//       })
//     );
//
//     const env = {
//       CEREBRAS_API_KEY: "csk-test_quota_1234567890",
//       OPENROUTER_API_KEY: "sk-or-test_ok_1234567890",
//     };
//
//     const req1 = new Request("https://cic-cloud.com/api/gemini", {
//       method: "POST",
//       body: JSON.stringify({ prompt: "test 1" }),
//     });
//     const res1 = await onRequestPost({ request: req1, env });
//     expect(res1.status).toBe(200);
//
//     const req2 = new Request("https://cic-cloud.com/api/gemini", {
//       method: "POST",
//       body: JSON.stringify({ prompt: "test 2" }),
//     });
//     const res2 = await onRequestPost({ request: req2, env });
//     expect(res2.status).toBe(200);
//     // Cerebras should never even be called when OpenRouter succeeds first (and even if tried, 402 cools down for 5 min)
//     expect(cerebrasCalls).toBe(0);
//   });
// });
//