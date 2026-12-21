// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import fs from "node:fs";
// import path from "node:path";
// import { runCCode, suggestDefaultCStdin } from "../lib/c-runner";
// import type { W3Lesson, W3ExerciseTopic, ArabicLessonsMap, ArabicExercisesMap } from "../data/csharp-w3-types";
// import {
//   C_PRACTICAL_EXAM_MODELS,
//   isConversionCorrect,
//   evaluateTestCaseOutput,
// } from "../data/c-practical-exam-models";
//
// const cDir = path.resolve(process.cwd(), "public/data/c");
// const lessons: W3Lesson[] = JSON.parse(fs.readFileSync(path.join(cDir, "c-lessons.json"), "utf8"));
// const exercises: W3ExerciseTopic[] = JSON.parse(fs.readFileSync(path.join(cDir, "c-exercises.json"), "utf8"));
// const demos: Record<string, string> = JSON.parse(fs.readFileSync(path.join(cDir, "c-demos.json"), "utf8"));
// const lessonsAr: ArabicLessonsMap = JSON.parse(fs.readFileSync(path.join(cDir, "c-lessons-ar.json"), "utf8"));
// const exercisesAr: ArabicExercisesMap = JSON.parse(fs.readFileSync(path.join(cDir, "c-exercises-ar.json"), "utf8"));
//
// describe("Year 1 CS 101 C Curriculum Datasets & In-Browser C Runner", () => {
//   it("contains all 55 aligned C lessons, 38 exercise suites (165 questions), and 185 runnable demos", () => {
//     expect(lessons.length).toBe(55);
//     expect(lessons.every((l) => Array.isArray(l.blocks) && l.blocks.length > 0)).toBe(true);
//     expect(exercises.length).toBe(38);
//     expect(exercises.flatMap((t) => t.questions).length).toBe(165);
//     expect(Object.keys(demos).length).toBe(185);
//   });
//
//   it("provides 100% meaning-based Arabic coverage across all 55 lessons and 165 exercises", () => {
//     expect(Object.keys(lessonsAr).length).toBe(55);
//     for (const l of lessons) {
//       const tr = lessonsAr[l.id];
//       expect(tr, `Missing Arabic C lesson: ${l.id}`).toBeDefined();
//       expect((tr.summaryAr || "").length).toBeGreaterThan(10);
//       expect(Object.keys(tr.blocks).length).toBeGreaterThan(0);
//     }
//
//     expect(Object.keys(exercisesAr).length).toBe(38);
//     let totalArQ = 0;
//     for (const t of exercises) {
//       const tMap = exercisesAr[t.topicSlug];
//       expect(tMap, `Missing Arabic C exercise topic: ${t.topicSlug}`).toBeDefined();
//       for (const q of t.questions) {
//         const qAr = tMap[String(q.index)];
//         expect(qAr, `Missing Arabic C exercise ${t.topicSlug}:${q.index}`).toBeDefined();
//         expect(qAr.promptAr.trim().length).toBeGreaterThan(3);
//         expect((qAr.meaningAr || "").trim().length).toBeGreaterThan(5);
//         totalArQ++;
//       }
//     }
//     expect(totalArQ).toBe(165);
//   });
//
//   it("contains zero visible W3Schools / W3 branding or leaked HTML comments across all 5 C JSON files", () => {
//     for (const f of ["c-lessons.json", "c-exercises.json", "c-demos.json", "c-lessons-ar.json", "c-exercises-ar.json"]) {
//       const raw = fs.readFileSync(path.join(cDir, f), "utf8");
//       const visible = raw.replace(/<[^>]+>/g, " ");
//       expect(visible, `Found W3 branding in ${f}`).not.toMatch(/w3schools|\bw3\b/i);
//       expect(raw, `Found leaked HTML comment artifact in ${f}`).not.toMatch(
//         /Share Link Copied|cert-section|SSI directive|ASP 0238|tool-hero-share/i
//       );
//     }
//   });
//
//   it("executes CS 101 Section 5–11 Lab programs accurately with printf, scanf, switch, loops & sizeof", () => {
//     // Sec 6-7: Rectangle Area
//     const rect = runCCode(demos["cic_lab_rect"], { stdin: "10 5" });
//     expect(rect.ok).toBe(true);
//     expect(rect.output).toContain("50.00");
//
//     // Sec 6-7: Triangle Area
//     const tri = runCCode(demos["cic_lab_tri"], { stdin: "10 6" });
//     expect(tri.ok).toBe(true);
//     expect(tri.output).toContain("30.00");
//
//     // Sec 7: Unary & Comma Operators
//     const comma = runCCode(demos["cic_c_comma"]);
//     expect(comma.ok).toBe(true);
//     expect(comma.output).toContain("result = 15");
//
//     // Sec 10: Largest of 3 numbers
//     const max3 = runCCode(demos["cic_lab10_max3"], { stdin: "15 42 28" });
//     expect(max3.ok).toBe(true);
//     expect(max3.output).toContain("Y (42)");
//
//     // Sec 10: Traffic light switch (fall-through char case)
//     const traffic = runCCode(demos["cic_lab10_traffic"], { stdin: "y" });
//     expect(traffic.ok).toBe(true);
//     expect(traffic.output.trim()).toBe("Get Ready");
//
//     // Sec 10: Switch Calculator
//     const calc = runCCode(demos["cic_lab10_calc"], { stdin: "12 + 8" });
//     expect(calc.ok).toBe(true);
//     expect(calc.output).toContain("20.00");
//
//     // Sec 11: Odd numbers with all 3 loops
//     const odd = runCCode(demos["cic_lab11_odd"]);
//     expect(odd.ok).toBe(true);
//     expect(odd.output).toContain("1 3 5 7 9");
//
//     // Sec 11: Swap
//     const swap = runCCode(demos["cic_lab11_swap"]);
//     expect(swap.ok).toBe(true);
//     expect(swap.output).toContain("num1 = 6, num2 = 5");
//
//     // Sec 11: Factorial 5! = 120
//     const fact = runCCode(demos["cic_lab11_fact"], { stdin: "5" });
//     expect(fact.ok).toBe(true);
//     expect(fact.output.trim()).toBe("5! = 120");
//
//     // Sec 11: Star triangle pattern
//     const stars = runCCode(demos["cic_lab11_stars"], { stdin: "3" });
//     expect(stars.ok).toBe(true);
//     expect(stars.output.split("\n").map((l) => l.trim()).filter(Boolean)).toEqual(["*", "* *", "* * *"]);
//
//     // Verify mutable char[] string modification & sizeof(arr)/sizeof(arr[0])
//     const modStr = runCCode(demos["demo_strings_modify"]);
//     expect(modStr.ok).toBe(true);
//     expect(modStr.output.trim()).toBe("Jello World!");
//
//     const arrLoop = runCCode(demos["demo_break_continue_reallife"]);
//     expect(arrLoop.ok).toBe(true);
//     expect(arrLoop.output.trim()).toBe("3\n7");
//
//     const pct = runCCode(demos["demo_type_conversion_reallife"]);
//     expect(pct.ok).toBe(true);
//     expect(pct.output.trim()).toBe("User's percentage is 84.60");
//   });
//
//   it("executes all 185 C demos accurately (182 valid pass, 3 intentional compile-error demos fail)", () => {
//     const intentionalErrorDemos = new Set([
//       "demo_output_quotes_err",
//       "demo_constants",
//       "demo_constants3",
//     ]);
//     const unexpectedFailures: Array<{ id: string; error: string }> = [];
//     for (const [id, code] of Object.entries(demos)) {
//       const res = runCCode(code, { stdin: suggestDefaultCStdin(code) });
//       if (intentionalErrorDemos.has(id)) {
//         expect(res.ok, `${id} is an intentional error demo and should report an error`).toBe(false);
//       } else if (!res.ok) {
//         unexpectedFailures.push({ id, error: res.error || "unknown" });
//       }
//     }
//     expect(unexpectedFailures, `Failed C demos: ${JSON.stringify(unexpectedFailures.slice(0, 10))}`).toEqual([]);
//   });
// });
//
// describe("Intro to CS (CS 101) 6 General Self-Test Practical Exam Models", () => {
//   it("verifies all 12 numbering system conversions mathematically and handles leading zeros & hex case", () => {
//     expect(C_PRACTICAL_EXAM_MODELS.length).toBe(6);
//     for (const model of C_PRACTICAL_EXAM_MODELS) {
//       expect(model.conversions.length).toBe(2);
//       for (const conv of model.conversions) {
//         const expectedCalc = parseInt(conv.value, conv.fromBase).toString(conv.toBase).toUpperCase();
//         expect(conv.answer, `Math mismatch on ${conv.id}`).toBe(expectedCalc);
//         expect(isConversionCorrect(conv.answer, conv.answer, conv.toBase)).toBe(true);
//         expect(isConversionCorrect("00" + conv.answer.toLowerCase(), conv.answer, conv.toBase)).toBe(true);
//         expect(isConversionCorrect("WRONG", conv.answer, conv.toBase)).toBe(false);
//       }
//     }
//   });
//
//   it("executes all 6 model C solutions on c-runner and passes 100% of automated test cases", () => {
//     let totalCases = 0;
//     for (const model of C_PRACTICAL_EXAM_MODELS) {
//       const lines = model.modelSolutionCode.split("\n").length;
//       for (const st of model.modelSolutionSteps) {
//         for (const ln of st.lines) {
//           expect(ln).toBeGreaterThanOrEqual(1);
//           expect(ln).toBeLessThanOrEqual(lines);
//         }
//       }
//       const nodeIds = new Set(model.flowchartNodes.map((n) => n.id));
//       for (const fr of model.traceFrames) {
//         expect(nodeIds.has(fr.activeNodeId), `Unknown flowchart node ${fr.activeNodeId} in ${model.id}`).toBe(true);
//         expect(fr.activePseudoLine).toBeGreaterThanOrEqual(1);
//         expect(fr.activePseudoLine).toBeLessThanOrEqual(model.pseudocodeLines.length);
//       }
//
//       for (const tc of model.testCases) {
//         totalCases++;
//         const res = runCCode(model.modelSolutionCode, { stdin: tc.stdin });
//         expect(res.ok, `${model.id} failed to compile/run on ${tc.stdin}: ${res.error}`).toBe(true);
//         expect(
//           evaluateTestCaseOutput(res.output, tc),
//           `${model.id} test "${tc.labelEn}" failed! Output was: ${JSON.stringify(res.output)}`
//         ).toBe(true);
//       }
//     }
//     expect(totalCases).toBeGreaterThanOrEqual(14);
//   });
//
//   it("keeps general CIC framing with zero forbidden strings and pure English C code", () => {
//     const raw = JSON.stringify(C_PRACTICAL_EXAM_MODELS);
//     expect(raw).not.toContain("أكاديمية");
//     expect(raw).not.toContain("شفوي");
//     expect(raw).not.toContain("الشروق");
//     expect(raw).not.toMatch(/w3schools|Version\s*\(\d+\)/i);
//     for (const model of C_PRACTICAL_EXAM_MODELS) {
//       expect(model.starterCode, `${model.id} starterCode must be pure English`).not.toMatch(/[\u0600-\u06FF]/);
//       expect(model.modelSolutionCode, `${model.id} modelSolutionCode must be pure English`).not.toMatch(/[\u0600-\u06FF]/);
//       expect(model.sampleRuns.length).toBeGreaterThanOrEqual(2);
//     }
//   });
// });
//