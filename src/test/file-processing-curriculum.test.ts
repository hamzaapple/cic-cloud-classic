// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import fs from "node:fs";
// import path from "node:path";
// import { runCSharpCode } from "../lib/csharp-runner";
// import { FP_FINAL_QUIZ } from "../data/file-processing-types";
// import {
//   evaluateFileMode,
//   mapSequentialRecords,
//   logicalDeleteById,
//   squeezeSequentialFile,
//   insertIndexedRecord,
//   searchPrimaryIndex,
//   deleteIndexedRecord,
//   formatFixedLength,
//   buildFixedIndexFileText,
//   type PrimaryIndexState,
// } from "../lib/file-processing-sim";
//
// const DATA_DIR = path.resolve(__dirname, "../../public/data/file-processing");
// const lessons = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "fp-lessons.json"), "utf8"));
// const lessonsAr = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "fp-lessons-ar.json"), "utf8"));
// const demos: Record<string, string> = JSON.parse(
//   fs.readFileSync(path.join(DATA_DIR, "fp-demos.json"), "utf8")
// );
// const exercises = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "fp-exercises.json"), "utf8"));
// const exercisesAr = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "fp-exercises-ar.json"), "utf8"));
//
// describe("CS 221 File Processing Curriculum & Arabic Coverage", () => {
//   it("contains 18 lessons with 100% Arabic translations and zero forbidden branding", () => {
//     expect(lessons.length).toBe(18);
//     for (const l of lessons) {
//       expect(l.id).toBeTruthy();
//       expect(l.titleEn).toBeTruthy();
//       expect(l.titleAr).toBeTruthy();
//       expect(lessonsAr[l.id], `Missing AR for ${l.id}`).toBeDefined();
//       expect(lessonsAr[l.id].summaryAr?.length).toBeGreaterThan(15);
//     }
//
//     const rawAll = JSON.stringify({ lessons, lessonsAr, demos, exercises, exercisesAr, FP_FINAL_QUIZ });
//     expect(rawAll).not.toContain("أكاديمية");
//     expect(rawAll).not.toMatch(/w3schools/i);
//   });
//
//   it("contains 7 exercise suites (33 questions) matching W3ExerciseTopic schema + 100% Arabic", () => {
//     expect(exercises.length).toBe(7);
//     let totalQ = 0;
//     for (const s of exercises) {
//       expect(s.titleEn).toBeTruthy();
//       expect(s.titleAr).toBeTruthy();
//       const arSuite = exercisesAr[s.topicSlug];
//       expect(arSuite).toBeDefined();
//       for (const q of s.questions) {
//         totalQ++;
//         if (q.type === "mcq") expect(q.questionHtml).toBeTruthy();
//         if (q.type === "fillblank") {
//           expect(q.promptHtml).toBeTruthy();
//           expect(q.assignmentCode).toContain("@(0)");
//           expect(q.lengths.length).toBe(q.answers.length);
//         }
//         expect(arSuite[String(q.index)]?.promptAr?.length).toBeGreaterThan(5);
//       }
//     }
//     expect(totalQ).toBe(33);
//     expect(FP_FINAL_QUIZ.length).toBe(15);
//   });
//
//   it("runs ALL 14 C# File Processing demos cleanly through runCSharpCode", () => {
//     const keys = Object.keys(demos);
//     expect(keys.length).toBe(14);
//     for (const k of keys) {
//       const res = runCSharpCode(demos[k]);
//       expect(res.ok, `Demo ${k} failed: ${res.error}`).toBe(true);
//       expect(res.output.trim().length, `Demo ${k} produced empty output`).toBeGreaterThan(0);
//     }
//   });
// });
//
// describe("File Processing Simulation Engine (Labs 4–8 Exact Semantics)", () => {
//   it("evaluates all 6 FileMode options accurately for exists=true and exists=false", () => {
//     expect(evaluateFileMode("CreateNew", true).ok).toBe(false);
//     expect(evaluateFileMode("CreateNew", false).ok).toBe(true);
//     expect(evaluateFileMode("Open", false).ok).toBe(false);
//     expect(evaluateFileMode("Open", true).ok).toBe(true);
//     expect(evaluateFileMode("Truncate", false).ok).toBe(false);
//     expect(evaluateFileMode("Truncate", true).ok).toBe(true);
//     expect(evaluateFileMode("OpenOrCreate", false).ok).toBe(true);
//     expect(evaluateFileMode("Append", true).ok).toBe(true);
//     expect(evaluateFileMode("Create", true).ok).toBe(true);
//   });
//
//   it("tracks exact Windows CRLF (+2) byte offsets, '*' logical deletion, and Squeeze.txt", () => {
//     const lines = [
//       "101,Ahmed,Ali,5000", // length 18 + 2 = 20 bytes (starts @ 0)
//       "105,Salma,Tarek,9200", // length 20 + 2 = 22 bytes (starts @ 20)
//       "108,Youssef,Adel,4100", // length 21 + 2 = 23 bytes (starts @ 42)
//     ];
//
//     const mapped = mapSequentialRecords(lines);
//     expect(mapped.records[0].startByte).toBe(0);
//     expect(mapped.records[1].startByte).toBe(20);
//     expect(mapped.records[2].startByte).toBe(42);
//     expect(mapped.totalBytes).toBe(65);
//     expect(mapped.wordCount).toBe(12);
//     expect(mapped.lineCount).toBe(3);
//
//     const del = logicalDeleteById(lines, "105");
//     expect(del.found).toBe(true);
//     expect(del.byteOffset).toBe(20);
//     expect(del.nextLines[1]).toBe("*05,Salma,Tarek,9200");
//
//     const sq = squeezeSequentialFile(del.nextLines);
//     expect(sq.removedCount).toBe(1);
//     expect(sq.bytesFreed).toBe(22);
//     expect(sq.squeezedLines).toEqual([
//       "101,Ahmed,Ali,5000",
//       "108,Youssef,Adel,4100",
//     ]);
//   });
//
//   it("handles Lab 8 Primary Index: sorted Shift Down, fixed_length(10), O(1) lookup, and Shift Up delete", () => {
//     let state: PrimaryIndexState = { dataLines: [], entries: [] };
//
//     const r1 = insertIndexedRecord(state, 50, "Ahmed", "Ali", 5000);
//     state = r1.nextState;
//     expect(r1.loc).toBe(0);
//     expect(r1.shiftedCount).toBe(0);
//
//     const r2 = insertIndexedRecord(state, 20, "Salma", "Tarek", 9200);
//     state = r2.nextState;
//     expect(r2.insertAtIndex).toBe(0);
//     expect(r2.shiftedCount).toBe(1);
//
//     const r3 = insertIndexedRecord(state, 35, "Omar", "Hassan", 3700);
//     state = r3.nextState;
//     expect(r3.insertAtIndex).toBe(1);
//     expect(r3.shiftedCount).toBe(1);
//
//     expect(state.entries.map((e) => e.key)).toEqual([20, 35, 50]);
//     expect(searchPrimaryIndex(state.entries, 35)).toBe(r3.loc);
//     expect(searchPrimaryIndex(state.entries, 999)).toBe(-1);
//
//     // Fixed length 10 chars per key & loc
//     expect(formatFixedLength(35, 10)).toBe("35        ");
//     const idxText = buildFixedIndexFileText(state.entries, 10, 10);
//     expect(idxText.split("\n")[0].length).toBe(20);
//
//     // Delete key 20 -> '*' at r2.loc + Shift Up
//     const del = deleteIndexedRecord(state, 20);
//     expect(del.found).toBe(true);
//     expect(del.loc).toBe(r2.loc);
//     expect(del.shiftedUpCount).toBe(2);
//     expect(del.nextState.entries.map((e) => e.key)).toEqual([35, 50]);
//     expect(del.nextState.dataLines[1].startsWith("*")).toBe(true);
//   });
// });
//