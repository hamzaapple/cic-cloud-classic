// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import fs from "node:fs";
// import path from "node:path";
// import { runCSharpCode } from "../lib/csharp-runner";
// import {
//   CS210_SYLLABUS_MAP,
//   CS210_SYLLABUS_LESSON_IDS,
//   isLessonInCs210Syllabus,
//   getCs210LessonMeta,
// } from "../data/csharp-cs210-syllabus";
// import {
//   loadCSharpContentLang,
//   type W3Lesson,
//   type W3ExerciseTopic,
//   type ArabicLessonsMap,
//   type ArabicExercisesMap,
// } from "../data/csharp-w3-types";
//
// const dataDir = path.resolve(process.cwd(), "public/data/csharp");
// const lessons: W3Lesson[] = JSON.parse(fs.readFileSync(path.join(dataDir, "w3-lessons.json"), "utf8"));
// const exercises: W3ExerciseTopic[] = JSON.parse(fs.readFileSync(path.join(dataDir, "w3-exercises.json"), "utf8"));
// const demos: Record<string, string> = JSON.parse(fs.readFileSync(path.join(dataDir, "w3-demos.json"), "utf8"));
// const lessonsAr: ArabicLessonsMap = JSON.parse(fs.readFileSync(path.join(dataDir, "lessons-ar.json"), "utf8"));
// const exercisesAr: ArabicExercisesMap = JSON.parse(fs.readFileSync(path.join(dataDir, "exercises-ar.json"), "utf8"));
//
// describe("CIC Cloud Interactive C# & OOP Curriculum Datasets", () => {
//   it("defaults content language to English when unset", () => {
//     expect(loadCSharpContentLang()).toBe("en");
//   });
//
//   it("contains all 137 lessons with zero empty blocks and includes C# Logical Operators", () => {
//     expect(lessons.length).toBe(137);
//     expect(lessons.every((l) => Array.isArray(l.blocks) && l.blocks.length > 0)).toBe(true);
//
//     const logical = lessons.find((l) => l.slug === "cs_operators_logical.php");
//     expect(logical).toBeDefined();
//     expect(logical?.id).toBe("operators-logical");
//     expect(logical?.exerciseTopic).toBe("operators_logical");
//     expect(logical?.demoIds).toEqual(["demo_oper_logical1", "demo_oper_logical2", "demo_oper_logical3"]);
//   });
//
//   it("contains all 85 exercise topics (438 questions) with valid schemas", () => {
//     expect(exercises.length).toBe(85);
//     const allQ = exercises.flatMap((e) => e.questions);
//     expect(allQ.length).toBe(438);
//
//     for (const topic of exercises) {
//       expect(topic.lessonId).toBeTruthy();
//       for (const q of topic.questions) {
//         if (q.type === "mcq") {
//           expect(q.options.length).toBeGreaterThanOrEqual(2);
//           expect(q.correctIndex).toBeGreaterThanOrEqual(0);
//           expect(q.correctIndex).toBeLessThan(q.options.length);
//         } else if (q.type === "dragdrop") {
//           expect(q.codeTemplate).toContain("___");
//           expect(q.correctIndices.length).toBeGreaterThanOrEqual(1);
//           expect(q.options.length).toBeGreaterThanOrEqual(2);
//         } else if (q.type === "fillblank") {
//           expect(q.lengths.length).toBeGreaterThanOrEqual(1);
//           expect(q.answers.length).toBe(q.lengths.length);
//         }
//       }
//     }
//
//     const logEx = exercises.find((e) => e.topicSlug === "operators_logical");
//     expect(logEx?.questions.length).toBe(5);
//     expect(logEx?.questions[0].type).toBe("dragdrop");
//   });
//
//   it("provides 100% meaning-based Arabic coverage for all 137 lessons and 438 exercises", () => {
//     expect(Object.keys(lessonsAr).length).toBe(137);
//     for (const l of lessons) {
//       const tr = lessonsAr[l.id];
//       expect(tr, `Missing Arabic lesson ${l.id}`).toBeDefined();
//       expect(tr.summaryAr && tr.summaryAr.length > 10).toBe(true);
//       expect(Object.keys(tr.blocks).length).toBeGreaterThan(0);
//     }
//
//     expect(Object.keys(exercisesAr).length).toBe(85);
//     let totalArQ = 0;
//     for (const topic of exercises) {
//       const topicMap = exercisesAr[topic.topicSlug];
//       expect(topicMap, `Missing Arabic exercise topic ${topic.topicSlug}`).toBeDefined();
//       for (const q of topic.questions) {
//         const qAr = topicMap[String(q.index)];
//         expect(qAr, `Missing Arabic exercise ${topic.topicSlug}:${q.index}`).toBeDefined();
//         expect(qAr.promptAr.trim().length).toBeGreaterThan(3);
//         expect((qAr.meaningAr || "").trim().length).toBeGreaterThan(5);
//         totalArQ++;
//       }
//     }
//     expect(totalArQ).toBe(438);
//   });
//
//   it("contains zero visible W3Schools branding across all curriculum JSON files", () => {
//     const files = ["w3-lessons.json", "w3-exercises.json", "w3-demos.json", "lessons-ar.json", "exercises-ar.json"];
//     for (const f of files) {
//       const visibleText = fs.readFileSync(path.join(dataDir, f), "utf8").replace(/<[^>]+>/g, " ");
//       expect(visibleText).not.toMatch(/w3schools|\bw3\b/i);
//     }
//   });
//
//   it("contains all 352 runnable demos and executes Logical Operators demos cleanly", () => {
//     expect(Object.keys(demos).length).toBe(352);
//
//     const r1 = runCSharpCode(demos["demo_oper_logical1"]);
//     const r2 = runCSharpCode(demos["demo_oper_logical2"]);
//     const r3 = runCSharpCode(demos["demo_oper_logical3"]);
//
//     expect(r1.ok).toBe(true);
//     expect(r1.output.trim()).toBe("True");
//     expect(r2.ok).toBe(true);
//     expect(r2.output.trim()).toBe("True");
//     expect(r3.ok).toBe(true);
//     expect(r3.output.trim()).toBe("False");
//   });
//
//   it("maps CS 2103 syllabus lessons and intra-lesson extraFromBlockIndex boundaries accurately", () => {
//     const lessonById = new Map(lessons.map((l) => [l.id, l]));
//     expect(CS210_SYLLABUS_LESSON_IDS.length).toBe(65);
//
//     for (const id of CS210_SYLLABUS_LESSON_IDS) {
//       const l = lessonById.get(id);
//       expect(l, `CS 210 syllabus lesson ID '${id}' not found in w3-lessons.json`).toBeDefined();
//       const meta = CS210_SYLLABUS_MAP[id];
//       if (meta.extraFromBlockIndex !== undefined) {
//         expect(meta.extraFromBlockIndex, `extraFromBlockIndex for ${id}`).toBeGreaterThan(0);
//         expect(meta.extraFromBlockIndex, `extraFromBlockIndex for ${id}`).toBeLessThan(l!.blocks.length);
//       }
//     }
//
//     for (const id of ["oop", "classes", "constructors", "access-modifiers", "properties", "inheritance", "polymorphism", "abstract", "interface", "interface-multi", "exceptions", "files"]) {
//       expect(isLessonInCs210Syllabus(id), `${id} must be in CS 210 syllabus`).toBe(true);
//     }
//
//     for (const id of ["var", "stringbuilder", "enums", "structs", "list", "dictionary", "generics", "lambda", "linq", "howtos"]) {
//       const l = lessonById.get(id)!;
//       expect(isLessonInCs210Syllabus(id), `${id} must be outside CS 210 syllabus`).toBe(false);
//       expect(getCs210LessonMeta(l).extraReasonAr).toBeTruthy();
//     }
//   });
// });
//