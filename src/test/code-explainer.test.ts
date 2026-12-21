// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import fs from "node:fs";
// import path from "node:path";
// import { autoExplainCodeSteps, formatLineRange } from "../lib/code-explainer";
//
// const ROOT = process.cwd();
//
// describe("Interactive W3-Style Code Step-by-Step Explainer", () => {
//   it("formats line numbers cleanly in Arabic and English", () => {
//     expect(formatLineRange([8], true)).toBe("سطر 8");
//     expect(formatLineRange([8], false)).toBe("Line 8");
//     expect(formatLineRange([8, 9, 10], true)).toBe("السطور 8–10");
//     expect(formatLineRange([1, 3, 5, 6], false)).toBe("Lines 1, 3, 5–6");
//   });
//
//   it("groups C# File Processing WinForms handlers into accurate logical steps", () => {
//     const code = [
//       "private void textBox1_KeyDown(object sender, KeyEventArgs e)",
//       "{",
//       "    if (e.KeyCode == Keys.Enter)",
//       "    {",
//       "        string fileName = textBox1.Text;",
//       "        if (File.Exists(fileName))",
//       "        {",
//       "            FileStream myfile = new FileStream(fileName, FileMode.Open, FileAccess.Read);",
//       "            StreamReader sr = new StreamReader(myfile);",
//       "            textBox2.Text = sr.ReadToEnd();",
//       "            sr.Close();",
//       "            myfile.Close();",
//       "        }",
//       "    }",
//       "}",
//     ].join("\n");
//
//     const steps = autoExplainCodeSteps(code, "csharp");
//     expect(steps.length).toBeGreaterThanOrEqual(4);
//     expect(steps.length).toBeLessThanOrEqual(7);
//     expect(steps.some((s) => s.titleEn.includes("FileStream"))).toBe(true);
//     expect(steps.some((s) => s.titleEn.includes("Close"))).toBe(true);
//     for (const s of steps) {
//       expect(s.titleAr.length).toBeGreaterThan(3);
//       expect(s.explainAr.length).toBeGreaterThan(8);
//     }
//   });
//
//   it("groups C and 8086 Assembly multi-line snippets into clean bilingual steps", () => {
//     const cCode = `#include <stdio.h>
//
// int main() {
//   int n;
//   scanf("%d", &n);
//   for (int i = 1; i <= n; i++) {
//     printf("%d\\n", i);
//   }
//   return 0;
// }`;
//     const cSteps = autoExplainCodeSteps(cCode, "c");
//     expect(cSteps.length).toBeGreaterThanOrEqual(4);
//     expect(cSteps.length).toBeLessThanOrEqual(7);
//     expect(cSteps.some((s) => s.titleEn.includes("printf"))).toBe(true);
//
//     const asmCode = `.model small
// .data
//   a dw 5
// .code
//   mov ax, @data
//   mov ds, ax
//   mov ax, a
//   add ax, 3
//   mov ah, 4ch
//   int 21h
// end`;
//     const asmSteps = autoExplainCodeSteps(asmCode, "assembly");
//     expect(asmSteps.length).toBeGreaterThanOrEqual(4);
//     expect(asmSteps.length).toBeLessThanOrEqual(7);
//     expect(asmSteps.some((s) => s.titleEn.includes("Data Segment"))).toBe(true);
//     expect(asmSteps.some((s) => s.titleEn.includes("DOS Exit"))).toBe(true);
//   });
// });
//
// describe("File Processing & Assembly 8086 Curated Step-by-Step Integrity", () => {
//   it("ensures all File Processing long code & example blocks have valid titles, steps, and Arabic alignment", () => {
//     const fpEn = JSON.parse(
//       fs.readFileSync(path.join(ROOT, "public/data/file-processing/fp-lessons.json"), "utf8")
//     );
//     const fpAr = JSON.parse(
//       fs.readFileSync(path.join(ROOT, "public/data/file-processing/fp-lessons-ar.json"), "utf8")
//     );
//
//     expect(fpEn.length).toBe(18);
//     for (const lesson of fpEn) {
//       const arBlocks = fpAr[lesson.id]?.blocks;
//       expect(arBlocks, `Arabic blocks missing for ${lesson.id}`).toBeDefined();
//
//       lesson.blocks.forEach((blk: any, idx: number) => {
//         if (blk.type === "code" || blk.type === "example") {
//           expect(blk.title?.length, `Missing title on ${lesson.id}[${idx}]`).toBeGreaterThan(3);
//           const lines = String(blk.code || "").split("\n");
//           if (lines.length >= 6) {
//             expect(Array.isArray(blk.steps) && blk.steps.length >= 2, `Missing steps on ${lesson.id}[${idx}]`).toBe(true);
//           }
//           for (const st of blk.steps || []) {
//             expect(st.titleEn.length).toBeGreaterThan(3);
//             expect(st.titleAr.length).toBeGreaterThan(3);
//             for (const ln of st.lines) {
//               expect(ln).toBeGreaterThanOrEqual(1);
//               expect(ln).toBeLessThanOrEqual(lines.length);
//             }
//           }
//           expect(arBlocks[String(idx)], `Missing Arabic translation on ${lesson.id}[${idx}]`).toBeDefined();
//         }
//       });
//     }
//   });
//
//   it("ensures all 24 Assembly 8086 examples have valid hand-crafted bilingual steps", () => {
//     const asmEn = JSON.parse(
//       fs.readFileSync(path.join(ROOT, "public/data/assembly/asm-lessons.json"), "utf8")
//     );
//     let exampleCount = 0;
//     for (const lesson of asmEn) {
//       lesson.blocks.forEach((blk: any, idx: number) => {
//         if (blk.type === "example") {
//           exampleCount++;
//           const lines = String(blk.code || "").split("\n");
//           expect(Array.isArray(blk.steps) && blk.steps.length >= 3, `Missing steps on asm ${lesson.id}[${idx}]`).toBe(true);
//           for (const st of blk.steps) {
//             for (const ln of st.lines) {
//               expect(ln).toBeGreaterThanOrEqual(1);
//               expect(ln).toBeLessThanOrEqual(lines.length);
//             }
//           }
//         }
//       });
//     }
//     expect(exampleCount).toBe(24);
//   });
// });
//