// import { useState, useEffect } from "react";
// import {
//   Play,
//   Pause,
//   RotateCcw,
//   ChevronLeft,
//   ChevronRight,
//   GitBranch,
//   Cpu,
//   Terminal,
//   ArrowDown,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import type { CPracticalExamModel, FlowchartNode } from "@/data/c-practical-exam-models";
//
// interface AnimatedAlgorithmFlowchartProps {
//   model: CPracticalExamModel;
//   isAr: boolean;
//   showBothLangs?: boolean;
// }
//
// function FlowchartShapeCard({
//   node,
//   active,
//   isAr,
//   showBothLangs = false,
// }: {
//   node: FlowchartNode;
//   active: boolean;
//   isAr: boolean;
//   showBothLangs?: boolean;
// }) {
//   const label = showBothLangs
//     ? node.labelEn === node.labelAr
//       ? node.labelEn
//       : `${node.labelEn} — ${node.labelAr}`
//     : isAr
//       ? node.labelAr
//       : node.labelEn;
//
//   if (node.shape === "oval") {
//     return (
//       <div
//         className={`px-6 py-2 rounded-full border-2 text-xs font-extrabold transition-all duration-300 text-center ${
//           active
//             ? "bg-blue-600 text-white border-emerald-300 scale-105 shadow-lg shadow-blue-900/20"
//             : "bg-slate-900 text-sky-300 border-emerald-500/50"
//         }`}
//       >
//         {label}
//       </div>
//     );
//   }
//
//   if (node.shape === "parallelogram") {
//     return (
//       <div
//         className={`px-5 py-2 border-2 text-xs font-bold transition-all duration-300 text-center -skew-x-12 rounded-md ${
//           active
//             ? "bg-sky-500 text-white border-sky-200 scale-105 shadow-lg shadow-sky-500/30"
//             : "bg-slate-900 text-sky-300 border-sky-500/50"
//         }`}
//       >
//         <span className="inline-block skew-x-12">{label}</span>
//       </div>
//     );
//   }
//
//   if (node.shape === "diamond") {
//     return (
//       <div className="flex flex-col items-center gap-1">
//         <div
//           className={`px-5 py-2.5 border-2 text-xs font-extrabold transition-all duration-300 text-center rounded-xl ${
//             active
//               ? "bg-amber-500 text-slate-950 border-amber-200 scale-105 shadow-lg shadow-amber-500/35"
//               : "bg-slate-900 text-amber-300 border-amber-500/60"
//           }`}
//           style={{
//             clipPath: "polygon(10% 0%, 90% 0%, 100% 50%, 90% 100%, 10% 100%, 0% 50%)",
//           }}
//         >
//           <span className="px-2">◆ {label}</span>
//         </div>
//         {(node.yesBranchText || node.noBranchText) && (
//           <div className="flex items-center gap-3 text-[10px] font-mono" dir="ltr">
//             {node.yesBranchText && (
//               <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-sky-400 font-bold">
//                 ✓ {node.yesBranchText}
//               </span>
//             )}
//             {node.noBranchText && (
//               <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 font-bold">
//                 ✗ {node.noBranchText}
//               </span>
//             )}
//           </div>
//         )}
//       </div>
//     );
//   }
//
//   // Standard Process Rectangle
//   return (
//     <div
//       className={`px-5 py-2 rounded-lg border-2 text-xs font-bold font-mono transition-all duration-300 text-center ${
//         active
//           ? "bg-purple-600 text-white border-purple-200 scale-105 shadow-lg shadow-purple-500/30"
//           : "bg-slate-900 text-purple-200 border-purple-500/50"
//       }`}
//     >
//       {label}
//     </div>
//   );
// }
//
// /**
//  * Interactive Synchronized Flowchart + Pseudocode + Live RAM Variable Tracer.
//  * Plays step-by-step animations showing how the algorithm transforms inputs into output.
//  */
// export function AnimatedAlgorithmFlowchart({
//   model,
//   isAr,
//   showBothLangs = false,
// }: AnimatedAlgorithmFlowchartProps) {
//   const [frameIdx, setFrameIdx] = useState(0);
//   const [playing, setPlaying] = useState(false);
//
//   useEffect(() => {
//     setFrameIdx(0);
//     setPlaying(false);
//   }, [model.id]);
//
//   useEffect(() => {
//     if (!playing) return;
//     if (frameIdx >= model.traceFrames.length - 1) {
//       setPlaying(false);
//       return;
//     }
//     const timer = setTimeout(() => {
//       setFrameIdx((i) => Math.min(model.traceFrames.length - 1, i + 1));
//     }, 1100);
//     return () => clearTimeout(timer);
//   }, [playing, frameIdx, model.traceFrames.length]);
//
//   const frame = model.traceFrames[frameIdx] || model.traceFrames[0];
//
//   const handleTogglePlay = () => {
//     if (playing) {
//       setPlaying(false);
//       return;
//     }
//     if (frameIdx >= model.traceFrames.length - 1) {
//       setFrameIdx(0);
//     }
//     setPlaying(true);
//   };
//
//   return (
//     <div className="rounded-2xl border border-blue-600/30 bg-background/85 p-4 space-y-4">
//       {/* Header + Playback Controls */}
//       <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border/60">
//         <div>
//           <h4 className="text-sm font-extrabold text-foreground flex items-center gap-1.5">
//             <GitBranch className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//             {isAr
//               ? "شرح الخوارزمية بالأنيميشن: Flowchart + Pseudocode + تتبّع المتغيرات"
//               : "Animated Algorithm Walkthrough: Flowchart + Pseudocode + Live Variables"}
//           </h4>
//           <p className="text-[11px] text-muted-foreground mt-0.5">
//             {isAr ? model.traceInputLabelAr : model.traceInputLabelEn}
//           </p>
//         </div>
//
//         <div className="flex items-center gap-1" dir="ltr">
//           <Button
//             type="button"
//             size="sm"
//             onClick={handleTogglePlay}
//             className="h-7 px-3 text-[11px] gap-1 bg-blue-600 hover:bg-blue-700 text-white"
//           >
//             {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
//             {playing ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل التتبّع" : "Play Trace"}
//           </Button>
//           <Button
//             type="button"
//             size="sm"
//             variant="outline"
//             disabled={frameIdx <= 0}
//             onClick={() => {
//               setPlaying(false);
//               setFrameIdx((i) => Math.max(0, i - 1));
//             }}
//             className="h-7 w-7 p-0"
//             aria-label="Previous trace step"
//           >
//             <ChevronLeft className="w-3.5 h-3.5" />
//           </Button>
//           <span className="text-[11px] font-mono px-1.5 text-muted-foreground">
//             {frameIdx + 1}/{model.traceFrames.length}
//           </span>
//           <Button
//             type="button"
//             size="sm"
//             variant="outline"
//             disabled={frameIdx >= model.traceFrames.length - 1}
//             onClick={() => {
//               setPlaying(false);
//               setFrameIdx((i) => Math.min(model.traceFrames.length - 1, i + 1));
//             }}
//             className="h-7 w-7 p-0"
//             aria-label="Next trace step"
//           >
//             <ChevronRight className="w-3.5 h-3.5" />
//           </Button>
//           <Button
//             type="button"
//             size="sm"
//             variant="outline"
//             onClick={() => {
//               setPlaying(false);
//               setFrameIdx(0);
//             }}
//             className="h-7 w-7 p-0"
//             aria-label="Reset trace"
//           >
//             <RotateCcw className="w-3 h-3" />
//           </Button>
//         </div>
//       </div>
//
//       {/* Live Step Narration Banner */}
//       <div className="rounded-xl bg-blue-600/10 border border-blue-600/30 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground space-y-1">
//         {showBothLangs ? (
//           <>
//             <div dir="ltr" className="text-left flex items-start gap-2">
//               <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold shrink-0 mt-0.5">
//                 {frameIdx + 1}
//               </span>
//               <span>{frame.noteEn}</span>
//             </div>
//             <div dir="rtl" className="text-right text-xs text-muted-foreground font-medium ps-7">
//               {frame.noteAr}
//             </div>
//           </>
//         ) : (
//           <span>
//             <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold me-2">
//               {frameIdx + 1}
//             </span>
//             {isAr ? frame.noteAr : frame.noteEn}
//           </span>
//         )}
//       </div>
//
//       {/* Split Layout: Flowchart (Left) + Pseudocode & Live Variables (Right) */}
//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//         {/* Visual Animated Flowchart Column */}
//         <div className="lg:col-span-6 rounded-xl bg-[#0d1117] border border-slate-700/80 p-4 flex flex-col items-center gap-1.5">
//           <div className="text-[11px] font-mono font-bold text-slate-400 mb-1">
//             {isAr ? "خريطة التدفق القياسية (Flowchart)" : "Standard Flowchart"}
//           </div>
//           {model.flowchartNodes.map((node, idx) => (
//             <div key={node.id} className="flex flex-col items-center gap-1.5 w-full">
//               <FlowchartShapeCard
//                 node={node}
//                 active={frame.activeNodeId === node.id}
//                 isAr={isAr}
//                 showBothLangs={showBothLangs}
//               />
//               {idx < model.flowchartNodes.length - 1 && (
//                 <ArrowDown
//                   className={`w-4 h-4 transition-colors ${
//                     frame.activeNodeId === node.id ? "text-blue-600 dark:text-blue-400 animate-bounce" : "text-slate-600"
//                   }`}
//                 />
//               )}
//             </div>
//           ))}
//         </div>
//
//         {/* Pseudocode + Live RAM Variables Column */}
//         <div className="lg:col-span-6 space-y-3">
//           {/* Synchronized Pseudocode Card */}
//           <div className="rounded-xl bg-[#0d1117] border border-slate-700/80 overflow-hidden" dir="ltr">
//             <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] font-mono font-bold text-sky-400">
//               Pseudocode (Step-by-Step)
//             </div>
//             <div className="p-3 font-mono text-xs space-y-1">
//               {model.pseudocodeLines.map((line, i) => {
//                 const isActive = frame.activePseudoLine === i + 1;
//                 return (
//                   <div
//                     key={i}
//                     className={`px-2 py-1 rounded-md transition-all duration-200 whitespace-pre-wrap ${
//                       isActive
//                         ? "bg-blue-500/25 text-blue-100 font-bold ring-1 ring-blue-400/60"
//                         : "text-slate-300"
//                     }`}
//                   >
//                     {line}
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//
//           {/* Live Memory Variables Watcher */}
//           <div className="rounded-xl bg-secondary/40 border border-border/70 p-3 space-y-2">
//             <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
//               <Cpu className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
//               {isAr ? "قيم المتغيرات في الذاكرة (RAM الآن):" : "Live Memory Variables (RAM):"}
//             </div>
//             {Object.keys(frame.vars).length === 0 ? (
//               <div className="text-[11px] text-muted-foreground">
//                 {isAr ? "(بداية البرنامج — لم تُقرأ المتغيرات بعد)" : "(Start — no variables set yet)"}
//               </div>
//             ) : (
//               <div className="flex flex-wrap gap-2" dir="ltr">
//                 {Object.entries(frame.vars).map(([k, v]) => (
//                   <div
//                     key={k}
//                     className="px-2.5 py-1.5 rounded-lg bg-background border border-blue-600/40 font-mono text-xs flex items-center gap-1.5 shadow-sm"
//                   >
//                     <span className="text-sky-600 dark:text-sky-400 font-bold">{k}</span>
//                     <span className="text-muted-foreground">=</span>
//                     <span className="text-blue-600 dark:text-blue-400 font-extrabold">{v}</span>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//
//           {/* Console Output Snapshot */}
//           {frame.outputSoFar && (
//             <div className="rounded-xl bg-[#0d1117] border border-emerald-500/40 p-3 space-y-1" dir="ltr">
//               <div className="text-[11px] font-mono text-sky-400 flex items-center gap-1.5 font-bold">
//                 <Terminal className="w-3.5 h-3.5" />
//                 Screen Output
//               </div>
//               <div className="font-mono text-xs text-sky-200 font-bold">{frame.outputSoFar}</div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
//