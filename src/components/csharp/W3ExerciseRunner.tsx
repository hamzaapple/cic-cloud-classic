// import { useState, useEffect, useMemo, useRef } from "react";
// import {
//   CheckCircle2,
//   XCircle,
//   RotateCcw,
//   Eye,
//   EyeOff,
//   ChevronLeft,
//   ChevronRight,
//   Sparkles,
//   Search,
//   ListChecks,
//   BookOpen,
//   GripVertical,
//   Trophy,
//   Menu,
//   Lightbulb,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { toast } from "sonner";
// import { playClickSfx } from "@/hooks/use-sfx";
// import {
//   type W3ExerciseTopic,
//   type W3ExerciseQuestion,
//   type CSharpContentLang,
//   type ArabicExercisesMap,
//   exerciseKey,
//   sanitizeW3InlineHtml,
// } from "@/data/csharp-w3-types";
// import { ContentLangToggle } from "./ContentLangToggle";
// import { SlideableRightSidebar } from "./SlideableRightSidebar";
//
// interface W3ExerciseRunnerProps {
//   /** All 85 C# exercise topics */
//   allTopics: W3ExerciseTopic[];
//   /** Currently active topicSlug (e.g. "operators_logical") */
//   topicSlug: string;
//   /** Called when switching to another exercise topic */
//   onSelectTopic: (topicSlug: string) => void;
//   /** Called when clicking "Open Lesson" link */
//   onOpenLesson?: (lessonId: string) => void;
//   /** Compact embedded mode inside a lesson vs full Arena mode with 85-topic menu */
//   embedded?: boolean;
//   /** Expand from embedded lesson card to full Arena mode */
//   onOpenFullArena?: (topicSlug: string) => void;
//   /** Shared completed exercise keys ("topicSlug:qIdx") */
//   completedKeys: string[];
//   /** Persist newly solved exercise */
//   onMarkSolved: (key: string) => void;
//   /** Current explanation language ("en" default, "ar" meaning-based Arabic) */
//   contentLang: CSharpContentLang;
//   onChangeContentLang: (lang: CSharpContentLang) => void;
//   /** Pre-generated meaning-based Arabic translations for exercises */
//   arExercises?: ArabicExercisesMap | null;
//   arLoading?: boolean;
//   /** Desktop right-sidebar collapsed state (shared with Learn page) */
//   sidebarCollapsed?: boolean;
//   onSidebarCollapsedChange?: (collapsed: boolean) => void;
//   /** Display label for the language ("C#" default, "C" for CS 101) */
//   languageLabel?: string;
// }
//
// const HAS_INLINE_HTML_RE = /<\/?(?:code|strong|em|b|i|br|span)\b/i;
//
// export function W3ExerciseRunner({
//   allTopics,
//   topicSlug,
//   onSelectTopic,
//   onOpenLesson,
//   embedded = false,
//   onOpenFullArena,
//   completedKeys,
//   onMarkSolved,
//   contentLang,
//   onChangeContentLang,
//   arExercises,
//   arLoading = false,
//   sidebarCollapsed = false,
//   onSidebarCollapsedChange,
//   languageLabel = "C#",
// }: W3ExerciseRunnerProps) {
//   const isAr = contentLang === "ar";
//   const [localCollapsed, setLocalCollapsed] = useState(false);
//   const desktopCollapsed = onSidebarCollapsedChange ? sidebarCollapsed : localCollapsed;
//   const setDesktopCollapsed = onSidebarCollapsedChange || setLocalCollapsed;
//   const topicIndex = useMemo(() => {
//     const idx = allTopics.findIndex((t) => t.topicSlug === topicSlug);
//     return idx >= 0 ? idx : 0;
//   }, [allTopics, topicSlug]);
//
//   const topic = allTopics[topicIndex];
//   const prevTopic = topicIndex > 0 ? allTopics[topicIndex - 1] : null;
//   const nextTopic = topicIndex < allTopics.length - 1 ? allTopics[topicIndex + 1] : null;
//
//   const [qIdx, setQIdx] = useState(0);
//   const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
//   const [showAnswer, setShowAnswer] = useState(false);
//
//   // Per-type answer states
//   const [mcqChoice, setMcqChoice] = useState<number | null>(null);
//   const [ddSlots, setDdSlots] = useState<Array<number | null>>([]);
//   const [draggedOptIdx, setDraggedOptIdx] = useState<number | null>(null);
//   const [fillValues, setFillValues] = useState<string[]>([]);
//
//   // Topic menu state (for full Arena mode)
//   const [topicSearch, setTopicSearch] = useState("");
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//
//   const fillInputRefs = useRef<Array<HTMLInputElement | null>>([]);
//
//   const question: W3ExerciseQuestion | undefined = topic?.questions[qIdx];
//
//   // Reset question index when topic changes
//   useEffect(() => {
//     setQIdx(0);
//   }, [topic?.topicSlug]);
//
//   // Reset answer state when question changes
//   useEffect(() => {
//     setStatus("idle");
//     setShowAnswer(false);
//     setMcqChoice(null);
//     setDraggedOptIdx(null);
//     if (!question) return;
//     if (question.type === "dragdrop") {
//       const slotCount = (question.codeTemplate.match(/___/g) || []).length || question.correctIndices.length;
//       setDdSlots(Array(slotCount).fill(null));
//     } else if (question.type === "fillblank") {
//       setFillValues(Array(question.lengths.length).fill(""));
//     }
//   }, [topic?.topicSlug, qIdx, question]);
//
//   const completedSet = useMemo(() => new Set(completedKeys), [completedKeys]);
//
//   const totalExercisesCount = useMemo(
//     () => allTopics.reduce((sum, t) => sum + t.questions.length, 0),
//     [allTopics]
//   );
//
//   const filteredTopics = useMemo(() => {
//     const q = topicSearch.trim().toLowerCase();
//     if (!q) return allTopics;
//     return allTopics.filter(
//       (t) =>
//         t.titleEn.toLowerCase().includes(q) ||
//         t.titleAr.toLowerCase().includes(q) ||
//         t.topicSlug.toLowerCase().includes(q)
//     );
//   }, [allTopics, topicSearch]);
//
//   if (!topic || !question) {
//     return null;
//   }
//
//   const isTopicCompleted = (t: W3ExerciseTopic) =>
//     t.questions.length > 0 &&
//     t.questions.every((_, idx) => completedSet.has(exerciseKey(t.topicSlug, idx)));
//
//   const countTopicDone = (t: W3ExerciseTopic) =>
//     t.questions.filter((_, idx) => completedSet.has(exerciseKey(t.topicSlug, idx))).length;
//
//   const handleReset = () => {
//     playClickSfx();
//     setStatus("idle");
//     setShowAnswer(false);
//     setMcqChoice(null);
//     if (question.type === "dragdrop") {
//       const slotCount = (question.codeTemplate.match(/___/g) || []).length || question.correctIndices.length;
//       setDdSlots(Array(slotCount).fill(null));
//     } else if (question.type === "fillblank") {
//       setFillValues(Array(question.lengths.length).fill(""));
//     }
//   };
//
//   const handleSubmit = () => {
//     playClickSfx();
//     let isRight = false;
//
//     if (question.type === "mcq") {
//       if (mcqChoice === null) {
//         toast.info("اختر إجابة أولاً قبل التحقق");
//         return;
//       }
//       isRight = mcqChoice === question.correctIndex;
//     } else if (question.type === "dragdrop") {
//       if (ddSlots.some((s) => s === null)) {
//         toast.info("املأ كل الفراغات في الكود أولاً (بالسحب أو بالضغط على الاختيار)");
//         return;
//       }
//       // Compare either exact option index OR exact option text (handles duplicate option texts cleanly!)
//       isRight = question.correctIndices.every((expectedIdx, slotIdx) => {
//         const chosenIdx = ddSlots[slotIdx];
//         if (chosenIdx === null) return false;
//         if (chosenIdx === expectedIdx) return true;
//         return question.options[chosenIdx] === question.options[expectedIdx];
//       });
//     } else if (question.type === "fillblank") {
//       if (fillValues.some((v) => !v.trim())) {
//         toast.info("اكتب الإجابة في كل خانات الكود أولاً");
//         return;
//       }
//       const isCaseInsensitive = /assembly|8086/i.test(languageLabel);
//       isRight = question.answers.every((expected, idx) => {
//         const typed = (fillValues[idx] || "").trim();
//         const exp = expected.trim();
//         return isCaseInsensitive
//           ? typed.toLowerCase() === exp.toLowerCase()
//           : typed === exp;
//       });
//     }
//
//     if (isRight) {
//       setStatus("correct");
//       setShowAnswer(false);
//       onMarkSolved(exerciseKey(topic.topicSlug, qIdx));
//       toast.success("إجابة صحيحة! أحسنت 🎉");
//     } else {
//       setStatus("wrong");
//     }
//   };
//
//   const handleToggleShowAnswer = () => {
//     playClickSfx();
//     const nextShow = !showAnswer;
//     setShowAnswer(nextShow);
//     if (nextShow) {
//       if (question.type === "mcq") {
//         setMcqChoice(question.correctIndex);
//       } else if (question.type === "dragdrop") {
//         setDdSlots([...question.correctIndices]);
//       } else if (question.type === "fillblank") {
//         setFillValues([...question.answers]);
//       }
//     } else {
//       handleReset();
//     }
//   };
//
//   // Drag & Drop / Tap-to-Fill handlers
//   const placeOptionInSlot = (optionIdx: number, targetSlot?: number) => {
//     playClickSfx();
//     setStatus("idle");
//     setShowAnswer(false);
//     setDdSlots((prev) => {
//       const next = [...prev];
//       // Remove if already placed in another slot
//       const existingSlot = next.indexOf(optionIdx);
//       if (existingSlot >= 0) next[existingSlot] = null;
//
//       if (targetSlot !== undefined) {
//         next[targetSlot] = optionIdx;
//       } else {
//         const firstEmpty = next.indexOf(null);
//         if (firstEmpty >= 0) {
//           next[firstEmpty] = optionIdx;
//         } else if (next.length > 0) {
//           next[next.length - 1] = optionIdx;
//         }
//       }
//       return next;
//     });
//   };
//
//   const clearSlot = (slotIdx: number) => {
//     playClickSfx();
//     setStatus("idle");
//     setShowAnswer(false);
//     setDdSlots((prev) => {
//       const next = [...prev];
//       next[slotIdx] = null;
//       return next;
//     });
//   };
//
//   // Render Drag & Drop code with interactive drop zones
//   const renderDragDropCode = () => {
//     if (question.type !== "dragdrop") return null;
//     const parts = question.codeTemplate.split("___");
//     const usedOptions = new Set(ddSlots.filter((x): x is number => x !== null));
//
//     return (
//       <div className="space-y-4">
//         {/* Code area with drop slots */}
//         <div
//           dir="ltr"
//           className="rounded-xl bg-[#0d1117] border border-slate-700/80 p-4 sm:p-5 font-mono text-sm sm:text-[15px] leading-loose text-[#e6edf3] overflow-x-auto whitespace-pre-wrap"
//         >
//           {parts.map((part, idx) => {
//             const slotVal = idx < ddSlots.length ? ddSlots[idx] : undefined;
//             const hasSlot = idx < parts.length - 1;
//             const expectedIdx = question.correctIndices[idx];
//             const isSlotCorrect =
//               status === "correct" ||
//               showAnswer ||
//               (status === "wrong" &&
//                 slotVal !== null &&
//                 slotVal !== undefined &&
//                 (slotVal === expectedIdx || question.options[slotVal] === question.options[expectedIdx]));
//             const isSlotWrong = status === "wrong" && !isSlotCorrect;
//
//             return (
//               <span key={idx}>
//                 <span>{part}</span>
//                 {hasSlot && (
//                   <span
//                     onDragOver={(e) => e.preventDefault()}
//                     onDrop={(e) => {
//                       e.preventDefault();
//                       const raw = e.dataTransfer.getData("text/plain");
//                       const parsed = Number(raw);
//                       if (!Number.isNaN(parsed)) placeOptionInSlot(parsed, idx);
//                       else if (draggedOptIdx !== null) placeOptionInSlot(draggedOptIdx, idx);
//                       setDraggedOptIdx(null);
//                     }}
//                     onClick={() => {
//                       if (slotVal !== null && slotVal !== undefined) clearSlot(idx);
//                     }}
//                     title={slotVal !== null && slotVal !== undefined ? "اضغط لإزالة الاختيار" : "اسحب الإجابة هنا"}
//                     className={`inline-flex items-center justify-center min-w-[68px] h-8 px-3 mx-1 rounded-lg border-2 border-dashed align-middle font-bold text-sm transition-all select-none ${
//                       slotVal !== null && slotVal !== undefined
//                         ? isSlotWrong
//                           ? "bg-rose-500/25 border-rose-400 text-rose-200 border-solid cursor-pointer"
//                           : isSlotCorrect
//                             ? "bg-emerald-500/25 border-emerald-400 text-sky-200 border-solid cursor-pointer"
//                             : "bg-sky-500/25 border-sky-400 text-sky-200 border-solid cursor-pointer hover:bg-sky-500/35"
//                         : "bg-slate-800/80 border-slate-500 text-slate-400 hover:border-emerald-400"
//                     }`}
//                   >
//                     {slotVal !== null && slotVal !== undefined ? question.options[slotVal] : "____"}
//                   </span>
//                 )}
//               </span>
//             );
//           })}
//         </div>
//
//         {/* Draggable / Tappable Option Chips */}
//         <div className="space-y-2">
//           <div className="text-xs text-muted-foreground flex items-center justify-between">
//             <span>اسحب الإجابة الصحيحة وضعها في الفراغ، أو اضغط عليها مباشرة:</span>
//             <span className="font-mono text-[11px] opacity-75" dir="ltr">
//               Drag &amp; Drop / Tap to fill
//             </span>
//           </div>
//           <div dir="ltr" className="flex flex-wrap gap-2">
//             {question.options.map((opt, optIdx) => {
//               const isUsed = usedOptions.has(optIdx);
//               return (
//                 <button
//                   key={optIdx}
//                   type="button"
//                   draggable={!isUsed}
//                   onDragStart={(e) => {
//                     setDraggedOptIdx(optIdx);
//                     e.dataTransfer.setData("text/plain", String(optIdx));
//                   }}
//                   onDragEnd={() => setDraggedOptIdx(null)}
//                   onClick={() => {
//                     if (!isUsed) placeOptionInSlot(optIdx);
//                   }}
//                   disabled={isUsed}
//                   className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-sm font-bold border transition-all ${
//                     isUsed
//                       ? "opacity-35 border-dashed border-border bg-secondary/40 text-muted-foreground cursor-not-allowed"
//                       : "bg-emerald-600/15 hover:bg-emerald-600/25 border-emerald-500/50 text-emerald-700 dark:text-sky-300 shadow-sm cursor-grab active:cursor-grabbing hover:-translate-y-0.5"
//                   }`}
//                 >
//                   <GripVertical className="w-3.5 h-3.5 opacity-60" />
//                   <span>{opt}</span>
//                 </button>
//               );
//             })}
//           </div>
//         </div>
//       </div>
//     );
//   };
//
//   // Render Fill-in-the-Blank code with @(N) inline inputs
//   const renderFillBlankCode = () => {
//     if (question.type !== "fillblank") return null;
//     const parts = question.assignmentCode.split(/@\(\d+\)/g);
//
//     return (
//       <div className="space-y-3">
//         <div
//           dir="ltr"
//           className="rounded-xl bg-[#0d1117] border border-slate-700/80 p-4 sm:p-5 font-mono text-sm sm:text-[15px] leading-loose text-[#e6edf3] overflow-x-auto whitespace-pre-wrap"
//         >
//           {parts.map((part, idx) => {
//             const hasBlank = idx < question.lengths.length;
//             const expectedLen = question.lengths[idx] || 4;
//             const val = fillValues[idx] ?? "";
//             const isCaseInsensitive = /assembly|8086/i.test(languageLabel);
//             const expectedVal = (question.answers[idx] || "").trim();
//             const typedVal = val.trim();
//             const isFieldRight =
//               status === "correct" ||
//               showAnswer ||
//               (status === "wrong" &&
//                 (isCaseInsensitive
//                   ? typedVal.toLowerCase() === expectedVal.toLowerCase()
//                   : typedVal === expectedVal));
//             const isFieldWrong = status === "wrong" && !isFieldRight;
//
//             return (
//               <span key={idx}>
//                 <span>{part}</span>
//                 {hasBlank && (
//                   <input
//                     ref={(el) => {
//                       fillInputRefs.current[idx] = el;
//                     }}
//                     type="text"
//                     dir="ltr"
//                     spellCheck={false}
//                     autoComplete="off"
//                     autoCapitalize="off"
//                     value={val}
//                     onChange={(e) => {
//                       setStatus("idle");
//                       setShowAnswer(false);
//                       const next = [...fillValues];
//                       next[idx] = e.target.value;
//                       setFillValues(next);
//                     }}
//                     onKeyDown={(e) => {
//                       if (e.key === "Enter") {
//                         e.preventDefault();
//                         if (idx + 1 < question.lengths.length) {
//                           fillInputRefs.current[idx + 1]?.focus();
//                         } else {
//                           handleSubmit();
//                         }
//                       }
//                     }}
//                     style={{ width: `${Math.max(expectedLen + 2, 4)}ch` }}
//                     aria-label={`Blank ${idx + 1}`}
//                     className={`inline-block mx-0.5 px-2 py-0.5 rounded-md font-mono font-bold text-sm text-center border-2 focus:outline-none transition-colors ${
//                       isFieldWrong
//                         ? "bg-rose-950/70 border-rose-400 text-rose-200"
//                         : isFieldRight && (status === "correct" || showAnswer)
//                           ? "bg-emerald-950/70 border-emerald-400 text-sky-200"
//                           : "bg-slate-900 border-emerald-500/60 text-white focus:border-emerald-400 focus:bg-slate-800"
//                     }`}
//                   />
//                 )}
//               </span>
//             );
//           })}
//         </div>
//         <p className="text-[11px] text-muted-foreground">
//           {/assembly|8086/i.test(languageLabel)
//             ? `💡 اكتب الجزء الناقص في كود ${languageLabel} (غير حساسة لحالة الأحرف مثل mov أو MOV) ثم اضغط Enter أو «تحقق من الإجابة».`
//             : `💡 اكتب الجزء الناقص بدقة (لغة ${languageLabel} حساسة لحالة الأحرف Capital / Small) ثم اضغط Enter أو «تحقق من الإجابة».`}
//         </p>
//       </div>
//     );
//   };
//
//   // Render Multiple Choice / True-False
//   const renderMcq = () => {
//     if (question.type !== "mcq") return null;
//     const arQ = isAr ? arExercises?.[topic.topicSlug]?.[String(question.index)] : undefined;
//     const hasArOpts = Boolean(isAr && arQ?.optionsAr && arQ.optionsAr.length === question.options.length);
//     const displayOptions = hasArOpts ? arQ!.optionsAr! : question.options;
//
//     return (
//       <div className="grid grid-cols-1 gap-2.5" dir={hasArOpts ? "rtl" : "ltr"}>
//         {displayOptions.map((opt, idx) => {
//           const isPicked = mcqChoice === idx;
//           const isRight = idx === question.correctIndex;
//           let cls =
//             "border-border/70 bg-background/80 hover:border-emerald-500/60 hover:bg-emerald-500/[0.04] text-foreground";
//           if (showAnswer && isRight) {
//             cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-semibold";
//           } else if (status === "idle" && isPicked) {
//             cls = "border-emerald-500 bg-emerald-500/12 text-foreground font-semibold ring-1 ring-emerald-500/40";
//           } else if (status === "correct" && isRight) {
//             cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-semibold";
//           } else if (status === "wrong") {
//             if (isPicked) {
//               cls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300 font-semibold";
//             } else {
//               cls = "border-border/50 bg-background/50 text-foreground/80";
//             }
//           }
//           const isHtmlOpt = HAS_INLINE_HTML_RE.test(opt);
//           return (
//             <button
//               key={idx}
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setStatus("idle");
//                 setShowAnswer(false);
//                 setMcqChoice(idx);
//               }}
//               className={`w-full ${hasArOpts ? "text-right" : "text-left"} px-4 py-3 rounded-xl border text-sm transition-all flex items-center justify-between gap-3 cursor-pointer ${cls}`}
//             >
//               <div className="flex items-center gap-3 min-w-0">
//                 <span
//                   className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 border ${
//                     isPicked
//                       ? "bg-emerald-600 text-white border-emerald-600"
//                       : "bg-secondary text-muted-foreground border-border"
//                   }`}
//                 >
//                   {String.fromCharCode(65 + idx)}
//                 </span>
//                 {isHtmlOpt ? (
//                   <span
//                     className={`text-xs sm:text-sm break-words leading-relaxed [&_code]:font-mono [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-secondary [&_code]:inline-block [&_code]:[direction:ltr] [&_code]:[unicode-bidi:isolate] ${
//                       hasArOpts ? "" : "font-mono"
//                     }`}
//                     dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(opt) }}
//                   />
//                 ) : (
//                   <span className={`${hasArOpts ? "text-xs sm:text-sm" : "font-mono text-xs sm:text-sm"} break-words`}>
//                     {opt}
//                   </span>
//                 )}
//               </div>
//               {(status === "correct" || showAnswer) && isRight && (
//                 <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
//               )}
//               {status === "wrong" && isPicked && !isRight && (
//                 <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
//               )}
//             </button>
//           );
//         })}
//       </div>
//     );
//   };
//
//   const renderTopicMenuList = () => (
//     <div className="flex flex-col h-full">
//       <div className="p-3 border-b border-border/60 space-y-2.5">
//         <div className="flex items-center justify-between">
//           <span className="font-bold text-xs flex items-center gap-1.5 text-foreground">
//             <ListChecks className="w-4 h-4 text-emerald-500" />
//             بنك تمارين {languageLabel} ({allTopics.length} موضوع)
//           </span>
//           <span className="text-[11px] font-bold text-emerald-600 dark:text-sky-400">
//             {completedKeys.length} / {totalExercisesCount}
//           </span>
//         </div>
//         <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
//           <div
//             className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
//             style={{
//               width: `${totalExercisesCount ? Math.round((completedKeys.length / totalExercisesCount) * 100) : 0}%`,
//             }}
//           />
//         </div>
//         <div className="relative">
//           <Search className="w-3.5 h-3.5 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-3" />
//           <Input
//             value={topicSearch}
//             onChange={(e) => setTopicSearch(e.target.value)}
//             placeholder={
//               /assembly|8086/i.test(languageLabel)
//                 ? "ابحث (MUL, CMP, LOOP, Cache)..."
//                 : languageLabel === "C"
//                   ? "ابحث (scanf, switch, for)..."
//                   : "ابحث (Logical, Arrays, LINQ)..."
//             }
//             className="ps-8 h-8 text-xs bg-secondary/50"
//           />
//         </div>
//       </div>
//
//       <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
//         {filteredTopics.map((t) => {
//           const active = t.topicSlug === topic.topicSlug;
//           const done = isTopicCompleted(t);
//           const partial = countTopicDone(t);
//           return (
//             <button
//               key={t.topicSlug}
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 onSelectTopic(t.topicSlug);
//                 setMobileMenuOpen(false);
//               }}
//               className={`w-full text-start px-2.5 py-2 rounded-lg text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${
//                 active
//                   ? "bg-emerald-600 text-white font-semibold shadow-sm"
//                   : "hover:bg-secondary/80 text-foreground/85"
//               }`}
//             >
//               <div className="min-w-0 flex-1">
//                 <div className="truncate">{t.titleAr}</div>
//                 <div
//                   dir="ltr"
//                   className={`text-[10px] truncate font-mono ${
//                     active ? "text-blue-100" : "text-muted-foreground"
//                   }`}
//                 >
//                   {t.titleEn}
//                 </div>
//               </div>
//               <span
//                 className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
//                   done
//                     ? active
//                       ? "bg-white/25 text-white"
//                       : "bg-emerald-500/15 text-emerald-600 dark:text-sky-400"
//                     : active
//                       ? "bg-white/20 text-white"
//                       : "bg-secondary text-muted-foreground"
//                 }`}
//               >
//                 {done ? <CheckCircle2 className="w-3 h-3" /> : `${partial}/${t.questions.length}`}
//               </span>
//             </button>
//           );
//         })}
//       </div>
//     </div>
//   );
//
//   const arQuestion = isAr ? arExercises?.[topic.topicSlug]?.[String(question.index)] : undefined;
//   const activePromptHtml =
//     isAr && arQuestion?.promptAr
//       ? arQuestion.promptAr
//       : question.type === "fillblank"
//         ? question.promptHtml
//         : question.questionHtml;
//   const promptIsRtl = Boolean(isAr && arQuestion?.promptAr);
//
//   const exerciseCard = (
//     <div className="glass-card rounded-2xl overflow-hidden border border-blue-500/25 shadow-lg">
//       {/* Dark emerald interactive exercise header */}
//       <div className="bg-gradient-to-l from-[#2563eb] to-[#1d4ed8] text-white px-4 sm:px-6 py-4 space-y-3">
//         <div className="flex flex-wrap items-center justify-between gap-2">
//           <div className="flex items-center gap-2.5">
//             <span className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
//               <Sparkles className="w-4 h-4" />
//             </span>
//             <div>
//               <div className="flex flex-wrap items-center gap-2">
//                 <h3 className="font-bold text-sm sm:text-base">
//                   Exercise: {languageLabel} {topic.titleEn}
//                 </h3>
//                 <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/20 font-medium">
//                   {topic.titleAr}
//                 </span>
//               </div>
//               <p className="text-[11px] text-blue-50/90 mt-0.5">
//                 التمرين {qIdx + 1} من {topic.questions.length} —{" "}
//                 {question.type === "dragdrop"
//                   ? "سحب وإفلات (Drag & Drop)"
//                   : question.type === "fillblank"
//                     ? "أكمل الكود الناقص (Fill in the Blanks)"
//                     : "اختيار من متعدد (Multiple Choice)"}
//               </p>
//             </div>
//           </div>
//
//           <div className="flex flex-wrap items-center gap-1.5">
//             <ContentLangToggle
//               value={contentLang}
//               onChange={onChangeContentLang}
//               loading={arLoading}
//               inverted
//             />
//             {!embedded && (
//               <Button
//                 size="sm"
//                 variant="secondary"
//                 onClick={() => setMobileMenuOpen(true)}
//                 className="lg:hidden h-7 text-xs gap-1 bg-white/20 text-white hover:bg-white/30 border-0"
//               >
//                 <Menu className="w-3.5 h-3.5" />
//                 كل المواضيع ({allTopics.length})
//               </Button>
//             )}
//             {embedded && onOpenFullArena && (
//               <Button
//                 size="sm"
//                 variant="secondary"
//                 onClick={() => {
//                   playClickSfx();
//                   onOpenFullArena(topic.topicSlug);
//                 }}
//                 className="h-7 text-xs gap-1 bg-white/20 text-white hover:bg-white/30 border-0"
//               >
//                 <Trophy className="w-3.5 h-3.5" />
//                 كل التمارين ({allTopics.length})
//               </Button>
//             )}
//             {!embedded && topic.lessonId && onOpenLesson && (
//               <Button
//                 size="sm"
//                 variant="secondary"
//                 onClick={() => {
//                   playClickSfx();
//                   onOpenLesson(topic.lessonId!);
//                 }}
//                 className="h-7 text-xs gap-1 bg-white/20 text-white hover:bg-white/30 border-0"
//               >
//                 <BookOpen className="w-3.5 h-3.5" />
//                 اقرأ الدرس
//               </Button>
//             )}
//           </div>
//         </div>
//
//         {/* Question Stepper Pills (1..N) */}
//         <div className="flex flex-wrap items-center gap-1.5 pt-1">
//           {topic.questions.map((q, idx) => {
//             const solved = completedSet.has(exerciseKey(topic.topicSlug, idx));
//             const isCurr = idx === qIdx;
//             return (
//               <button
//                 key={idx}
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setQIdx(idx);
//                 }}
//                 className={`h-7 min-w-[2.2rem] px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
//                   isCurr
//                     ? "bg-white text-blue-600 dark:text-blue-400 shadow-sm scale-105"
//                     : solved
//                       ? "bg-emerald-950/40 text-blue-100 border border-white/30 hover:bg-emerald-950/60"
//                       : "bg-white/15 text-white/90 hover:bg-white/25"
//                 }`}
//               >
//                 {solved && <CheckCircle2 className="w-3 h-3" />}
//                 <span>{idx + 1}</span>
//               </button>
//             );
//           })}
//         </div>
//       </div>
//
//       {/* Exercise Body */}
//       <div className="p-5 sm:p-6 space-y-5 bg-card/60">
//         {/* Question prompt (English default LTR, or meaning-based Arabic RTL with inline LTR code spans) */}
//         <div
//           dir={promptIsRtl ? "rtl" : "ltr"}
//           className="text-sm sm:text-base font-semibold text-foreground leading-relaxed w3-inline-prompt [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-secondary [&_code]:text-emerald-600 dark:[&_code]:text-sky-400 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:inline-block [&_code]:[direction:ltr] [&_code]:[unicode-bidi:isolate]"
//           dangerouslySetInnerHTML={{
//             __html: sanitizeW3InlineHtml(activePromptHtml),
//           }}
//         />
//
//         {/* Interactive Question Renderer */}
//         {question.type === "dragdrop" && renderDragDropCode()}
//         {question.type === "fillblank" && renderFillBlankCode()}
//         {question.type === "mcq" && renderMcq()}
//
//         {/* Meaning & Conceptual Explanation Box (shown in Arabic mode when answered or showing answer) */}
//         {isAr && arQuestion?.meaningAr && (status !== "idle" || showAnswer) && (
//           <div
//             dir="rtl"
//             className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-foreground/95 leading-relaxed"
//           >
//             <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
//             <div>
//               <span className="font-bold text-amber-700 dark:text-amber-300 me-1.5">
//                 المعنى والفهم:
//               </span>
//               <span
//                 className="[&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-secondary [&_code]:font-mono [&_code]:inline-block [&_code]:[direction:ltr] [&_code]:[unicode-bidi:isolate]"
//                 dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(arQuestion.meaningAr) }}
//               />
//             </div>
//           </div>
//         )}
//
//         {/* Feedback Banner */}
//         {status === "correct" && (
//           <div className="rounded-xl p-4 bg-emerald-500/15 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3">
//             <div className="flex items-center gap-2.5 text-emerald-700 dark:text-sky-300 font-bold text-sm">
//               <CheckCircle2 className="w-5 h-5 shrink-0" />
//               <span>إجابة صحيحة! (Correct!) — ممتاز 🎉</span>
//             </div>
//             {qIdx < topic.questions.length - 1 ? (
//               <Button
//                 size="sm"
//                 onClick={() => {
//                   playClickSfx();
//                   setQIdx(qIdx + 1);
//                 }}
//                 className="bg-blue-600 hover:bg-blue-700 text-white gap-1 text-xs"
//               >
//                 التمرين التالي ({qIdx + 2}/{topic.questions.length})
//                 <ChevronLeft className="w-4 h-4" />
//               </Button>
//             ) : nextTopic ? (
//               <Button
//                 size="sm"
//                 onClick={() => {
//                   playClickSfx();
//                   onSelectTopic(nextTopic.topicSlug);
//                 }}
//                 className="bg-blue-600 hover:bg-blue-700 text-white gap-1 text-xs"
//               >
//                 الموضوع التالي: {nextTopic.titleAr}
//                 <ChevronLeft className="w-4 h-4" />
//               </Button>
//             ) : null}
//           </div>
//         )}
//
//         {status === "wrong" && (
//           <div className="rounded-xl p-4 bg-rose-500/12 border border-rose-500/35 flex flex-wrap items-center justify-between gap-3">
//             <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300 font-bold text-sm">
//               <XCircle className="w-5 h-5 shrink-0" />
//               <span>إجابة غير صحيحة (Not Correct) — جرب مرة تانية أو اضغط «إظهار الإجابة».</span>
//             </div>
//             <Button size="sm" variant="outline" onClick={handleReset} className="text-xs gap-1">
//               <RotateCcw className="w-3.5 h-3.5" />
//               حاول مجدداً
//             </Button>
//           </div>
//         )}
//
//         {/* Action Buttons Bar */}
//         <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-border/50">
//           <div className="flex flex-wrap items-center gap-2">
//             <Button
//               onClick={handleSubmit}
//               className="bg-blue-600 hover:bg-blue-700 text-white font-bold gap-1.5 text-xs sm:text-sm"
//             >
//               <CheckCircle2 className="w-4 h-4" />
//               تحقق من الإجابة (Submit)
//             </Button>
//             <Button
//               type="button"
//               variant="outline"
//               onClick={handleToggleShowAnswer}
//               className="gap-1.5 text-xs sm:text-sm"
//             >
//               {showAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//               {showAnswer ? "إخفاء الإجابة" : "إظهار الإجابة"}
//             </Button>
//             <Button
//               type="button"
//               variant="ghost"
//               size="sm"
//               onClick={handleReset}
//               className="gap-1 text-xs text-muted-foreground"
//             >
//               <RotateCcw className="w-3.5 h-3.5" />
//               إعادة
//             </Button>
//           </div>
//
//           <div className="flex items-center gap-1.5">
//             <Button
//               type="button"
//               size="sm"
//               variant="outline"
//               disabled={qIdx === 0 && !prevTopic}
//               onClick={() => {
//                 playClickSfx();
//                 if (qIdx > 0) setQIdx(qIdx - 1);
//                 else if (prevTopic) onSelectTopic(prevTopic.topicSlug);
//               }}
//               className="gap-1 text-xs"
//             >
//               <ChevronRight className="w-3.5 h-3.5" />
//               السابق
//             </Button>
//             <Button
//               type="button"
//               size="sm"
//               variant="outline"
//               disabled={qIdx === topic.questions.length - 1 && !nextTopic}
//               onClick={() => {
//                 playClickSfx();
//                 if (qIdx < topic.questions.length - 1) setQIdx(qIdx + 1);
//                 else if (nextTopic) onSelectTopic(nextTopic.topicSlug);
//               }}
//               className="gap-1 text-xs"
//             >
//               التالي
//               <ChevronLeft className="w-3.5 h-3.5" />
//             </Button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
//
//   if (embedded) {
//     return exerciseCard;
//   }
//
//   // Full Arena Mode with slideable right 85-topic sidebar
//   return (
//     <SlideableRightSidebar
//       title={`تمارين ${languageLabel} (${allTopics.length})`}
//       icon={<ListChecks className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />}
//       desktopCollapsed={desktopCollapsed}
//       onDesktopCollapsedChange={setDesktopCollapsed}
//       mobileOpen={mobileMenuOpen}
//       onMobileOpenChange={setMobileMenuOpen}
//       sidebarContent={renderTopicMenuList()}
//     >
//       {exerciseCard}
//
//       {/* Topic-to-Topic navigation */}
//       <div className="flex flex-wrap items-center justify-between gap-2">
//         <Button
//           variant="outline"
//           size="sm"
//           disabled={!prevTopic}
//           onClick={() => prevTopic && onSelectTopic(prevTopic.topicSlug)}
//           className="gap-1.5 text-xs"
//         >
//           <ChevronRight className="w-4 h-4" />
//           {prevTopic ? `الموضوع السابق: ${prevTopic.titleAr}` : "بداية التمارين"}
//         </Button>
//         <Button
//           variant="outline"
//           size="sm"
//           disabled={!nextTopic}
//           onClick={() => nextTopic && onSelectTopic(nextTopic.topicSlug)}
//           className="gap-1.5 text-xs"
//         >
//           {nextTopic ? `الموضوع التالي: ${nextTopic.titleAr}` : "نهاية التمارين 🎉"}
//           <ChevronLeft className="w-4 h-4" />
//         </Button>
//       </div>
//     </SlideableRightSidebar>
//   );
// }
//