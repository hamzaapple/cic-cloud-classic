// import { useState, useEffect, useMemo } from "react";
// import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
// import {
//   HardDrive,
//   RotateCcw,
//   CheckCircle2,
//   ChevronLeft,
//   ChevronRight,
//   BookOpen,
//   Trophy,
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
//   Database,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { toast } from "sonner";
// import { playClickSfx } from "@/hooks/use-sfx";
// import { useSeo, buildBreadcrumbJsonLd, SITE_NAME, SITE_ORIGIN } from "@/lib/seo";
// import {
//   loadFpBundle,
//   loadFpArabicLessons,
//   loadFpArabicExercises,
//   loadFpCompletedIds,
//   saveFpCompletedIds,
//   loadFpCompletedExerciseKeys,
//   saveFpCompletedExerciseKeys,
//   FP_FINAL_QUIZ,
//   type FpBundle,
// } from "@/data/file-processing-types";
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
// import { FileProcessingSimulator } from "@/components/fileprocessing/FileProcessingSimulator";
//
// const FP_COURSE_ID = "2ddacbf2-7a39-4077-9a00-5b2c386080eb";
// const SIDEBAR_COLLAPSED_KEY = "cic_fp_sidebar_collapsed_v1";
//
// const GROUP_ACCENTS: Record<string, string> = {
//   "GUI & Basics (Labs 1–2)": "from-blue-600 to-indigo-500",
//   "System.IO & File Class (Lab 3)": "from-sky-500 to-blue-600",
//   "FileStream & Modes (Lab 4)": "from-violet-500 to-purple-500",
//   "Sequential Files & Counters (Lab 5)": "from-amber-500 to-orange-500",
//   "Seek, Delete & Squeeze (Labs 6–7)": "from-rose-500 to-pink-500",
//   "Primary Index File (Lab 8)": "from-slate-600 to-blue-600",
//   "Course Project Guide": "from-sky-500 to-indigo-500",
// };
//
// type PageMode = "learn" | "exercises" | "simulator" | "quiz";
//
// export default function LearnFileProcessingPage() {
//   const { lessonId } = useParams<{ lessonId?: string }>();
//   const [searchParams, setSearchParams] = useSearchParams();
//   const navigate = useNavigate();
//
//   const initialExerciseParam = searchParams.get("exercise");
//   const [mode, setMode] = useState<PageMode>(initialExerciseParam ? "exercises" : "learn");
//   const [activeExerciseTopic, setActiveExerciseTopic] = useState<string>(
//     initialExerciseParam || "fp_basics"
//   );
//
//   const [bundle, setBundle] = useState<FpBundle | null>(null);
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
//   const [completedIds, setCompletedIds] = useState<string[]>(() => loadFpCompletedIds());
//   const [completedExKeys, setCompletedExKeys] = useState<string[]>(() => loadFpCompletedExerciseKeys());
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
//   useEffect(() => {
//     let active = true;
//     loadFpBundle()
//       .then((data) => {
//         if (active) setBundle(data);
//       })
//       .catch((err) => {
//         if (active) setBundleError(err?.message || "تعذر تحميل منهج File Processing التفاعلي");
//       });
//     return () => {
//       active = false;
//     };
//   }, []);
//
//   useEffect(() => {
//     if (contentLang !== "ar") return;
//     if (arLessons && arExercises) return;
//     let active = true;
//     setArLoading(true);
//     Promise.all([loadFpArabicLessons(), loadFpArabicExercises()])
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
//         l.slug.replace(/^fp_/, "").replace(/_/g, "-") === norm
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
//           title: `${lesson.titleAr} — ${lesson.titleEn} | معالجة الملفات CS 221 | CIC Cloud`,
//           description:
//             arLessons?.[lesson.id]?.summaryAr ||
//             `شرح تفاعلي لدرس ${lesson.titleAr} (${lesson.titleEn}) ضمن مادة معالجة الملفات File Processing (CS 221) مع محاكي FileStream و Primary Index على CIC Cloud.`,
//           keywords: `${lesson.titleAr}, ${lesson.titleEn}, معالجة الملفات, File Processing, CS 221, FileStream, CIC Cloud`,
//           canonicalPath: `/learn/file-processing/${lesson.id}`,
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
//               url: `${SITE_ORIGIN}/learn/file-processing/${lesson.id}`,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             buildBreadcrumbJsonLd([
//               { name: "الرئيسية", path: "/" },
//               { name: "معالجة الملفات CS 221", path: "/learn/file-processing" },
//               { name: lesson.titleAr, path: `/learn/file-processing/${lesson.id}` },
//             ]),
//           ],
//         }
//       : {
//           title: "شرح معالجة الملفات File Processing بالعربي مع محاكي FileStream | CIC Cloud",
//           description:
//             "مسار تعليمي تفاعلي لمادة معالجة الملفات File Processing (CS 221): شرح FileStream، الفهارس الأولية Primary Index، الوصول المتسلسل والعشوائي مع محاكي تفاعلي وتمارين.",
//           keywords: "شرح File Processing بالعربي, معالجة الملفات, CS 221, FileStream C#, Primary Index, CIC Cloud",
//           canonicalPath: "/learn/file-processing",
//           jsonLd: [
//             {
//               "@context": "https://schema.org",
//               "@type": "Course",
//               name: "معالجة الملفات — File Processing Interactive Course (CS 221)",
//               courseCode: "CS 221",
//               isAccessibleForFree: true,
//               inLanguage: ["ar", "en"],
//               url: `${SITE_ORIGIN}/learn/file-processing`,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             buildBreadcrumbJsonLd([
//               { name: "الرئيسية", path: "/" },
//               { name: "معالجة الملفات CS 221", path: "/learn/file-processing" },
//             ]),
//           ],
//         },
//     [lessonId, lesson?.id, arLessons?.[lesson?.id || ""]?.summaryAr]
//   );
//
//   // Contextual embedded simulator tab for Labs 4–8 lessons
//   const contextualSimTab = useMemo<"filemode" | "sequential" | "index" | null>(() => {
//     if (!lesson) return null;
//     if (lesson.id === "filemode-fileaccess") return "filemode";
//     if (
//       lesson.id === "seeking-and-bank-form" ||
//       lesson.id === "lab7-logical-delete" ||
//       lesson.id === "lab7-squeeze"
//     ) {
//       return "sequential";
//     }
//     if (
//       lesson.id === "index-file-concept" ||
//       lesson.id === "lab8-insert-shift-fixedlen" ||
//       lesson.id === "lab8-index-search-delete"
//     ) {
//       return "index";
//     }
//     return null;
//   }, [lesson]);
//
//   const markCompleted = (id: string, forceComplete = false) => {
//     setCompletedIds((prev) => {
//       const exists = prev.includes(id);
//       if (exists && forceComplete) return prev;
//       const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
//       saveFpCompletedIds(next);
//       return next;
//     });
//   };
//
//   const markExerciseSolved = (key: string) => {
//     setCompletedExKeys((prev) => {
//       if (prev.includes(key)) return prev;
//       const next = [...prev, key];
//       saveFpCompletedExerciseKeys(next);
//       return next;
//     });
//     if (lesson && key.startsWith(`${lesson.exerciseTopic}:`)) {
//       markCompleted(lesson.id, true);
//     }
//   };
//
//   const goToLesson = (idOrSlug: string) => {
//     playClickSfx();
//     const cleaned = idOrSlug.replace(/^fp_/, "").replace(/_/g, "-");
//     setMode("learn");
//     setSidebarOpen(false);
//     navigate(`/learn/file-processing/${cleaned}`);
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
//   const completedIdSet = useMemo(() => new Set(completedIds), [completedIds]);
//
//   const handleCompleteAndNext = () => {
//     if (!lesson) return;
//     playClickSfx();
//     if (!completedIdSet.has(lesson.id)) {
//       markCompleted(lesson.id, true);
//       toast.success(
//         nextLesson
//           ? "أحسنت! +20 XP — أكملت الدرس وانتقلت للتالي 🎉"
//           : "بطل! +20 XP — وصلت لنهاية مسار File Processing 🏆"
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
//     for (const q of FP_FINAL_QUIZ) {
//       if (quizAnswers[q.id] === q.correctIndex) correct++;
//     }
//     return correct;
//   }, [quizAnswers]);
//
//   const sidebarNode = (
//     <LearnCurriculumSidebar
//       trackLabel="مسار File Processing"
//       searchPlaceholder="ابحث (FileMode, Seek, Squeeze, Index)..."
//       lessons={lessons}
//       activeLessonId={lesson?.id}
//       mode={mode === "simulator" ? "playground" : mode}
//       completedIdSet={completedIdSet}
//       solvedExercisesCount={completedExKeys.length}
//       exerciseCountByTopic={exerciseCountByTopic}
//       totalExercisesCount={totalExercisesCount}
//       examLabel="15 سؤال CS 221"
//       groupAccents={GROUP_ACCENTS}
//       onSelectLesson={goToLesson}
//       onOpenExercises={() => openExerciseArena(lesson?.exerciseTopic || "fp_basics")}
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
//       {/* Top Classic Header */}
//       <div className="classic-card border-t-[5px] border-t-[#33afe1] p-4 sm:p-5 mb-5">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div className="space-y-1.5">
//             <div className="flex flex-wrap items-center gap-2">
//               <Link
//                 to={`/course/${FP_COURSE_ID}`}
//                 className="inline-flex items-center gap-1 text-xs font-bold text-[#33afe1] hover:underline"
//               >
//                 <ArrowRight className="w-3.5 h-3.5" />
//                 العودة لمقرر File Processing (CS 221)
//               </Link>
//               <span className="text-muted-foreground/50">|</span>
//               <span className="classic-tag">CS 221 • Lab 1 – 8 + المشروع</span>
//             </div>
//             <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2.5 text-foreground">
//               <HardDrive className="w-7 h-7 text-[#33afe1] stroke-[1.8] shrink-0" />
//               تعلّم معالجة الملفات (File Processing) مع CIC
//             </h1>
//             <p className="text-xs sm:text-sm text-muted-foreground">
//               {lessons.length || 18} درساً باللغتين الإنجليزية والعربية بالمعنى • محاكي حيّ لـ FileMode و Seek والبايتات (+2) والحذف (*) والـ Squeeze والـ Primary Index •{" "}
//               {totalExercisesCount || 33} تمريناً عملياً + دليل المشروع + مساعد AI مدمج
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
//                 فهرس الدروس ({lessons.length || 18})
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
//                 الدروس ({lessons.length || 18})
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setMode("simulator");
//                 }}
//                 className={`px-3 py-1.5 rounded-[3px] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
//                   mode === "simulator"
//                     ? "bg-[#33afe1] text-white"
//                     : "text-muted-foreground hover:text-foreground hover:bg-background"
//                 }`}
//               >
//                 <Database className="w-3.5 h-3.5" />
//                 محاكي الملفات والـ Index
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
//                 التمارين ({totalExercisesCount || 33})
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
//                 <Trophy className="w-3.5 h-3.5 text-[#33afe1]" />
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
//             جاري تحميل منهج File Processing (18 درساً + محاكي FileStream و Primary Index)...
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
//       {/* ==================== EXERCISES ARENA MODE ==================== */}
//       {bundle && mode === "exercises" && (
//         <W3ExerciseRunner
//           languageLabel="C# File Processing"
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
//       {/* ==================== LESSONS / SIMULATOR / QUIZ LAYOUT ==================== */}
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
//                 language="csharp"
//                 lesson={lesson}
//                 demos={demos}
//                 contentLang={contentLang}
//                 onChangeContentLang={handleChangeContentLang}
//                 arTranslation={arLessons?.[lesson.id] || null}
//                 arLoading={arLoading}
//                 onNavigateSlug={(slug) => goToLesson(slug)}
//               />
//
//               {/* Contextual Interactive Virtual Disk Simulator inside Labs 4–8 lessons! */}
//               {contextualSimTab && (
//                 <FileProcessingSimulator
//                   key={contextualSimTab}
//                   isAr={contentLang === "ar"}
//                   initialTab={contextualSimTab}
//                 />
//               )}
//
//               {lesson.exerciseTopic && exercises.some((e) => e.topicSlug === lesson.exerciseTopic) && (
//                 <W3ExerciseRunner
//                   embedded
//                   languageLabel="C# File Processing"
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
//           {/* ==================== DEDICATED LIVE SIMULATOR TAB ==================== */}
//           {mode === "simulator" && (
//             <FileProcessingSimulator isAr={contentLang === "ar"} initialTab="sequential" />
//           )}
//
//           {/* ==================== FINAL 15-QUESTION EXAM MODE ==================== */}
//           {mode === "quiz" && (
//             <div className="space-y-5">
//               <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/30 bg-gradient-to-l from-amber-500/[0.08] to-background">
//                 <div className="flex flex-wrap items-center justify-between gap-3">
//                   <div>
//                     <h2 className="text-xl font-display font-bold flex items-center gap-2">
//                       <Trophy className="w-5 h-5 text-amber-500" />
//                       الاختبار الشامل: معالجة الملفات (File Processing — CS 221)
//                     </h2>
//                     <p className="text-xs sm:text-sm text-muted-foreground mt-1">
//                       15 سؤالاً تغطي جميع السكاشن (Lab 1 – Lab 8) ودليل المشروع النهائي — احصل على 70% فأكثر لإتقان المادة!
//                     </p>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
//                       تمت الإجابة: {Object.keys(quizAnswers).length} / {FP_FINAL_QUIZ.length}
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
//                           نتيجتك: {quizScore} / {FP_FINAL_QUIZ.length} (
//                           {Math.round((quizScore / FP_FINAL_QUIZ.length) * 100)}%)
//                         </div>
//                         <div className="text-xs text-muted-foreground">
//                           {quizScore >= 11
//                             ? "🎓 ممتاز! جاهز تماماً لامتحان العملي والنظري ومناقشة مشروع File Processing!"
//                             : "مجهود جميل! راجع الشرح تحت كل سؤال وحاول تاني للوصول لـ 70% فأكثر."}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>
//
//               <div className="space-y-3.5">
//                 {FP_FINAL_QUIZ.map((q) => {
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
//       {/* Embedded AI Tutor linked to current File Processing lesson */}
//       <CodeAiTutorPanel
//         language="file-processing"
//         lesson={lesson}
//         lessonSummaryAr={lesson ? arLessons?.[lesson.id]?.summaryAr : undefined}
//       />
//     </div>
//   );
// }
//