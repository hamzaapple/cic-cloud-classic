// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import fs from "node:fs";
// import path from "node:path";
// import { runAsmCode, ensureRunnableAsm } from "../lib/asm-runner";
// import { ASM_FINAL_QUIZ } from "../data/assembly-curriculum-types";
//
// const DATA_DIR = path.resolve(__dirname, "../../public/data/assembly");
//
// const lessons = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "asm-lessons.json"), "utf8"));
// const lessonsAr = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "asm-lessons-ar.json"), "utf8"));
// const demos: Record<string, string> = JSON.parse(
//   fs.readFileSync(path.join(DATA_DIR, "asm-demos.json"), "utf8")
// );
// const exercises = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "asm-exercises.json"), "utf8"));
// const exercisesAr = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "asm-exercises-ar.json"), "utf8"));
//
// describe("CS 220 Computer Organization & 8086 Assembly Curriculum Integrity", () => {
//   it("contains 24 complete lessons across 6 units with 100% Arabic translations", () => {
//     expect(lessons.length).toBe(24);
//     const groups = [...new Set(lessons.map((l: any) => l.group))];
//     expect(groups.length).toBe(6);
//
//     for (const lesson of lessons) {
//       expect(lesson.id).toBeTruthy();
//       expect(lesson.titleEn).toBeTruthy();
//       expect(lesson.titleAr).toBeTruthy();
//       expect(lesson.blocks.length).toBeGreaterThan(0);
//
//       const ar = lessonsAr[lesson.id];
//       expect(ar, `Missing Arabic translation for lesson ${lesson.id}`).toBeDefined();
//       expect(ar.summaryAr?.length).toBeGreaterThan(10);
//     }
//   });
//
//   it("contains 9 exercise suites (46 questions) matching W3ExerciseTopic schema with 100% Arabic translations", () => {
//     expect(exercises.length).toBe(9);
//     let totalQ = 0;
//     for (const suite of exercises) {
//       expect(suite.titleEn).toBeTruthy();
//       expect(suite.titleAr).toBeTruthy();
//       expect(suite.lessonId).toBeTruthy();
//       expect(suite.questions.length).toBeGreaterThan(0);
//       totalQ += suite.questions.length;
//
//       const arSuite = exercisesAr[suite.topicSlug];
//       expect(arSuite, `Missing Arabic translation for exercise suite ${suite.topicSlug}`).toBeDefined();
//       for (const q of suite.questions) {
//         if (q.type === "mcq") {
//           expect(q.questionHtml).toBeTruthy();
//           expect(q.options.length).toBeGreaterThanOrEqual(2);
//         } else if (q.type === "fillblank") {
//           expect(q.promptHtml).toBeTruthy();
//           expect(q.assignmentCode).toContain("@(0)");
//           expect(q.answers.length).toBeGreaterThan(0);
//           expect(q.lengths.length).toBe(q.answers.length);
//         }
//         const arQ = arSuite[String(q.index)];
//         expect(arQ, `Missing Arabic question ${suite.topicSlug}:${q.index}`).toBeDefined();
//         expect(arQ.promptAr?.length).toBeGreaterThan(4);
//       }
//     }
//     expect(totalQ).toBe(46);
//   });
//
//   it("contains zero W3Schools branding or forbidden 'أكاديمية' text across all Assembly JSON files", () => {
//     const rawAll = [lessons, lessonsAr, demos, exercises, exercisesAr]
//       .map((x) => JSON.stringify(x))
//       .join("\n");
//     expect(rawAll).not.toMatch(/w3schools/i);
//     expect(rawAll).not.toContain("أكاديمية");
//   });
//
//   it("provides a 15-question CS 220 final quiz", () => {
//     expect(ASM_FINAL_QUIZ.length).toBe(15);
//     for (const q of ASM_FINAL_QUIZ) {
//       expect(q.options.length).toBe(4);
//       expect(q.correctIndex).toBeGreaterThanOrEqual(0);
//       expect(q.correctIndex).toBeLessThan(4);
//       expect(q.explanation.length).toBeGreaterThan(10);
//     }
//   });
// });
//
// describe("Intel 8086 Assembly Emulator — All 24 CS 220 Demos & Exact Lab Traces", () => {
//   it("runs every single one of the 24 CS 220 demos without error", () => {
//     const keys = Object.keys(demos);
//     expect(keys.length).toBe(24);
//     for (const key of keys) {
//       const res = runAsmCode(demos[key]);
//       expect(res.ok, `Demo ${key} failed: ${res.error}`).toBe(true);
//       expect(res.output).toContain("8086 Registers");
//       expect(res.output).toContain("CPU Flags");
//     }
//   });
//
//   it("matches Section 3 lab values (XCHG 223h/253h, Bitwise Hex, Shift/Rotate)", () => {
//     const xchg = runAsmCode(demos.asm_sec3_xchg);
//     expect(xchg.ok).toBe(true);
//     expect(xchg.registers?.ax).toBe(0x0253);
//     expect(xchg.registers?.bx).toBe(0x0223);
//
//     const logicHex = runAsmCode(demos.asm_sec3_logic_hex);
//     expect(logicHex.ok).toBe(true);
//     expect(logicHex.registers?.ax).toBe(0xffff);
//
//     const sh23 = runAsmCode(demos.asm_sec3_shift_23c5);
//     expect(sh23.ok).toBe(true);
//     // SHL -> SHR -> ROR -> ROL returns 23C5h
//     expect(sh23.registers?.ax).toBe(0x23c5);
//
//     const shiftSingle = runAsmCode(`
//       .model small
//       .code
//       mov ax, 23c5h
//       mov bx, 23c5h
//       mov cx, 23c5h
//       shl ax, 1
//       shr bx, 1
//       ror cx, 1
//       mov ah, 4ch
//       int 21h
//       end
//     `);
//     expect(shiftSingle.ok).toBe(true);
//     expect(shiftSingle.registers?.ax).toBe(0x478a);
//     expect(shiftSingle.registers?.bx).toBe(0x11e2);
//     expect(shiftSingle.registers?.cx).toBe(0x91e2);
//   });
//
//   it("matches Section 4 MUL & DIV exact results (byte & word)", () => {
//     const mulB = runAsmCode(demos.asm_sec4_mul_byte);
//     expect(mulB.ok).toBe(true);
//     expect(mulB.registers?.ax).toBe(0x0050);
//
//     const mulW = runAsmCode(demos.asm_sec4_mul_word);
//     expect(mulW.ok).toBe(true);
//     expect(mulW.registers?.dx).toBe(0x0005);
//     expect(mulW.registers?.ax).toBe(0x0000);
//
//     const divB = runAsmCode(demos.asm_sec4_div_byte);
//     expect(divB.ok).toBe(true);
//     expect(divB.registers?.al).toBe(0x40);
//     expect(divB.registers?.ah).toBe(0x00);
//
//     const divW = runAsmCode(demos.asm_sec4_div_word);
//     expect(divW.ok).toBe(true);
//     expect(divW.registers?.ax).toBe(0x0040);
//     expect(divW.registers?.dx).toBe(0x0000);
//   });
//
//   it("matches Section 5 JMP trace, Min of 2, Unsigned JA (7Fh vs 80h), and Signed JG (7Fh vs 80h)", () => {
//     const jmpTrace = runAsmCode(demos.asm_sec5_jmp_trace);
//     expect(jmpTrace.ok).toBe(true);
//     expect(jmpTrace.registers?.ax).toBe(4);
//     expect(jmpTrace.registers?.bx).toBe(1);
//
//     const min2 = runAsmCode(demos.asm_sec5_min2);
//     expect(min2.ok).toBe(true);
//     expect(min2.variables?.min).toBe(4);
//
//     const unsign = runAsmCode(demos.asm_sec5_unsigned_7f80);
//     expect(unsign.ok).toBe(true);
//     expect(unsign.variables?.high).toBe(0x80);
//     expect(unsign.variables?.low).toBe(0x7f);
//
//     const sign = runAsmCode(demos.asm_sec5_signed_7f80);
//     expect(sign.ok).toBe(true);
//     expect(sign.variables?.high).toBe(0x7f);
//     expect(sign.variables?.low).toBe(0x80);
//   });
//
//   it("matches Section 6 LOOP labs (Trace, Factorial 5!=120, Power 3^4=81, Sum 1..10=55)", () => {
//     const trace = runAsmCode(demos.asm_sec6_trace);
//     expect(trace.ok).toBe(true);
//     expect(trace.registers?.al).toBe(0x0a);
//     expect(trace.registers?.bl).toBe(0x0b);
//
//     const fact5 = runAsmCode(demos.asm_sec6_fact5);
//     expect(fact5.ok).toBe(true);
//     expect(fact5.registers?.ax).toBe(120); // 0078h
//
//     const pow34 = runAsmCode(demos.asm_sec6_pow34);
//     expect(pow34.ok).toBe(true);
//     expect(pow34.registers?.ax).toBe(81); // 0051h
//
//     const sum10 = runAsmCode(demos.asm_sec6_sum10);
//     expect(sum10.ok).toBe(true);
//     expect(sum10.registers?.ax).toBe(55); // 0037h
//   });
//
//   it("matches Section 7 Arrays labs (Sum [2,3,4,1]=10, Linear Search key=5 -> count=4)", () => {
//     const sumArr = runAsmCode(demos.asm_sec7_sum_arr);
//     expect(sumArr.ok).toBe(true);
//     expect(sumArr.variables?.sum).toBe(10);
//
//     const searchArr = runAsmCode(demos.asm_sec7_search_arr);
//     expect(searchArr.ok).toBe(true);
//     expect(searchArr.variables?.count).toBe(4);
//   });
//
//   it("wraps raw snippets via ensureRunnableAsm so inline Quick Run always works", () => {
//     const wrapped = ensureRunnableAsm("mov ax, 10\nadd ax, 5");
//     expect(wrapped).toContain(".model small");
//     const res = runAsmCode(wrapped);
//     expect(res.ok).toBe(true);
//     expect(res.registers?.ax).toBe(15);
//   });
// });
//