// /**
//  * Exact CS 2103 (Object-Oriented Programming — Year 2, Semester 1) Syllabus Map.
//  *
//  * Verified 1-to-1 against all 33 official course files:
//  * - Course Syllabus & CS2103 Course Specification
//  * - All 11 Lab Sections (Weeks 1–8 + Labs 8 & 10)
//  * - All 20 Lectures (C# Revision, Operators, Conditions, Loops, Strings, Arrays,
//  *   Methods, Classes & Objects, Encapsulation, Inheritance, Polymorphism,
//  *   Abstract Classes & Interfaces, Exception Handling, and File I/O).
//  *
//  * Keeps core syllabus lessons focused and concise, marks the exact end of CS 210,
//  * and clearly separates out-of-syllabus / enrichment details behind an expandable
//  * "عرض تفاصيل أخرى (خارج المنهج)" drawer.
//  */
//
// import type { W3Lesson } from "@/data/csharp-w3-types";
//
// export interface Cs210LessonMeta {
//   /** Whether this lesson is part of the core CS 2103 syllabus */
//   inSyllabus: boolean;
//   /** Exact lecture / section reference in Arabic (for in-syllabus lessons) */
//   refAr?: string;
//   /** Exact lecture / section reference in English */
//   refEn?: string;
//   /**
//    * Optional block index inside `lesson.blocks` where extra / out-of-syllabus
//    * details begin. Blocks [0..extraFromBlockIndex-1] render directly as core CS 210;
//    * blocks [extraFromBlockIndex..end] collapse neatly inside "عرض تفاصيل أخرى (خارج المنهج)".
//    */
//   extraFromBlockIndex?: number;
//   /** Concise 1–2 sentence CS 210 lecture focus note (never bloated!) */
//   focusNoteAr?: string;
//   focusNoteEn?: string;
//   /** Short reason why this lesson is outside CS 210 (for extra lessons) */
//   extraReasonAr?: string;
// }
//
// /**
//  * Exact ordered list of core CS 2103 syllabus lessons (ends at Lecture 12: File I/O).
//  */
// export const CS210_SYLLABUS_MAP: Record<string, Omit<Cs210LessonMeta, "inSyllabus">> = {
//   // ─── Unit 1: C# Revision & Basics (Weeks 1–3, Sec 1–2, Ch 03, Strings, Conditions, Loops, Arrays) ───
//   intro: { refAr: "سكشن 1 (مراجعة C#)", refEn: "Sec 1 (C# Revision)" },
//   getstarted: { refAr: "سكشن 1 (Visual Studio)", refEn: "Sec 1 (IDE Setup)" },
//   syntax: { refAr: "سكشن 1 (بنية البرنامج)", refEn: "Sec 1 (Syntax)" },
//   statements: { refAr: "سكشن 1", refEn: "Sec 1" },
//   output: { refAr: "سكشن 1 (Console.WriteLine)", refEn: "Sec 1 (Output)" },
//   "output-numbers": { refAr: "سكشن 1", refEn: "Sec 1" },
//   comments: { refAr: "سكشن 1 (التعليقات)", refEn: "Sec 1 (Comments)" },
//
//   variables: { refAr: "محاضرة 3 • سكشن 1", refEn: "Lec 3 • Sec 1" },
//   "variables-constants": { refAr: "محاضرة 3 • سكشن 1", refEn: "Lec 3 • Sec 1" },
//   "variables-display": { refAr: "سكشن 1", refEn: "Sec 1" },
//   "variables-multiple": { refAr: "سكشن 1", refEn: "Sec 1" },
//   "variables-identifiers": { refAr: "سكشن 1", refEn: "Sec 1" },
//   "data-types": {
//     refAr: "محاضرة 3 • سكشن 1 (Value vs Reference)",
//     refEn: "Lec 3 • Sec 1 (Data Types)",
//     focusNoteAr:
//       "تركيز سكشن 1: فرّق بين Value Types (تُخزَّن في Stack مثل int, double, char, bool) و Reference Types (تُخزَّن في Heap مثل string, Arrays, Objects).",
//     focusNoteEn:
//       "CS 210 Sec 1 Focus: Distinguish Value Types (Stack: int, double, char, bool) from Reference Types (Heap: string, arrays, objects).",
//   },
//   "type-casting": { refAr: "محاضرة 3 • سكشن 1", refEn: "Lec 3 • Sec 1" },
//   "user-input": { refAr: "سكشن 1 (Console.ReadLine)", refEn: "Sec 1 (User Input)" },
//
//   operators: { refAr: "محاضرة Operators • سكشن 1", refEn: "Ch 03 Operators • Sec 1" },
//   "operators-assignment": { refAr: "محاضرة Operators", refEn: "Ch 03 Operators" },
//   "operators-comparison": { refAr: "محاضرة Operators • سكشن 1", refEn: "Ch 03 Relational" },
//   "operators-logical": { refAr: "محاضرة Operators", refEn: "Ch 03 Logical" },
//   "operators-precedence": { refAr: "محاضرة Operators", refEn: "Ch 03 Precedence" },
//
//   strings: { refAr: "محاضرة Strings", refEn: "Strings Lecture" },
//   "strings-concat": { refAr: "محاضرة Strings", refEn: "Strings Lecture" },
//   "strings-interpol": { refAr: "محاضرة Strings", refEn: "Strings Lecture" },
//   "strings-access": { refAr: "محاضرة Strings", refEn: "Strings Lecture" },
//   "strings-chars": { refAr: "محاضرة Strings", refEn: "Strings Lecture" },
//   "strings-methods": {
//     refAr: "محاضرة Strings",
//     refEn: "Strings Lecture",
//     extraFromBlockIndex: 17,
//     focusNoteAr:
//       "تركيز المحاضرة: السلاسل في C# غير قابلة للتعديل (Immutable) وأهم الدوال: Length و ToUpper() و ToLower() و Replace() و Trim().",
//     focusNoteEn:
//       "Lecture Focus: C# strings are immutable; focus on Length, ToUpper(), ToLower(), Replace(), and Trim().",
//   },
//
//   booleans: { refAr: "محاضرة Conditions", refEn: "Conditions Lecture" },
//   conditions: { refAr: "محاضرة Conditions", refEn: "Conditions Lecture" },
//   "conditions-else": { refAr: "محاضرة Conditions", refEn: "Conditions Lecture" },
//   "conditions-elseif": { refAr: "محاضرة Conditions", refEn: "Conditions Lecture" },
//   "conditions-shorthand": { refAr: "محاضرة Conditions", refEn: "Conditions Lecture" },
//   "conditions-nested": {
//     refAr: "محاضرة Conditions",
//     refEn: "Conditions Lecture",
//     extraFromBlockIndex: 20,
//   },
//   "conditions-logical": { refAr: "محاضرة Conditions", refEn: "Conditions Lecture" },
//   switch: { refAr: "محاضرة Conditions", refEn: "Conditions Lecture" },
//
//   "while-loop": { refAr: "محاضرة Loops • سكشن 2", refEn: "Loops Lecture • Sec 2" },
//   "for-loop": { refAr: "محاضرة Loops • سكشن 2", refEn: "Loops Lecture • Sec 2" },
//   "foreach-loop": { refAr: "محاضرة Loops • سكشن 2", refEn: "Loops Lecture • Sec 2" },
//   break: { refAr: "محاضرة Loops • سكشن 2", refEn: "Loops Lecture • Sec 2" },
//
//   arrays: {
//     refAr: "محاضرة Arrays • سكشن 2",
//     refEn: "Arrays Lecture • Sec 2",
//     extraFromBlockIndex: 21,
//   },
//   "arrays-loop": { refAr: "محاضرة Arrays • سكشن 2", refEn: "Arrays Lecture • Sec 2" },
//   "arrays-sort": {
//     refAr: "محاضرة Arrays",
//     refEn: "Arrays Lecture",
//     extraFromBlockIndex: 3, // Hides System.Linq section (outside CS 210!)
//   },
//   "arrays-multi": { refAr: "محاضرة Arrays (2D)", refEn: "Arrays Lecture (2D)" },
//
//   // ─── Unit 2: Methods (Methods Lecture & Section 3) ───
//   methods: { refAr: "محاضرة Methods • سكشن 3", refEn: "Methods Lecture • Sec 3" },
//   "method-parameters": { refAr: "محاضرة Methods • سكشن 3", refEn: "Methods Lecture • Sec 3" },
//   "method-parameters-return": { refAr: "محاضرة Methods • سكشن 3", refEn: "Methods Lecture • Sec 3" },
//   "method-parameters-ref": {
//     refAr: "محاضرة Methods (ref / out)",
//     refEn: "Methods Lecture (ref / out)",
//     extraFromBlockIndex: 22, // Hides int.TryParse extra deep-dive
//   },
//   "method-overloading": { refAr: "سكشن 3 (Overloading)", refEn: "Sec 3 (Overloading)" },
//   scope: {
//     refAr: "محاضرة Methods",
//     refEn: "Methods Lecture",
//     extraFromBlockIndex: 17,
//   },
//   recursion: {
//     refAr: "سكشن 3 (Recursion)",
//     refEn: "Sec 3 (Recursion)",
//     extraFromBlockIndex: 13,
//   },
//
//   // ─── Unit 3: Core OOP (Lectures 1, 4, 5, 6, 9, 10, 11 & Sections 4–8) ───
//   oop: {
//     refAr: "محاضرة 1 • سكشن 1 (مبادئ OOP)",
//     refEn: "Lec 1 • Sec 1 (OOP Pillars)",
//     focusNoteAr:
//       "المبادئ الأربعة الأساسية في منهج CS 210: Abstraction، Encapsulation، Inheritance، Polymorphism (مع مقدمة UML Diagrams في محاضرة 2).",
//     focusNoteEn:
//       "CS 210 Core Pillars: Abstraction, Encapsulation, Inheritance, and Polymorphism (plus UML Class Diagrams in Lecture 2).",
//   },
//   classes: {
//     refAr: "محاضرة 5-6 • سكشن Classes",
//     refEn: "Lec 5–6 • Classes Section",
//     focusNoteAr:
//       "تركيز السكشن: الـ Class هو قالب (Container) يضم Data Members (Attributes) و Methods (Behavior)، والـ Object هو نسخة فعلية (Instance) منه.",
//     focusNoteEn:
//       "Section Focus: A Class is a blueprint combining data members (fields) and methods; an Object is a concrete instance.",
//   },
//   "classes-multi": { refAr: "محاضرة 5-6 • سكشن Classes", refEn: "Lec 5–6 • Classes Section" },
//   "class-members": { refAr: "محاضرة 5-6 • سكشن Classes", refEn: "Lec 5–6 • Classes Section" },
//   constructors: {
//     refAr: "محاضرة Classes 2 • سكشن Classes",
//     refEn: "Classes 2 • Classes Section",
//     focusNoteAr:
//       "تركيز المحاضرة: الـ Constructor يحمل نفس اسم الـ Class بدون نوع إرجاع (Default / Parameterized)، والـ Destructor (~ClassName) يُستدعى عند تحرير الكائن.",
//     focusNoteEn:
//       "Lecture Focus: Constructors share the class name with no return type (default or parameterized); destructors (~ClassName) clean up resources.",
//   },
//   this: {
//     refAr: "محاضرة Classes 2",
//     refEn: "Classes 2 Lecture",
//     extraFromBlockIndex: 14, // Hides constructor chaining (: this())
//   },
//   "access-modifiers": {
//     refAr: "محاضرة 4 • سكشن Classes (Data Hiding)",
//     refEn: "Lec 4 • Classes Sec (Data Hiding)",
//     focusNoteAr:
//       "تركيز السكشن: اجعل المتغيرات private (إخفاء البيانات Data Hiding) والدوال public؛ أما الدوال الـ private فتُسمى Utility/Helper Methods ولا تُستدعى إلا داخل نفس الكلاس.",
//     focusNoteEn:
//       "Section Focus: Declare fields private (Data Hiding) and methods public; private helper methods are called Utility Methods.",
//   },
//   properties: {
//     refAr: "محاضرة 4 (Encapsulation & get/set)",
//     refEn: "Lec 4 (Encapsulation & Properties)",
//   },
//   static: {
//     refAr: "محاضرة Classes 2 • سكشن Classes",
//     refEn: "Classes 2 • Classes Section",
//     extraFromBlockIndex: 18, // Hides Static Classes extra block
//   },
//   inheritance: {
//     refAr: "محاضرة 9 • سكشن Inheritance",
//     refEn: "Lec 9 • Inheritance Section",
//     focusNoteAr:
//       "تركيز السكشن: الوراثة تمثل علاقة (is-a) بين Base Class و Derived Class (وراثة أحادية فقط في C#)، ولا تُورَّث الـ Constructors بل تُستدعى عبر base(...)، وأعضاء protected مرئية للكلاس المشتق.",
//     focusNoteEn:
//       "Section Focus: Inheritance models an 'is-a' relationship (single inheritance only in C#). Constructors are not inherited (call via base(...)); protected members are accessible in derived classes.",
//   },
//   polymorphism: {
//     refAr: "محاضرة 10-11 • سكشن 6 (Polymorphism)",
//     refEn: "Lec 10–11 • Sec 6 (Polymorphism)",
//     focusNoteAr:
//       "تركيز المحاضرات: نوعان — Static Polymorphism (Method Overloading) و Dynamic Polymorphism (virtual في الأب + override في الابن)، مع التمييز عن Method Hiding بكلمة new.",
//     focusNoteEn:
//       "Lecture Focus: Static Polymorphism (Overloading) vs Dynamic Polymorphism (virtual/override), distinct from Method Hiding using 'new'.",
//   },
//   abstract: {
//     refAr: "محاضرة 11 • سكشن 7 (Abstract)",
//     refEn: "Lec 11 • Sec 7 (Abstract)",
//     focusNoteAr:
//       "تركيز سكشن 7: الـ Abstract Class لا يمكن إنشاء Object منه مباشرة، وقد يجمع بين دوال مكتملة ودوال abstract بدون جسم يجب عمل override لها في الابن.",
//     focusNoteEn:
//       "Sec 7 Focus: An abstract class cannot be instantiated directly; it can mix concrete methods with bodyless abstract methods that derived classes must override.",
//   },
//   interface: {
//     refAr: "محاضرة 11 • سكشن 8 (Interface)",
//     refEn: "Lec 11 • Sec 8 (Interface)",
//     focusNoteAr:
//       "تركيز سكشن 8: الـ Interface عقد (Contract) بدون Fields ولا أجسام دوال (كل أعضائه public و abstract)، ويجب على الكلاس المُنفِّذ كتابة كل دواله، ولا يُسمح بتعريفه private/protected.",
//     focusNoteEn:
//       "Sec 8 Focus: An interface is a contract with no fields; implementing classes must define every member (or be declared abstract).",
//   },
//   "interface-multi": {
//     refAr: "محاضرة 11 • سكشن 8 (Multiple Interfaces)",
//     refEn: "Lec 11 • Sec 8 (Multiple Interfaces)",
//     focusNoteAr:
//       "C# لا تدعم الوراثة المتعددة من أكثر من Class، لكن الكلاس يمكنه تنفيذ أكثر من Interface بفاصلة (: IFirst, ISecond).",
//     focusNoteEn:
//       "C# does not support multiple class inheritance, but a class can implement multiple interfaces separated by commas.",
//   },
//
//   // ─── Unit 4: End of CS 2103 Syllabus (Lecture 12: Exception Handling & File I/O) ───
//   exceptions: {
//     refAr: "محاضرة 12 (Exception Handling)",
//     refEn: "Lec 12 (Exception Handling)",
//     focusNoteAr:
//       "تركيز محاضرة 12: التعامل مع أخطاء التشغيل باستخدام try و catch (بما فيها Multiple Catch Blocks) و finally و throw لمنع توقف البرنامج فجأة.",
//     focusNoteEn:
//       "Lec 12 Focus: Handle runtime errors cleanly using try, single/multiple catch blocks, finally, and throw.",
//   },
//   files: {
//     refAr: "محاضرة 12 — آخر درس بالمنهج (File I/O)",
//     refEn: "Lec 12 — End of CS 210 (File I/O)",
//     focusNoteAr:
//       "تركيز محاضرة 12 (نهاية منهج CS 210): التعامل مع الملفات عبر System.IO باستخدام StreamReader و StreamWriter و FileStream و File.Copy و File.Delete. (كما يشمل العملي Windows Forms GUI).",
//     focusNoteEn:
//       "Lec 12 Focus (End of CS 210): File I/O via System.IO (FileStream, StreamReader, StreamWriter, File.Copy, File.Delete). Practical labs also include Windows Forms GUI.",
//   },
// };
//
// export const CS210_LAST_SYLLABUS_LESSON_ID = "files";
//
// export const CS210_SYLLABUS_LESSON_IDS = Object.keys(CS210_SYLLABUS_MAP);
//
// export const CS210_SYLLABUS_TOTAL = CS210_SYLLABUS_LESSON_IDS.length; // 65 core lessons
//
// export function isLessonInCs210Syllabus(lessonId: string): boolean {
//   return Object.prototype.hasOwnProperty.call(CS210_SYLLABUS_MAP, lessonId);
// }
//
// export function getCs210LessonMeta(lesson: Pick<W3Lesson, "id" | "group">): Cs210LessonMeta {
//   const entry = CS210_SYLLABUS_MAP[lesson.id];
//   if (entry) {
//     return { inSyllabus: true, ...entry };
//   }
//
//   // Helpful Arabic categorization for out-of-syllabus enrichment lessons
//   let extraReasonAr = "موضوع إضافي للتوسّع والتدريب العملي — خارج منهج CS 210 المقرر.";
//   if (lesson.group === "C# Data Structures") {
//     extraReasonAr = "هياكل البيانات المتقدمة (List / Dictionary / Stack / Queue) — خارج منهج CS 210.";
//   } else if (lesson.group === "C# Advanced") {
//     extraReasonAr = "مواضيع C# المتقدمة (LINQ / Lambda / Generics / Nullable / Date) — خارج منهج CS 210.";
//   } else if (lesson.group === "C# How To") {
//     extraReasonAr = "مسائل برمجية وتدريبات إضافية لتقوية مهاراتك — خارج المنهج الأساسي.";
//   } else if (lesson.group === "C# Problem Solving") {
//     extraReasonAr = "مهارات حل المشكلات — محتوى إثرائي إضافي خارج المنهج.";
//   } else if (lesson.id.startsWith("challenges-") || lesson.id.endsWith("-reallife")) {
//     extraReasonAr = "تحدي / مثال تطبيقي إضافي اختياري — للتدريب خارج حدود المحاضرات الأساسية.";
//   } else if (lesson.id === "enums" || lesson.id === "structs") {
//     extraReasonAr = "نوع بيانات إضافي في C# غير مقرر كوحدة مستقلة في محاضرات CS 210.";
//   }
//
//   return {
//     inSyllabus: false,
//     extraReasonAr,
//   };
// }
//
// /**
//  * Returns the canonical CS 210 syllabus group label for an in-syllabus lesson so
//  * Lecture 12's `files` sits cleanly right after `exceptions` at the exact end of CS 210!
//  */
// export function getCs210SyllabusUnit(lesson: Pick<W3Lesson, "id" | "group" | "groupAr">): {
//   group: string;
//   groupAr: string;
// } {
//   if (lesson.id === "exceptions" || lesson.id === "files") {
//     return {
//       group: "CS 210 — Lec 12",
//       groupAr: "معالجة الأخطاء والملفات (محاضرة 12)",
//     };
//   }
//   return { group: lesson.group, groupAr: lesson.groupAr };
// }
//