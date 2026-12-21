// import { CSHARP_TRACKS, CSHARP_LESSONS_PART1 } from "./csharp-curriculum-part1";
// import { CSHARP_LESSONS_PART2, CSHARP_FINAL_QUIZ } from "./csharp-curriculum-part2";
//
// export type {
//   CSharpCodeExample,
//   CSharpTable,
//   CSharpSection,
//   CSharpExercise,
//   CSharpLesson,
//   CSharpTrack,
//   CSharpQuizItem,
// } from "./csharp-curriculum-part1";
//
// export { CSHARP_TRACKS, CSHARP_FINAL_QUIZ };
//
// export const CSHARP_LESSONS = [...CSHARP_LESSONS_PART1, ...CSHARP_LESSONS_PART2];
//
// export const CSHARP_PROGRESS_STORAGE_KEY = "cic_csharp_progress_v1";
//
// export function loadCSharpCompletedIds(): string[] {
//   try {
//     const raw = localStorage.getItem(CSHARP_PROGRESS_STORAGE_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export function saveCSharpCompletedIds(ids: string[]): void {
//   try {
//     localStorage.setItem(CSHARP_PROGRESS_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
//   } catch {}
// }
//