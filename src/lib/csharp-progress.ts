// /**
//  * Ultra-lightweight (<1 KB) C# Academy progress helper for CoursePage banner.
//  * Keeps the heavy curriculum data (csharp-curriculum-part1/2.ts) out of the main bundle!
//  */
//
// export const CSHARP_PROGRESS_STORAGE_KEY = "cic_csharp_progress_v1";
// export const CSHARP_W3_LESSONS_TOTAL = 137;
//
// export function loadCSharpCompletedIds(): string[] {
//   try {
//     const raw = localStorage.getItem(CSHARP_PROGRESS_STORAGE_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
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
// export const C_PROGRESS_STORAGE_KEY = "cic_c_completed_lessons_v1";
// export const C_LESSONS_TOTAL = 55;
//
// export function loadCCompletedIds(): string[] {
//   try {
//     const raw = localStorage.getItem(C_PROGRESS_STORAGE_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export const ASM_PROGRESS_STORAGE_KEY = "cic_asm_completed_lessons_v1";
// export const ASM_LESSONS_TOTAL = 24;
//
// export function loadAsmCompletedIds(): string[] {
//   try {
//     const raw = localStorage.getItem(ASM_PROGRESS_STORAGE_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export const PHYSICS_LAB_PROGRESS_STORAGE_KEY = "cic_physics_lab_completed_v1";
// export const PHYSICS_LAB_EXPERIMENTS_TOTAL = 4;
//
// export function loadPhysicsLabCompletedIds(): string[] {
//   try {
//     const raw = localStorage.getItem(PHYSICS_LAB_PROGRESS_STORAGE_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export function savePhysicsLabCompletedIds(ids: string[]): void {
//   try {
//     localStorage.setItem(PHYSICS_LAB_PROGRESS_STORAGE_KEY, JSON.stringify(ids));
//   } catch {}
// }
//
// export const FP_PROGRESS_STORAGE_KEY = "cic_fp_completed_lessons_v1";
// export const FP_LESSONS_TOTAL = 18;
//
// export function loadFpCompletedIds(): string[] {
//   try {
//     const raw = localStorage.getItem(FP_PROGRESS_STORAGE_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//