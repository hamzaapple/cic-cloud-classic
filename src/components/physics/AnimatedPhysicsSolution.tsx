// import { useState, useEffect } from "react";
// import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Sparkles, CheckCircle2 } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import type { ExamScenario } from "@/lib/physics-exam-scenarios";
// import { PhysicsCircuitDiagram } from "./PhysicsCircuitDiagram";
// import { PhysicsGraphPlotter } from "./PhysicsGraphPlotter";
//
// interface AnimatedPhysicsSolutionProps {
//   scenario: ExamScenario;
//   expNumber: number;
//   expTitleAr: string;
//   expTitleEn: string;
//   isAr: boolean;
// }
//
// /**
//  * Interactive Animated 4-Step Solution Player revealed after submitting any Physics Practical Model:
//  *   Step 1: Circuit Assembly & Scattered Components Key (2 Marks)
//  *   Step 2: Direct Law Substitution (1 Mark)
//  *   Step 3: Completed Observation Table Walkthrough
//  *   Step 4: Best-Fit Graph + Slope ΔY/ΔX (from 2 points ON the line) + Slope Unit + Final Result & Unit (7 Marks)
//  */
// export function AnimatedPhysicsSolution({
//   scenario,
//   expNumber,
//   expTitleAr,
//   expTitleEn,
//   isAr,
// }: AnimatedPhysicsSolutionProps) {
//   const [step, setStep] = useState(0); // 0..3
//   const [playing, setPlaying] = useState(false);
//
//   const stepLabels = isAr
//     ? [
//         "1. تجميع الدائرة وتسمية المكوّنات (درجتان)",
//         "2. حل مسألة القانون المباشر (درجة)",
//         "3. خطوات حساب جدول القراءات",
//         scenario.hasGraph
//           ? "4. الرسم البياني، مثلث الميل ΔY/ΔX، والناتج النهائي ووحداته"
//           : "4. حساب المتوسط X_av (لا يوجد رسم بياني!)",
//       ]
//     : [
//         "1. Circuit Assembly & Component Names (2 pts)",
//         "2. Direct Law Calculation (1 pt)",
//         "3. Observation Table Calculations",
//         scenario.hasGraph
//           ? "4. Best-Fit Graph, Slope ΔY/ΔX & Units"
//           : "4. Average X_av Calculation (No Graph!)",
//       ];
//
//   useEffect(() => {
//     setStep(0);
//     setPlaying(false);
//   }, [scenario.expId, scenario.seed]);
//
//   useEffect(() => {
//     if (!playing) return;
//     if (step >= 3) {
//       setPlaying(false);
//       return;
//     }
//     const t = setTimeout(() => setStep((s) => Math.min(3, s + 1)), 2200);
//     return () => clearTimeout(t);
//   }, [playing, step]);
//
//   const togglePlay = () => {
//     if (playing) {
//       setPlaying(false);
//       return;
//     }
//     if (step >= 3) setStep(0);
//     setPlaying(true);
//   };
//
//   return (
//     <div className="glass-card rounded-2xl p-4 sm:p-5 border border-blue-600/40 bg-gradient-to-l from-[#2563eb]/[0.07] via-background to-cyan-500/[0.04] space-y-4">
//       {/* Header + Playback Controls */}
//       <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border/60">
//         <div>
//           <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-600 dark:text-blue-400">
//             <Sparkles className="w-4 h-4" />
//             {isAr
//               ? `الشرح التفاعلي المتحرك للحل النموذجي — نموذج (${expNumber}): ${expTitleAr}`
//               : `Animated Step-by-Step Model Solution — Model (${expNumber}): ${expTitleEn}`}
//           </div>
//           <p className="text-[11px] text-muted-foreground mt-0.5">
//             {stepLabels[step]}
//           </p>
//         </div>
//
//         <div className="flex items-center gap-1" dir="ltr">
//           <Button
//             type="button"
//             size="sm"
//             onClick={togglePlay}
//             className="h-7 px-3 text-[11px] gap-1 bg-blue-600 hover:bg-blue-700 text-white"
//           >
//             {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
//             {playing ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل الشرح" : "Animate"}
//           </Button>
//           <Button
//             type="button"
//             size="sm"
//             variant="outline"
//             disabled={step <= 0}
//             onClick={() => {
//               setPlaying(false);
//               setStep((s) => Math.max(0, s - 1));
//             }}
//             className="h-7 w-7 p-0"
//           >
//             <ChevronLeft className="w-3.5 h-3.5" />
//           </Button>
//           <span className="text-[11px] font-mono px-1.5 text-muted-foreground">{step + 1}/4</span>
//           <Button
//             type="button"
//             size="sm"
//             variant="outline"
//             disabled={step >= 3}
//             onClick={() => {
//               setPlaying(false);
//               setStep((s) => Math.min(3, s + 1));
//             }}
//             className="h-7 w-7 p-0"
//           >
//             <ChevronRight className="w-3.5 h-3.5" />
//           </Button>
//           <Button
//             type="button"
//             size="sm"
//             variant="outline"
//             onClick={() => {
//               setPlaying(false);
//               setStep(0);
//             }}
//             className="h-7 w-7 p-0"
//           >
//             <RotateCcw className="w-3 h-3" />
//           </Button>
//         </div>
//       </div>
//
//       {/* Clickable 4-Step Progress Pills */}
//       <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
//         {stepLabels.map((lbl, idx) => (
//           <button
//             key={idx}
//             type="button"
//             onClick={() => {
//               setPlaying(false);
//               setStep(idx);
//             }}
//             className={`px-2.5 py-2 rounded-xl border text-start text-[11px] font-bold transition-all cursor-pointer ${
//               step === idx
//                 ? "bg-blue-600 text-white border-blue-600 shadow-sm"
//                 : idx < step
//                   ? "bg-emerald-500/10 border-blue-500/30 text-emerald-800 dark:text-sky-300"
//                   : "bg-secondary/40 border-border/60 text-muted-foreground hover:text-foreground"
//             }`}
//           >
//             {lbl}
//           </button>
//         ))}
//       </div>
//
//       {/* STEP 0: CIRCUIT & SYMBOLS */}
//       {step === 0 && (
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center animate-in fade-in duration-300">
//           <div className="lg:col-span-7">
//             <PhysicsCircuitDiagram experimentId={scenario.expId} isAr={isAr} />
//           </div>
//           <div className="lg:col-span-5 space-y-2">
//             <div className="text-xs font-bold text-foreground">
//               {isAr ? "أسماء المكوّنات الأساسية في الدائرة:" : "Key Circuit Components:"}
//             </div>
//             {scenario.scatteredSymbols.map((s, i) => (
//               <div
//                 key={s.id}
//                 className="rounded-xl px-3 py-2 bg-emerald-500/10 border border-blue-500/25 text-xs flex items-center gap-2 font-semibold text-foreground"
//               >
//                 <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
//                 <span>
//                   ({i + 1}) {s.correctOption}
//                 </span>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}
//
//       {/* STEP 1: DIRECT LAW */}
//       {step === 1 && (
//         <div className="rounded-xl bg-[#0d1117] border border-blue-500/30 p-4 space-y-2.5 animate-in fade-in duration-300">
//           <div className="text-xs font-mono text-amber-300 font-bold" dir="ltr">
//             Formula: {scenario.directLaw.formulaHint}
//           </div>
//           <p className="text-xs sm:text-sm text-sky-200 leading-relaxed">
//             {isAr ? scenario.directLaw.solutionStepsAr : scenario.directLaw.solutionStepsEn}
//           </p>
//           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-sky-500/15 text-sky-300 font-mono text-sm font-extrabold" dir="ltr">
//             ✓ Final Answer = {scenario.directLaw.expectedValue}{" "}
//             {scenario.directLaw.unitChoices[scenario.directLaw.correctUnitIdx]}
//           </div>
//         </div>
//       )}
//
//       {/* STEP 2: TABLE WALKTHROUGH */}
//       {step === 2 && (
//         <div className="overflow-x-auto rounded-xl border border-border/70 animate-in fade-in duration-300">
//           <table className="w-full text-xs text-center font-mono" dir="ltr">
//             <thead className="bg-blue-600/15 font-bold text-foreground">
//               <tr>
//                 {scenario.tableHeaders.map((h, i) => (
//                   <th key={i} className="py-2 px-3">
//                     {h.replace(" — أكمل", "")}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-border/50">
//               {scenario.tableRows.map((r, idx) => (
//                 <tr key={idx} className={idx % 2 === 1 ? "bg-secondary/30" : ""}>
//                   {r.given.map((g, gi) => (
//                     <td key={gi} className="py-2 px-3 font-bold">
//                       {g}
//                     </td>
//                   ))}
//                   <td className="py-2 px-3 font-extrabold text-blue-600 dark:text-blue-400">
//                     ✓ {r.expected}
//                   </td>
//                   {r.expected2 !== undefined && (
//                     <td className="py-2 px-3 font-extrabold text-sky-600 dark:text-sky-400">
//                       ✓ {r.expected2}
//                     </td>
//                   )}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//
//       {/* STEP 3: GRAPH, SLOPE TRIANGLE & UNITS */}
//       {step === 3 && (
//         <div className="space-y-3 animate-in fade-in duration-300">
//           <div className="rounded-xl bg-emerald-500/10 border border-blue-500/30 p-3.5 text-xs sm:text-sm text-foreground leading-relaxed space-y-2">
//             <div>{isAr ? scenario.modelSummaryAr : scenario.modelSummaryEn}</div>
//             {scenario.slopeLinePoints && scenario.expectedSlope !== undefined && scenario.slopeUnitChoices && (
//               <div
//                 dir="ltr"
//                 className="rounded-lg bg-[#0d1117] border border-slate-700/80 px-3 py-2 font-mono text-xs text-amber-300 font-bold"
//               >
//                 Slope (from 2 points ON the line) = ({scenario.slopeLinePoints.y2} − {scenario.slopeLinePoints.y1}) / (
//                 {scenario.slopeLinePoints.x2} − {scenario.slopeLinePoints.x1}) ≈ {scenario.expectedSlope}{" "}
//                 {scenario.slopeUnitChoices[scenario.correctSlopeUnitIdx ?? 0]}
//               </div>
//             )}
//           </div>
//           {scenario.graphConfig && (
//             <PhysicsGraphPlotter
//               title={scenario.graphConfig.title}
//               xLabel={scenario.graphConfig.xLabel}
//               yLabel={scenario.graphConfig.yLabel}
//               xDisplayScale={scenario.graphConfig.xDisplayScale}
//               xUnitNote={scenario.graphConfig.xUnitNote}
//               extendNegativeX={scenario.graphConfig.extendNegativeX}
//               points={scenario.graphConfig.points}
//               fit={scenario.graphConfig.fit}
//               slopeBadge={scenario.graphConfig.badge}
//             />
//           )}
//         </div>
//       )}
//     </div>
//   );
// }
//