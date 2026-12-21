// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import { runCSharpCode } from "../lib/csharp-runner";
// import { CSHARP_LESSONS, CSHARP_FINAL_QUIZ, CSHARP_TRACKS } from "../data/csharp-curriculum";
//
// describe("Learn C# with CIC! — Curriculum & Browser Runner", () => {
//   it("contains all 6 tracks, 40+ lessons, and 25 final quiz questions with valid options", () => {
//     expect(CSHARP_TRACKS.length).toBe(6);
//     expect(CSHARP_LESSONS.length).toBeGreaterThanOrEqual(40);
//     expect(CSHARP_FINAL_QUIZ.length).toBe(25);
//
//     const ids = new Set<string>();
//     for (const lesson of CSHARP_LESSONS) {
//       expect(ids.has(lesson.id)).toBe(false);
//       ids.add(lesson.id);
//       expect(lesson.exercise.options.length).toBeGreaterThanOrEqual(3);
//       expect(lesson.exercise.correctIndex).toBeGreaterThanOrEqual(0);
//       expect(lesson.exercise.correctIndex).toBeLessThan(lesson.exercise.options.length);
//     }
//   });
//
//   it("executes EVERY lesson playground and extra example without crashing", () => {
//     for (const lesson of CSHARP_LESSONS) {
//       const examples = [lesson.playground, ...(lesson.extraExamples || [])];
//       for (const ex of examples) {
//         const res = runCSharpCode(ex.code, {
//           stdin: ex.defaultStdin || "",
//           starterCode: ex.code,
//           expectedOutput: ex.expectedOutput,
//         });
//         expect(res.ok, `Lesson ${lesson.id} (${ex.title}) failed: ${res.error}`).toBe(true);
//         expect(res.output.trim().length, `Lesson ${lesson.id} produced empty output`).toBeGreaterThan(0);
//       }
//     }
//   });
//
//   it("dynamically runs EDITED user C# code (loops, OOP polymorphism, LINQ, Console.ReadLine)", () => {
//     // 1. Edited arithmetic & loop
//     const loopRes = runCSharpCode(`
//       using System;
//       class Program {
//         static void Main(string[] args) {
//           int sum = 0;
//           for (int i = 1; i <= 5; i++) sum += i * 2;
//           Console.WriteLine("Sum=" + sum);
//         }
//       }
//     `);
//     expect(loopRes.ok).toBe(true);
//     expect(loopRes.output).toBe("Sum=30");
//
//     // 2. Edited OOP Polymorphism
//     const oopRes = runCSharpCode(`
//       using System;
//       class Base { public virtual string Name() { return "Base"; } }
//       class Child : Base { public override string Name() { return "ChildCIC"; } }
//       class Program {
//         static void Main(string[] args) {
//           Base obj = new Child();
//           Console.WriteLine(obj.Name());
//         }
//       }
//     `);
//     expect(oopRes.ok, oopRes.error).toBe(true);
//     expect(oopRes.output).toBe("ChildCIC");
//
//     // 3. Edited LINQ filter + sort
//     const linqRes = runCSharpCode(`
//       using System;
//       using System.Linq;
//       class Program {
//         static void Main(string[] args) {
//           int[] a = { 3, 12, 7, 20 };
//           var big = a.Where(x => x > 10).OrderBy(x => x).ToArray();
//           Console.WriteLine(string.Join("-", big));
//         }
//       }
//     `);
//     expect(linqRes.ok, linqRes.error).toBe(true);
//     expect(linqRes.output).toBe("12-20");
//
//     // 4. Console.ReadLine with custom stdin
//     const ioRes = runCSharpCode(
//       `using System; class Program { static void Main(string[] args) { string u = Console.ReadLine(); Console.WriteLine("Hi " + u); } }`,
//       { stdin: "Nadia" }
//     );
//     expect(ioRes.ok, ioRes.error).toBe(true);
//     expect(ioRes.output).toBe("Hi Nadia");
//   });
//
//   it("safely stops infinite loops without hanging", () => {
//     const res = runCSharpCode(`
//       class Program {
//         static void Main(string[] args) {
//           while (true) { }
//         }
//       }
//     `);
//     expect(res.ok).toBe(false);
//     expect(res.error).toContain("Infinite loop");
//   });
// });
//