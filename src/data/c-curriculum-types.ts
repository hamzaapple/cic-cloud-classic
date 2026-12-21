// /**
//  * Types, lazy loaders, progress helpers, and CS 101 Final Exam
//  * for the Year 1 Interactive C Programming Academy (Intro to Computer Science — Sections 5 to 11).
//  */
//
// import type {
//   W3Lesson,
//   W3ExerciseTopic,
//   ArabicLessonsMap,
//   ArabicExercisesMap,
// } from "@/data/csharp-w3-types";
//
// export interface CBundle {
//   lessons: W3Lesson[];
//   exercises: W3ExerciseTopic[];
//   demos: Record<string, string>;
// }
//
// const C_DATA_VERSION = "3";
//
// let cachedCBundlePromise: Promise<CBundle> | null = null;
// let cachedCArabicLessonsPromise: Promise<ArabicLessonsMap> | null = null;
// let cachedCArabicExercisesPromise: Promise<ArabicExercisesMap> | null = null;
//
// export function loadCBundle(): Promise<CBundle> {
//   if (!cachedCBundlePromise) {
//     cachedCBundlePromise = Promise.all([
//       fetch(`/data/c/c-lessons.json?v=${C_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load C lessons (${r.status})`);
//         return r.json() as Promise<W3Lesson[]>;
//       }),
//       fetch(`/data/c/c-exercises.json?v=${C_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load C exercises (${r.status})`);
//         return r.json() as Promise<W3ExerciseTopic[]>;
//       }),
//       fetch(`/data/c/c-demos.json?v=${C_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load C demos (${r.status})`);
//         return r.json() as Promise<Record<string, string>>;
//       }),
//     ])
//       .then(([lessons, exercises, demos]) => ({ lessons, exercises, demos }))
//       .catch((err) => {
//         cachedCBundlePromise = null;
//         throw err;
//       });
//   }
//   return cachedCBundlePromise;
// }
//
// export function loadCArabicLessons(): Promise<ArabicLessonsMap> {
//   if (!cachedCArabicLessonsPromise) {
//     cachedCArabicLessonsPromise = fetch(`/data/c/c-lessons-ar.json?v=${C_DATA_VERSION}`)
//       .then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Arabic C lessons (${r.status})`);
//         return r.json() as Promise<ArabicLessonsMap>;
//       })
//       .catch((err) => {
//         cachedCArabicLessonsPromise = null;
//         throw err;
//       });
//   }
//   return cachedCArabicLessonsPromise;
// }
//
// export function loadCArabicExercises(): Promise<ArabicExercisesMap> {
//   if (!cachedCArabicExercisesPromise) {
//     cachedCArabicExercisesPromise = fetch(`/data/c/c-exercises-ar.json?v=${C_DATA_VERSION}`)
//       .then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Arabic C exercises (${r.status})`);
//         return r.json() as Promise<ArabicExercisesMap>;
//       })
//       .catch((err) => {
//         cachedCArabicExercisesPromise = null;
//         throw err;
//       });
//   }
//   return cachedCArabicExercisesPromise;
// }
//
// export const C_LESSONS_PROGRESS_KEY = "cic_c_completed_lessons_v1";
// export const C_EXERCISES_PROGRESS_KEY = "cic_c_completed_ex_v1";
// export const C_TOTAL_LESSONS_COUNT = 55;
//
// export function loadCCompletedIds(): string[] {
//   try {
//     const raw = localStorage.getItem(C_LESSONS_PROGRESS_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export function saveCCompletedIds(ids: string[]): void {
//   try {
//     localStorage.setItem(C_LESSONS_PROGRESS_KEY, JSON.stringify(Array.from(new Set(ids))));
//   } catch {}
// }
//
// export function loadCCompletedExerciseKeys(): string[] {
//   try {
//     const raw = localStorage.getItem(C_EXERCISES_PROGRESS_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export function saveCCompletedExerciseKeys(keys: string[]): void {
//   try {
//     localStorage.setItem(C_EXERCISES_PROGRESS_KEY, JSON.stringify(Array.from(new Set(keys))));
//   } catch {}
// }
//
// export interface CFinalQuizQuestion {
//   id: number;
//   topic: string;
//   question: string;
//   options: string[];
//   correctIndex: number;
//   explanation: string;
// }
//
// /** 20-Question CS 101 Final C Exam aligned directly with Intro to CS Sections 5–11 */
// export const C_FINAL_QUIZ: CFinalQuizQuestion[] = [
//   {
//     id: 1,
//     topic: "Sec 5 — Headers",
//     question: "أي مكتبة قياسية في لغة C يجب تضمينها لاستخدام دالتي printf() و scanf()؟",
//     options: ["#include <math.h>", "#include <stdio.h>", "#include <stdbool.h>", "#include <string.h>"],
//     correctIndex: 1,
//     explanation: "المكتبة <stdio.h> اختصار لـ Standard Input/Output وتحتوي على printf() و scanf().",
//   },
//   {
//     id: 2,
//     topic: "Sec 5 — Escape Sequences",
//     question: "ما وظيفة الرمز الخاص \\t داخل جملة printf()؟",
//     options: ["ينزل سطر جديد", "يُنشئ مسافة جدولية أفقية (Tab)", "يُصدر صوت تنبيه", "يطبع علامة Backslash"],
//     correctIndex: 1,
//     explanation: "\\t يضيف مسافة أفقية (Tab)، بينما \\n ينزل سطر جديد و \\a يصدر تنبيه (Alert).",
//   },
//   {
//     id: 3,
//     topic: "Sec 5 — Comments",
//     question: "كيف تكتب تعليقاً يمتد على أكثر من سطر (Multi-line Comment) في لغة C؟",
//     options: ["// comment //", "/* comment */", "# comment #", "-- comment --"],
//     correctIndex: 1,
//     explanation: "التعليق متعدد الأسطر يبدأ بـ /* وينتهي بـ */، بينما // لسطر واحد فقط.",
//   },
//   {
//     id: 4,
//     topic: "Sec 6 — Variables",
//     question: "أي من أسماء المتغيرات التالية غير صحيح (Invalid) في لغة C؟",
//     options: ["_studentAge", "total_sum2", "2ndNumber", "myScore"],
//     correctIndex: 2,
//     explanation: "اسم المتغير في لغة C يجب أن يبدأ بحرف أو شرطة سفلية (_) ولا يجوز أن يبدأ برقم.",
//   },
//   {
//     id: 5,
//     topic: "Sec 6 — Declaration vs Init",
//     question: "ما الفرق بين int x; و int x = 10; في لغة C؟",
//     options: [
//       "الأولى تعريف وحجز مكان في الذاكرة فقط (Declaration)، والثانية تعريف مع إعطاء قيمة مبدئية (Initialization)",
//       "الأولى خطأ برمجي لأن المتغير يجب أن يأخذ قيمة دائماً",
//       "لا يوجد أي فرق بينهما",
//       "الثانية تجعل x ثابتاً لا يمكن تعديله",
//     ],
//     correctIndex: 0,
//     explanation: "الـ Declaration (int x;) يحجز المساحة فقط، والـ Initialization (int x = 10;) يعطي المتغير قيمته الأولى.",
//   },
//   {
//     id: 6,
//     topic: "Sec 6 — Data Types",
//     question: "ما هو محدّد التنسيق (Format Specifier) الصحيح لقراءة وطباعة متغير من نوع double في C؟",
//     options: ["%d", "%c", "%lf", "%s"],
//     correctIndex: 2,
//     explanation: "نستخدم %lf لنوع double (8 بايت)، و%f لـ float، و%d لـ int، و%c لـ char.",
//   },
//   {
//     id: 7,
//     topic: "Sec 6 — Booleans",
//     question: "لاستخدام النوع bool والقيم true و false في لغة C، أي ملف ترويسة (Header) يجب تضمينه؟",
//     options: ["<stdlib.h>", "<stdbool.h>", "<bool.h>", "<ctype.h>"],
//     correctIndex: 1,
//     explanation: "نوع bool معرّف داخل المكتبة القياسية <stdbool.h> ويمثل 0 (false) و 1 (true).",
//   },
//   {
//     id: 8,
//     topic: "Sec 6 — User Input",
//     question: "ما وظيفة علامة & في الأمر scanf(\"%d\", &num);؟",
//     options: [
//       "تضاعف قيمة المتغير",
//       "تمرّر عنوان المتغير في الذاكرة (Memory Address) لكي تخزّن scanf القيمة بداخله",
//       "تحوّل النص إلى رقم",
//       "تستخدم للمقارنة المنطقية فقط",
//     ],
//     correctIndex: 1,
//     explanation: "العامل & هو Reference Operator ويعطي scanf عنوان المتغير في الذاكرة لتكتب الإدخال فيه مباشرة.",
//   },
//   {
//     id: 9,
//     topic: "Sec 6 — Precision",
//     question: "ماذا يطبع الأمر printf(\"%.2f\", 3.14159);؟",
//     options: ["3.14159", "3.14", "3.1", "3"],
//     correctIndex: 1,
//     explanation: "%.2f يحدد الطباعة برقمين عشريين فقط بعد الفاصلة فتصبح 3.14.",
//   },
//   {
//     id: 10,
//     topic: "Sec 7 — Arithmetic",
//     question: "ما ناتج التعبير 17 % 5 في لغة C؟",
//     options: ["3", "2", "3.4", "0"],
//     correctIndex: 1,
//     explanation: "عامل باقي القسمة % يعيد الباقي الصحيح: 17 = (5 × 3) + 2، إذن الباقي هو 2.",
//   },
//   {
//     id: 11,
//     topic: "Sec 7 — Unary Operators",
//     question: "إذا كان int a = 5; فما قيمة b بعد تنفيذ int b = ++a;؟",
//     options: ["a = 5, b = 5", "a = 6, b = 5", "a = 6, b = 6", "a = 5, b = 6"],
//     correctIndex: 2,
//     explanation: "في الزيادة القبلية (++a) يتم زيادة a أولاً لتصبح 6 ثم تُسند القيمة الجديدة إلى b.",
//   },
//   {
//     id: 12,
//     topic: "Sec 7 — Relational",
//     question: "في لغة C، ماذا يُرجع تعبير المقارنة (10 > 3) عند طباعته بـ %d؟",
//     options: ["true", "1", "10", "0"],
//     correctIndex: 1,
//     explanation: "في لغة C تعبيرات المقارنة تُرجع 1 للـ True و 0 للـ False.",
//   },
//   {
//     id: 13,
//     topic: "Sec 7 — Logical Operators",
//     question: "متى يُرجع العامل المنطقي && (AND) القيمة 1 (True)؟",
//     options: [
//       "إذا كان أحد الشرطين فقط صحيحاً",
//       "إذا كان كلا الشرطين صحيحين معاً",
//       "إذا كان كلا الشرطين خاطئين",
//       "يعكس قيمة الشرط",
//     ],
//     correctIndex: 1,
//     explanation: "العامل && يشترط تحقق جميع الشروط المرتبطة به معاً ليُرجع 1 (True).",
//   },
//   {
//     id: 14,
//     topic: "Sec 7 — Comma Operator",
//     question: "ما قيمة x بعد تنفيذ x = (a = 4, b = 6, a + b);؟",
//     options: ["4", "6", "10", "خطأ برمجي"],
//     correctIndex: 2,
//     explanation: "عامل الفاصلة (,) ينفذ التعبيرات من اليسار لليمين ويُرجع قيمة آخر تعبير وهو a + b = 10.",
//   },
//   {
//     id: 15,
//     topic: "Sec 8 — Switch Rules",
//     question: "لماذا لا يمكن استخدام النصوص (Strings) مباشرة داخل جملة switch في لغة C؟",
//     options: [
//       "لأن switch تدعم الأرقام العشرية فقط",
//       "لأن النص في C هو مصفوفة حروف و switch تعمل مع الأعداد الصحيحة (int) والحروف (char) فقط",
//       "لأن C لا تحتوي على نصوص أصلاً",
//       "يمكن استخدامها بشرط تضمين <stdio.h>",
//     ],
//     correctIndex: 1,
//     explanation: "كما في سكشن 10: switch في C تقبل int أو char فقط؛ ومع النصوص نقارن أول حرف مثل 'R' أو 'Y' أو 'G'.",
//   },
//   {
//     id: 16,
//     topic: "Sec 8 — Division Guard",
//     question: "لماذا نتحقق من الشرط if (b != 0) قبل تنفيذ a / b في برنامج الآلة الحاسبة؟",
//     options: [
//       "لتسريع البرنامج",
//       "لمنع خطأ القسمة على صفر (Division by Zero Error)",
//       "لأن القسمة تعمل مع الأعداد الموجبة فقط",
//       "لتحويل الناتج لرقم صحيح",
//     ],
//     correctIndex: 1,
//     explanation: "القسمة على صفر تسبب خطأ تشغيل (Runtime Error)، لذلك نضع شرطاً للحماية منها.",
//   },
//   {
//     id: 17,
//     topic: "Sec 9 — while vs do-while",
//     question: "ما الفرق الجوهري بين حلقة while وحلقة do...while؟",
//     options: [
//       "while أسرع دائماً",
//       "do...while تنفذ الكود مرة واحدة على الأقل حتى لو كان الشرط خاطئاً من البداية",
//       "while لا تحتاج لتحديث العداد",
//       "do...while تعمل مع الأرقام الصحيحة فقط",
//     ],
//     correctIndex: 1,
//     explanation: "في do...while يُنفَّذ جسم الحلقة أولاً ثم يُفحص الشرط في النهاية، لذا تضمن تنفيذ مرة واحدة على الأقل.",
//   },
//   {
//     id: 18,
//     topic: "Sec 9 — Loop Mistakes",
//     question: "ماذا يحدث إذا نسيت كتابة i++ داخل حلقة while (i <= 5)؟",
//     options: [
//       "تتوقف الحلقة بعد 5 مرات تلقائياً",
//       "تحدث حلقة لا نهائية (Infinite Loop)",
//       "لا يعمل الكود أبداً",
//       "يطبع 0 ثم يخرج",
//     ],
//     correctIndex: 1,
//     explanation: "عدم تحديث متغير العداد يجعل الشرط صحيحاً للأبد مما يسبب Infinite Loop.",
//   },
//   {
//     id: 19,
//     topic: "Sec 11 — Swap",
//     question: "عند تبديل قيمتي متغيرين num1 و num2 باستخدام متغير مساعد temp، ما الترتيب الصحيح؟",
//     options: [
//       "num1 = num2; num2 = num1;",
//       "temp = num1; num1 = num2; num2 = temp;",
//       "num1 = temp; num2 = num1; temp = num2;",
//       "temp = num1 + num2; num1 = temp;",
//     ],
//     correctIndex: 1,
//     explanation: "نحفظ num1 مؤقتاً في temp حتى لا تضيع قيمتها، ثم ننقل num2 إلى num1، ثم نعيد temp إلى num2.",
//   },
//   {
//     id: 20,
//     topic: "Sec 11 — Nested Loops",
//     question: "في برنامج طباعة مثلث النجوم (*) باستخدام حلقتين متداخلتين (i للصفوف من 1 إلى 4، و j من 1 إلى i)، كم نجمة تُطبع في الصف الثالث؟",
//     options: ["1", "2", "3", "4"],
//     correctIndex: 2,
//     explanation: "الحلقة الداخلية تطبع نجمة واحدة لكل قيمة لـ j من 1 إلى i، فعند الصف الثالث (i = 3) تطبع 3 نجوم (* * *).",
//   },
// ];
//