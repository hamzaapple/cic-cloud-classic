// import { useState, useEffect, useMemo } from "react";
// import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
// import {
//   Cpu,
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
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { toast } from "sonner";
// import { useSeo, buildBreadcrumbJsonLd, SITE_NAME, SITE_ORIGIN } from "@/lib/seo";
// import { playClickSfx } from "@/hooks/use-sfx";
// import { runAsmCode, type AsmRunResult } from "@/lib/asm-runner";
// import {
//   loadAsmBundle,
//   loadAsmArabicLessons,
//   loadAsmArabicExercises,
//   loadAsmCompletedIds,
//   saveAsmCompletedIds,
//   loadAsmCompletedExerciseKeys,
//   saveAsmCompletedExerciseKeys,
//   ASM_FINAL_QUIZ,
//   type AsmBundle,
// } from "@/data/assembly-curriculum-types";
// import {
//   loadCSharpContentLang,
//   saveCSharpContentLang,
//   type W3Lesson,
//   type CSharpContentLang,
//   type ArabicLessonsMap,
//   type ArabicExercisesMap,
// } from "@/data/csharp-w3-types";
// import { W3LessonCanvas } from "@/components/csharp/W3LessonCanvas";
// import { W3ExerciseRunner } from "@/components/csharp/W3ExerciseRunner";
// import { ContentLangToggle } from "@/components/csharp/ContentLangToggle";
// import { SlideableRightSidebar } from "@/components/csharp/SlideableRightSidebar";
// import { LearnCurriculumSidebar } from "@/components/csharp/LearnCurriculumSidebar";
// import { CodeAiTutorPanel } from "@/components/csharp/CodeAiTutorPanel";
//
// const COA_CS_COURSE_ID = "9fa35c19-bb3a-420b-934c-5f510d23bba1";
// const COA_AI_COURSE_ID = "b14a5e5c-da49-4d20-bd71-70a7ae38d1ea";
// const SIDEBAR_COLLAPSED_KEY = "cic_asm_sidebar_collapsed_v1";
//
// const GROUP_ACCENTS: Record<string, string> = {
//   "COA Basics (Sec 1–2)": "from-blue-600 to-indigo-500",
//   "8086 Basics & Bitwise (Sec 3)": "from-sky-500 to-blue-600",
//   "MUL & DIV (Sec 4)": "from-violet-500 to-purple-500",
//   "CMP & Jumps (Sec 5)": "from-amber-500 to-orange-500",
//   "Loops & Arrays (Sec 6–7)": "from-rose-500 to-pink-500",
//   "Cache & Performance (Sec 8–10)": "from-slate-600 to-blue-600",
// };
//
// const ASM_PLAYGROUND_TEMPLATES: Array<{ label: string; code: string }> = [
//   {
//     label: "Swap XCHG (Sec 3)",
//     code: `; Section 3 — Swap AX & BX using XCHG
// .model small
// .data
// .code
// mov ax, 223h
// mov bx, 253h
// xchg ax, bx
// mov ah, 4ch
// int 21h
// end`,
//   },
//   {
//     label: "Shift & Rotate 23C5h (Sec 3)",
//     code: `; Section 3 — SHL, SHR, ROL, ROR on 23C5h
// .model small
// .data
// .code
// mov ax, 23c5h
// mov bx, 23c5h
// mov cx, 23c5h
// mov dx, 23c5h
// shl ax, 1
// shr bx, 1
// rol cx, 1
// ror dx, 1
// mov ah, 4ch
// int 21h
// end`,
//   },
//   {
//     label: "7Fh vs 80h Signed (Sec 5)",
//     code: `; Section 5 — Signed comparison (JG): 7Fh (+127) > 80h (-128)
// .model small
// .data
//   high db ?
//   low  db ?
// .code
//   mov ax, @data
//   mov ds, ax
//   mov al, 7fh
//   mov bl, 80h
//   cmp al, bl
//   jg first_is_larger
//   mov high, bl
//   mov low, al
//   jmp done
// first_is_larger:
//   mov high, al
//   mov low, bl
// done:
//   mov ah, 4ch
//   int 21h
// end`,
//   },
//   {
//     label: "Factorial 5! (Sec 6)",
//     code: `; Section 6 — Factorial of 5 using LOOP (5! = 120 = 0078h)
// .model small
// .data
// .code
//   mov cx, 5
//   mov ax, 1
// fact_loop:
//   mul cx
//   loop fact_loop
//   mov ah, 4ch
//   int 21h
// end`,
//   },
//   {
//     label: "Array Search DW (Sec 7)",
//     code: `; Section 7 — Linear Search in Word Array (key = 5 -> count = 4)
// .model small
// .data
//   arr   dw 2, 4, 3, 5, 1, 6, 7
//   key   dw 5
//   count dw 0
// .code
//   mov ax, @data
//   mov ds, ax
//   lea bx, arr
//   mov si, 0
//   mov cx, 7
//   mov dx, key
// search_loop:
//   inc count
//   cmp [bx][si], dx
//   je found
//   add si, 2
//   loop search_loop
// found:
//   mov ah, 4ch
//   int 21h
// end`,
//   },
// ];
//
// type PageMode = "learn" | "exercises" | "playground" | "quiz";
//
// export default function LearnAssemblyPage() {
//   const { lessonId } = useParams<{ lessonId?: string }>();
//   const [searchParams, setSearchParams] = useSearchParams();
//   const navigate = useNavigate();
//
//   const coaCourseId = useMemo(() => {
//     try {
//       return localStorage.getItem("cic_dept_context") === "ai_cyber"
//         ? COA_AI_COURSE_ID
//         : COA_CS_COURSE_ID;
//     } catch {
//       return COA_CS_COURSE_ID;
//     }
//   }, []);
//
//   const initialExerciseParam = searchParams.get("exercise");
//   const [mode, setMode] = useState<PageMode>(initialExerciseParam ? "exercises" : "learn");
//   const [activeExerciseTopic, setActiveExerciseTopic] = useState<string>(
//     initialExerciseParam || "coa_basics"
//   );
//
//   const [bundle, setBundle] = useState<AsmBundle | null>(null);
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
//   const [completedIds, setCompletedIds] = useState<string[]>(() => loadAsmCompletedIds());
//   const [completedExKeys, setCompletedExKeys] = useState<string[]>(() => loadAsmCompletedExerciseKeys());
//
//   // Free 8086 Playground State
//   const [freeCode, setFreeCode] = useState(ASM_PLAYGROUND_TEMPLATES[0].code);
//   const [freeResult, setFreeResult] = useState<AsmRunResult | null>(() =>
//     runAsmCode(ASM_PLAYGROUND_TEMPLATES[0].code)
//   );
//
//   // Final Quiz State
//   const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
//   const [quizSubmitted, setQuizSubmitted] = useState(false);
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
//   // Load Year 2 CS 220 Assembly bundle (24 lessons, 9 exercise suites / 46 questions, 24 demos)
//   useEffect(() => {
//     let active = true;
//     loadAsmBundle()
//       .then((data) => {
//         if (active) setBundle(data);
//       })
//       .catch((err) => {
//         if (active) setBundleError(err?.message || "تعذر تحميل منهج لغة التجميع 8086 التفاعلي");
//       });
//     return () => {
//       active = false;
//     };
//   }, []);
//
//   // Lazily load meaning-based Arabic translations ONLY when Arabic mode is selected
//   useEffect(() => {
//     if (contentLang !== "ar") return;
//     if (arLessons && arExercises) return;
//     let active = true;
//     setArLoading(true);
//     Promise.all([loadAsmArabicLessons(), loadAsmArabicExercises()])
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
//   useEffect(() => {
//     const exParam = searchParams.get("exercise");
//     if (exParam) {
//       setActiveExerciseTopic(exParam);
//       setMode("exercises");
//     }
//   }, [searchParams]);
//
//   const lessons = bundle?.lessons || [];
//   const exercises = bundle?.exercises || [];
//   const demos = bundle?.demos || {};
//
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
//   const activeLessonIndex = useMemo(() => {
//     if (lessons.length === 0) return 0;
//     if (!lessonId) return 0;
//     const norm = lessonId.trim().toLowerCase();
//     const idx = lessons.findIndex(
//       (l) =>
//         l.id.toLowerCase() === norm ||
//         l.slug.toLowerCase() === norm ||
//         l.slug.replace(/^asm_/, "").replace(/_/g, "-") === norm
//     );
//     return idx >= 0 ? idx : 0;
//   }, [lessons, lessonId]);
//
//   const lesson: W3Lesson | undefined = lessons[activeLessonIndex];
//   const prevLesson = activeLessonIndex > 0 ? lessons[activeLessonIndex - 1] : null;
//   const nextLesson = activeLessonIndex < lessons.length - 1 ? lessons[activeLessonIndex + 1] : null;
//
//   useSeo(
//     lessonId && lesson
//       ? {
//           title: `${lesson.titleAr} — ${lesson.titleEn} | تعلم 8086 Assembly | CIC Cloud`,
//           description:
//             arLessons?.[lesson.id]?.summaryAr ||
//             `شرح تفاعلي لدرس ${lesson.titleAr} (${lesson.titleEn}) في لغة التجميع 8086 Assembly وتنظيم الحاسب (CS 220) مع محاكي معالج 8086 على CIC Cloud.`,
//           keywords: `${lesson.titleAr}, ${lesson.titleEn}, شرح 8086 Assembly بالعربي, تنظيم الحاسب, CS 220, CIC Cloud`,
//           canonicalPath: `/learn/assembly/${lesson.id}`,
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
//               url: `${SITE_ORIGIN}/learn/assembly/${lesson.id}`,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             buildBreadcrumbJsonLd([
//               { name: "الرئيسية", path: "/" },
//               { name: "تعلم 8086 Assembly", path: "/learn/assembly" },
//               { name: lesson.titleAr, path: `/learn/assembly/${lesson.id}` },
//             ]),
//           ],
//         }
//       : {
//           title: "تعلم 8086 Assembly وتنظيم الحاسب بالعربي مع محاكي تفاعلي | CIC Cloud",
//           description:
//             "شرح تفاعلي كامل لمادة تنظيم الحاسب ولغة التجميع 8086 Assembly (24 درساً + محاكي معالج 8086 داخل المتصفح + تمارين محلولة) — منهج CS 220.",
//           keywords: "شرح 8086 Assembly بالعربي, تنظيم الحاسب, Computer Organization, CS 220, محاكي 8086 اونلاين, CIC Cloud",
//           canonicalPath: "/learn/assembly",
//           jsonLd: [
//             {
//               "@context": "https://schema.org",
//               "@type": "Course",
//               name: "تعلم 8086 Assembly وتنظيم الحاسب — Computer Organization (CS 220)",
//               courseCode: "CS 220",
//               isAccessibleForFree: true,
//               inLanguage: ["ar", "en"],
//               url: `${SITE_ORIGIN}/learn/assembly`,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             buildBreadcrumbJsonLd([
//               { name: "الرئيسية", path: "/" },
//               { name: "تعلم 8086 Assembly", path: "/learn/assembly" },
//             ]),
//           ],
//         },
//     [lessonId, lesson?.id, arLessons?.[lesson?.id || ""]?.summaryAr]
//   );
//
//   const markCompleted = (id: string, forceComplete = false) => {
//     setCompletedIds((prev) => {
//       const exists = prev.includes(id);
//       if (exists && forceComplete) return prev;
//       const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
//       saveAsmCompletedIds(next);
//       return next;
//     });
//   };
//
//   const markExerciseSolved = (key: string) => {
//     setCompletedExKeys((prev) => {
//       if (prev.includes(key)) return prev;
//       const next = [...prev, key];
//       saveAsmCompletedExerciseKeys(next);
//       return next;
//     });
//     if (lesson && key.startsWith(`${lesson.exerciseTopic}:`)) {
//       markCompleted(lesson.id, true);
//     }
//   };
//
//   const goToLesson = (idOrSlug: string) => {
//     playClickSfx();
//     const cleaned = idOrSlug
//       .replace(/^asm_/, "")
//       .replace(/_/g, "-");
//     setMode("learn");
//     setSidebarOpen(false);
//     navigate(`/learn/assembly/${cleaned}`);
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
//     setFreeResult(runAsmCode(freeCode));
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
//     for (const q of ASM_FINAL_QUIZ) {
//       if (quizAnswers[q.id] === q.correctIndex) correct++;
//     }
//     return correct;
//   }, [quizAnswers]);
//
//   const sidebarNode = (
//     <LearnCurriculumSidebar
//       trackLabel="مسار Assembly 8086"
//       searchPlaceholder="ابحث في الدروس (MUL, CMP, LOOP, Cache)..."
//       lessons={lessons}
//       activeLessonId={lesson?.id}
//       mode={mode}
//       completedIdSet={completedIdSet}
//       solvedExercisesCount={completedExKeys.length}
//       exerciseCountByTopic={exerciseCountByTopic}
//       totalExercisesCount={totalExercisesCount}
//       examLabel="15 سؤال CS 220"
//       groupAccents={GROUP_ACCENTS}
//       onSelectLesson={goToLesson}
//       onOpenExercises={() => openExerciseArena(lesson?.exerciseTopic || "coa_basics")}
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
//     <div className="min-h-screen pb-20 pt-20 sm:pt-24 px-3 sm:px-6 max-w-[1440px] mx-auto" dir="rtl">
//       {/* Top Learning Path Classic Header */}
//       <div className="classic-card border-t-[5px] border-t-[#33afe1] p-4 sm:p-5 mb-5">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div className="space-y-1.5">
//             <div className="flex flex-wrap items-center gap-2">
//               <Link
//                 to={`/course/${coaCourseId}`}
//                 className="inline-flex items-center gap-1 text-xs font-bold text-[#33afe1] hover:underline"
//               >
//                 <ArrowRight className="w-3.5 h-3.5" />
//                 العودة لمقرر Computer Organization & Assembly (CS 220)
//               </Link>
//               <span className="text-muted-foreground/50">|</span>
//               <span className="classic-tag">CS 220 • Intel 8086 (سكشن 1 – 10)</span>
//             </div>
//             <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2.5 text-foreground">
//               <Cpu className="w-7 h-7 text-[#33afe1] stroke-[1.8] shrink-0" />
//               تعلّم لغة التجميع (Assembly) مع CIC
//             </h1>
//             <p className="text-xs sm:text-sm text-muted-foreground">
//               {lessons.length || 24} درساً تفاعلياً باللغتين الإنجليزية والعربية بالمعنى •{" "}
//               {Object.keys(demos).length || 24} برنامج Intel 8086 قابل للتشغيل الحيّ مع الـ Registers والأعلام •{" "}
//               {exercises.length || 9} مجموعات تمارين ({totalExercisesCount || 46} تمريناً) + مساعد AI مدمج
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
//                 فهرس الدروس ({lessons.length || 24})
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
//                 الدروس ({lessons.length || 24})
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
//                 التمارين ({totalExercisesCount || 46})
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
//                 محاكي 8086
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
//             جاري تحميل منهج تنظيم الحاسب ولغة التجميع 8086 (24 درساً و 46 تمريناً)...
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
//           languageLabel="8086 Assembly"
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
//           {/* ==================== LEARN MODE ==================== */}
//           {mode === "learn" && lesson && (
//             <>
//               <div className="glass-card rounded-2xl p-5 sm:p-6 border border-border/60 space-y-4">
//                 <div className="flex flex-wrap items-center justify-between gap-2">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <span
//                       className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-gradient-to-r ${
//                         GROUP_ACCENTS[lesson.group] || "from-[#2563eb] to-teal-500"
//                       }`}
//                     >
//                       {lesson.groupAr}
//                     </span>
//                     <span className="text-xs text-muted-foreground font-mono" dir="ltr">
//                       {lesson.titleEn}
//                     </span>
//                   </div>
//
//                   <div className="flex flex-wrap items-center gap-2">
//                     <ContentLangToggle
//                       value={contentLang}
//                       onChange={handleChangeContentLang}
//                       loading={arLoading}
//                     />
//                     {lesson.exerciseTopic && (
//                       <button
//                         type="button"
//                         onClick={() => openExerciseArena(lesson.exerciseTopic!)}
//                         className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 hover:bg-blue-600/25 transition-colors cursor-pointer"
//                       >
//                         <ListChecks className="w-3 h-3" />
//                         تمارين الدرس ({exerciseCountByTopic[lesson.exerciseTopic] || 0})
//                       </button>
//                     )}
//                     <Button
//                       size="sm"
//                       variant={completedIdSet.has(lesson.id) ? "default" : "outline"}
//                       onClick={() => {
//                         playClickSfx();
//                         markCompleted(lesson.id);
//                       }}
//                       className={`h-7 text-xs gap-1.5 rounded-full ${
//                         completedIdSet.has(lesson.id)
//                           ? "bg-blue-600 hover:bg-blue-700 text-white"
//                           : ""
//                       }`}
//                     >
//                       <CheckCircle2 className="w-3.5 h-3.5" />
//                       {completedIdSet.has(lesson.id) ? "مكتمل" : "تحديد كمكتمل"}
//                     </Button>
//                   </div>
//                 </div>
//
//                 <div>
//                   <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground">
//                     {activeLessonIndex + 1}. {lesson.titleAr}
//                   </h2>
//                   <p className="text-xs text-muted-foreground font-mono mt-0.5" dir="ltr">
//                     {lesson.titleEn}
//                   </p>
//                 </div>
//
//                 <div className="space-y-2.5 pt-2 border-t border-border/50">
//                   <div className="flex items-center justify-between gap-2">
//                     <Button
//                       size="sm"
//                       variant="outline"
//                       disabled={!prevLesson}
//                       onClick={() => prevLesson && goToLesson(prevLesson.id)}
//                       className="gap-1 text-xs"
//                     >
//                       <ChevronRight className="w-4 h-4" />
//                       الدرس السابق
//                     </Button>
//                     <span className="text-xs text-muted-foreground font-medium">
//                       درس {activeLessonIndex + 1} من {lessons.length}
//                     </span>
//                     {nextLesson ? (
//                       <Button
//                         size="sm"
//                         onClick={() => goToLesson(nextLesson.id)}
//                         className="gap-1 text-xs bg-blue-600 hover:bg-blue-700 text-white"
//                       >
//                         الدرس التالي
//                         <ChevronLeft className="w-4 h-4" />
//                       </Button>
//                     ) : (
//                       <Button
//                         size="sm"
//                         onClick={() => setMode("quiz")}
//                         className="gap-1 text-xs bg-amber-500 hover:bg-amber-600 text-white"
//                       >
//                         الاختبار الشامل
//                         <Trophy className="w-3.5 h-3.5" />
//                       </Button>
//                     )}
//                   </div>
//                   <div className="h-1 rounded-full bg-secondary overflow-hidden">
//                     <div
//                       className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-500 transition-all duration-300"
//                       style={{
//                         width: `${Math.round(((activeLessonIndex + 1) / Math.max(1, lessons.length)) * 100)}%`,
//                       }}
//                     />
//                   </div>
//                 </div>
//               </div>
//
//               <W3LessonCanvas
//                 language="assembly"
//                 lesson={lesson}
//                 demos={demos}
//                 contentLang={contentLang}
//                 onChangeContentLang={handleChangeContentLang}
//                 arTranslation={arLessons?.[lesson.id] || null}
//                 arLoading={arLoading}
//                 onNavigateSlug={(slug) => goToLesson(slug)}
//               />
//
//               {lesson.exerciseTopic && exercises.some((e) => e.topicSlug === lesson.exerciseTopic) && (
//                 <W3ExerciseRunner
//                   embedded
//                   languageLabel="8086 Assembly"
//                   allTopics={exercises}
//                   topicSlug={lesson.exerciseTopic}
//                   onSelectTopic={(slug) => openExerciseArena(slug)}
//                   onOpenFullArena={(slug) => openExerciseArena(slug)}
//                   completedKeys={completedExKeys}
//                   onMarkSolved={markExerciseSolved}
//                   contentLang={contentLang}
//                   onChangeContentLang={handleChangeContentLang}
//                   arExercises={arExercises}
//                   arLoading={arLoading}
//                 />
//               )}
//
//               <div className="glass-card rounded-2xl p-4 border border-border/60 flex flex-wrap items-center justify-between gap-3">
//                 <Button
//                   variant="outline"
//                   disabled={!prevLesson}
//                   onClick={() => prevLesson && goToLesson(prevLesson.id)}
//                   className="gap-1.5 text-xs sm:text-sm"
//                 >
//                   <ChevronRight className="w-4 h-4" />
//                   {prevLesson ? `السابق: ${prevLesson.titleAr}` : "بداية المنهج"}
//                 </Button>
//
//                 {nextLesson ? (
//                   <Button
//                     onClick={handleCompleteAndNext}
//                     className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-900/15 text-xs sm:text-sm"
//                   >
//                     {!completedIdSet.has(lesson.id) && (
//                       <span
//                         className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-mono"
//                         dir="ltr"
//                       >
//                         <Zap className="w-2.5 h-2.5 fill-current" />
//                         +20 XP
//                       </span>
//                     )}
//                     <span>
//                       {completedIdSet.has(lesson.id)
//                         ? `التالي: ${nextLesson.titleAr}`
//                         : `أكمل وانتقل: ${nextLesson.titleAr}`}
//                     </span>
//                     <ChevronLeft className="w-4 h-4" />
//                   </Button>
//                 ) : (
//                   <Button
//                     onClick={handleCompleteAndNext}
//                     className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-white shadow-md text-xs sm:text-sm"
//                   >
//                     <Trophy className="w-4 h-4" />
//                     تقدّم للاختبار الشامل (15 سؤال)
//                   </Button>
//                 )}
//               </div>
//             </>
//           )}
//
//           {/* ==================== FREE 8086 ASSEMBLY PLAYGROUND MODE ==================== */}
//           {mode === "playground" && (
//             <div className="glass-card rounded-2xl overflow-hidden border border-border/60">
//               <div className="p-4 sm:p-5 border-b border-border/60 flex flex-wrap items-center justify-between gap-3">
//                 <div>
//                   <h2 className="text-lg font-bold flex items-center gap-2">
//                     <Cpu className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//                     محاكي معالج Intel 8086 الحر — CIC 8086 Emulator (CS 220)
//                   </h2>
//                   <p className="text-xs text-muted-foreground mt-0.5">
//                     اكتب أي برنامج 8086 Assembly (MOV, XCHG, MUL, DIV, SHL/ROR, CMP, Jcc, LOOP, Arrays) وشوف قيم الـ Registers والأعلام والذاكرة لحظياً:
//                   </p>
//                 </div>
//                 <div className="flex flex-wrap items-center gap-1.5">
//                   {ASM_PLAYGROUND_TEMPLATES.map((tpl, i) => (
//                     <Button
//                       key={i}
//                       size="sm"
//                       variant="outline"
//                       className="h-7 text-xs"
//                       onClick={() => {
//                         playClickSfx();
//                         setFreeCode(tpl.code);
//                         setFreeResult(runAsmCode(tpl.code));
//                       }}
//                     >
//                       {tpl.label}
//                     </Button>
//                   ))}
//                   <Button
//                     size="sm"
//                     onClick={handleRunFreeCode}
//                     className="h-8 text-xs gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
//                   >
//                     <Play className="w-3.5 h-3.5 fill-current" />
//                     تشغيل 8086
//                   </Button>
//                 </div>
//               </div>
//
//               <div className="grid grid-cols-1 xl:grid-cols-12">
//                 <div className="xl:col-span-7 bg-[#0d1117] p-4 border-b xl:border-b-0 xl:border-e border-slate-800">
//                   <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2" dir="ltr">
//                     <span className="font-mono">main.asm — Intel 8086</span>
//                     <span>{freeCode.split("\n").length} lines</span>
//                   </div>
//                   <textarea
//                     dir="ltr"
//                     spellCheck={false}
//                     value={freeCode}
//                     onChange={(e) => setFreeCode(e.target.value)}
//                     onKeyDown={(e) => handleEditorKeyDown(e, freeCode, setFreeCode)}
//                     rows={18}
//                     className="w-full bg-transparent text-[#e6edf3] font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none resize-y"
//                   />
//                 </div>
//                 <div className="xl:col-span-5 bg-[#161b22] p-4 min-h-[260px]">
//                   <div className="text-xs font-semibold text-slate-300 border-b border-slate-800 pb-2 mb-3 flex items-center justify-between">
//                     <span>حالة المعالج والذاكرة (8086 State)</span>
//                     {freeResult && <span className="font-mono text-sky-400">{freeResult.durationMs}ms</span>}
//                   </div>
//                   {!freeResult ? (
//                     <p className="text-xs text-slate-400 py-8 text-center">
//                       اضغط «تشغيل 8086» لتنفيذ الكود ورؤية المسجّلات والأعلام.
//                     </p>
//                   ) : freeResult.ok ? (
//                     <pre
//                       dir="ltr"
//                       className="text-xs sm:text-[13px] font-mono text-sky-300 whitespace-pre-wrap leading-relaxed"
//                     >
//                       {freeResult.output || "(No output)"}
//                     </pre>
//                   ) : (
//                     <div className="text-xs font-mono text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-xl p-3">
//                       {freeResult.error}
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           )}
//
//           {/* ==================== FINAL 15-QUESTION CS 220 EXAM MODE ==================== */}
//           {mode === "quiz" && (
//             <div className="space-y-5">
//               <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/30 bg-gradient-to-l from-amber-500/[0.08] to-background">
//                 <div className="flex flex-wrap items-center justify-between gap-3">
//                   <div>
//                     <h2 className="text-xl font-display font-bold flex items-center gap-2">
//                       <Trophy className="w-5 h-5 text-amber-500" />
//                       الاختبار الشامل: تنظيم الحاسب ولغة التجميع (CS 220)
//                     </h2>
//                     <p className="text-xs sm:text-sm text-muted-foreground mt-1">
//                       15 سؤالاً تغطي السكاشن من 1 لحد 10 (COA، 8086، MUL/DIV، Jumps، Loops، Arrays، Cache Mapping، CPI/MIPS) — احصل على 70% فأكثر لإتقان المنهج!
//                     </p>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
//                       تمت الإجابة: {Object.keys(quizAnswers).length} / {ASM_FINAL_QUIZ.length}
//                     </span>
//                     {quizSubmitted && (
//                       <Button
//                         size="sm"
//                         variant="outline"
//                         onClick={() => {
//                           playClickSfx();
//                           setQuizAnswers({});
//                           setQuizSubmitted(false);
//                         }}
//                         className="gap-1.5 text-xs"
//                       >
//                         <RotateCcw className="w-3.5 h-3.5" />
//                         إعادة الاختبار
//                       </Button>
//                     )}
//                   </div>
//                 </div>
//
//                 {quizSubmitted && (
//                   <div className="mt-4 p-4 rounded-xl border border-blue-500/25 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
//                     <div className="flex items-center gap-3">
//                       <Award className="w-10 h-10 text-amber-500 shrink-0" />
//                       <div>
//                         <div className="text-base font-extrabold text-foreground">
//                           نتيجتك: {quizScore} / {ASM_FINAL_QUIZ.length} (
//                           {Math.round((quizScore / ASM_FINAL_QUIZ.length) * 100)}%)
//                         </div>
//                         <div className="text-xs text-muted-foreground">
//                           {quizScore >= 11
//                             ? "🎓 ممتاز! جاهز تماماً لامتحان العملي والنظري في Computer Organization & Assembly (CS 220)!"
//                             : "مجهود جميل! راجع الشرح تحت كل سؤال وحاول تاني للوصول لـ 70% فأكثر."}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>
//
//               <div className="space-y-3.5">
//                 {ASM_FINAL_QUIZ.map((q) => {
//                   const picked = quizAnswers[q.id];
//                   return (
//                     <div key={q.id} className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-3">
//                       <div className="flex items-start justify-between gap-2">
//                         <h3 className="text-sm font-bold text-foreground leading-relaxed">
//                           <span className="text-primary me-1.5">س{q.id}.</span>
//                           {q.question}
//                         </h3>
//                         <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0">
//                           {q.topic}
//                         </span>
//                       </div>
//
//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                         {q.options.map((opt, idx) => {
//                           const isSelected = picked === idx;
//                           const isRight = idx === q.correctIndex;
//                           let styleCls = "border-border/70 bg-background/70 hover:border-primary/40";
//                           if (!quizSubmitted && isSelected) {
//                             styleCls = "border-primary bg-primary/12 text-primary font-semibold";
//                           } else if (quizSubmitted) {
//                             if (isRight) {
//                               styleCls =
//                                 "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-semibold";
//                             } else if (isSelected) {
//                               styleCls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
//                             } else {
//                               styleCls = "border-border/40 opacity-65";
//                             }
//                           }
//                           return (
//                             <button
//                               key={idx}
//                               type="button"
//                               disabled={quizSubmitted}
//                               onClick={() => {
//                                 playClickSfx();
//                                 setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }));
//                               }}
//                               className={`text-start px-3 py-2 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${styleCls}`}
//                             >
//                               <span>{opt}</span>
//                               {quizSubmitted && isRight && (
//                                 <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
//                               )}
//                               {quizSubmitted && isSelected && !isRight && (
//                                 <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
//                               )}
//                             </button>
//                           );
//                         })}
//                       </div>
//
//                       {quizSubmitted && (
//                         <div className="text-xs text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2">
//                           <strong className="text-foreground">الشرح: </strong>
//                           {q.explanation}
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })}
//               </div>
//
//               {!quizSubmitted && (
//                 <div className="flex justify-center pt-2">
//                   <Button
//                     size="lg"
//                     onClick={() => {
//                       playClickSfx();
//                       setQuizSubmitted(true);
//                       window.scrollTo({ top: 0, behavior: "smooth" });
//                     }}
//                     className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8"
//                   >
//                     <CheckCircle2 className="w-5 h-5" />
//                     تصحيح الاختبار وعرض النتيجة
//                   </Button>
//                 </div>
//               )}
//             </div>
//           )}
//         </SlideableRightSidebar>
//       )}
//
//       {/* Embedded AI Programming Tutor linked directly to /api/gemini */}
//       <CodeAiTutorPanel
//         language="assembly"
//         lesson={lesson}
//         lessonSummaryAr={lesson ? arLessons?.[lesson.id]?.summaryAr : undefined}
//         currentCode={mode === "playground" ? freeCode : undefined}
//         lastOutput={
//           mode === "playground" ? (freeResult?.ok ? freeResult.output : freeResult?.error) : undefined
//         }
//       />
//     </div>
//   );
// }
//