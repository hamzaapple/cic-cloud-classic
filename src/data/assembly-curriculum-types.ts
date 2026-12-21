// /**
//  * Types, lazy loaders, progress helpers, and 15-Question CS 220 Final Exam
//  * for the Year 2 Interactive Computer Organization & 8086 Assembly Path (Sections 1–10).
//  */
//
// import type {
//   W3Lesson,
//   W3ExerciseTopic,
//   ArabicLessonsMap,
//   ArabicExercisesMap,
// } from "@/data/csharp-w3-types";
//
// export interface AsmBundle {
//   lessons: W3Lesson[];
//   exercises: W3ExerciseTopic[];
//   demos: Record<string, string>;
// }
//
// const ASM_DATA_VERSION = "2";
//
// let cachedAsmBundlePromise: Promise<AsmBundle> | null = null;
// let cachedAsmArabicLessonsPromise: Promise<ArabicLessonsMap> | null = null;
// let cachedAsmArabicExercisesPromise: Promise<ArabicExercisesMap> | null = null;
//
// export function loadAsmBundle(): Promise<AsmBundle> {
//   if (!cachedAsmBundlePromise) {
//     cachedAsmBundlePromise = Promise.all([
//       fetch(`/data/assembly/asm-lessons.json?v=${ASM_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Assembly lessons (${r.status})`);
//         return r.json() as Promise<W3Lesson[]>;
//       }),
//       fetch(`/data/assembly/asm-exercises.json?v=${ASM_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Assembly exercises (${r.status})`);
//         return r.json() as Promise<W3ExerciseTopic[]>;
//       }),
//       fetch(`/data/assembly/asm-demos.json?v=${ASM_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Assembly demos (${r.status})`);
//         return r.json() as Promise<Record<string, string>>;
//       }),
//     ])
//       .then(([lessons, exercises, demos]) => ({ lessons, exercises, demos }))
//       .catch((err) => {
//         cachedAsmBundlePromise = null;
//         throw err;
//       });
//   }
//   return cachedAsmBundlePromise;
// }
//
// export function loadAsmArabicLessons(): Promise<ArabicLessonsMap> {
//   if (!cachedAsmArabicLessonsPromise) {
//     cachedAsmArabicLessonsPromise = fetch(`/data/assembly/asm-lessons-ar.json?v=${ASM_DATA_VERSION}`)
//       .then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Arabic Assembly lessons (${r.status})`);
//         return r.json() as Promise<ArabicLessonsMap>;
//       })
//       .catch((err) => {
//         cachedAsmArabicLessonsPromise = null;
//         throw err;
//       });
//   }
//   return cachedAsmArabicLessonsPromise;
// }
//
// export function loadAsmArabicExercises(): Promise<ArabicExercisesMap> {
//   if (!cachedAsmArabicExercisesPromise) {
//     cachedAsmArabicExercisesPromise = fetch(`/data/assembly/asm-exercises-ar.json?v=${ASM_DATA_VERSION}`)
//       .then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Arabic Assembly exercises (${r.status})`);
//         return r.json() as Promise<ArabicExercisesMap>;
//       })
//       .catch((err) => {
//         cachedAsmArabicExercisesPromise = null;
//         throw err;
//       });
//   }
//   return cachedAsmArabicExercisesPromise;
// }
//
// export const ASM_LESSONS_PROGRESS_KEY = "cic_asm_completed_lessons_v1";
// export const ASM_EXERCISES_PROGRESS_KEY = "cic_asm_completed_ex_v1";
// export const ASM_TOTAL_LESSONS_COUNT = 24;
//
// export function loadAsmCompletedIds(): string[] {
//   try {
//     const raw = localStorage.getItem(ASM_LESSONS_PROGRESS_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export function saveAsmCompletedIds(ids: string[]): void {
//   try {
//     localStorage.setItem(ASM_LESSONS_PROGRESS_KEY, JSON.stringify(Array.from(new Set(ids))));
//   } catch {}
// }
//
// export function loadAsmCompletedExerciseKeys(): string[] {
//   try {
//     const raw = localStorage.getItem(ASM_EXERCISES_PROGRESS_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export function saveAsmCompletedExerciseKeys(keys: string[]): void {
//   try {
//     localStorage.setItem(ASM_EXERCISES_PROGRESS_KEY, JSON.stringify(Array.from(new Set(keys))));
//   } catch {}
// }
//
// export interface AsmFinalQuizQuestion {
//   id: number;
//   question: string;
//   code?: string;
//   options: string[];
//   correctIndex: number;
//   explanation: string;
// }
//
// /** 15-Question CS 220 Comprehensive Exam covering Sections 1 to 10 */
// export const ASM_FINAL_QUIZ: AsmFinalQuizQuestion[] = [
//   {
//     id: 1,
//     question: "ما الفرق الرئيسي بين Computer Architecture و Computer Organization؟",
//     options: [
//       "Architecture هي الخصائص الظاهرة للمبرمج (مثل Instruction Set)، أما Organization فهي التنفيذ الهاردويري وتوصيل الوحدات",
//       "Organization هي الظاهرة للمبرمج و Architecture غير ظاهرة",
//       "كلاهما نفس المعنى تماماً",
//       "Architecture تخص الـ HDD فقط",
//     ],
//     correctIndex: 0,
//     explanation: "المعمارية (Architecture) تجيب على «ماذا يفعل البرنامج؟» وهي ظاهرة للمبرمج، أما التنظيم (Organization) فـ «كيف يتنفذ هاردوير؟».",
//   },
//   {
//     id: 2,
//     question: "ما الترتيب الصحيح لمراحل الـ Pipelining الخمس؟",
//     options: [
//       "Fetch → Decode → Execute → Memory Access → Write Back",
//       "Decode → Fetch → Execute → Write Back → Memory Access",
//       "Fetch → Execute → Memory Access → Decode → Write Back",
//       "Write Back → Memory Access → Execute → Decode → Fetch",
//     ],
//     correctIndex: 0,
//     explanation: "تنفيذ الأمر يمر بالترتيب: Fetch ثم Decode ثم Execute ثم Memory Access ثم Write Back.",
//   },
//   {
//     id: 3,
//     question: "كم عدد أعلام الحالة (Status Flags) وعدد أعلام التحكم (Control Flags) في Flag Register لمعالج 8086؟",
//     options: [
//       "6 أعلام حالة (CF, AF, OF, ZF, PF, SF) و 3 أعلام تحكم (TF, DF, IF)",
//       "3 أعلام حالة و 6 أعلام تحكم",
//       "4 أعلام حالة و 4 أعلام تحكم",
//       "9 أعلام حالة و 0 أعلام تحكم",
//     ],
//     correctIndex: 0,
//     explanation: "سجل الأعلام يحتوي 9 أعلام نشطة: 6 أعلام ALU (حالة) و 3 أعلام Non-ALU (تحكم).",
//   },
//   {
//     id: 4,
//     question: "أي سطرين يُستخدمان لإنهاء برنامج 8086 بشكل صحيح عبر DOS؟",
//     options: [
//       "mov ah, 4ch  /  int 21h",
//       "mov al, 4ch  /  int 25h",
//       "mov ax, 4ch  /  int 20h",
//       "mov bh, 4ch  /  int 21h",
//     ],
//     correctIndex: 0,
//     explanation: "خدمة إنهاء DOS رقم 4Ch تُوضع في AH ثم نستدعي المقاطعة int 21h.",
//   },
//   {
//     id: 5,
//     question: "ما قيمة AX النهائية بعد تنفيذ الكود التالي (سكشن 3)؟",
//     code: "mov ax, 00000001b\nmov bx, 00000101b\nand ax, bx\nor  ax, bx\nxor ax, bx",
//     options: ["0000h", "0005h", "0001h", "FFFFh"],
//     correctIndex: 0,
//     explanation: "بعد OR تصبح AX = 00000101b (= BX)، وعند تنفيذ XOR AX, BX يعطي صفراً (0000h).",
//   },
//   {
//     id: 6,
//     question: "ما القيم النهائية في DX و AX بعد ضرب 16-بت في المثال التالي (سكشن 4)؟",
//     code: "mov ax, 500h\nmov bx, 100h\nmul bx",
//     options: [
//       "DX = 0005h, AX = 0000h",
//       "DX = 0000h, AX = 0600h",
//       "DX = 0050h, AX = 0000h",
//       "DX = 0500h, AX = 0100h",
//     ],
//     correctIndex: 0,
//     explanation: "500h × 100h = 50000h، فيأخذ DX الكلمة العليا (0005h) ويأخذ AX الكلمة الدنيا (0000h).",
//   },
//   {
//     id: 7,
//     question: "في القسمة على 8-بت (`div bl`) مع `AX = 0080h` و `BL = 2`، ما قيم AL و AH؟",
//     options: [
//       "AL = 40h (خارج القسمة), AH = 00h (الباقي)",
//       "AH = 40h (خارج القسمة), AL = 00h (الباقي)",
//       "AX = 0040h, DX = 0000h",
//       "AL = 80h, AH = 02h",
//     ],
//     correctIndex: 0,
//     explanation: "في القسمة على 8-بت يُحفظ خارج القسمة في AL والباقي في AH.",
//   },
//   {
//     id: 8,
//     question: "عند مقارنة `var1 = 7Fh` مع `var2 = 80h` باستخدام `CMP AL, BL` ثم `JG larger` (Signed)، أيهما يُعتبر الأكبر (high)؟",
//     options: [
//       "7Fh (+127) أكبر من 80h (-128) → high = 7Fh",
//       "80h (128) أكبر من 7Fh (127) → high = 80h",
//       "متساويان (ZF = 1)",
//       "يحدث خطأ Division Overflow",
//     ],
//     correctIndex: 0,
//     explanation: "أمر JG خاص بالأرقام الموقّعة (Signed)، حيث 7Fh = +127 و 80h = -128 في نظام 8-بت.",
//   },
//   {
//     id: 9,
//     question: "ما القيم النهائية لـ AX و BX بعد تتبع القفزات التالية (سكشن 5)؟",
//     code: "MOV AX, 5\nMOV BX, 2\nJMP S1\nBack: INC AX\nJMP S2\nS1: SUB AX, BX\nJMP Back\nS2: DEC BX",
//     options: [
//       "AX = 0004h, BX = 0001h",
//       "AX = 0003h, BX = 0002h",
//       "AX = 0006h, BX = 0001h",
//       "AX = 0005h, BX = 0001h",
//     ],
//     correctIndex: 0,
//     explanation: "S1 تطرح 5-2=3 ← Back تزيد AX لـ 4 ← S2 تنقص BX لـ 1.",
//   },
//   {
//     id: 10,
//     question: "ما القيم النهائية لـ AL و BL بعد انتهاء الحلقة التالية (سكشن 6)؟",
//     code: "mov al, 4h\nmov bl, 8h\nmov cx, 3\nL1:\nadd al, 2h\ninc bl\nloop L1",
//     options: [
//       "AL = 0Ah, BL = 0Bh",
//       "AL = 08h, BL = 0Ah",
//       "AL = 0Ch, BL = 0Bh",
//       "AL = 06h, BL = 09h",
//     ],
//     correctIndex: 0,
//     explanation: "تتكرر الحلقة 3 مرات: AL تزيد 3×2h لتصبح 0Ah، و BL تزيد 3 مرات لتصبح 0Bh.",
//   },
//   {
//     id: 11,
//     question: "ما قيمة AX بالنظام السداسي عشري بعد حساب مضروب 5! باستخدام LOOP؟",
//     options: ["0078h (120 decimal)", "0051h (81 decimal)", "0037h (55 decimal)", "0120h"],
//     correctIndex: 0,
//     explanation: "5! = 120 عشري = 7×16 + 8 = 0078h.",
//   },
//   {
//     id: 12,
//     question: "في مصفوفة `arr dw 2, 4, 3, 5, 1, 6, 7` (سكشن 7)، بكم نزيد الفهرس `SI` للانتقال للعنصر التالي؟",
//     options: ["add si, 2 (لأن DW = 2 بايت)", "inc si (1 بايت)", "add si, 4 (4 بايت)", "add si, 8 (8 بايت)"],
//     correctIndex: 0,
//     explanation: "مع DB نزيد SI بـ 1، ومع DW نزيد SI بـ 2 لأن كل عنصر يشغل بايتين في الذاكرة.",
//   },
//   {
//     id: 13,
//     question: "كاش Direct-Mapped حجمه 64 KB وحجم البلوك 32 bytes وطول العنوان 32 bits (مسألة 5 سكشن 9). ما تقسيم (Tag | Line | Offset)؟",
//     options: [
//       "Tag = 16 bits | Line = 11 bits | Offset = 5 bits",
//       "Tag = 11 bits | Line = 16 bits | Offset = 5 bits",
//       "Tag = 16 bits | Line = 5 bits | Offset = 11 bits",
//       "Tag = 22 bits | Line = 5 bits | Offset = 5 bits",
//     ],
//     correctIndex: 0,
//     explanation: "32 = 2^5 (Offset = 5)، و 64KB = 2^16 = 2^(r+w) إذن Line = 16-5 = 11، والباقي Tag = 32-11-5 = 16 بت.",
//   },
//   {
//     id: 14,
//     question: "في الـ 2-Way Set-Associative Cache بحجم 8 KB وحجم خط 16 bytes وذاكرة رئيسية 64 MB (مسألة 4 سكشن 9)، ما عدد بتّات الـ Set (d)؟",
//     options: ["8 bits (256 sets)", "9 bits (512 sets)", "4 bits (16 sets)", "14 bits"],
//     correctIndex: 0,
//     explanation: "عدد الخطوط = 8192/16 = 512 خط. ولأنه 2-Way يصبح عدد المجموعات 512/2 = 256 = 2^8 إذن d = 8 بت.",
//   },
//   {
//     id: 15,
//     question: "برنامج يتكون من 50% R-type (4 cycles)، 10% Load (5)، 20% Store (4)، 18% Branch (3)، 2% Jump (3) (مثال 1 سكشن 10). ما قيمة CPI؟",
//     options: ["3.90", "4.00", "3.50", "1.55"],
//     correctIndex: 0,
//     explanation: "CPI = (50×4 + 10×5 + 20×4 + 18×3 + 2×3) / 100 = (200 + 50 + 80 + 54 + 6) / 100 = 390 / 100 = 3.90.",
//   },
// ];
//