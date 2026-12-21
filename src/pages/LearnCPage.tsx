// import { useState, useEffect, useMemo } from "react";
// import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
// import {
//   Code2,
//   Play,
//   CheckCircle2,
//   ChevronLeft,
//   ChevronRight,
//   BookOpen,
//   Trophy,
//   Terminal,
//   Sparkles,
//   Menu,
//   ArrowRight,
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
// import { runCCode, suggestDefaultCStdin, type CRunResult } from "@/lib/c-runner";
// import {
//   loadCBundle,
//   loadCArabicLessons,
//   loadCArabicExercises,
//   loadCCompletedIds,
//   saveCCompletedIds,
//   loadCCompletedExerciseKeys,
//   saveCCompletedExerciseKeys,
//   type CBundle,
// } from "@/data/c-curriculum-types";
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
// import { CPracticalExamHub, type CExamAiSnapshot } from "@/components/c/CPracticalExamHub";
//
// const INTRO_CS_COURSE_ID = "b9ad6dd1-3971-4248-aef2-be9b29d911e8";
// const INTRO_AI_COURSE_ID = "d15f3518-4283-405f-8291-b50839e513b4";
// const SIDEBAR_COLLAPSED_KEY = "cic_c_sidebar_collapsed_v1";
//
// const GROUP_ACCENTS: Record<string, string> = {
//   "C Basics (Sec 5)": "from-blue-600 to-indigo-500",
//   "Variables & Input (Sec 6)": "from-sky-500 to-blue-600",
//   "C Operators (Sec 7)": "from-violet-500 to-purple-500",
//   "Control Statements (Sec 8)": "from-amber-500 to-orange-500",
//   "C Loops (Sec 9)": "from-rose-500 to-pink-500",
//   "CS 101 Section Labs": "from-slate-600 to-blue-600",
// };
//
// const C_PLAYGROUND_TEMPLATES: Array<{ label: string; code: string; stdin?: string }> = [
//   {
//     label: "Hello CIC (Sec 5)",
//     code: `#include <stdio.h>
//
// int main() {
//   printf("Welcome to CIC Cloud — CS 101!\\n");
//   printf("Line 1\\tTabbed Text\\n");
//   int a = 5, b = 9, c = 1;
//   int sum = a + b + c;
//   float avg = sum / 3.0;
//   printf("Sum = %d, Average = %.2f\\n", sum, avg);
//   return 0;
// }`,
//   },
//   {
//     label: "Area & Input (Sec 6-7)",
//     code: `#include <stdio.h>
//
// int main() {
//   float length, width, area;
//   scanf("%f %f", &length, &width);
//   area = length * width;
//   printf("Length = %.1f, Width = %.1f\\n", length, width);
//   printf("Rectangle Area = %.2f\\n", area);
//   return 0;
// }`,
//     stdin: "12.5 4",
//   },
//   {
//     label: "Traffic Light Switch (Sec 10)",
//     code: `#include <stdio.h>
//
// int main() {
//   char color;
//   scanf(" %c", &color);
//   switch (color) {
//     case 'R':
//     case 'r':
//       printf("Stop\\n");
//       break;
//     case 'Y':
//     case 'y':
//       printf("Get Ready\\n");
//       break;
//     case 'G':
//     case 'g':
//       printf("Go\\n");
//       break;
//     default:
//       printf("Invalid color! Enter R, Y, or G\\n");
//   }
//   return 0;
// }`,
//     stdin: "G",
//   },
//   {
//     label: "Factorial n! (Sec 11)",
//     code: `#include <stdio.h>
//
// int main() {
//   int n;
//   long fact = 1;
//   scanf("%d", &n);
//   if (n >= 0) {
//     for (int i = 1; i <= n; i++) {
//       fact *= i;
//     }
//     printf("%d! = %ld\\n", n, fact);
//   } else {
//     printf("Error: Number must be positive\\n");
//   }
//   return 0;
// }`,
//     stdin: "5",
//   },
//   {
//     label: "Star Triangle (Sec 11)",
//     code: `#include <stdio.h>
//
// int main() {
//   int rows;
//   scanf("%d", &rows);
//   for (int i = 1; i <= rows; i++) {
//     for (int j = 1; j <= i; j++) {
//       printf("* ");
//     }
//     printf("\\n");
//   }
//   return 0;
// }`,
//     stdin: "5",
//   },
// ];
//
// type PageMode = "learn" | "exercises" | "playground" | "quiz";
//
// export default function LearnCPage({ initialMode }: { initialMode?: PageMode } = {}) {
//   const { lessonId, modelId } = useParams<{ lessonId?: string; modelId?: string }>();
//   const [searchParams, setSearchParams] = useSearchParams();
//   const navigate = useNavigate();
//
//   const introCourseId = useMemo(() => {
//     try {
//       return localStorage.getItem("cic_dept_context") === "ai_cyber"
//         ? INTRO_AI_COURSE_ID
//         : INTRO_CS_COURSE_ID;
//     } catch {
//       return INTRO_CS_COURSE_ID;
//     }
//   }, []);
//
//   const initialExerciseParam = searchParams.get("exercise");
//   const [mode, setMode] = useState<PageMode>(
//     initialMode ? initialMode : initialExerciseParam ? "exercises" : "learn"
//   );
//   const [activeExerciseTopic, setActiveExerciseTopic] = useState<string>(
//     initialExerciseParam || "syntax"
//   );
//   const [examAiSnap, setExamAiSnap] = useState<CExamAiSnapshot | null>(null);
//   const [aiOpenReq, setAiOpenReq] = useState<{ nonce: number; prompt?: string } | null>(null);
//
//   // Sync mode when navigating directly to `/learn/c/exams[/:modelId]` or back to `/learn/c[/:lessonId]`
//   useEffect(() => {
//     if (initialMode === "quiz") {
//       setMode("quiz");
//     } else if (lessonId) {
//       setMode("learn");
//     }
//   }, [initialMode, lessonId, modelId]);
//
//   const [bundle, setBundle] = useState<CBundle | null>(null);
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
//   const [completedIds, setCompletedIds] = useState<string[]>(() => loadCCompletedIds());
//   const [completedExKeys, setCompletedExKeys] = useState<string[]>(() => loadCCompletedExerciseKeys());
//
//   // Free Playground State
//   const [freeCode, setFreeCode] = useState(C_PLAYGROUND_TEMPLATES[0].code);
//   const [freeStdin, setFreeStdin] = useState(C_PLAYGROUND_TEMPLATES[0].stdin || "");
//   const [freeResult, setFreeResult] = useState<CRunResult | null>(null);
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
//   // Load Year 1 C curriculum bundle (55 lessons, 38 exercise suites / 165 questions, 185 demos)
//   useEffect(() => {
//     let active = true;
//     loadCBundle()
//       .then((data) => {
//         if (active) setBundle(data);
//       })
//       .catch((err) => {
//         if (active) setBundleError(err?.message || "تعذر تحميل منهج لغة C التفاعلي");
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
//     Promise.all([loadCArabicLessons(), loadCArabicExercises()])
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
//       setActiveExerciseTopic(exParam.replace(/^xrcise_/, "").replace(/1$/, ""));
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
//         l.id === norm ||
//         l.slug.toLowerCase() === norm ||
//         l.slug.replace(/^c_/, "").replace(/\.php$/, "").replace(/_/g, "-") === norm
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
//           title: `${lesson.titleAr} — ${lesson.titleEn} | تعلم لغة C | CIC Cloud`,
//           description:
//             arLessons?.[lesson.id]?.summaryAr ||
//             `شرح تفاعلي لدرس ${lesson.titleAr} (${lesson.titleEn}) ضمن مسار تعلم لغة C (CS 141) مع محرر كود مباشر وتمارين عملية على CIC Cloud.`,
//           keywords: `${lesson.titleAr}, ${lesson.titleEn}, تعلم لغة C, شرح C بالعربي, CS 141, CIC Cloud`,
//           canonicalPath: `/learn/c/${lesson.id}`,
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
//               url: `${SITE_ORIGIN}/learn/c/${lesson.id}`,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             buildBreadcrumbJsonLd([
//               { name: "الرئيسية", path: "/" },
//               { name: "تعلم لغة C", path: "/learn/c" },
//               { name: lesson.titleAr, path: `/learn/c/${lesson.id}` },
//             ]),
//           ],
//         }
//       : {
//           title: "تعلم لغة C من الصفر بالعربي مع محرر كود تفاعلي (55 درس) | CIC Cloud",
//           description:
//             "كورس شامل ومجاني لتعلم لغة البرمجة C بالعربي والإنجليزي (55 درساً تفاعلياً + تمارين عملية + تشغيل الكود مباشرة في المتصفح) — منهج CS 141.",
//           keywords: "تعلم لغة C, شرح لغة C بالعربي, كورس C لطلاب حاسبات, CS 141, محرر C اونلاين, CIC Cloud",
//           canonicalPath: "/learn/c",
//           jsonLd: [
//             {
//               "@context": "https://schema.org",
//               "@type": "Course",
//               name: "تعلم لغة C التفاعلي — Interactive C Programming (CS 141)",
//               courseCode: "CS 141",
//               isAccessibleForFree: true,
//               inLanguage: ["ar", "en"],
//               url: `${SITE_ORIGIN}/learn/c`,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             buildBreadcrumbJsonLd([
//               { name: "الرئيسية", path: "/" },
//               { name: "تعلم لغة C", path: "/learn/c" },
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
//       saveCCompletedIds(next);
//       return next;
//     });
//   };
//
//   const markExerciseSolved = (key: string) => {
//     setCompletedExKeys((prev) => {
//       if (prev.includes(key)) return prev;
//       const next = [...prev, key];
//       saveCCompletedExerciseKeys(next);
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
//       .replace(/^c_/, "")
//       .replace(/\.php$/, "")
//       .replace(/_/g, "-");
//     setMode("learn");
//     setSidebarOpen(false);
//     navigate(`/learn/c/${cleaned}`);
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
//     const effectiveStdin = freeStdin || suggestDefaultCStdin(freeCode);
//     if (!freeStdin && effectiveStdin) setFreeStdin(effectiveStdin);
//     setFreeResult(runCCode(freeCode, { stdin: effectiveStdin }));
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
//   const openExamsSubLink = (targetModelId?: string) => {
//     playClickSfx();
//     setMode("quiz");
//     setSidebarOpen(false);
//     const dest = targetModelId ? `/learn/c/exams/${targetModelId}` : "/learn/c/exams";
//     navigate(dest);
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };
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
//       openExamsSubLink();
//     }
//   };
//
//   const sidebarNode = (
//     <LearnCurriculumSidebar
//       trackLabel="مسار لغة C"
//       searchPlaceholder="ابحث في الدروس (scanf, switch, for)..."
//       lessons={lessons}
//       activeLessonId={lesson?.id}
//       mode={mode}
//       completedIdSet={completedIdSet}
//       solvedExercisesCount={completedExKeys.length}
//       exerciseCountByTopic={exerciseCountByTopic}
//       totalExercisesCount={totalExercisesCount}
//       examLabel="اختبر نفسك (6 نماذج)"
//       groupAccents={GROUP_ACCENTS}
//       onSelectLesson={goToLesson}
//       onOpenExercises={() => openExerciseArena(lesson?.exerciseTopic || "syntax")}
//       onOpenQuiz={() => openExamsSubLink(examAiSnap?.modelId)}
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
//                 to={`/course/${introCourseId}`}
//                 className="inline-flex items-center gap-1 text-xs font-bold text-[#33afe1] hover:underline"
//               >
//                 <ArrowRight className="w-3.5 h-3.5" />
//                 العودة لمقرر Intro to CS (CS 101)
//               </Link>
//               <span className="text-muted-foreground/50">|</span>
//               <span className="classic-tag">CS 101 • سنة أولى (سكشن 5 – 11)</span>
//             </div>
//             <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2.5 text-foreground">
//               <Code2 className="w-7 h-7 text-[#33afe1] stroke-[1.8] shrink-0" />
//               تعلّم لغة C مع CIC
//             </h1>
//             <p className="text-xs sm:text-sm text-muted-foreground">
//               {lessons.length || 55} درساً تفاعلياً باللغتين الإنجليزية والعربية بالمعنى •{" "}
//               {Object.keys(demos).length || 185} مثال قابل للتشغيل المباشر •{" "}
//               {exercises.length || 38} موضوع تمارين ({totalExercisesCount || 165} تمرين عملي) •{" "}
//               6 نماذج «اختبر نفسك» بشرح متحرك (تحويل الأنظمة + Flowchart/Pseudocode + كود C) + مساعد AI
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
//                 فهرس الدروس ({lessons.length || 55})
//               </Button>
//             )}
//
//             <div className="inline-flex flex-wrap rounded-[3px] bg-[#f5f5f5] dark:bg-[#2a2a2a] p-1 border border-border gap-1">
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setMode("learn");
//                   if (initialMode === "quiz") navigate(lesson ? `/learn/c/${lesson.id}` : "/learn/c");
//                   else if (searchParams.has("exercise")) setSearchParams({}, { replace: true });
//                 }}
//                 className={`px-3 py-1.5 rounded-[3px] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
//                   mode === "learn"
//                     ? "bg-[#33afe1] text-white"
//                     : "text-muted-foreground hover:text-foreground hover:bg-background"
//                 }`}
//               >
//                 <BookOpen className="w-3.5 h-3.5" />
//                 الدروس ({lessons.length || 55})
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
//                 التمارين ({totalExercisesCount || 165})
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setMode("playground");
//                   if (initialMode === "quiz") navigate("/learn/c");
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
//                 onClick={() => openExamsSubLink(examAiSnap?.modelId)}
//                 className={`px-3 py-1.5 rounded-[3px] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
//                   mode === "quiz"
//                     ? "bg-[#323232] text-white border-b-2 border-[#33afe1]"
//                     : "text-foreground hover:text-[#33afe1] hover:bg-background"
//                 }`}
//               >
//                 <Trophy className="w-3.5 h-3.5 text-[#33afe1]" />
//                 اختبر نفسك (6 نماذج)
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
//             جاري تحميل منهج لغة C التفاعلي الكامل (55 درساً و 165 تمريناً عملياً)...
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
//           languageLabel="C"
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
//                         onClick={() => openExamsSubLink(examAiSnap?.modelId)}
//                         className="gap-1 text-xs bg-amber-500 hover:bg-amber-600 text-white"
//                       >
//                         اختبر نفسك (6 نماذج)
//                         <Trophy className="w-3.5 h-3.5" />
//                       </Button>
//                     )}
//                   </div>
//                   <div className="h-1 rounded-full bg-secondary overflow-hidden">
//                     <div
//                       className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-500 transition-all duration-300"
//                       style={{ width: `${Math.round(((activeLessonIndex + 1) / Math.max(1, lessons.length)) * 100)}%` }}
//                     />
//                   </div>
//                 </div>
//               </div>
//
//               <W3LessonCanvas
//                 language="c"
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
//                   languageLabel="C"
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
//                       <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-mono" dir="ltr">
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
//                     تقدّم إلى «اختبر نفسك — 6 نماذج عملي شاملة»
//                   </Button>
//                 )}
//               </div>
//             </>
//           )}
//
//           {/* ==================== FREE C PLAYGROUND MODE ==================== */}
//           {mode === "playground" && (
//             <div className="glass-card rounded-2xl overflow-hidden border border-border/60">
//               <div className="p-4 sm:p-5 border-b border-border/60 flex flex-wrap items-center justify-between gap-3">
//                 <div>
//                   <h2 className="text-lg font-bold flex items-center gap-2">
//                     <Terminal className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//                     مختبر لغة C الحر — CIC C Sandbox (CS 101)
//                   </h2>
//                   <p className="text-xs text-muted-foreground mt-0.5">
//                     اكتب أي كود C (من سكشن 5 لحد 11) وجرّبه مباشرة في المتصفح مع دعم كامل لـ printf و scanf:
//                   </p>
//                 </div>
//                 <div className="flex flex-wrap items-center gap-1.5">
//                   {C_PLAYGROUND_TEMPLATES.map((tpl, i) => (
//                     <Button
//                       key={i}
//                       size="sm"
//                       variant="outline"
//                       className="h-7 text-xs"
//                       onClick={() => {
//                         playClickSfx();
//                         setFreeCode(tpl.code);
//                         setFreeStdin(tpl.stdin || "");
//                         setFreeResult(null);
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
//                     تشغيل الكود
//                   </Button>
//                 </div>
//               </div>
//
//               <div className="grid grid-cols-1 xl:grid-cols-12">
//                 <div className="xl:col-span-7 bg-[#0d1117] p-4 border-b xl:border-b-0 xl:border-e border-slate-800">
//                   <textarea
//                     dir="ltr"
//                     spellCheck={false}
//                     value={freeCode}
//                     onChange={(e) => setFreeCode(e.target.value)}
//                     onKeyDown={(e) => handleEditorKeyDown(e, freeCode, setFreeCode)}
//                     rows={18}
//                     className="w-full bg-transparent text-[#e6edf3] font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none resize-y"
//                   />
//                   {/\b(scanf|fgets)\s*\(/.test(freeCode) && (
//                     <div className="mt-3 pt-3 border-t border-slate-800">
//                       <label className="text-[11px] text-sky-400 block mb-1">
//                         مدخلات scanf() / fgets() (افصل القيم بمسافة أو سطر جديد):
//                       </label>
//                       <textarea
//                         dir="ltr"
//                         rows={2}
//                         value={freeStdin}
//                         onChange={(e) => setFreeStdin(e.target.value)}
//                         className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
//                       />
//                     </div>
//                   )}
//                 </div>
//                 <div className="xl:col-span-5 bg-[#161b22] p-4 min-h-[260px]">
//                   <div className="text-xs font-semibold text-slate-300 border-b border-slate-800 pb-2 mb-3 flex items-center justify-between">
//                     <span>ناتج التشغيل (Output)</span>
//                     {freeResult && <span className="font-mono text-sky-400">{freeResult.durationMs}ms</span>}
//                   </div>
//                   {!freeResult ? (
//                     <p className="text-xs text-slate-400 py-8 text-center">اضغط «تشغيل الكود» لتنفيذ برنامج C هنا.</p>
//                   ) : freeResult.ok ? (
//                     <pre dir="ltr" className="text-xs sm:text-[13px] font-mono text-sky-300 whitespace-pre-wrap">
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
//           {/* ==================== SELF-TEST PRACTICAL EXAM HUB (6 MODELS + 20-Q REVIEW) ==================== */}
//           {mode === "quiz" && (
//             <CPracticalExamHub
//               isAr={contentLang === "ar"}
//               activeModelId={modelId}
//               onSelectModel={(nextId) => navigate(`/learn/c/exams/${nextId}`, { replace: true })}
//               onAiContextChange={setExamAiSnap}
//               onAskAi={(prompt) => setAiOpenReq({ nonce: Date.now(), prompt })}
//             />
//           )}
//         </SlideableRightSidebar>
//       )}
//
//       {/* Embedded AI Programming Tutor linked directly to the platform's /api/gemini — sees BOTH lessons AND active Exam Models! */}
//       <CodeAiTutorPanel
//         language="c"
//         lesson={mode === "quiz" ? null : lesson}
//         lessonSummaryAr={mode === "quiz" ? undefined : lesson ? arLessons?.[lesson.id]?.summaryAr : undefined}
//         customTitleAr={mode === "quiz" && examAiSnap ? examAiSnap.titleAr : undefined}
//         customContext={mode === "quiz" && examAiSnap ? examAiSnap.contextText : undefined}
//         launcherLabelAr={mode === "quiz" ? "اسأل الـ AI عن الاختبار" : undefined}
//         customQuickPrompts={
//           mode === "quiz"
//             ? [
//                 "اشرحلي فكرة النموذج الحالي وتحويلات أنظمة العد خطوة بخطوة",
//                 "راجع كود الـ C اللي كاتبه حالياً وقولي لو فيه غلط أو حاجة ناقصة",
//                 "ازاي أرسم الـ Flowchart وأكتب الـ Pseudocode بتاع السؤال ده صح؟",
//                 "اديني تلميح للحل من غير ما تحرق الكود كامل عشان أجرب بنفسي",
//               ]
//             : undefined
//         }
//         externalOpenRequest={aiOpenReq}
//         currentCode={
//           mode === "quiz" && examAiSnap
//             ? examAiSnap.studentCode
//             : mode === "playground"
//               ? freeCode
//               : undefined
//         }
//         lastOutput={
//           mode === "quiz" && examAiSnap
//             ? examAiSnap.lastOutput
//             : mode === "playground"
//               ? freeResult?.ok
//                 ? freeResult.output
//                 : freeResult?.error
//               : undefined
//         }
//       />
//     </div>
//   );
// }
//