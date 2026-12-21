// import { useState, useEffect, useMemo, useRef } from "react";
// import {
//   Search,
//   X,
//   CheckCircle2,
//   ChevronDown,
//   ChevronLeft,
//   ListChecks,
//   Trophy,
//   Zap,
//   Sparkles,
//   Flag,
//   BookMarked,
// } from "lucide-react";
// import { Input } from "@/components/ui/input";
// import { playClickSfx } from "@/hooks/use-sfx";
// import type { W3Lesson } from "@/data/csharp-w3-types";
//
// export interface SidebarSyllabusConfig {
//   /** Display name of the core course syllabus (e.g. "منهج CS 210") */
//   syllabusLabel: string;
//   /** Returns true if this lesson is part of the official course syllabus */
//   isInSyllabus: (lesson: W3Lesson) => boolean;
//   /** Optional short lecture/section tag shown for in-syllabus lessons */
//   getLessonRef?: (lesson: W3Lesson) => string | undefined;
//   /** Optional unit grouping override for in-syllabus lessons (e.g. grouping Lec 12 Exceptions + Files together) */
//   getSyllabusUnit?: (lesson: W3Lesson) => { group: string; groupAr: string };
//   /** Boundary divider title shown right after the final syllabus lesson */
//   boundaryTitleAr: string;
//   /** Boundary divider concise description */
//   boundaryDescAr: string;
//   /** Label for the collapsible extra / out-of-syllabus topics section */
//   extraSectionLabelAr: string;
// }
//
// export interface LearnCurriculumSidebarProps {
//   /** Short path label shown in the progress header (e.g., "مسار لغة C" or "مسار C#") */
//   trackLabel: string;
//   /** Search input placeholder */
//   searchPlaceholder: string;
//   /** All lessons in curriculum order */
//   lessons: W3Lesson[];
//   /** Currently active lesson id */
//   activeLessonId?: string;
//   /** Current page mode */
//   mode: "learn" | "exercises" | "playground" | "quiz";
//   /** Completed lesson IDs */
//   completedIdSet: Set<string>;
//   /** Total solved individual exercises (for XP motivation) */
//   solvedExercisesCount: number;
//   /** Map of exerciseTopic -> number of questions */
//   exerciseCountByTopic: Record<string, number>;
//   /** Total exercises across all topics */
//   totalExercisesCount: number;
//   /** Label for final exam button (e.g. "20 سؤال CS 101" or "25 سؤال OOP") */
//   examLabel: string;
//   /** Accent gradient map per group */
//   groupAccents: Record<string, string>;
//   /** Optional syllabus boundary configuration (splits core syllabus vs collapsible extra topics) */
//   syllabusConfig?: SidebarSyllabusConfig;
//   /** Handlers */
//   onSelectLesson: (id: string) => void;
//   onOpenExercises: () => void;
//   onOpenQuiz: () => void;
// }
//
// type SidebarFilter = "all" | "remaining" | "with_ex";
//
// function getRankInfo(pct: number): { label: string; badgeCls: string } {
//   if (pct >= 95) {
//     return {
//       label: "خبير المسار 🏆",
//       badgeCls: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
//     };
//   }
//   if (pct >= 60) {
//     return {
//       label: "على بُعد خطوات 🚀",
//       badgeCls: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
//     };
//   }
//   if (pct >= 25) {
//     return {
//       label: "بطل الكود 🔥",
//       badgeCls: "bg-emerald-500/15 text-emerald-700 dark:text-sky-300 border-blue-500/25",
//     };
//   }
//   if (pct >= 1) {
//     return {
//       label: "منطلق بقوة ⚡",
//       badgeCls: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
//     };
//   }
//   return {
//     label: "بداية الرحلة ✨",
//     badgeCls: "bg-secondary text-muted-foreground border-border/70",
//   };
// }
//
// interface LessonGroupBucket {
//   key: string;
//   group: string;
//   groupAr: string;
//   items: W3Lesson[];
//   totalInGroup: number;
//   doneInGroup: number;
//   isExtra: boolean;
// }
//
// /**
//  * Unified, engaging right-hand curriculum sidebar shared by both Year 1 (C) & Year 2 (C#).
//  * Supports optional syllabus boundary mode (e.g., CS 210 core lessons + clear stopping marker +
//  * collapsible "عرض مواضيع وتفاصيل أخرى (خارج المنهج)" section).
//  */
// export function LearnCurriculumSidebar({
//   trackLabel,
//   searchPlaceholder,
//   lessons,
//   activeLessonId,
//   mode,
//   completedIdSet,
//   solvedExercisesCount,
//   exerciseCountByTopic,
//   totalExercisesCount,
//   examLabel,
//   groupAccents,
//   syllabusConfig,
//   onSelectLesson,
//   onOpenExercises,
//   onOpenQuiz,
// }: LearnCurriculumSidebarProps) {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [filter, setFilter] = useState<SidebarFilter>("all");
//   const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
//   const [showExtraSection, setShowExtraSection] = useState(false);
//   const activeItemRef = useRef<HTMLButtonElement | null>(null);
//
//   const activeLesson = useMemo(
//     () => lessons.find((l) => l.id === activeLessonId),
//     [lessons, activeLessonId]
//   );
//
//   const activeLessonIsExtra = Boolean(
//     syllabusConfig && activeLesson && !syllabusConfig.isInSyllabus(activeLesson)
//   );
//
//   const activeGroupKey = useMemo(() => {
//     if (!activeLesson) return "";
//     if (syllabusConfig && syllabusConfig.isInSyllabus(activeLesson)) {
//       const unit = syllabusConfig.getSyllabusUnit
//         ? syllabusConfig.getSyllabusUnit(activeLesson)
//         : { group: activeLesson.group, groupAr: activeLesson.groupAr };
//       return `syl:${unit.group}`;
//     }
//     if (syllabusConfig) {
//       return `ext:${activeLesson.group}`;
//     }
//     return `all:${activeLesson.group}`;
//   }, [activeLesson, syllabusConfig]);
//
//   // Auto-open the extra drawer if the user navigates to an out-of-syllabus lesson
//   useEffect(() => {
//     if (activeLessonIsExtra) {
//       setShowExtraSection(true);
//     }
//   }, [activeLessonIsExtra]);
//
//   // Auto-open the unit containing the newly selected lesson
//   useEffect(() => {
//     if (!activeGroupKey) return;
//     setCollapsedGroups((prev) => {
//       if (!prev[activeGroupKey]) return prev;
//       return { ...prev, [activeGroupKey]: false };
//     });
//   }, [activeGroupKey]);
//
//   // Gently keep active lesson visible in sidebar
//   useEffect(() => {
//     if (mode !== "learn") return;
//     const el = activeItemRef.current;
//     if (el && typeof el.scrollIntoView === "function") {
//       el.scrollIntoView({ block: "nearest", behavior: "smooth" });
//     }
//   }, [activeLessonId, mode]);
//
//   // Progress bar tracks core syllabus lessons when syllabusConfig is active (way less intimidating!)
//   const { progressDone, progressTotal, extraTotal } = useMemo(() => {
//     if (!syllabusConfig) {
//       const done = lessons.reduce((acc, l) => (completedIdSet.has(l.id) ? acc + 1 : acc), 0);
//       return { progressDone: done, progressTotal: lessons.length, extraTotal: 0 };
//     }
//     let sylDone = 0;
//     let sylTotal = 0;
//     let extCount = 0;
//     for (const l of lessons) {
//       if (syllabusConfig.isInSyllabus(l)) {
//         sylTotal++;
//         if (completedIdSet.has(l.id)) sylDone++;
//       } else {
//         extCount++;
//       }
//     }
//     return { progressDone: sylDone, progressTotal: sylTotal, extraTotal: extCount };
//   }, [lessons, completedIdSet, syllabusConfig]);
//
//   const totalCompletedAll = useMemo(
//     () => lessons.reduce((acc, l) => (completedIdSet.has(l.id) ? acc + 1 : acc), 0),
//     [lessons, completedIdSet]
//   );
//
//   const completionPct = progressTotal ? Math.round((progressDone / progressTotal) * 100) : 0;
//   const totalXp = totalCompletedAll * 20 + solvedExercisesCount * 10;
//   const rank = getRankInfo(completionPct);
//
//   // Build grouped lists (splitting into syllabusGroups vs extraGroups when syllabusConfig is present)
//   const { syllabusGroups, extraGroups } = useMemo(() => {
//     const q = searchQuery.trim().toLowerCase();
//     const buildBuckets = (subset: W3Lesson[], prefix: string, isExtra: boolean): LessonGroupBucket[] => {
//       const order: string[] = [];
//       const map: Record<string, LessonGroupBucket> = {};
//
//       for (const l of subset) {
//         const unit =
//           !isExtra && syllabusConfig?.getSyllabusUnit
//             ? syllabusConfig.getSyllabusUnit(l)
//             : { group: l.group, groupAr: l.groupAr };
//         const key = `${prefix}:${unit.group}`;
//         if (!map[key]) {
//           order.push(key);
//           map[key] = {
//             key,
//             group: unit.group,
//             groupAr: unit.groupAr,
//             items: [],
//             totalInGroup: 0,
//             doneInGroup: 0,
//             isExtra,
//           };
//         }
//         map[key].totalInGroup++;
//         if (completedIdSet.has(l.id)) map[key].doneInGroup++;
//
//         if (filter === "remaining" && completedIdSet.has(l.id)) continue;
//         if (filter === "with_ex" && !(l.exerciseTopic && (exerciseCountByTopic[l.exerciseTopic] || 0) > 0)) continue;
//         if (q) {
//           const ref = syllabusConfig?.getLessonRef?.(l) || "";
//           const hay = `${l.titleAr} ${l.titleEn} ${l.label} ${l.id} ${l.slug} ${l.group} ${l.groupAr} ${unit.groupAr} ${ref}`.toLowerCase();
//           if (!hay.includes(q)) continue;
//         }
//         map[key].items.push(l);
//       }
//
//       return order.map((k) => map[k]).filter((b) => b.items.length > 0);
//     };
//
//     if (!syllabusConfig) {
//       return { syllabusGroups: buildBuckets(lessons, "all", false), extraGroups: [] };
//     }
//
//     const inSyl: W3Lesson[] = [];
//     const outSyl: W3Lesson[] = [];
//     for (const l of lessons) {
//       if (syllabusConfig.isInSyllabus(l)) inSyl.push(l);
//       else outSyl.push(l);
//     }
//     return {
//       syllabusGroups: buildBuckets(inSyl, "syl", false),
//       extraGroups: buildBuckets(outSyl, "ext", true),
//     };
//   }, [lessons, searchQuery, filter, completedIdSet, exerciseCountByTopic, syllabusConfig]);
//
//   const isFiltering = Boolean(searchQuery.trim()) || filter !== "all";
//   const hasAnyMatches = syllabusGroups.length > 0 || extraGroups.length > 0;
//   const extraMatchesCount = extraGroups.reduce((acc, g) => acc + g.items.length, 0);
//
//   const toggleGroup = (key: string) => {
//     playClickSfx();
//     setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
//   };
//
//   const renderGroupCard = (grp: LessonGroupBucket) => {
//     const accent = groupAccents[grp.group] || (grp.isExtra ? "from-amber-500 to-orange-500" : "from-blue-600 to-indigo-500");
//     const grpPct = grp.totalInGroup ? Math.round((grp.doneInGroup / grp.totalInGroup) * 100) : 0;
//     const grpComplete = grp.totalInGroup > 0 && grp.doneInGroup === grp.totalInGroup;
//     const isCollapsed = !isFiltering && Boolean(collapsedGroups[grp.key]);
//
//     return (
//       <div
//         key={grp.key}
//         className={`rounded-xl border overflow-hidden ${
//           grp.isExtra
//             ? "border-amber-500/25 bg-amber-500/[0.03]"
//             : "border-border/50 bg-background/40"
//         }`}
//       >
//         {/* Unit Accordion Header */}
//         <button
//           type="button"
//           onClick={() => toggleGroup(grp.key)}
//           className="w-full px-2.5 py-2 flex items-center justify-between gap-2 hover:bg-secondary/60 transition-colors cursor-pointer text-start"
//         >
//           <div className="min-w-0 flex-1 space-y-1">
//             <div className="flex items-center gap-1.5 flex-wrap">
//               <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${accent} shrink-0`} />
//               <span className="text-[11px] font-bold text-foreground truncate">{grp.groupAr}</span>
//               <span
//                 className="text-[10px] font-mono text-muted-foreground font-normal truncate"
//                 dir="ltr"
//               >
//                 ({grp.group})
//               </span>
//             </div>
//             {grp.doneInGroup > 0 && (
//               <div className="h-1 rounded-full bg-secondary overflow-hidden">
//                 <div
//                   className="h-full rounded-full bg-blue-600 transition-all duration-300"
//                   style={{ width: `${grpPct}%` }}
//                 />
//               </div>
//             )}
//           </div>
//
//           <div className="flex items-center gap-1 shrink-0">
//             <span
//               className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
//                 grpComplete
//                   ? "bg-blue-600/15 text-blue-600 dark:text-blue-400"
//                   : "text-muted-foreground"
//               }`}
//             >
//               {grp.doneInGroup}/{grp.totalInGroup}
//             </span>
//             <ChevronDown
//               className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${
//                 isCollapsed ? "rotate-90" : ""
//               }`}
//             />
//           </div>
//         </button>
//
//         {/* Unit Lessons */}
//         {!isCollapsed && (
//           <div className="px-1.5 pb-1.5 pt-0.5 space-y-0.5 border-t border-border/40">
//             {grp.items.map((item) => {
//               const isActive = mode === "learn" && item.id === activeLessonId;
//               const isDone = completedIdSet.has(item.id);
//               const qCount = item.exerciseTopic ? exerciseCountByTopic[item.exerciseTopic] : 0;
//
//               return (
//                 <button
//                   key={item.slug}
//                   ref={isActive ? activeItemRef : undefined}
//                   type="button"
//                   onClick={() => onSelectLesson(item.id)}
//                   className={`w-full text-start py-1.5 rounded-lg text-xs transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
//                     item.isSub && !grp.isExtra
//                       ? "ps-4 pe-2 ms-1.5 w-[calc(100%-0.375rem)] border-s-2 border-border/60 rounded-s-none"
//                       : "px-2.5"
//                   } ${
//                     isActive
//                       ? grp.isExtra
//                         ? "bg-amber-600 text-white font-semibold shadow-sm"
//                         : "bg-blue-600 text-white font-semibold shadow-sm !border-s-emerald-200"
//                       : isDone
//                         ? "hover:bg-secondary/80 text-foreground/75"
//                         : "hover:bg-secondary/80 text-foreground/90"
//                   }`}
//                 >
//                   <div className="min-w-0 flex-1">
//                     <div className="truncate flex items-center gap-1.5">
//                       {isDone && (
//                         <CheckCircle2
//                           className={`w-3.5 h-3.5 shrink-0 ${
//                             isActive ? "text-white" : "text-blue-600 dark:text-blue-400"
//                           }`}
//                         />
//                       )}
//                       <span className="truncate">{item.titleAr}</span>
//                     </div>
//                     <div
//                       dir="ltr"
//                       className={`text-[10px] truncate font-mono ${
//                         isActive ? "text-white/85" : "text-muted-foreground"
//                       }`}
//                     >
//                       {item.label}
//                     </div>
//                   </div>
//
//                   <div className="flex items-center gap-1 shrink-0">
//                     {grp.isExtra && !isActive && (
//                       <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/12 text-amber-700 dark:text-amber-300">
//                         إضافي
//                       </span>
//                     )}
//                     {qCount > 0 && (
//                       <span
//                         className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
//                           isActive
//                             ? "bg-white/20 text-white"
//                             : "bg-emerald-500/12 text-emerald-700 dark:text-sky-400"
//                         }`}
//                       >
//                         {qCount}q
//                       </span>
//                     )}
//                   </div>
//                 </button>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     );
//   };
//
//   return (
//     <div className="flex flex-col h-full">
//       {/* Top Progress, XP Motivation & Search */}
//       <div className="p-3 border-b border-border/60 space-y-2.5 bg-secondary/15">
//         {/* Search Box */}
//         <div className="relative">
//           <Search className="w-3.5 h-3.5 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
//           <Input
//             value={searchQuery}
//             onChange={(e) => setSearchQuery(e.target.value)}
//             placeholder={searchPlaceholder}
//             className="ps-8 pe-7 h-8 text-xs bg-background/80 border-border/70 focus-visible:ring-blue-600"
//           />
//           {searchQuery && (
//             <button
//               type="button"
//               onClick={() => setSearchQuery("")}
//               aria-label="مسح البحث"
//               className="absolute top-1/2 -translate-y-1/2 end-2 p-0.5 rounded text-muted-foreground hover:text-foreground cursor-pointer"
//             >
//               <X className="w-3.5 h-3.5" />
//             </button>
//           )}
//         </div>
//
//         {/* Quick Filter Chips */}
//         <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-secondary/70 border border-border/50 text-[11px] font-semibold">
//           {(
//             [
//               { key: "all", label: "الكل" },
//               { key: "remaining", label: "المتبقي" },
//               { key: "with_ex", label: "بتمارين" },
//             ] as const
//           ).map((tab) => (
//             <button
//               key={tab.key}
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setFilter(tab.key);
//               }}
//               className={`py-1 rounded-md transition-all cursor-pointer ${
//                 filter === tab.key
//                   ? "bg-background text-foreground shadow-sm"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               {tab.label}
//             </button>
//           ))}
//         </div>
//
//         {/* Progress + XP Bar */}
//         <div className="rounded-xl bg-background/80 border border-border/60 p-2.5 space-y-2">
//           <div className="flex items-center justify-between gap-1.5 text-[11px] font-semibold">
//             <span className="text-muted-foreground truncate">
//               {syllabusConfig ? `تقدّمك في ${syllabusConfig.syllabusLabel}` : `تقدّمك في ${trackLabel}`}
//             </span>
//             <span className="text-[#33afe1] font-extrabold shrink-0">
//               {progressDone} / {progressTotal} ({completionPct}%)
//             </span>
//           </div>
//           <div className="h-2 rounded-[2px] bg-secondary overflow-hidden">
//             <div
//               className="h-full bg-[#33afe1] transition-all duration-300"
//               style={{ width: `${completionPct}%` }}
//             />
//           </div>
//           <div className="flex items-center justify-between gap-1.5 pt-0.5">
//             <span
//               className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${rank.badgeCls}`}
//             >
//               {rank.label}
//             </span>
//             <span
//               title="تكسب +20 XP لكل درس مكتمل و +10 XP لكل تمرين محلول"
//               className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25 font-mono"
//               dir="ltr"
//             >
//               <Zap className="w-2.5 h-2.5 fill-current" />
//               {totalXp} XP
//             </span>
//           </div>
//         </div>
//       </div>
//
//       {/* Collapsible Units & Lessons List */}
//       <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
//         {!hasAnyMatches ? (
//           <div className="py-8 px-3 text-center space-y-2">
//             <Sparkles className="w-6 h-6 text-blue-600 dark:text-blue-400 mx-auto opacity-70" />
//             <p className="text-xs font-medium text-muted-foreground">
//               {filter === "remaining" && progressDone === progressTotal
//                 ? "ممتاز! أنهيت كل دروس المنهج 🎉"
//                 : "لا توجد دروس مطابقة للبحث أو الفلتر الحالي"}
//             </p>
//             <button
//               type="button"
//               onClick={() => {
//                 setSearchQuery("");
//                 setFilter("all");
//               }}
//               className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
//             >
//               عرض كل الدروس
//             </button>
//           </div>
//         ) : (
//           <>
//             {/* Syllabus Header Badge when syllabusConfig is active */}
//             {syllabusConfig && syllabusGroups.length > 0 && (
//               <div className="px-2 py-1 flex items-center justify-between text-[11px] font-bold text-blue-600 dark:text-blue-400">
//                 <span className="flex items-center gap-1.5">
//                   <BookMarked className="w-3.5 h-3.5" />
//                   <span>{syllabusConfig.syllabusLabel} (المقرر الأساسي)</span>
//                 </span>
//                 <span className="text-[10px] font-mono opacity-80">{progressTotal} درس</span>
//               </div>
//             )}
//
//             {/* Core Syllabus Groups */}
//             {syllabusGroups.map(renderGroupCard)}
//
//             {/* Explicit End-of-Syllabus Boundary Marker + Collapsible Extra Topics */}
//             {syllabusConfig && extraTotal > 0 && (
//               <div className="pt-2 space-y-2">
//                 {/* Visual Stopping Boundary Flag */}
//                 <div className="rounded-xl border-2 border-dashed border-amber-500/45 bg-amber-500/[0.08] p-2.5 space-y-1">
//                   <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-700 dark:text-amber-300">
//                     <Flag className="w-3.5 h-3.5 shrink-0" />
//                     <span>{syllabusConfig.boundaryTitleAr}</span>
//                   </div>
//                   <p className="text-[10.5px] text-muted-foreground leading-relaxed">
//                     {syllabusConfig.boundaryDescAr}
//                   </p>
//                 </div>
//
//                 {/* Collapsible "Show Extra Details / Outside Syllabus" Drawer */}
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setShowExtraSection((v) => !v);
//                   }}
//                   aria-expanded={showExtraSection || Boolean(searchQuery.trim())}
//                   className="w-full px-3 py-2 rounded-xl border border-amber-500/35 bg-background/80 hover:bg-amber-500/10 text-xs font-bold text-foreground flex items-center justify-between gap-2 transition-colors cursor-pointer"
//                 >
//                   <span className="flex items-center gap-1.5 min-w-0 truncate">
//                     <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
//                     <span className="truncate">{syllabusConfig.extraSectionLabelAr}</span>
//                   </span>
//                   <span className="flex items-center gap-1 shrink-0 text-[10px] text-amber-700 dark:text-amber-300">
//                     <span>({searchQuery.trim() ? extraMatchesCount : extraTotal})</span>
//                     <ChevronDown
//                       className={`w-3.5 h-3.5 transition-transform duration-200 ${
//                         showExtraSection || Boolean(searchQuery.trim()) ? "" : "rotate-90"
//                       }`}
//                     />
//                   </span>
//                 </button>
//
//                 {(showExtraSection || Boolean(searchQuery.trim())) && extraGroups.length > 0 && (
//                   <div className="space-y-2 pt-0.5">{extraGroups.map(renderGroupCard)}</div>
//                 )}
//               </div>
//             )}
//           </>
//         )}
//
//         {/* Quick Jump to Interactive Exercises & Final Exam */}
//         <div className="pt-2 border-t border-border/60 space-y-2">
//           <button
//             type="button"
//             onClick={onOpenExercises}
//             className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
//               mode === "exercises"
//                 ? "bg-blue-600 text-white shadow-md"
//                 : "bg-emerald-500/12 text-emerald-700 dark:text-sky-400 hover:bg-emerald-500/20"
//             }`}
//           >
//             <span className="flex items-center gap-2">
//               <ListChecks className="w-4 h-4" />
//               بنك التمارين التفاعلية ({totalExercisesCount} تمرين)
//             </span>
//             <ChevronLeft className="w-3.5 h-3.5" />
//           </button>
//
//           <button
//             type="button"
//             onClick={onOpenQuiz}
//             className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
//               mode === "quiz"
//                 ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md"
//                 : "bg-amber-500/12 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20"
//             }`}
//           >
//             <span className="flex items-center gap-2">
//               <Trophy className="w-4 h-4" />
//               الاختبار الشامل ({examLabel})
//             </span>
//             <ChevronLeft className="w-3.5 h-3.5" />
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
//