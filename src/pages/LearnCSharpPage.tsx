// import { useState, useEffect, useMemo } from "react";
// import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
// import { useSeo, buildBreadcrumbJsonLd, SITE_NAME, SITE_ORIGIN } from "@/lib/seo";
// import {
//   Code2,
//   Play,
//   RotateCcw,
//   CheckCircle2,
//   ChevronLeft,
//   ChevronRight,
//   BookOpen,
//   Trophy,
//   Terminal,
//   Sparkles,
//   Menu,
//   ArrowRight,
//   Award,
//   XCircle,
//   Layers,
//   ListChecks,
//   Loader2,
//   PanelRightOpen,
//   Zap,
//   Flag,
//   BookMarked,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { toast } from "sonner";
// import { playClickSfx } from "@/hooks/use-sfx";
// import { runCSharpCode, type CSharpRunResult } from "@/lib/csharp-runner";
// import {
//   CSHARP_LESSONS,
//   CSHARP_FINAL_QUIZ,
//   loadCSharpCompletedIds,
//   saveCSharpCompletedIds,
//   type CSharpLesson,
// } from "@/data/csharp-curriculum";
// import {
//   loadW3CSharpBundle,
//   loadArabicLessons,
//   loadArabicExercises,
//   loadCSharpContentLang,
//   saveCSharpContentLang,
//   loadCompletedExerciseKeys,
//   saveCompletedExerciseKeys,
//   type W3CSharpBundle,
//   type W3Lesson,
//   type CSharpContentLang,
//   type ArabicLessonsMap,
//   type ArabicExercisesMap,
// } from "@/data/csharp-w3-types";
// import {
//   getCs210LessonMeta,
//   getCs210SyllabusUnit,
//   isLessonInCs210Syllabus,
//   CS210_LAST_SYLLABUS_LESSON_ID,
//   CS210_SYLLABUS_TOTAL,
// } from "@/data/csharp-cs210-syllabus";
// import { W3LessonCanvas } from "@/components/csharp/W3LessonCanvas";
// import { W3ExerciseRunner } from "@/components/csharp/W3ExerciseRunner";
// import { ContentLangToggle } from "@/components/csharp/ContentLangToggle";
// import { SlideableRightSidebar } from "@/components/csharp/SlideableRightSidebar";
// import { LearnCurriculumSidebar } from "@/components/csharp/LearnCurriculumSidebar";
// import { CodeAiTutorPanel } from "@/components/csharp/CodeAiTutorPanel";
//
// const OOP_COURSE_ID = "b7afc4d8-2a2e-4f10-ba94-2a51a2930526";
// const SIDEBAR_COLLAPSED_KEY = "cic_csharp_sidebar_collapsed_v1";
//
// /** Backwards-compatible aliases from previous short lesson IDs to canonical lesson IDs */
// const LEGACY_LESSON_ALIASES: Record<string, string> = {
//   "classes-objects": "classes",
//   "constructors-this": "constructors",
//   "properties-encapsulation": "properties",
//   abstraction: "abstract",
//   interfaces: "interface",
//   "enums-structs": "enums",
//   "ref-out": "method-parameters-ref",
//   "scope-recursion": "scope",
//   "oop-intro": "oop",
//   loops: "while-loop",
//   collections: "hashset",
//   datetime: "date",
//   "lambda-linq": "linq",
//   "howto-numbers": "howtos",
//   "howto-strings-arrays": "howto-reverse-string",
// };
//
// const GROUP_ACCENTS: Record<string, string> = {
//   "C# Tutorial": "from-blue-600 to-indigo-500",
//   "C# Methods": "from-violet-500 to-purple-500",
//   "C# Classes": "from-blue-500 to-cyan-500",
//   "CS 210 — Lec 12": "from-slate-600 to-blue-600",
//   "C# Errors": "from-rose-500 to-red-500",
//   "C# Problem Solving": "from-amber-500 to-orange-500",
//   "C# Data Structures": "from-indigo-500 to-blue-500",
//   "C# Advanced": "from-pink-500 to-rose-500",
//   "C# How To": "from-sky-500 to-cyan-500",
// };
//
// const PLAYGROUND_TEMPLATES: Array<{ label: string; code: string; expectedOutput: string; stdin?: string }> = [
//   {
//     label: "Hello CIC",
//     code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     string name = "CIC CS Student";
//     Console.WriteLine($"Welcome {name}!");
//     for (int i = 1; i <= 5; i++)
//     {
//       Console.WriteLine($"Step {i}: Mastering C# & OOP");
//     }
//   }
// }`,
//     expectedOutput:
//       "Welcome CIC CS Student!\nStep 1: Mastering C# & OOP\nStep 2: Mastering C# & OOP\nStep 3: Mastering C# & OOP\nStep 4: Mastering C# & OOP\nStep 5: Mastering C# & OOP",
//   },
//   {
//     label: "Logical Operators",
//     code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int x = 5;
//     Console.WriteLine(x > 3 && x < 10);
//     Console.WriteLine(x > 3 || x < 4);
//     Console.WriteLine(!(x > 3 && x < 10));
//   }
// }`,
//     expectedOutput: "True\nTrue\nFalse",
//   },
//   {
//     label: "OOP Polymorphism",
//     code: `using System;
//
// class Employee
// {
//   public string Name { get; set; }
//   public Employee(string name) { Name = name; }
//   public virtual double CalculateBonus() { return 500; }
// }
//
// class Developer : Employee
// {
//   public Developer(string name) : base(name) { }
//   public override double CalculateBonus() { return 1500; }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Employee[] team = { new Employee("Omar"), new Developer("Salma") };
//     foreach (Employee e in team)
//     {
//       Console.WriteLine($"{e.Name} Bonus = \${e.CalculateBonus()}");
//     }
//   }
// }`,
//     expectedOutput: "Omar Bonus = $500\nSalma Bonus = $1500",
//   },
//   {
//     label: "LINQ & Collections",
//     code: `using System;
// using System.Linq;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int[] marks = { 62, 95, 88, 71, 99, 84 };
//     var honors = marks.Where(m => m >= 85).OrderByDescending(m => m).ToArray();
//     Console.WriteLine("Honors (>=85): " + string.Join(", ", honors));
//     Console.WriteLine("Average: " + Math.Round(marks.Average(), 2));
//   }
// }`,
//     expectedOutput: "Honors (>=85): 99, 95, 88\nAverage: 83.17",
//   },
// ];
//
// type PageMode = "learn" | "exercises" | "playground" | "quiz";
//
// export default function LearnCSharpPage() {
//   const { lessonId } = useParams<{ lessonId?: string }>();
//   const [searchParams, setSearchParams] = useSearchParams();
//   const navigate = useNavigate();
//
//   const initialExerciseParam = searchParams.get("exercise");
//   const [mode, setMode] = useState<PageMode>(initialExerciseParam ? "exercises" : "learn");
//   const [activeExerciseTopic, setActiveExerciseTopic] = useState<string>(
//     initialExerciseParam || "operators_logical"
//   );
//
//   const [bundle, setBundle] = useState<W3CSharpBundle | null>(null);
//   const [bundleError, setBundleError] = useState<string | null>(null);
//
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState<boolean>(() => {
//     try {
//       return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
//     } catch {
//       return false;
//     }
//   });
//   const [contentLang, setContentLang] = useState<CSharpContentLang>(() => loadCSharpContentLang());
//   const [arLessons, setArLessons] = useState<ArabicLessonsMap | null>(null);
//   const [arExercises, setArExercises] = useState<ArabicExercisesMap | null>(null);
//   const [arLoading, setArLoading] = useState(false);
//
//   const [completedIds, setCompletedIds] = useState<string[]>(() => loadCSharpCompletedIds());
//   const [completedExKeys, setCompletedExKeys] = useState<string[]>(() => loadCompletedExerciseKeys());
//
//   const handleDesktopSidebarCollapsedChange = (collapsed: boolean) => {
//     setDesktopSidebarCollapsed(collapsed);
//     try {
//       localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? "1" : "0");
//     } catch {}
//   };
//
//   const handleChangeContentLang = (nextLang: CSharpContentLang) => {
//     setContentLang(nextLang);
//     saveCSharpContentLang(nextLang);
//   };
//
//   // Free Playground State
//   const [freeCode, setFreeCode] = useState(PLAYGROUND_TEMPLATES[0].code);
//   const [freeStdin, setFreeStdin] = useState("");
//   const [freeResult, setFreeResult] = useState<CSharpRunResult | null>(null);
//   const [freeStarter, setFreeStarter] = useState(PLAYGROUND_TEMPLATES[0]);
//
//   // Final Quiz State
//   const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
//   const [quizSubmitted, setQuizSubmitted] = useState(false);
//
//   // Load full C# interactive bundle (137 lessons, 85 exercise suites / 438 questions, 352 runnable demos)
//   useEffect(() => {
//     let active = true;
//     loadW3CSharpBundle()
//       .then((data) => {
//         if (active) setBundle(data);
//       })
//       .catch((err) => {
//         if (active) setBundleError(err?.message || "تعذر تحميل منهج C# التفاعلي");
//       });
//     return () => {
//       active = false;
//     };
//   }, []);
//
//   // Lazily load meaning-based Arabic translations ONLY when student selects Arabic mode (English default = 0 extra KB!)
//   useEffect(() => {
//     if (contentLang !== "ar") return;
//     if (arLessons && arExercises) return;
//     let active = true;
//     setArLoading(true);
//     Promise.all([loadArabicLessons(), loadArabicExercises()])
//       .then(([lAr, eAr]) => {
//         if (active) {
//           setArLessons(lAr);
//           setArExercises(eAr);
//         }
//       })
//       .catch(() => {})
//       .finally(() => {
//         if (active) setArLoading(false);
//       });
//     return () => {
//       active = false;
//     };
//   }, [contentLang, arLessons, arExercises]);
//
//   // Sync ?exercise= query parameter
//   useEffect(() => {
//     const exParam = searchParams.get("exercise");
//     if (exParam) {
//       setActiveExerciseTopic(exParam.replace(/^xrcise_/, "").replace(/1$/, ""));
//       setMode("exercises");
//     }
//   }, [searchParams]);
//
//   const lessons = bundle?.lessons || [];
//   const exercises = bundle?.exercises || [];
//   const demos = bundle?.demos || {};
//
//   // Build quick lookup maps
//   const exerciseCountByTopic = useMemo(() => {
//     const map: Record<string, number> = {};
//     for (const ex of exercises) map[ex.topicSlug] = ex.questions.length;
//     return map;
//   }, [exercises]);
//
//   const totalExercisesCount = useMemo(
//     () => exercises.reduce((sum, e) => sum + e.questions.length, 0),
//     [exercises]
//   );
//
//   // Resolve current lesson from URL param (supports slug, id, and legacy aliases)
//   const activeLessonIndex = useMemo(() => {
//     if (lessons.length === 0) return 0;
//     if (!lessonId) return 0;
//     const norm = lessonId.trim().toLowerCase();
//     const aliased = LEGACY_LESSON_ALIASES[norm] || norm;
//     const idx = lessons.findIndex(
//       (l) =>
//         l.id === aliased ||
//         l.slug.toLowerCase() === aliased ||
//         l.slug.replace(/^cs_/, "").replace(/\.php$/, "") === aliased
//     );
//     return idx >= 0 ? idx : 0;
//   }, [lessons, lessonId]);
//
//   const lesson: W3Lesson | undefined = lessons[activeLessonIndex];
//
//   useSeo(
//     lessonId && lesson
//       ? {
//           title: `${lesson.titleAr} — ${lesson.titleEn} | تعلم لغة C# و OOP | CIC Cloud`,
//           description:
//             arLessons?.[lesson.id]?.summaryAr ||
//             `شرح تفاعلي لدرس ${lesson.titleAr} (${lesson.titleEn}) ضمن مسار تعلم لغة C# والبرمجة كائنية التوجه OOP (CS 210) مع محرر كود مباشر على CIC Cloud.`,
//           keywords: `${lesson.titleAr}, ${lesson.titleEn}, تعلم سي شارب, شرح C# بالعربي, OOP, CS 210, CIC Cloud`,
//           canonicalPath: `/learn/csharp/${lesson.id}`,
//           ogType: "article",
//           jsonLd: [
//             {
//               "@context": "https://schema.org",
//               "@type": "LearningResource",
//               name: `${lesson.titleAr} (${lesson.titleEn})`,
//               description: arLessons?.[lesson.id]?.summaryAr || lesson.titleEn,
//               inLanguage: ["ar", "en"],
//               learningResourceType: "Interactive Lesson",
//               isAccessibleForFree: true,
//               url: `${SITE_ORIGIN}/learn/csharp/${lesson.id}`,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             buildBreadcrumbJsonLd([
//               { name: "الرئيسية", path: "/" },
//               { name: "تعلم لغة C# و OOP", path: "/learn/csharp" },
//               { name: lesson.titleAr, path: `/learn/csharp/${lesson.id}` },
//             ]),
//           ],
//         }
//       : {
//           title: "تعلم لغة C# و OOP بالعربي مع محرر كود تفاعلي (137 درس) | CIC Cloud",
//           description:
//             "مسار تفاعلي متكامل لتعلم لغة C# والبرمجة كائنية التوجه OOP بالعربي والإنجليزي (137 درساً + تمارين تفاعلية + تشغيل الكود أونلاين) — منهج CS 210.",
//           keywords: "تعلم سي شارب, شرح C# بالعربي, كورس OOP سي شارب, CS 210, محرر سي شارب اونلاين, CIC Cloud",
//           canonicalPath: "/learn/csharp",
//           jsonLd: [
//             {
//               "@context": "https://schema.org",
//               "@type": "Course",
//               name: "تعلم لغة C# و OOP التفاعلي — Interactive C# Course (CS 210)",
//               courseCode: "CS 210",
//               isAccessibleForFree: true,
//               inLanguage: ["ar", "en"],
//               url: `${SITE_ORIGIN}/learn/csharp`,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             buildBreadcrumbJsonLd([
//               { name: "الرئيسية", path: "/" },
//               { name: "تعلم لغة C# و OOP", path: "/learn/csharp" },
//             ]),
//           ],
//         },
//     [lessonId, lesson?.id, arLessons?.[lesson?.id || ""]?.summaryAr]
//   );
//   const syllabusMeta = useMemo(
//     () => (lesson ? getCs210LessonMeta(lesson) : null),
//     [lesson]
//   );
//
//   // Ordered navigation streams: core CS 210 syllabus (65 lessons ending at Lec 12 File I/O) vs extra enrichment lessons (72)
//   const syllabusOrderedLessons = useMemo(
//     () => lessons.filter((l) => isLessonInCs210Syllabus(l.id)),
//     [lessons]
//   );
//   const extraOrderedLessons = useMemo(
//     () => lessons.filter((l) => !isLessonInCs210Syllabus(l.id)),
//     [lessons]
//   );
//
//   const isInSyllabus = Boolean(syllabusMeta?.inSyllabus);
//   const activeStream = isInSyllabus ? syllabusOrderedLessons : extraOrderedLessons;
//   const activeStreamIdx = lesson ? activeStream.findIndex((l) => l.id === lesson.id) : -1;
//   const prevLesson = activeStreamIdx > 0 ? activeStream[activeStreamIdx - 1] : null;
//   const nextLesson =
//     activeStreamIdx >= 0 && activeStreamIdx < activeStream.length - 1
//       ? activeStream[activeStreamIdx + 1]
//       : null;
//   const isAtSyllabusEnd = Boolean(lesson && lesson.id === CS210_LAST_SYLLABUS_LESSON_ID);
//
//   // Match optional Arabic companion lesson from existing CS 210 curriculum
//   const arabicCompanion: CSharpLesson | null = useMemo(() => {
//     if (!lesson) return null;
//     return (
//       CSHARP_LESSONS.find(
//         (c) =>
//           c.w3RefSlug === lesson.slug ||
//           c.w3RefSlug === lesson.parentSlug ||
//           c.id === lesson.id
//       ) || null
//     );
//   }, [lesson]);
//
//   const markCompleted = (id: string, forceComplete = false) => {
//     setCompletedIds((prev) => {
//       const exists = prev.includes(id);
//       if (exists && forceComplete) return prev;
//       const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
//       saveCSharpCompletedIds(next);
//       return next;
//     });
//   };
//
//   const markExerciseSolved = (key: string) => {
//     setCompletedExKeys((prev) => {
//       if (prev.includes(key)) return prev;
//       const next = [...prev, key];
//       saveCompletedExerciseKeys(next);
//       return next;
//     });
//     // Also mark the current lesson completed when solving one of its exercises!
//     if (lesson && key.startsWith(`${lesson.exerciseTopic}:`)) {
//       markCompleted(lesson.id, true);
//     }
//   };
//
//   const goToLesson = (idOrSlug: string) => {
//     playClickSfx();
//     const cleaned = idOrSlug
//       .replace(/^cs_/, "")
//       .replace(/\.php$/, "")
//       .replace(/_/g, "-");
//     setMode("learn");
//     setSidebarOpen(false);
//     navigate(`/learn/csharp/${cleaned}`);
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };
//
//   const openExerciseArena = (topicSlug: string) => {
//     playClickSfx();
//     setActiveExerciseTopic(topicSlug);
//     setMode("exercises");
//     setSidebarOpen(false);
//     setSearchParams({ exercise: topicSlug }, { replace: true });
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };
//
//   const handleRunFreeCode = () => {
//     playClickSfx();
//     const res = runCSharpCode(freeCode, {
//       stdin: freeStdin,
//       starterCode: freeStarter.code,
//       expectedOutput: freeStarter.expectedOutput,
//     });
//     setFreeResult(res);
//   };
//
//   const handleEditorKeyDown = (
//     e: React.KeyboardEvent<HTMLTextAreaElement>,
//     value: string,
//     setter: (v: string) => void
//   ) => {
//     if (e.key === "Tab") {
//       e.preventDefault();
//       const target = e.currentTarget;
//       const start = target.selectionStart;
//       const end = target.selectionEnd;
//       const updated = value.substring(0, start) + "  " + value.substring(end);
//       setter(updated);
//       requestAnimationFrame(() => {
//         target.selectionStart = target.selectionEnd = start + 2;
//       });
//     }
//   };
//
//   // Close mobile sidebar drawer on Escape
//   useEffect(() => {
//     if (!sidebarOpen) return;
//     const onKeyDown = (e: KeyboardEvent) => {
//       if (e.key === "Escape") setSidebarOpen(false);
//     };
//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//   }, [sidebarOpen]);
//
//   const completedIdSet = useMemo(() => new Set(completedIds), [completedIds]);
//
//   // Keyboard shortcuts (Alt + Left = Next lesson, Alt + Right = Previous lesson in RTL)
//   useEffect(() => {
//     if (mode !== "learn") return;
//     const onKeyDown = (e: KeyboardEvent) => {
//       if (!e.altKey) return;
//       const tag = (e.target as HTMLElement)?.tagName;
//       if (tag === "INPUT" || tag === "TEXTAREA") return;
//       if (e.key === "ArrowLeft" && nextLesson) {
//         e.preventDefault();
//         goToLesson(nextLesson.id);
//       } else if (e.key === "ArrowRight" && prevLesson) {
//         e.preventDefault();
//         goToLesson(prevLesson.id);
//       }
//     };
//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [mode, prevLesson?.id, nextLesson?.id]);
//
//   const handleCompleteAndNext = () => {
//     if (!lesson) return;
//     playClickSfx();
//     const wasAlreadyDone = completedIdSet.has(lesson.id);
//     if (!wasAlreadyDone) {
//       markCompleted(lesson.id, true);
//       toast.success(
//         nextLesson ? "أحسنت! +20 XP — أكملت الدرس وانتقلت للتالي 🎉" : "بطل! +20 XP — وصلت لنهاية المسار 🏆"
//       );
//     }
//     if (nextLesson) {
//       goToLesson(nextLesson.id);
//     } else {
//       setMode("quiz");
//       window.scrollTo({ top: 0, behavior: "smooth" });
//     }
//   };
//
//   const quizScore = useMemo(() => {
//     let correct = 0;
//     for (const q of CSHARP_FINAL_QUIZ) {
//       if (quizAnswers[q.id] === q.correctIndex) correct++;
//     }
//     return correct;
//   }, [quizAnswers]);
//
//   const sidebarNode = (
//     <LearnCurriculumSidebar
//       trackLabel="مسار C#"
//       searchPlaceholder="ابحث في الدروس (Logical, LINQ)..."
//       lessons={lessons}
//       activeLessonId={lesson?.id}
//       mode={mode}
//       completedIdSet={completedIdSet}
//       solvedExercisesCount={completedExKeys.length}
//       exerciseCountByTopic={exerciseCountByTopic}
//       totalExercisesCount={totalExercisesCount}
//       examLabel="25 سؤال OOP"
//       groupAccents={GROUP_ACCENTS}
//       syllabusConfig={{
//         syllabusLabel: "منهج CS 210",
//         isInSyllabus: (l) => isLessonInCs210Syllabus(l.id),
//         getLessonRef: (l) => getCs210LessonMeta(l).refAr,
//         getSyllabusUnit: (l) => getCs210SyllabusUnit(l),
//         boundaryTitleAr: "نهاية منهج CS 210 (OOP)",
//         boundaryDescAr:
//           "كل ما سبق مطابق لمحاضرات وسكاشن المنهج حتى محاضرة 12 (Exceptions و File I/O) مع UML و Windows Forms GUI في العملي. ما يلي مواضيع إضافية خارج المنهج.",
//         extraSectionLabelAr: "عرض مواضيع أخرى (خارج المنهج)",
//       }}
//       onSelectLesson={goToLesson}
//       onOpenExercises={() => openExerciseArena(lesson?.exerciseTopic || "operators_logical")}
//       onOpenQuiz={() => {
//         playClickSfx();
//         setMode("quiz");
//         setSidebarOpen(false);
//         window.scrollTo({ top: 0, behavior: "smooth" });
//       }}
//     />
//   );
//
//   return (
//     <div className="min-h-screen pb-16 pt-20 sm:pt-24 px-3 sm:px-6 max-w-[1440px] mx-auto" dir="rtl">
//       {/* Top Learning Path Classic Header */}
//       <div className="classic-card border-t-[5px] border-t-[#33afe1] p-4 sm:p-5 mb-5">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div className="space-y-1.5">
//             <div className="flex flex-wrap items-center gap-2">
//               <Link
//                 to={`/course/${OOP_COURSE_ID}`}
//                 className="inline-flex items-center gap-1 text-xs font-bold text-[#33afe1] hover:underline"
//               >
//                 <ArrowRight className="w-3.5 h-3.5" />
//                 العودة لمقرر OOP (CS 210)
//               </Link>
//               <span className="text-muted-foreground/50">|</span>
//               <span className="classic-tag">CS 210 • C# & OOP</span>
//             </div>
//             <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2.5 text-foreground">
//               <Code2 className="w-7 h-7 text-[#33afe1] stroke-[1.8] shrink-0" />
//               تعلم سي شارب مع CIC
//             </h1>
//             <p className="text-xs sm:text-sm text-muted-foreground">
//               {syllabusOrderedLessons.length || CS210_SYLLABUS_TOTAL} درساً مطابقاً لمنهج CS 210 (+{" "}
//               {extraOrderedLessons.length || 72} موضوعاً إضافياً للتوسّع) • {Object.keys(demos).length || 352} مثال مباشر •{" "}
//               {totalExercisesCount || 438} تمرين عملي + مساعد AI مدمج
//             </p>
//           </div>
//
//           <div className="flex flex-wrap items-center gap-2">
//             {mode !== "exercises" && desktopSidebarCollapsed && (
//               <Button
//                 size="sm"
//                 variant="outline"
//                 onClick={() => {
//                   playClickSfx();
//                   handleDesktopSidebarCollapsedChange(false);
//                 }}
//                 className="hidden lg:inline-flex gap-1.5"
//               >
//                 <PanelRightOpen className="w-4 h-4 text-[#33afe1]" />
//                 إظهار الفهرس
//               </Button>
//             )}
//
//             {mode === "learn" && (
//               <Button
//                 size="sm"
//                 variant="outline"
//                 onClick={() => setSidebarOpen(true)}
//                 className="lg:hidden gap-1.5"
//               >
//                 <Menu className="w-4 h-4" />
//                 فهرس الدروس ({lessons.length || 137})
//               </Button>
//             )}
//
//             <div className="inline-flex flex-wrap rounded-[3px] bg-[#f5f5f5] dark:bg-[#2a2a2a] p-1 border border-border gap-1">
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setMode("learn");
//                   if (searchParams.has("exercise")) setSearchParams({}, { replace: true });
//                 }}
//                 className={`px-3 py-1.5 rounded-[3px] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
//                   mode === "learn"
//                     ? "bg-[#33afe1] text-white"
//                     : "text-muted-foreground hover:text-foreground hover:bg-background"
//                 }`}
//               >
//                 <BookOpen className="w-3.5 h-3.5" />
//                 الدروس ({lessons.length || 137})
//               </button>
//               <button
//                 type="button"
//                 onClick={() => openExerciseArena(lesson?.exerciseTopic || activeExerciseTopic)}
//                 className={`px-3 py-1.5 rounded-[3px] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
//                   mode === "exercises"
//                     ? "bg-[#33afe1] text-white"
//                     : "text-muted-foreground hover:text-foreground hover:bg-background"
//                 }`}
//               >
//                 <ListChecks className="w-3.5 h-3.5" />
//                 التمارين ({totalExercisesCount || 438})
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setMode("playground");
//                 }}
//                 className={`px-3 py-1.5 rounded-[3px] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
//                   mode === "playground"
//                     ? "bg-[#323232] text-white"
//                     : "text-muted-foreground hover:text-foreground hover:bg-background"
//                 }`}
//               >
//                 <Terminal className="w-3.5 h-3.5" />
//                 مختبر الكود
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setMode("quiz");
//                 }}
//                 className={`px-3 py-1.5 rounded-[3px] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
//                   mode === "quiz"
//                     ? "bg-[#323232] text-white"
//                     : "text-muted-foreground hover:text-foreground hover:bg-background"
//                 }`}
//               >
//                 <Trophy className="w-3.5 h-3.5 text-amber-500" />
//                 الاختبار الشامل
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//
//       {/* Loading / Error State */}
//       {!bundle && !bundleError && (
//         <div className="glass-card rounded-2xl p-12 text-center space-y-3">
//           <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400 mx-auto" />
//           <p className="text-sm font-medium text-muted-foreground">
//             جاري تحميل منهج C# التفاعلي الكامل (137 درساً و 438 تمريناً عملياً)...
//           </p>
//         </div>
//       )}
//
//       {bundleError && (
//         <div className="glass-card rounded-2xl p-8 text-center space-y-3 border border-rose-500/30">
//           <p className="text-sm text-rose-500 font-semibold">{bundleError}</p>
//           <Button size="sm" onClick={() => window.location.reload()}>
//             إعادة المحاولة
//           </Button>
//         </div>
//       )}
//
//       {/* ==================== FULL INTERACTIVE EXERCISES ARENA MODE ==================== */}
//       {bundle && mode === "exercises" && (
//         <W3ExerciseRunner
//           allTopics={exercises}
//           topicSlug={activeExerciseTopic}
//           onSelectTopic={(slug) => {
//             setActiveExerciseTopic(slug);
//             setSearchParams({ exercise: slug }, { replace: true });
//             window.scrollTo({ top: 0, behavior: "smooth" });
//           }}
//           onOpenLesson={(lId) => goToLesson(lId)}
//           completedKeys={completedExKeys}
//           onMarkSolved={markExerciseSolved}
//           contentLang={contentLang}
//           onChangeContentLang={handleChangeContentLang}
//           arExercises={arExercises}
//           arLoading={arLoading}
//           sidebarCollapsed={desktopSidebarCollapsed}
//           onSidebarCollapsedChange={handleDesktopSidebarCollapsedChange}
//         />
//       )}
//
//       {/* ==================== LESSONS / PLAYGROUND / QUIZ LAYOUT ==================== */}
//       {bundle && mode !== "exercises" && (
//         <SlideableRightSidebar
//           title={`فهرس الدروس (${lessons.length})`}
//           icon={<Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />}
//           desktopCollapsed={desktopSidebarCollapsed}
//           onDesktopCollapsedChange={handleDesktopSidebarCollapsedChange}
//           mobileOpen={sidebarOpen}
//           onMobileOpenChange={setSidebarOpen}
//           sidebarContent={sidebarNode}
//         >
//               {/* ==================== LEARN MODE ==================== */}
//               {mode === "learn" && lesson && (
//                 <>
//                   {/* Lesson Header Card */}
//                   <div className="glass-card rounded-2xl p-5 sm:p-6 border border-border/60 space-y-4">
//                     <div className="flex flex-wrap items-center justify-between gap-2">
//                       <div className="flex flex-wrap items-center gap-2">
//                         {isInSyllabus ? (
//                           <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-600 text-white shadow-sm">
//                             <BookMarked className="w-3 h-3" />
//                             ضمن منهج CS 210
//                           </span>
//                         ) : (
//                           <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35">
//                             <Sparkles className="w-3 h-3" />
//                             خارج المنهج (إثرائي)
//                           </span>
//                         )}
//                         {isInSyllabus && syllabusMeta?.refAr ? (
//                           <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-secondary text-foreground/85 border border-border/60">
//                             {syllabusMeta.refAr}
//                           </span>
//                         ) : (
//                           <span
//                             className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-gradient-to-r ${
//                               GROUP_ACCENTS[lesson.group] || "from-amber-500 to-orange-500"
//                             }`}
//                           >
//                             {lesson.groupAr}
//                           </span>
//                         )}
//                         {!isInSyllabus && (
//                           <button
//                             type="button"
//                             onClick={() => goToLesson("oop")}
//                             className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
//                           >
//                             العودة لمنهج CS 210 ←
//                           </button>
//                         )}
//                       </div>
//
//                       <div className="flex flex-wrap items-center gap-2">
//                         <ContentLangToggle
//                           value={contentLang}
//                           onChange={handleChangeContentLang}
//                           loading={arLoading}
//                         />
//                         {lesson.exerciseTopic && (
//                           <button
//                             type="button"
//                             onClick={() => openExerciseArena(lesson.exerciseTopic!)}
//                             className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 hover:bg-blue-600/25 transition-colors cursor-pointer"
//                           >
//                             <ListChecks className="w-3 h-3" />
//                             تمارين الدرس ({exerciseCountByTopic[lesson.exerciseTopic] || 0})
//                           </button>
//                         )}
//                         <Button
//                           size="sm"
//                           variant={completedIds.includes(lesson.id) ? "default" : "outline"}
//                           onClick={() => {
//                             playClickSfx();
//                             markCompleted(lesson.id);
//                           }}
//                           className={`h-7 text-xs gap-1.5 rounded-full ${
//                             completedIds.includes(lesson.id)
//                               ? "bg-blue-600 hover:bg-blue-700 text-white"
//                               : ""
//                           }`}
//                         >
//                           <CheckCircle2 className="w-3.5 h-3.5" />
//                           {completedIds.includes(lesson.id) ? "مكتمل" : "تحديد كمكتمل"}
//                         </Button>
//                       </div>
//                     </div>
//
//                     <div>
//                       <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground">
//                         {isInSyllabus && activeStreamIdx >= 0
//                           ? `${activeStreamIdx + 1}. ${lesson.titleAr}`
//                           : lesson.titleAr}
//                       </h2>
//                       <p className="text-xs text-muted-foreground font-mono mt-0.5" dir="ltr">
//                         {lesson.titleEn}
//                       </p>
//                     </div>
//
//                     {/* Top Prev / Next Bar + Subtle Lesson Position Bar */}
//                     <div className="space-y-2.5 pt-2 border-t border-border/50">
//                       <div className="flex items-center justify-between gap-2">
//                         <Button
//                           size="sm"
//                           variant="outline"
//                           disabled={!prevLesson}
//                           onClick={() => prevLesson && goToLesson(prevLesson.id)}
//                           className="gap-1 text-xs"
//                         >
//                           <ChevronRight className="w-4 h-4" />
//                           الدرس السابق
//                         </Button>
//                         <span className="text-xs text-muted-foreground font-medium">
//                           {isInSyllabus
//                             ? `درس ${activeStreamIdx + 1} من ${activeStream.length} (منهج CS 210)`
//                             : `موضوع إضافي ${activeStreamIdx + 1} من ${activeStream.length} (خارج المنهج)`}
//                         </span>
//                         {nextLesson ? (
//                           <Button
//                             size="sm"
//                             onClick={() => goToLesson(nextLesson.id)}
//                             className="gap-1 text-xs bg-blue-600 hover:bg-blue-700 text-white"
//                           >
//                             الدرس التالي
//                             <ChevronLeft className="w-4 h-4" />
//                           </Button>
//                         ) : (
//                           <Button
//                             size="sm"
//                             onClick={() => setMode("quiz")}
//                             className="gap-1 text-xs bg-amber-500 hover:bg-amber-600 text-white"
//                           >
//                             الاختبار الشامل
//                             <Trophy className="w-3.5 h-3.5" />
//                           </Button>
//                         )}
//                       </div>
//                       <div className="h-1 rounded-full bg-secondary overflow-hidden">
//                         <div
//                           className={`h-full rounded-full transition-all duration-300 ${
//                             isInSyllabus
//                               ? "bg-gradient-to-r from-blue-600 to-sky-500"
//                               : "bg-gradient-to-r from-amber-500 to-orange-400"
//                           }`}
//                           style={{
//                             width: `${Math.round(((Math.max(0, activeStreamIdx) + 1) / Math.max(1, activeStream.length)) * 100)}%`,
//                           }}
//                         />
//                       </div>
//                     </div>
//                   </div>
//
//                   {/* Full Bilingual Lesson Blocks + Interactive Try it Yourself Runner */}
//                   <W3LessonCanvas
//                     lesson={lesson}
//                     demos={demos}
//                     contentLang={contentLang}
//                     onChangeContentLang={handleChangeContentLang}
//                     arTranslation={arLessons?.[lesson.id] || null}
//                     arLoading={arLoading}
//                     arabicCompanion={arabicCompanion}
//                     syllabusMeta={syllabusMeta}
//                     onNavigateSlug={(slug) => goToLesson(slug)}
//                   />
//
//                   {/* Embedded Interactive Exercise Suite for this exact lesson */}
//                   {lesson.exerciseTopic && exercises.some((e) => e.topicSlug === lesson.exerciseTopic) && (
//                     <W3ExerciseRunner
//                       embedded
//                       allTopics={exercises}
//                       topicSlug={lesson.exerciseTopic}
//                       onSelectTopic={(slug) => openExerciseArena(slug)}
//                       onOpenFullArena={(slug) => openExerciseArena(slug)}
//                       completedKeys={completedExKeys}
//                       onMarkSolved={markExerciseSolved}
//                       contentLang={contentLang}
//                       onChangeContentLang={handleChangeContentLang}
//                       arExercises={arExercises}
//                       arLoading={arLoading}
//                     />
//                   )}
//
//                   {/* End-of-Syllabus Celebration & Boundary Card on the Final CS 210 Lesson (Lec 12: File I/O) */}
//                   {isAtSyllabusEnd && (
//                     <div className="glass-card rounded-2xl p-5 border-2 border-dashed border-amber-500/45 bg-gradient-to-l from-emerald-500/[0.08] via-background to-amber-500/[0.08] space-y-3">
//                       <div className="flex items-start gap-3">
//                         <span className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
//                           <Flag className="w-5 h-5" />
//                         </span>
//                         <div className="space-y-1">
//                           <h3 className="text-base sm:text-lg font-display font-extrabold text-foreground">
//                             🎯 هنا ينتهي منهج CS 210 (Object-Oriented Programming)!
//                           </h3>
//                           <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
//                             ممتاز! كده غطّيت كل دروس محاضرات وسكاشن C# و OOP حتى محاضرة 12 (Exception Handling &amp; File I/O).
//                             تقدر دلوقتي تدخل <strong>الاختبار الشامل</strong>، أو تتصفح <strong>المواضيع الإضافية (خارج المنهج)</strong> للتوسّع فقط.
//                           </p>
//                         </div>
//                       </div>
//                       <div className="flex flex-wrap items-center gap-2 pt-1">
//                         <Button
//                           size="sm"
//                           onClick={handleCompleteAndNext}
//                           className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
//                         >
//                           <Trophy className="w-4 h-4" />
//                           تقدّم للاختبار الشامل (25 سؤال OOP)
//                         </Button>
//                         {extraOrderedLessons[0] && (
//                           <Button
//                             size="sm"
//                             variant="outline"
//                             onClick={() => goToLesson(extraOrderedLessons[0].id)}
//                             className="gap-1.5 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10"
//                           >
//                             <Sparkles className="w-3.5 h-3.5" />
//                             عرض مواضيع أخرى (خارج المنهج)
//                           </Button>
//                         )}
//                       </div>
//                     </div>
//                   )}
//
//                   {/* Bottom Prev / Complete & Next Action Card */}
//                   <div className="glass-card rounded-2xl p-4 border border-border/60 flex flex-wrap items-center justify-between gap-3">
//                     <Button
//                       variant="outline"
//                       disabled={!prevLesson}
//                       onClick={() => prevLesson && goToLesson(prevLesson.id)}
//                       className="gap-1.5 text-xs sm:text-sm"
//                     >
//                       <ChevronRight className="w-4 h-4" />
//                       {prevLesson ? `السابق: ${prevLesson.titleAr}` : "بداية المنهج"}
//                     </Button>
//
//                     {nextLesson ? (
//                       <Button
//                         onClick={handleCompleteAndNext}
//                         className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-900/15 text-xs sm:text-sm"
//                       >
//                         {!completedIdSet.has(lesson.id) && (
//                           <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-mono" dir="ltr">
//                             <Zap className="w-2.5 h-2.5 fill-current" />
//                             +20 XP
//                           </span>
//                         )}
//                         <span>
//                           {completedIdSet.has(lesson.id)
//                             ? `التالي: ${nextLesson.titleAr}`
//                             : `أكمل وانتقل: ${nextLesson.titleAr}`}
//                         </span>
//                         <ChevronLeft className="w-4 h-4" />
//                       </Button>
//                     ) : (
//                       <Button
//                         onClick={handleCompleteAndNext}
//                         className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-white shadow-md text-xs sm:text-sm"
//                       >
//                         <Trophy className="w-4 h-4" />
//                         تقدّم للاختبار الشامل (25 سؤال)
//                       </Button>
//                     )}
//                   </div>
//                 </>
//               )}
//
//               {/* ==================== FREE PLAYGROUND MODE ==================== */}
//               {mode === "playground" && (
//                 <div className="glass-card rounded-2xl overflow-hidden border border-border/60">
//                   <div className="p-4 sm:p-5 border-b border-border/60 flex flex-wrap items-center justify-between gap-3">
//                     <div>
//                       <h2 className="text-lg font-bold flex items-center gap-2">
//                         <Terminal className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//                         مختبر C# الحر — CIC Compiler Sandbox
//                       </h2>
//                       <p className="text-xs text-muted-foreground mt-0.5">
//                         اكتب أي كود C# أو OOP وجربه فوراً — اختر قالباً جاهزاً أو ابدأ من الصفر:
//                       </p>
//                     </div>
//                     <div className="flex flex-wrap items-center gap-1.5">
//                       {PLAYGROUND_TEMPLATES.map((tpl, i) => (
//                         <Button
//                           key={i}
//                           size="sm"
//                           variant="outline"
//                           className="h-7 text-xs"
//                           onClick={() => {
//                             playClickSfx();
//                             setFreeStarter(tpl);
//                             setFreeCode(tpl.code);
//                             setFreeStdin(tpl.stdin || "");
//                             setFreeResult(null);
//                           }}
//                         >
//                           {tpl.label}
//                         </Button>
//                       ))}
//                       <Button
//                         size="sm"
//                         onClick={handleRunFreeCode}
//                         className="h-8 text-xs gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
//                       >
//                         <Play className="w-3.5 h-3.5 fill-current" />
//                         تشغيل الكود
//                       </Button>
//                     </div>
//                   </div>
//
//                   <div className="grid grid-cols-1 xl:grid-cols-12">
//                     <div className="xl:col-span-7 bg-[#0d1117] p-4 border-b xl:border-b-0 xl:border-e border-slate-800">
//                       <textarea
//                         dir="ltr"
//                         spellCheck={false}
//                         value={freeCode}
//                         onChange={(e) => setFreeCode(e.target.value)}
//                         onKeyDown={(e) => handleEditorKeyDown(e, freeCode, setFreeCode)}
//                         rows={20}
//                         className="w-full bg-transparent text-[#e6edf3] font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none resize-y"
//                       />
//                       {freeCode.includes("Console.ReadLine") && (
//                         <div className="mt-3 pt-3 border-t border-slate-800">
//                           <label className="text-[11px] text-sky-400 block mb-1">Console.ReadLine Input:</label>
//                           <textarea
//                             dir="ltr"
//                             rows={2}
//                             value={freeStdin}
//                             onChange={(e) => setFreeStdin(e.target.value)}
//                             className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
//                           />
//                         </div>
//                       )}
//                     </div>
//                     <div className="xl:col-span-5 bg-[#161b22] p-4 min-h-[260px]">
//                       <div className="text-xs font-semibold text-slate-300 border-b border-slate-800 pb-2 mb-3 flex items-center justify-between">
//                         <span>النتيجة (Output)</span>
//                         {freeResult && <span className="font-mono text-sky-400">{freeResult.durationMs}ms</span>}
//                       </div>
//                       {!freeResult ? (
//                         <p className="text-xs text-slate-400 py-8 text-center">اضغط «تشغيل الكود» لتنفيذ البرنامج هنا.</p>
//                       ) : freeResult.ok ? (
//                         <pre dir="ltr" className="text-xs sm:text-[13px] font-mono text-sky-300 whitespace-pre-wrap">
//                           {freeResult.output || "(No output)"}
//                         </pre>
//                       ) : (
//                         <div className="text-xs font-mono text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-xl p-3">
//                           {freeResult.error}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               )}
//
//               {/* ==================== FINAL 25-QUESTION EXAM MODE ==================== */}
//               {mode === "quiz" && (
//                 <div className="space-y-5">
//                   <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/30 bg-gradient-to-l from-amber-500/[0.08] to-background">
//                     <div className="flex flex-wrap items-center justify-between gap-3">
//                       <div>
//                         <h2 className="text-xl font-display font-bold flex items-center gap-2">
//                           <Trophy className="w-5 h-5 text-amber-500" />
//                           الاختبار الشامل: C# &amp; Object-Oriented Programming (CS 210)
//                         </h2>
//                         <p className="text-xs sm:text-sm text-muted-foreground mt-1">
//                           25 سؤالاً تغطي منهج C# و OOP بالكامل — احصل على 70% فأكثر لفتح شارة إتمام المسار!
//                         </p>
//                       </div>
//                       <div className="flex items-center gap-2">
//                         <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
//                           تمت الإجابة: {Object.keys(quizAnswers).length} / {CSHARP_FINAL_QUIZ.length}
//                         </span>
//                         {quizSubmitted && (
//                           <Button
//                             size="sm"
//                             variant="outline"
//                             onClick={() => {
//                               playClickSfx();
//                               setQuizAnswers({});
//                               setQuizSubmitted(false);
//                             }}
//                             className="gap-1.5 text-xs"
//                           >
//                             <RotateCcw className="w-3.5 h-3.5" />
//                             إعادة الاختبار
//                           </Button>
//                         )}
//                       </div>
//                     </div>
//
//                     {quizSubmitted && (
//                       <div className="mt-4 p-4 rounded-xl border border-blue-500/25 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
//                         <div className="flex items-center gap-3">
//                           <Award className="w-10 h-10 text-amber-500 shrink-0" />
//                           <div>
//                             <div className="text-base font-extrabold text-foreground">
//                               نتيجتك: {quizScore} / {CSHARP_FINAL_QUIZ.length} (
//                               {Math.round((quizScore / CSHARP_FINAL_QUIZ.length) * 100)}%)
//                             </div>
//                             <div className="text-xs text-muted-foreground">
//                               {quizScore >= 18
//                                 ? "🎓 مبروك! حصلت على شارة «مُتقن سي شارب و OOP مع CIC!» — جاهز لامتحان CS 210!"
//                                 : "مجهود ممتاز! راجع التوضيحات بالأسفل وحاول مرة تانية للوصول لـ 70% فأكثر."}
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//
//                   <div className="space-y-3.5">
//                     {CSHARP_FINAL_QUIZ.map((q) => {
//                       const picked = quizAnswers[q.id];
//                       return (
//                         <div key={q.id} className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-3">
//                           <div className="flex items-start justify-between gap-2">
//                             <h3 className="text-sm font-bold text-foreground leading-relaxed">
//                               <span className="text-primary me-1.5">س{q.id}.</span>
//                               {q.question}
//                             </h3>
//                             <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0">
//                               {q.topic}
//                             </span>
//                           </div>
//
//                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                             {q.options.map((opt, idx) => {
//                               const isSelected = picked === idx;
//                               const isRight = idx === q.correctIndex;
//                               let styleCls = "border-border/70 bg-background/70 hover:border-primary/40";
//                               if (!quizSubmitted && isSelected) {
//                                 styleCls = "border-primary bg-primary/12 text-primary font-semibold";
//                               } else if (quizSubmitted) {
//                                 if (isRight) {
//                                   styleCls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-semibold";
//                                 } else if (isSelected) {
//                                   styleCls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
//                                 } else {
//                                   styleCls = "border-border/40 opacity-65";
//                                 }
//                               }
//                               return (
//                                 <button
//                                   key={idx}
//                                   type="button"
//                                   disabled={quizSubmitted}
//                                   onClick={() => {
//                                     playClickSfx();
//                                     setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }));
//                                   }}
//                                   className={`text-start px-3 py-2 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${styleCls}`}
//                                 >
//                                   <span>{opt}</span>
//                                   {quizSubmitted && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
//                                   {quizSubmitted && isSelected && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
//                                 </button>
//                               );
//                             })}
//                           </div>
//
//                           {quizSubmitted && (
//                             <div className="text-xs text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2">
//                               <strong className="text-foreground">الشرح: </strong>
//                               {q.explanation}
//                             </div>
//                           )}
//                         </div>
//                       );
//                     })}
//                   </div>
//
//                   {!quizSubmitted && (
//                     <div className="flex justify-center pt-2">
//                       <Button
//                         size="lg"
//                         onClick={() => {
//                           playClickSfx();
//                           setQuizSubmitted(true);
//                           window.scrollTo({ top: 0, behavior: "smooth" });
//                         }}
//                         className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8"
//                       >
//                         <CheckCircle2 className="w-5 h-5" />
//                         تصحيح الاختبار وعرض النتيجة
//                       </Button>
//                     </div>
//                   )}
//                 </div>
//               )}
//         </SlideableRightSidebar>
//       )}
//
//       {/* Embedded AI Programming Tutor linked directly to /api/gemini */}
//       <CodeAiTutorPanel
//         language="csharp"
//         lesson={lesson}
//         lessonSummaryAr={lesson ? arLessons?.[lesson.id]?.summaryAr : undefined}
//         currentCode={mode === "playground" ? freeCode : undefined}
//         lastOutput={mode === "playground" ? (freeResult?.ok ? freeResult.output : freeResult?.error) : undefined}
//       />
//     </div>
//   );
// }
//