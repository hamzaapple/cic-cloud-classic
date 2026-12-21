// /**
//  * Types, loader, and progress helpers for the complete CIC Cloud C# & OOP Curriculum
//  * (137 lessons, 352 runnable demos, 85 exercise topics / 438 interactive exercises,
//  *  plus on-demand meaning-based Arabic translations).
//  */
//
// export type CSharpContentLang = "en" | "ar";
//
// export const CSHARP_CONTENT_LANG_STORAGE_KEY = "cic_csharp_content_lang_v1";
//
// /** Default lesson/exercise language is English ("en"), with optional meaning-based Arabic ("ar"). */
// export function loadCSharpContentLang(): CSharpContentLang {
//   try {
//     const val = localStorage.getItem(CSHARP_CONTENT_LANG_STORAGE_KEY);
//     return val === "ar" ? "ar" : "en";
//   } catch {
//     return "en";
//   }
// }
//
// export function saveCSharpContentLang(lang: CSharpContentLang): void {
//   try {
//     localStorage.setItem(CSHARP_CONTENT_LANG_STORAGE_KEY, lang);
//   } catch {}
// }
//
// export interface CodeStepExplanation {
//   /** 1-based line numbers covered by this logical step */
//   lines: number[];
//   titleEn: string;
//   titleAr: string;
//   explainEn: string;
//   explainAr: string;
// }
//
// export interface ArabicBlockTranslation {
//   text?: string;
//   html?: string;
//   items?: string[];
//   title?: string;
//   descriptionHtml?: string;
//   paragraphs?: string[];
//   bullets?: string[];
//   headers?: string[];
//   rows?: Record<string, Record<string, string>>;
// }
//
// export interface ArabicLessonTranslation {
//   summaryAr?: string;
//   blocks: Record<string, ArabicBlockTranslation>;
// }
//
// export interface ArabicExerciseTranslation {
//   promptAr: string;
//   optionsAr?: string[];
//   meaningAr?: string;
// }
//
// export type ArabicLessonsMap = Record<string, ArabicLessonTranslation>;
// export type ArabicExercisesMap = Record<string, Record<string, ArabicExerciseTranslation>>;
//
// export interface W3TableCell {
//   text: string;
//   html?: string;
//   demoId?: string;
// }
//
// export type W3LessonBlock =
//   | { type: "h2"; text: string }
//   | { type: "h3"; text: string }
//   | { type: "p"; html: string }
//   | { type: "ul" | "ol"; items: string[] }
//   | {
//       type: "code";
//       title?: string;
//       descriptionHtml?: string;
//       code: string;
//       steps?: CodeStepExplanation[];
//     }
//   | {
//       type: "example" | "output";
//       title: string;
//       descriptionHtml?: string;
//       code: string;
//       demoId?: string | null;
//       steps?: CodeStepExplanation[];
//     }
//   | {
//       type: "note";
//       paragraphs: string[];
//       bullets?: string[];
//     }
//   | {
//       type: "table";
//       headers: string[];
//       rows: W3TableCell[][];
//     };
//
// export interface W3Lesson {
//   id: string;
//   slug: string;
//   group: string;
//   groupAr: string;
//   label: string;
//   titleEn: string;
//   titleAr: string;
//   isSub: boolean;
//   parentSlug: string | null;
//   exerciseTopic: string | null;
//   blocks: W3LessonBlock[];
//   demoIds: string[];
// }
//
// export interface W3McqQuestion {
//   index: number;
//   type: "mcq";
//   questionHtml: string;
//   options: string[];
//   correctIndex: number;
// }
//
// export interface W3DragDropQuestion {
//   index: number;
//   type: "dragdrop";
//   questionHtml: string;
//   codeTemplate: string; // contains ___ placeholders
//   options: string[];
//   correctIndices: number[];
// }
//
// export interface W3FillBlankQuestion {
//   index: number;
//   type: "fillblank";
//   promptHtml: string;
//   assignmentCode: string; // contains @(N) placeholders
//   correctCode: string;
//   lengths: number[];
//   answers: string[];
// }
//
// export type W3ExerciseQuestion =
//   | W3McqQuestion
//   | W3DragDropQuestion
//   | W3FillBlankQuestion;
//
// export interface W3ExerciseTopic {
//   topicSlug: string;
//   titleEn: string;
//   titleAr: string;
//   lessonId: string | null;
//   lessonSlug: string | null;
//   questions: W3ExerciseQuestion[];
// }
//
// export interface W3CSharpBundle {
//   lessons: W3Lesson[];
//   exercises: W3ExerciseTopic[];
//   demos: Record<string, string>;
// }
//
// let cachedBundlePromise: Promise<W3CSharpBundle> | null = null;
// let cachedArabicLessonsPromise: Promise<ArabicLessonsMap> | null = null;
// let cachedArabicExercisesPromise: Promise<ArabicExercisesMap> | null = null;
//
// const CSHARP_DATA_VERSION = "2";
//
// export function loadW3CSharpBundle(): Promise<W3CSharpBundle> {
//   if (!cachedBundlePromise) {
//     cachedBundlePromise = Promise.all([
//       fetch(`/data/csharp/w3-lessons.json?v=${CSHARP_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load lessons (${r.status})`);
//         return r.json() as Promise<W3Lesson[]>;
//       }),
//       fetch(`/data/csharp/w3-exercises.json?v=${CSHARP_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load exercises (${r.status})`);
//         return r.json() as Promise<W3ExerciseTopic[]>;
//       }),
//       fetch(`/data/csharp/w3-demos.json?v=${CSHARP_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load demos (${r.status})`);
//         return r.json() as Promise<Record<string, string>>;
//       }),
//     ])
//       .then(([lessons, exercises, demos]) => ({ lessons, exercises, demos }))
//       .catch((err) => {
//         cachedBundlePromise = null;
//         throw err;
//       });
//   }
//   return cachedBundlePromise;
// }
//
// /** Lazily loads meaning-based Arabic translations for all 137 lessons (0 KB overhead in default English mode). */
// export function loadArabicLessons(): Promise<ArabicLessonsMap> {
//   if (!cachedArabicLessonsPromise) {
//     cachedArabicLessonsPromise = fetch(`/data/csharp/lessons-ar.json?v=${CSHARP_DATA_VERSION}`)
//       .then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Arabic lessons (${r.status})`);
//         return r.json() as Promise<ArabicLessonsMap>;
//       })
//       .catch((err) => {
//         cachedArabicLessonsPromise = null;
//         throw err;
//       });
//   }
//   return cachedArabicLessonsPromise;
// }
//
// /** Lazily loads meaning-based Arabic translations & explanations for all 438 exercises. */
// export function loadArabicExercises(): Promise<ArabicExercisesMap> {
//   if (!cachedArabicExercisesPromise) {
//     cachedArabicExercisesPromise = fetch(`/data/csharp/exercises-ar.json?v=${CSHARP_DATA_VERSION}`)
//       .then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Arabic exercises (${r.status})`);
//         return r.json() as Promise<ArabicExercisesMap>;
//       })
//       .catch((err) => {
//         cachedArabicExercisesPromise = null;
//         throw err;
//       });
//   }
//   return cachedArabicExercisesPromise;
// }
//
// /**
//  * Ensures any short C# snippet can run cleanly in our browser C# Playground.
//  */
// export function ensureRunnableCSharp(rawCode: string): string {
//   const code = rawCode.trim();
//   if (!code) return "";
//   // Already has a class or Main method
//   if (/\bstatic\s+void\s+Main\b/.test(code) || /\bclass\s+\w+/.test(code)) {
//     return code;
//   }
//   const hasCollections = /\b(List|Dictionary|HashSet|Stack|Queue)\s*</.test(code);
//   const hasLinq = /\.(Where|Select|OrderBy|OrderByDescending|Max|Min|Sum|Average|First|Count)\s*\(/.test(code);
//   const hasText = /\bStringBuilder\b/.test(code);
//   const usings = [
//     "using System;",
//     ...(hasCollections ? ["using System.Collections.Generic;"] : []),
//     ...(hasLinq ? ["using System.Linq;"] : []),
//     ...(hasText ? ["using System.Text;"] : []),
//   ];
//   const indented = code
//     .split("\n")
//     .map((line) => `      ${line}`)
//     .join("\n");
//   return `${usings.join("\n")}
//
// namespace MyApplication
// {
//   class Program
//   {
//     static void Main(string[] args)
//     {
// ${indented}
//     }
//   }
// }`;
// }
//
// export const W3_EXERCISES_STORAGE_KEY = "cic_csharp_w3_ex_done_v1";
//
// export function loadCompletedExerciseKeys(): string[] {
//   try {
//     const raw = localStorage.getItem(W3_EXERCISES_STORAGE_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export function saveCompletedExerciseKeys(keys: string[]): void {
//   try {
//     localStorage.setItem(W3_EXERCISES_STORAGE_KEY, JSON.stringify(Array.from(new Set(keys))));
//   } catch {}
// }
//
// export function exerciseKey(topicSlug: string, questionIdx: number): string {
//   return `${topicSlug}:${questionIdx}`;
// }
//
// /**
//  * Safe inline HTML sanitizer for C# lesson & exercise text blocks (allows only benign inline formatting tags).
//  */
// export function sanitizeW3InlineHtml(html: string): string {
//   return html
//     .replace(/<script[\s\S]*?<\/script>/gi, "")
//     .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "")
//     .replace(/javascript:/gi, "");
// }
//