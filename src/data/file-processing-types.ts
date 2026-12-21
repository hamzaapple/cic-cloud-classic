// /**
//  * Types, lazy JSON loaders, localStorage progress helpers, and 15-question Final Exam
//  * for Year 2 File Processing (CS 221 / CS 211 — Labs 1 to 8 + Course Project).
//  */
//
// import type {
//   W3Lesson,
//   W3ExerciseTopic,
//   ArabicLessonsMap,
//   ArabicExercisesMap,
// } from "./csharp-w3-types";
// import { FP_PROGRESS_STORAGE_KEY } from "@/lib/csharp-progress";
//
// export interface FpBundle {
//   lessons: W3Lesson[];
//   exercises: W3ExerciseTopic[];
//   demos: Record<string, string>;
// }
//
// export interface FpFinalQuizQuestion {
//   id: number;
//   topic: string;
//   question: string;
//   options: string[];
//   correctIndex: number;
//   explanation: string;
// }
//
// const FP_EXERCISES_STORAGE_KEY = "cic_fp_completed_exercises_v1";
// const FP_DATA_VERSION = "2";
//
// let cachedBundlePromise: Promise<FpBundle> | null = null;
// let cachedArLessonsPromise: Promise<ArabicLessonsMap> | null = null;
// let cachedArExercisesPromise: Promise<ArabicExercisesMap> | null = null;
//
// export function loadFpBundle(): Promise<FpBundle> {
//   if (!cachedBundlePromise) {
//     cachedBundlePromise = Promise.all([
//       fetch(`/data/file-processing/fp-lessons.json?v=${FP_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load File Processing lessons (${r.status})`);
//         return r.json() as Promise<W3Lesson[]>;
//       }),
//       fetch(`/data/file-processing/fp-exercises.json?v=${FP_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load File Processing exercises (${r.status})`);
//         return r.json() as Promise<W3ExerciseTopic[]>;
//       }),
//       fetch(`/data/file-processing/fp-demos.json?v=${FP_DATA_VERSION}`).then((r) => {
//         if (!r.ok) throw new Error(`Failed to load File Processing demos (${r.status})`);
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
// export function loadFpArabicLessons(): Promise<ArabicLessonsMap> {
//   if (!cachedArLessonsPromise) {
//     cachedArLessonsPromise = fetch(`/data/file-processing/fp-lessons-ar.json?v=${FP_DATA_VERSION}`)
//       .then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Arabic File Processing lessons (${r.status})`);
//         return r.json() as Promise<ArabicLessonsMap>;
//       })
//       .catch((err) => {
//         cachedArLessonsPromise = null;
//         throw err;
//       });
//   }
//   return cachedArLessonsPromise;
// }
//
// export function loadFpArabicExercises(): Promise<ArabicExercisesMap> {
//   if (!cachedArExercisesPromise) {
//     cachedArExercisesPromise = fetch(`/data/file-processing/fp-exercises-ar.json?v=${FP_DATA_VERSION}`)
//       .then((r) => {
//         if (!r.ok) throw new Error(`Failed to load Arabic File Processing exercises (${r.status})`);
//         return r.json() as Promise<ArabicExercisesMap>;
//       })
//       .catch((err) => {
//         cachedArExercisesPromise = null;
//         throw err;
//       });
//   }
//   return cachedArExercisesPromise;
// }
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
// export function saveFpCompletedIds(ids: string[]): void {
//   try {
//     localStorage.setItem(FP_PROGRESS_STORAGE_KEY, JSON.stringify(ids));
//   } catch {}
// }
//
// export function loadFpCompletedExerciseKeys(): string[] {
//   try {
//     const raw = localStorage.getItem(FP_EXERCISES_STORAGE_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
//   } catch {
//     return [];
//   }
// }
//
// export function saveFpCompletedExerciseKeys(keys: string[]): void {
//   try {
//     localStorage.setItem(FP_EXERCISES_STORAGE_KEY, JSON.stringify(keys));
//   } catch {}
// }
//
// export const FP_FINAL_QUIZ: FpFinalQuizQuestion[] = [
//   {
//     id: 1,
//     topic: "Lab 1 • Foundations",
//     question: "ما الفرق الدقيق بين File Processing و File Organization؟",
//     options: [
//       "File Processing يركز على العمليات (قراءة/كتابة/تحديث/حذف)، أما File Organization فيركز على ترتيب وهيكل البيانات داخل الملف",
//       "File Processing خاص بالملفات النصية و File Organization للثنائية فقط",
//       "لا يوجد فرق بينهما في علوم الحاسب",
//       "File Organization يعمل في RAM فقط",
//     ],
//     correctIndex: 0,
//     explanation: "Processing = What do we do with the file? | Organization = How is data arranged inside the file?",
//   },
//   {
//     id: 2,
//     topic: "Lab 1–2 • WinForms",
//     question: "أي أداة في Windows Forms تفتح نافذة حاجزة (Modal) توقف التفاعل مع البرنامج حتى يغلقها المستخدم؟",
//     options: ["MessageBox", "Label", "TextBox", "RadioButton"],
//     correctIndex: 0,
//     explanation: "MessageBox نافذة Modal تمنع الضغط على باقي عناصر الفورم حتى يتم إغلاقها.",
//   },
//   {
//     id: 3,
//     topic: "Lab 2 • OpenFileDialog",
//     question: "عند استخدام OpenFileDialog في C#، أي خاصية تُرجع المسار الكامل للملف الذي اختاره المستخدم؟",
//     options: ["ofd.FileName", "ofd.PathText", "ofd.SelectedText", "ofd.OpenFile"],
//     correctIndex: 0,
//     explanation: "نستدعي ofd.ShowDialog() ونفحص DialogResult.Cancel ثم نقرأ ofd.FileName.",
//   },
//   {
//     id: 4,
//     topic: "Lab 3 • System.IO",
//     question: "كيف تنظر لغة C# إلى أي ملف مخزّن على القرص؟",
//     options: [
//       "كتيار متتابع من البايتات (Sequential stream of bytes)",
//       "كجدول علاقات ثنائي الأبعاد",
//       "كمصفوفة strings ثابتة الحجم",
//       "كشجرة ثنائية",
//     ],
//     correctIndex: 0,
//     explanation: "النص الرسمي في سكشن 3: C# views the file as a Sequential stream of bytes.",
//   },
//   {
//     id: 5,
//     topic: "Lab 3 • Static File",
//     question: "ما الفرق بين File.Copy(src, dst) و File.Move(src, dst)؟",
//     options: [
//       "File.Copy تنسخ الملف مع بقاء الأصل، أما File.Move فتنقله وتحذفه من مكانه الأصلي",
//       "File.Move تنسخ الملف مع بقاء الأصل",
//       "File.Copy تمسح الملف الأصلي تلقائياً",
//       "كلاهما يحذف الملف الأصلي",
//     ],
//     correctIndex: 0,
//     explanation: "Copy تُنشئ نسخة إضافية، بينما Move تنقل الملف (أو تغيّر اسمه) وتزيله من المسار القديم.",
//   },
//   {
//     id: 6,
//     topic: "Lab 4 • FileMode",
//     question: "أيّ من أوضاع FileMode التالية يرمي خطأ (Error) إذا كان الملف موجوداً مسبقاً؟",
//     options: ["FileMode.CreateNew", "FileMode.Create", "FileMode.OpenOrCreate", "FileMode.Append"],
//     correctIndex: 0,
//     explanation: "FileMode.CreateNew ينجح فقط إذا لم يكن الملف موجوداً، ويرمي IOException لو موجود.",
//   },
//   {
//     id: 7,
//     topic: "Lab 4 • FileMode",
//     question: "ما الفرق بين FileMode.Create و FileMode.Truncate عندما يكون الملف غير موجود؟",
//     options: [
//       "Create ينشئ الملف الجديد بنجاح، أما Truncate فيرمي خطأ (FileNotFound)",
//       "الاثنان ينشئان ملفاً جديداً",
//       "Truncate ينشئ الملف و Create يرمي خطأ",
//       "الاثنان يرميان خطأ",
//     ],
//     correctIndex: 0,
//     explanation: "Truncate يتطلب وجود الملف أصلاً (يمسح محتواه ويُبقيه)، وإذا لم يوجد يرمي Exception.",
//   },
//   {
//     id: 8,
//     topic: "Lab 4 • Logical File",
//     question: "ما هو الملف المنطقي (Logical File)؟",
//     options: [
//       "قناة الاتصال (Stream مثل FileStream) التي تربط البرنامج بالملف الفيزيائي على القرص",
//       "البايتات المحفوظة مادياً على القرص الصلب",
//       "المسار النصي المكتوب في TextBox",
//       "ملف مضغوط بعملية Squeeze",
//     ],
//     correctIndex: 0,
//     explanation: "Physical File = بايتات على القرص؛ Logical File = قناة (كخط التليفون) تربط الكود بالملف.",
//   },
//   {
//     id: 9,
//     topic: "Lab 5 • Sequential",
//     question: "في سكشن 5، كيف نعرف أننا وصلنا لنهاية الملف أثناء القراءة المتتابعة بـ sr.ReadLine()؟",
//     options: [
//       "عندما تُرجع sr.ReadLine() القيمة null",
//       "عندما تُرجع السلسلة \"END\"",
//       "عندما يصبح طول السطر صفراً",
//       "عندما يُغلق البرنامج تلقائياً",
//     ],
//     correctIndex: 0,
//     explanation: "ReadLine() تُرجع null عند بلوغ End of File، لذلك نكتب if (record != null).",
//   },
//   {
//     id: 10,
//     topic: "Lab 6 • Seek & Flush",
//     question: "في سكشن 6 (Bank Form)، لماذا نستدعي sw.Flush() مباشرة بعد sw.WriteLine(record)؟",
//     options: [
//       "لإجبار تفريغ الـ Buffer وكتابة السجل فوراً على القرص لأن الملف ما زال مفتوحاً",
//       "لإغلاق الملف وحذفه من الذاكرة",
//       "لتفريغ الـ TextBoxes على الشاشة",
//       "للرجوع لبداية الملف",
//     ],
//     correctIndex: 0,
//     explanation: "بدون Flush() (أو Close()) يبقى النص داخل ذاكرة StreamWriter ولا تراه عمليات Read أو Search.",
//   },
//   {
//     id: 11,
//     topic: "Lab 7 • Logical Delete",
//     question: "في سكشن 7، لماذا نحدّث إزاحة البايت بالمعادلة count += line.Length + 2؛ بعد قراءة كل سطر؟",
//     options: [
//       "لأن كل سطر ينتهي في ويندوز بـ \\r\\n (2 بايت) تزيلهما ReadLine() لكنهما موجودان في الملف",
//       "لأن السجل به فاصلتين فقط",
//       "لأن علامة الحذف '*' حجمها 2 بايت",
//       "لأن FileStream يبدأ الترقيم من 2",
//     ],
//     correctIndex: 0,
//     explanation: "CRLF (\\r\\n) = 2 bytes على ويندوز؛ إضافتهما تضمن أن count يشير لأول بايت في السطر التالي بدقة.",
//   },
//   {
//     id: 12,
//     topic: "Lab 7 • Squeeze",
//     question: "ما هو الشرط المستخدم داخل حلقة Squeeze لنسخ السجلات السليمة إلى Squeeze.txt؟",
//     options: [
//       "if (line[0] != '*')",
//       "if (line[0] == '*')",
//       "if (line.Length > 2)",
//       "if (line == null)",
//     ],
//     correctIndex: 0,
//     explanation: "نتخطى السجلات المحذوفة منطقياً (التي تبدأ بـ '*') وننسخ فقط السجلات التي لا تبدأ بـ '*'.",
//   },
//   {
//     id: 13,
//     topic: "Lab 8 • Primary Index",
//     question: "متى يجب قراءة long loc = myFile.Position؛ أثناء إدراج سجل جديد في سكشن 8؟",
//     options: [
//       "بعد myFile.Seek(0, SeekOrigin.End) وقبل sWriter.WriteLine(record)",
//       "بعد sWriter.WriteLine(record) و Flush()",
//       "قبل فتح الملف",
//       "بعد إغلاق الملف",
//     ],
//     correctIndex: 0,
//     explanation: "لأننا نحتاج موقع بداية السجل الجديد على القرص، وليس موقع نهايته بعد الكتابة!",
//   },
//   {
//     id: 14,
//     topic: "Lab 8 • Shift Down vs Up",
//     question: "في مصفوفتي الفهرس (keys[] و locs[]) بسكشن 8، ما اتجاه الإزاحة في الإدراج مقابل الحذف؟",
//     options: [
//       "الإدراج يعمل Shift Down (لأسفل)، والحذف يعمل Shift Up (لأعلى)",
//       "الإدراج يعمل Shift Up، والحذف يعمل Shift Down",
//       "كلاهما يعمل Shift Down",
//       "لا توجد إزاحة في المصفوفات",
//     ],
//     correctIndex: 0,
//     explanation: "عند الإدراج نوسّع مكاناً بـ Shift Down من الآخر، وعند الحذف نسد الفراغ بـ Shift Up وننقص n_rec--.",
//   },
//   {
//     id: 15,
//     topic: "Project Guidelines",
//     question: "ما هي الشروط الدنيا الإجبارية لمشروع File Processing النهائي؟",
//     options: [
//       "فريق بحد أقصى 5 طلاب مع نفس المعيد + 2 Forms على الأقل + 2 Files فعّالين + Insert/Display/Search/Update/Delete",
//       "فورم واحد وملف واحد فقط",
//       "واجهة GUI جميلة بدون حفظ بيانات في ملفات",
//       "استخدام SQL Server فقط بدون System.IO",
//     ],
//     correctIndex: 0,
//     explanation: "ملف Project Guidelines يشترط 2+ Forms و 2+ Files فعّالين وتطبيق كامل لعمليات CRUD بملفات C# WinForms.",
//   },
// ];
//