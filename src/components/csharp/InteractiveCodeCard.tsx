// import { useState, useMemo } from "react";
// import {
//   Play,
//   Copy,
//   Check,
//   Zap,
//   Terminal,
//   X,
//   Code2,
//   ListChecks,
//   ChevronDown,
// } from "lucide-react";
// import { HighlightedCodeBlock } from "@/lib/code-highlight";
// import { autoExplainCodeSteps, formatLineRange } from "@/lib/code-explainer";
// import { sanitizeW3InlineHtml, type CodeStepExplanation } from "@/data/csharp-w3-types";
// import type { CSharpRunResult } from "@/lib/csharp-runner";
//
// interface InteractiveCodeCardProps {
//   blockKey: string;
//   language: "csharp" | "c" | "assembly";
//   isAr: boolean;
//   textDir: "rtl" | "ltr";
//   title: string;
//   descriptionHtml?: string;
//   descriptionDir?: "rtl" | "ltr";
//   code: string;
//   copyCode?: string;
//   copied: boolean;
//   onCopy: () => void;
//   /** Whether the Try-it-Yourself & Quick-Run buttons should appear (true for runnable examples, false for reference-only WinForms code) */
//   runnable?: boolean;
//   onTryIt?: () => void;
//   onQuickRun?: () => void;
//   inlineRun?: { result: CSharpRunResult; stdinUsed: string };
//   onCloseInlineRun?: () => void;
//   /** Optional hand-crafted line-by-line steps from lesson JSON */
//   explicitSteps?: CodeStepExplanation[];
//   /** When true, displays BOTH English & Arabic explanations in each step (ideal for bilingual exam study!) */
//   bilingualSteps?: boolean;
//   /** True when the immediately following block already explains this example in prose (e.g. W3's 'Example explained') */
//   hasFollowingProseExplanation?: boolean;
//   onRichHtmlClick?: (e: React.MouseEvent<HTMLElement>) => void;
//   inlineCodeCls?: string;
// }
//
// export function InteractiveCodeCard({
//   language,
//   isAr,
//   textDir,
//   title,
//   descriptionHtml,
//   descriptionDir,
//   code,
//   copyCode,
//   copied,
//   onCopy,
//   runnable = false,
//   onTryIt,
//   onQuickRun,
//   inlineRun,
//   onCloseInlineRun,
//   explicitSteps,
//   bilingualSteps = false,
//   hasFollowingProseExplanation = false,
//   onRichHtmlClick,
//   inlineCodeCls = "",
// }: InteractiveCodeCardProps) {
//   const lineCount = useMemo(() => {
//     const arr = code.replace(/\r\n/g, "\n").split("\n");
//     if (arr.length > 1 && arr[arr.length - 1] === "") arr.pop();
//     return arr.length;
//   }, [code]);
//
//   const steps = useMemo<CodeStepExplanation[]>(() => {
//     if (explicitSteps && explicitSteps.length > 0) return explicitSteps;
//     if (lineCount < 3) return [];
//     return autoExplainCodeSteps(code, language);
//   }, [explicitSteps, code, language, lineCount]);
//
//   // Open by default when explicit hand-authored steps exist OR for any >=5 line block without prose explanation right after it
//   const defaultExpanded = Boolean(
//     steps.length > 0 &&
//       ((explicitSteps && explicitSteps.length > 0) ||
//         (lineCount >= 5 && !hasFollowingProseExplanation))
//   );
//
//   const [stepsExpanded, setStepsExpanded] = useState<boolean>(defaultExpanded);
//   const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
//   const [hoveredStepIdx, setHoveredStepIdx] = useState<number | null>(null);
//
//   const focusedIdx = hoveredStepIdx !== null ? hoveredStepIdx : activeStepIdx;
//
//   // Map first line of each step -> 1-based step badge number (shown in code gutter when breakdown is open)
//   const stepBadges = useMemo(() => {
//     if (!stepsExpanded || steps.length < 2) return undefined;
//     const map = new Map<number, number>();
//     steps.forEach((st, idx) => {
//       if (st.lines.length > 0) {
//         const firstLine = Math.min(...st.lines);
//         if (!map.has(firstLine)) {
//           map.set(firstLine, idx + 1);
//         }
//       }
//     });
//     return map;
//   }, [steps, stepsExpanded]);
//
//   const highlightedLines = useMemo(() => {
//     if (focusedIdx === null || !steps[focusedIdx]) return undefined;
//     return new Set<number>(steps[focusedIdx].lines);
//   }, [focusedIdx, steps]);
//
//   const handleCodeLineClick = (lineNum: number) => {
//     if (steps.length === 0) return;
//     const foundIdx = steps.findIndex((st) => st.lines.includes(lineNum));
//     if (foundIdx >= 0) {
//       setStepsExpanded(true);
//       setActiveStepIdx((prev) => (prev === foundIdx ? null : foundIdx));
//     }
//   };
//
//   return (
//     <div
//       dir={textDir}
//       className="rounded-2xl bg-secondary/40 border border-border/70 p-4 space-y-3 hover:border-blue-600/40 transition-colors"
//     >
//       {/* Top Card Header */}
//       <div className="flex flex-wrap items-center justify-between gap-2">
//         <h4 className="font-bold text-sm text-foreground flex items-center gap-1.5">
//           <Code2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
//           <span>{title}</span>
//           {lineCount >= 5 && (
//             <span
//               dir="ltr"
//               className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-background/80 text-muted-foreground border border-border/60"
//             >
//               {lineCount} lines
//             </span>
//           )}
//         </h4>
//         <div className="flex items-center gap-1.5" dir="ltr">
//           {code && (
//             <button
//               type="button"
//               onClick={onCopy}
//               className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background hover:bg-secondary text-xs font-medium border border-border/60 transition-colors cursor-pointer"
//             >
//               {copied ? (
//                 <>
//                   <Check className="w-3.5 h-3.5 text-emerald-500" />
//                   {isAr ? "تم النسخ" : "Copied"}
//                 </>
//               ) : (
//                 <>
//                   <Copy className="w-3.5 h-3.5" />
//                   {isAr ? "نسخ الكود" : "Copy"}
//                 </>
//               )}
//             </button>
//           )}
//         </div>
//       </div>
//
//       {/* Optional Short Intro Above Code */}
//       {descriptionHtml && (
//         <p
//           dir={descriptionDir || textDir}
//           onClick={onRichHtmlClick}
//           className={`text-xs sm:text-sm text-muted-foreground leading-relaxed ${inlineCodeCls}`}
//           dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(descriptionHtml) }}
//         />
//       )}
//
//       {/* Syntax-Highlighted Code Block with W3 #2563eb Left Border & Step Badges */}
//       {code && (
//         <HighlightedCodeBlock
//           code={code}
//           language={language}
//           highlightedLines={highlightedLines}
//           stepBadges={stepBadges}
//           onLineClick={steps.length > 0 ? handleCodeLineClick : undefined}
//           className="border border-slate-700/80 border-s-4 border-s-[#2563eb]"
//         />
//       )}
//
//       {/* Action Buttons (Try it Yourself + Quick Run) for runnable examples */}
//       {runnable && (onTryIt || onQuickRun) && (
//         <div className="flex flex-wrap items-center gap-2" dir="ltr">
//           {onTryIt && (
//             <button
//               type="button"
//               onClick={onTryIt}
//               className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all hover:scale-[1.01] cursor-pointer"
//             >
//               <Play className="w-3.5 h-3.5 fill-current" />
//               {isAr ? "جرّب وعدّل » (Try it)" : "Try it Yourself »"}
//             </button>
//           )}
//           {onQuickRun && (
//             <button
//               type="button"
//               onClick={onQuickRun}
//               className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-background hover:bg-emerald-500/10 text-foreground hover:text-blue-600 dark:text-blue-400 border border-border/70 hover:border-blue-600/50 text-xs font-bold transition-all cursor-pointer"
//             >
//               <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500/30" />
//               {isAr ? "تشغيل سريع هنا" : "Quick Run"}
//             </button>
//           )}
//         </div>
//       )}
//
//       {/* Instant Inline Output Strip */}
//       {inlineRun && (
//         <div
//           dir="ltr"
//           className="rounded-xl overflow-hidden border border-slate-700/80 bg-[#0d1117] shadow-inner"
//         >
//           <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2 text-[11px]">
//             <span className="flex items-center gap-1.5 font-semibold text-slate-300">
//               <Terminal className="w-3.5 h-3.5 text-sky-400" />
//               <span>Output</span>
//               <span className="text-slate-500 font-mono">({inlineRun.result.durationMs}ms)</span>
//               {inlineRun.stdinUsed && (
//                 <span className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[10px]">
//                   stdin: {inlineRun.stdinUsed.replace(/\n/g, " ")}
//                 </span>
//               )}
//             </span>
//             {onCloseInlineRun && (
//               <button
//                 type="button"
//                 onClick={onCloseInlineRun}
//                 aria-label="إغلاق الناتج"
//                 className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
//               >
//                 <X className="w-3.5 h-3.5" />
//               </button>
//             )}
//           </div>
//           <div className="p-3 font-mono text-xs sm:text-[13px] whitespace-pre-wrap leading-relaxed">
//             {inlineRun.result.ok ? (
//               <span className="text-sky-300">
//                 {inlineRun.result.output || "(لا يوجد مخرجات نصية — تم التنفيذ بنجاح)"}
//               </span>
//             ) : (
//               <span className="text-rose-400">{inlineRun.result.error}</span>
//             )}
//           </div>
//         </div>
//       )}
//
//       {/* Interactive W3-Style "Example Explained / شرح الكود خطوة بخطوة" Panel */}
//       {steps.length >= 2 && (
//         <div
//           dir={isAr ? "rtl" : "ltr"}
//           className="rounded-xl border border-blue-600/25 bg-background/80 overflow-hidden"
//         >
//           <button
//             type="button"
//             onClick={() => {
//               setStepsExpanded((v) => !v);
//               setActiveStepIdx(null);
//             }}
//             aria-expanded={stepsExpanded}
//             className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-blue-600/[0.06] transition-colors cursor-pointer"
//           >
//             <div className="flex items-center gap-2 min-w-0">
//               <ListChecks className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
//               <span className="text-xs sm:text-sm font-bold text-foreground">
//                 {isAr
//                   ? `شرح الكود خطوة بخطوة (${steps.length} خطوات)`
//                   : `Example Explained — Step by Step (${steps.length} steps)`}
//               </span>
//               <span className="hidden sm:inline text-[11px] text-muted-foreground">
//                 {isAr
//                   ? "• اضغط أو مرّر على أي خطوة لتمييز سطورها"
//                   : "• Hover or click any step to highlight its lines"}
//               </span>
//             </div>
//             <ChevronDown
//               className={`w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 transition-transform duration-200 ${
//                 stepsExpanded ? "rotate-180" : ""
//               }`}
//             />
//           </button>
//
//           {stepsExpanded && (
//             <div className="px-3 pb-3 pt-1.5 border-t border-border/50 space-y-1.5">
//               {steps.map((st, idx) => {
//                 const isFocused = focusedIdx === idx;
//                 return (
//                   <button
//                     key={idx}
//                     type="button"
//                     onMouseEnter={() => setHoveredStepIdx(idx)}
//                     onMouseLeave={() => setHoveredStepIdx((cur) => (cur === idx ? null : cur))}
//                     onClick={() => setActiveStepIdx((prev) => (prev === idx ? null : idx))}
//                     className={`w-full text-start rounded-xl px-3 py-2 border transition-all flex items-start gap-2.5 cursor-pointer ${
//                       isFocused
//                         ? "bg-blue-600/12 border-blue-600/60 shadow-sm"
//                         : "bg-secondary/35 border-border/50 hover:border-blue-600/40 hover:bg-secondary/60"
//                     }`}
//                   >
//                     <span
//                       className={`mt-0.5 w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 transition-colors ${
//                         isFocused
//                           ? "bg-blue-600 text-white"
//                           : "bg-blue-600/15 text-blue-600 dark:text-blue-400"
//                       }`}
//                     >
//                       {idx + 1}
//                     </span>
//                     <div className="min-w-0 flex-1 space-y-0.5">
//                       <div className="flex flex-wrap items-center gap-1.5">
//                         <span className="text-xs font-bold text-foreground">
//                           {bilingualSteps ? (
//                             <>
//                               <span dir="ltr" className="inline-block font-semibold text-foreground">
//                                 {st.titleEn}
//                               </span>
//                               <span className="mx-1.5 text-muted-foreground">•</span>
//                               <span>{st.titleAr}</span>
//                             </>
//                           ) : isAr ? (
//                             st.titleAr
//                           ) : (
//                             st.titleEn
//                           )}
//                         </span>
//                         <span
//                           dir="ltr"
//                           className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md border ${
//                             isFocused
//                               ? "bg-blue-600 text-white border-blue-600"
//                               : "bg-background text-muted-foreground border-border/70"
//                           }`}
//                         >
//                           {formatLineRange(st.lines, isAr)}
//                         </span>
//                       </div>
//                       {bilingualSteps ? (
//                         <div className="space-y-0.5">
//                           <p dir="ltr" className="text-xs text-foreground/85 leading-relaxed text-left">
//                             {st.explainEn}
//                           </p>
//                           <p dir="rtl" className="text-xs text-muted-foreground leading-relaxed text-right">
//                             {st.explainAr}
//                           </p>
//                         </div>
//                       ) : (
//                         <p className="text-xs text-muted-foreground leading-relaxed">
//                           {isAr ? st.explainAr : st.explainEn}
//                         </p>
//                       )}
//                     </div>
//                   </button>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }
//