// import { useState, useMemo } from "react";
// import {
//   FileCheck2,
//   Shuffle,
//   CheckCircle2,
//   XCircle,
//   RotateCcw,
//   Award,
//   Eye,
//   Sparkles,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { playClickSfx } from "@/hooks/use-sfx";
// import {
//   type PhysicsExperimentId,
//   PHYSICS_EXPERIMENTS,
// } from "@/data/physics-lab-data";
// import {
//   buildExamScenario,
//   isCloseEnough,
//   type CircuitBlankDef,
//   type ExamScenario,
// } from "@/lib/physics-exam-scenarios";
// import { PhysicsGraphPlotter } from "./PhysicsGraphPlotter";
//
// export { isCloseEnough };
//
// /** Interactive SVG Circuit Skeleton with numbered blank slots (?1..?4) */
// function BlankCircuitSvg({
//   scenario,
//   answers,
//   submitted,
// }: {
//   scenario: ExamScenario;
//   answers: Record<number, string>;
//   submitted: boolean;
// }) {
//   const renderSlot = (blank: CircuitBlankDef) => {
//     const val = answers[blank.id] || "";
//     const isRight = submitted && val === blank.correctOption;
//     const isWrong = submitted && val !== blank.correctOption;
//     const stroke = isRight ? "#10b981" : isWrong ? "#f43f5e" : val ? "#38bdf8" : "#fbbf24";
//     const fill = isRight ? "#064e3b" : isWrong ? "#4c0519" : "#0f172a";
//     const label = val ? val.split(" ")[0] : `? ${blank.id}`;
//     return (
//       <g key={blank.id}>
//         <rect
//           x={blank.x - 36}
//           y={blank.y - 16}
//           width="72"
//           height="32"
//           rx="8"
//           fill={fill}
//           stroke={stroke}
//           strokeWidth="2.4"
//           strokeDasharray={val ? undefined : "4,3"}
//         />
//         <text
//           x={blank.x}
//           y={blank.y + 4}
//           textAnchor="middle"
//           fill={isRight ? "#6ee7b7" : isWrong ? "#fda4af" : "#fde68a"}
//           fontSize="11"
//           fontWeight="bold"
//           fontFamily="monospace"
//         >
//           ({blank.id}) {label}
//         </text>
//       </g>
//     );
//   };
//
//   return (
//     <svg
//       viewBox="0 0 460 235"
//       className="w-full h-auto rounded-xl bg-[#0d1117] border border-slate-700/80 p-2"
//       role="img"
//       aria-label="Exam Circuit Completion Diagram"
//     >
//       {scenario.expId === "voltmeter-rv" && (
//         <>
//           <rect x="60" y="45" width="340" height="110" fill="none" stroke="#34d399" strokeWidth="2.4" />
//           <path d="M 248 155 L 248 202 L 332 202 L 332 155" fill="none" stroke="#c084fc" strokeWidth="2" strokeDasharray="5,4" />
//         </>
//       )}
//       {scenario.expId === "meter-bridge" && (
//         <>
//           <rect x="55" y="45" width="350" height="160" fill="none" stroke="#34d399" strokeWidth="2.4" />
//           <line x1="55" y1="158" x2="405" y2="158" stroke="#e2e8f0" strokeWidth="4" />
//           <line x1="230" y1="45" x2="230" y2="158" stroke="#fbbf24" strokeWidth="2.2" />
//           <text x="230" y="222" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="monospace">
//             E (DC Source)
//           </text>
//         </>
//       )}
//       {scenario.expId === "galvanometer-sensitivity" && (
//         <>
//           <rect x="65" y="36" width="330" height="59" fill="none" stroke="#34d399" strokeWidth="2.4" />
//           <text x="230" y="26" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="monospace">
//             E (DC Source)
//           </text>
//           <path d="M 85 95 L 85 210 L 295 210 L 295 95" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
//           <line x1="85" y1="152" x2="295" y2="152" stroke="#34d399" strokeWidth="2.2" />
//         </>
//       )}
//       {scenario.expId === "ohms-law" && (
//         <>
//           <rect x="55" y="45" width="350" height="100" fill="none" stroke="#34d399" strokeWidth="2.4" />
//           <text x="230" y="34" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="monospace">
//             E (DC Source) + Key K
//           </text>
//           <path d="M 80 145 L 80 194 L 166 194 L 166 145" fill="none" stroke="#10b981" strokeWidth="2" />
//         </>
//       )}
//       {scenario.circuitBlanks.map(renderSlot)}
//     </svg>
//   );
// }
//
// /**
//  * Authentic Year 1 Physics Practical Exam Sheet Simulator (Graded out of 10/10):
//  *   Part 1 (4 pts): Complete the missing components on the circuit diagram
//  *   Part 2 (3 pts): Calculate and fill in the missing observation table cells
//  *   Part 3 (3 pts): Select Graph Axes + Calculate final physical result + Pick right unit
//  */
// export function PhysicsExamPaperTrainer({ isAr }: { isAr: boolean }) {
//   const [expId, setExpId] = useState<PhysicsExperimentId>("voltmeter-rv");
//   const [seed, setSeed] = useState(0);
//
//   const scenario = useMemo(() => buildExamScenario(expId, seed), [expId, seed]);
//
//   const [circuitAns, setCircuitAns] = useState<Record<number, string>>({});
//   const [tableAns1, setTableAns1] = useState<Record<number, string>>({});
//   const [tableAns2, setTableAns2] = useState<Record<number, string>>({});
//   const [axesChoice, setAxesChoice] = useState<number | null>(null);
//   const [finalAns, setFinalAns] = useState("");
//   const [secondaryAns, setSecondaryAns] = useState("");
//   const [unitChoice, setUnitChoice] = useState<number | null>(null);
//   const [submitted, setSubmitted] = useState(false);
//
//   const resetInputs = () => {
//     setCircuitAns({});
//     setTableAns1({});
//     setTableAns2({});
//     setAxesChoice(null);
//     setFinalAns("");
//     setSecondaryAns("");
//     setUnitChoice(null);
//     setSubmitted(false);
//   };
//
//   const switchExam = (nextId: PhysicsExperimentId, nextSeed = 0) => {
//     playClickSfx();
//     setExpId(nextId);
//     setSeed(nextSeed);
//     resetInputs();
//   };
//
//   const handleRandomExam = () => {
//     playClickSfx();
//     const ids: PhysicsExperimentId[] = [
//       "voltmeter-rv",
//       "meter-bridge",
//       "galvanometer-sensitivity",
//       "ohms-law",
//     ];
//     const nextExp = ids[Math.floor(Math.random() * ids.length)];
//     setExpId(nextExp);
//     setSeed((s) => s + 1);
//     resetInputs();
//   };
//
//   const handleRevealModelAnswers = () => {
//     playClickSfx();
//     const cMap: Record<number, string> = {};
//     for (const b of scenario.circuitBlanks) cMap[b.id] = b.correctOption;
//     const t1: Record<number, string> = {};
//     const t2: Record<number, string> = {};
//     scenario.tableRows.forEach((r, idx) => {
//       t1[idx] = String(r.expected);
//       if (r.expected2 !== undefined) t2[idx] = String(r.expected2);
//     });
//     setCircuitAns(cMap);
//     setTableAns1(t1);
//     setTableAns2(t2);
//     setAxesChoice(scenario.correctAxesIdx);
//     setFinalAns(String(scenario.expectedFinal));
//     if (scenario.expectedSecondary !== undefined) setSecondaryAns(String(scenario.expectedSecondary));
//     setUnitChoice(scenario.correctUnitIdx);
//     setSubmitted(true);
//   };
//
//   // Compute exact grade out of 10
//   const grade = useMemo(() => {
//     // Part 1: Circuit (4 pts — 1 pt per blank)
//     let part1 = 0;
//     for (const b of scenario.circuitBlanks) {
//       if (circuitAns[b.id] === b.correctOption) part1 += 1;
//     }
//
//     // Part 2: Table (3 pts proportional to total missing cells)
//     let totalCells = 0;
//     let rightCells = 0;
//     scenario.tableRows.forEach((r, idx) => {
//       totalCells++;
//       if (isCloseEnough(tableAns1[idx] || "", r.expected)) rightCells++;
//       if (r.expected2 !== undefined) {
//         totalCells++;
//         if (isCloseEnough(tableAns2[idx] || "", r.expected2)) rightCells++;
//       }
//     });
//     const part2 = totalCells > 0 ? Number(((rightCells / totalCells) * 3).toFixed(1)) : 0;
//
//     // Part 3: Axes (1 pt) + Final Result (1.5 pts) + Unit (0.5 pt)
//     let part3 = 0;
//     if (axesChoice === scenario.correctAxesIdx) part3 += 1;
//     if (scenario.expectedSecondary !== undefined) {
//       if (isCloseEnough(finalAns, scenario.expectedFinal)) part3 += 1;
//       if (isCloseEnough(secondaryAns, scenario.expectedSecondary)) part3 += 0.5;
//     } else if (isCloseEnough(finalAns, scenario.expectedFinal)) {
//       part3 += 1.5;
//     }
//     if (unitChoice === scenario.correctUnitIdx) part3 += 0.5;
//
//     const total = Number(Math.min(10, part1 + part2 + part3).toFixed(1));
//     return { part1, part2, part3, total };
//   }, [scenario, circuitAns, tableAns1, tableAns2, axesChoice, finalAns, secondaryAns, unitChoice]);
//
//   const currentExpMeta = PHYSICS_EXPERIMENTS.find((e) => e.id === expId)!;
//
//   return (
//     <div className="space-y-5">
//       {/* Top Exam Paper Header + Experiment Switcher */}
//       <div className="glass-card rounded-2xl p-5 border border-blue-600/35 bg-gradient-to-l from-[#2563eb]/[0.08] to-background space-y-4">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div>
//             <h2 className="text-lg sm:text-xl font-display font-extrabold flex items-center gap-2 text-foreground">
//               <FileCheck2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//               {isAr
//                 ? "محاكي ورقة امتحان العملي (أكمل الرسمة + الجدول + النواتج — من 10)"
//                 : "Practical Exam Sheet Trainer (Complete Circuit + Table + Results — /10)"}
//             </h2>
//             <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
//               {isAr
//                 ? "نفس نظام امتحان العملي الحقيقي: بيجيبلك تجربة واحدة ويطلب تكمل رسمة الدائرة، تكمل بيانات الجدول، وتطلع الناتج النهائي والوحدة!"
//                 : "Matches the real BS 121 practical exam: complete the circuit diagram, calculate missing table data, choose axes & extract final values!"}
//             </p>
//           </div>
//           <div className="flex flex-wrap gap-2">
//             <Button size="sm" variant="outline" onClick={handleRandomExam} className="gap-1.5 text-xs">
//               <Shuffle className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
//               {isAr ? "توليد ورقة امتحان عشوائية 🎲" : "Random Exam Paper 🎲"}
//             </Button>
//             <Button
//               size="sm"
//               variant="outline"
//               onClick={() => switchExam(expId, seed + 1)}
//               className="gap-1.5 text-xs"
//             >
//               <Sparkles className="w-3.5 h-3.5 text-amber-500" />
//               {isAr ? "أرقام جديدة لنفس التجربة" : "New Numbers"}
//             </Button>
//           </div>
//         </div>
//
//         <div className="flex flex-wrap gap-2">
//           {PHYSICS_EXPERIMENTS.map((e) => (
//             <button
//               key={e.id}
//               type="button"
//               onClick={() => switchExam(e.id, 0)}
//               className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
//                 expId === e.id
//                   ? "bg-blue-600 text-white border-blue-600 shadow-sm"
//                   : "bg-secondary/60 text-foreground/80 border-border/60 hover:border-blue-600/50"
//               }`}
//             >
//               {e.number}. {isAr ? e.shortTitleAr : e.shortTitleEn}
//             </button>
//           ))}
//         </div>
//
//         {submitted && (
//           <div className="p-4 rounded-xl border border-blue-500/30 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
//             <div className="flex items-center gap-3">
//               <div className="w-14 h-14 rounded-full border-2 border-emerald-500 bg-background flex flex-col items-center justify-center shrink-0">
//                 <span className="text-base font-extrabold text-emerald-600 dark:text-sky-400" dir="ltr">
//                   {grade.total}
//                 </span>
//                 <span className="text-[10px] text-muted-foreground font-mono" dir="ltr">
//                   / 10
//                 </span>
//               </div>
//               <div className="space-y-0.5">
//                 <div className="font-extrabold text-sm sm:text-base text-foreground flex items-center gap-1.5">
//                   <Award className="w-4 h-4 text-amber-500" />
//                   {grade.total >= 8.5
//                     ? "ممتاز جداً! جاهز تقفّل ورقة امتحان العملي 10/10!"
//                     : "مجهود جميل! راجع الأخطاء بالأسفل والحل النموذجي وجرّب أرقام جديدة."}
//                 </div>
//                 <div className="text-xs text-muted-foreground">
//                   الرسمة: {grade.part1}/4 • الجدول: {grade.part2}/3 • المحاور والنواتج: {grade.part3}/3
//                 </div>
//               </div>
//             </div>
//             <Button size="sm" variant="outline" onClick={resetInputs} className="gap-1.5 text-xs">
//               <RotateCcw className="w-3.5 h-3.5" />
//               حل من جديد
//             </Button>
//           </div>
//         )}
//       </div>
//
//       {/* PART 1: COMPLETE THE CIRCUIT DIAGRAM (4 MARKS) */}
//       <div className="glass-card rounded-2xl p-5 border border-border/60 space-y-4">
//         <div className="flex flex-wrap items-center justify-between gap-2">
//           <h3 className="font-bold text-sm sm:text-base text-foreground">
//             السؤال الأول (4 درجات): أكمل مكونات الدائرة الكهربائية لتجربة «{currentExpMeta.shortTitleAr}»
//           </h3>
//           <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-secondary text-muted-foreground">
//             {submitted ? `${grade.part1} / 4` : "4 Marks"}
//           </span>
//         </div>
//
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
//           <div className="lg:col-span-6">
//             <BlankCircuitSvg scenario={scenario} answers={circuitAns} submitted={submitted} />
//           </div>
//           <div className="lg:col-span-6 space-y-2.5">
//             {scenario.circuitBlanks.map((blank) => {
//               const picked = circuitAns[blank.id] || "";
//               const isRight = submitted && picked === blank.correctOption;
//               const isWrong = submitted && picked !== blank.correctOption;
//               return (
//                 <div
//                   key={blank.id}
//                   className={`rounded-xl p-3 border space-y-1.5 ${
//                     isRight
//                       ? "bg-emerald-500/10 border-emerald-500/40"
//                       : isWrong
//                         ? "bg-rose-500/10 border-rose-500/40"
//                         : "bg-secondary/40 border-border/70"
//                   }`}
//                 >
//                   <div className="flex items-center justify-between text-xs">
//                     <span className="font-bold text-foreground">
//                       الفراغ ({blank.id}) — {isAr ? blank.labelHintAr : blank.labelHintEn}
//                     </span>
//                     {submitted &&
//                       (isRight ? (
//                         <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
//                       ) : (
//                         <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
//                       ))}
//                   </div>
//                   <select
//                     disabled={submitted}
//                     value={picked}
//                     onChange={(e) =>
//                       setCircuitAns((prev) => ({ ...prev, [blank.id]: e.target.value }))
//                     }
//                     className="w-full h-9 px-3 rounded-lg bg-background border border-border text-xs font-semibold focus:outline-none focus:border-blue-600"
//                   >
//                     <option value="">-- اختر المكوّن الصحيح للفراغ ({blank.id}) --</option>
//                     {scenario.circuitChoices.map((opt) => (
//                       <option key={opt} value={opt}>
//                         {opt}
//                       </option>
//                     ))}
//                   </select>
//                   {isWrong && (
//                     <div className="text-[11px] font-bold text-emerald-700 dark:text-sky-300">
//                       ✓ الإجابة الصحيحة: {blank.correctOption}
//                     </div>
//                   )}
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       </div>
//
//       {/* PART 2: COMPLETE MISSING TABLE DATA (3 MARKS) */}
//       <div className="glass-card rounded-2xl p-5 border border-border/60 space-y-3">
//         <div className="flex flex-wrap items-center justify-between gap-2">
//           <h3 className="font-bold text-sm sm:text-base text-foreground">
//             السؤال الثاني (3 درجات): احسب وأكمل البيانات الناقصة في جدول القراءات
//           </h3>
//           <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-secondary text-muted-foreground">
//             {submitted ? `${grade.part2} / 3` : "3 Marks"}
//           </span>
//         </div>
//
//         <div className="overflow-x-auto rounded-xl border border-border/70">
//           <table className="w-full text-xs text-center" dir="ltr">
//             <thead className="bg-secondary/80 font-bold">
//               <tr>
//                 {scenario.tableHeaders.map((h, i) => (
//                   <th key={i} className="py-2.5 px-3">
//                     {h}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-border/50 font-mono">
//               {scenario.tableRows.map((row, idx) => {
//                 const ok1 = submitted && isCloseEnough(tableAns1[idx] || "", row.expected);
//                 const bad1 = submitted && !ok1;
//                 const ok2 =
//                   row.expected2 !== undefined &&
//                   submitted &&
//                   isCloseEnough(tableAns2[idx] || "", row.expected2);
//                 const bad2 = row.expected2 !== undefined && submitted && !ok2;
//
//                 return (
//                   <tr key={idx}>
//                     {row.given.map((g, gi) => (
//                       <td key={gi} className="py-2 px-3 font-bold text-foreground">
//                         {g}
//                       </td>
//                     ))}
//                     <td className="py-2 px-3">
//                       <div className="flex flex-col items-center gap-1">
//                         <input
//                           type="text"
//                           inputMode="decimal"
//                           disabled={submitted}
//                           value={tableAns1[idx] ?? ""}
//                           onChange={(e) =>
//                             setTableAns1((prev) => ({ ...prev, [idx]: e.target.value }))
//                           }
//                           placeholder={scenario.missingColLabel}
//                           className={`w-28 h-8 px-2 text-center rounded-lg border text-xs font-mono font-bold ${
//                             ok1
//                               ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                               : bad1
//                                 ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                                 : "bg-background border-border"
//                           }`}
//                         />
//                         {bad1 && (
//                           <span className="text-[10px] text-emerald-600 dark:text-sky-400 font-bold">
//                             ✓ {row.expected}
//                           </span>
//                         )}
//                       </div>
//                     </td>
//                     {row.expected2 !== undefined && (
//                       <td className="py-2 px-3">
//                         <div className="flex flex-col items-center gap-1">
//                           <input
//                             type="text"
//                             inputMode="decimal"
//                             disabled={submitted}
//                             value={tableAns2[idx] ?? ""}
//                             onChange={(e) =>
//                               setTableAns2((prev) => ({ ...prev, [idx]: e.target.value }))
//                             }
//                             placeholder={scenario.missingCol2Label}
//                             className={`w-28 h-8 px-2 text-center rounded-lg border text-xs font-mono font-bold ${
//                               ok2
//                                 ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                                 : bad2
//                                   ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                                   : "bg-background border-border"
//                             }`}
//                           />
//                           {bad2 && (
//                             <span className="text-[10px] text-emerald-600 dark:text-sky-400 font-bold">
//                               ✓ {row.expected2}
//                             </span>
//                           )}
//                         </div>
//                       </td>
//                     )}
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>
//       </div>
//
//       {/* PART 3: AXES, FINAL RESULTS & UNIT (3 MARKS) */}
//       <div className="glass-card rounded-2xl p-5 border border-border/60 space-y-4">
//         <div className="flex flex-wrap items-center justify-between gap-2">
//           <h3 className="font-bold text-sm sm:text-base text-foreground">
//             السؤال الثالث (3 درجات): حدّد محاور الرسم البياني واحسب الناتج النهائي والوحدة
//           </h3>
//           <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-secondary text-muted-foreground">
//             {submitted ? `${grade.part3} / 3` : "3 Marks"}
//           </span>
//         </div>
//
//         {/* 3a: Axes */}
//         <div className="space-y-2">
//           <div className="text-xs font-bold text-foreground">
//             أ) ما هو الرسم البياني الصحيح (المحور الرأسي Y مقابل الأفقي X) لهذه التجربة؟
//           </div>
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//             {scenario.axesChoices.map((opt, idx) => {
//               const selected = axesChoice === idx;
//               const isRight = idx === scenario.correctAxesIdx;
//               let cls = "border-border/70 bg-background/70 hover:border-blue-600/50";
//               if (!submitted && selected) cls = "border-blue-600 bg-blue-600/12 font-bold text-blue-600 dark:text-blue-400";
//               else if (submitted) {
//                 if (isRight) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-bold";
//                 else if (selected) cls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
//                 else cls = "border-border/40 opacity-60";
//               }
//               return (
//                 <button
//                   key={idx}
//                   type="button"
//                   disabled={submitted}
//                   onClick={() => {
//                     playClickSfx();
//                     setAxesChoice(idx);
//                   }}
//                   className={`text-start px-3 py-2.5 rounded-xl border text-xs transition-all cursor-pointer disabled:cursor-default ${cls}`}
//                 >
//                   {opt}
//                 </button>
//               );
//             })}
//           </div>
//         </div>
//
//         {/* 3b: Final Numeric Results */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border/50">
//           <div className="space-y-1.5">
//             <label className="text-xs font-bold text-foreground block">
//               ب) {isAr ? scenario.finalPromptAr : scenario.finalPromptEn}
//             </label>
//             <input
//               type="text"
//               inputMode="decimal"
//               dir="ltr"
//               disabled={submitted}
//               value={finalAns}
//               onChange={(e) => setFinalAns(e.target.value)}
//               placeholder="اكتب الناتج الرقمي..."
//               className={`w-full h-10 px-3 rounded-xl border text-sm font-mono font-bold ${
//                 submitted
//                   ? isCloseEnough(finalAns, scenario.expectedFinal)
//                     ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                     : "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                   : "bg-background border-border"
//               }`}
//             />
//             {submitted && !isCloseEnough(finalAns, scenario.expectedFinal) && (
//               <div className="text-xs font-bold text-emerald-600 dark:text-sky-400" dir="ltr">
//                 ✓ Expected ≈ {scenario.expectedFinal}
//               </div>
//             )}
//           </div>
//
//           {scenario.finalSecondaryPromptAr && scenario.expectedSecondary !== undefined && (
//             <div className="space-y-1.5">
//               <label className="text-xs font-bold text-foreground block">
//                 {scenario.finalSecondaryPromptAr}
//               </label>
//               <input
//                 type="text"
//                 inputMode="decimal"
//                 dir="ltr"
//                 disabled={submitted}
//                 value={secondaryAns}
//                 onChange={(e) => setSecondaryAns(e.target.value)}
//                 placeholder="اكتب قيمة E..."
//                 className={`w-full h-10 px-3 rounded-xl border text-sm font-mono font-bold ${
//                   submitted
//                     ? isCloseEnough(secondaryAns, scenario.expectedSecondary)
//                       ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                       : "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                     : "bg-background border-border"
//                 }`}
//               />
//               {submitted && !isCloseEnough(secondaryAns, scenario.expectedSecondary) && (
//                 <div className="text-xs font-bold text-emerald-600 dark:text-sky-400" dir="ltr">
//                   ✓ Expected E ≈ {scenario.expectedSecondary} V
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//
//         {/* 3c: Unit */}
//         <div className="space-y-2 pt-2 border-t border-border/50">
//           <div className="text-xs font-bold text-foreground">ج) اختر وحدة القياس الصحيحة للناتج النهائي:</div>
//           <div className="flex flex-wrap gap-2" dir="ltr">
//             {scenario.unitChoices.map((u, idx) => {
//               const selected = unitChoice === idx;
//               const isRight = idx === scenario.correctUnitIdx;
//               let cls = "border-border bg-background hover:border-blue-600";
//               if (!submitted && selected) cls = "border-blue-600 bg-blue-600 text-white font-bold";
//               else if (submitted) {
//                 if (isRight) cls = "border-emerald-500 bg-emerald-600 text-white font-bold";
//                 else if (selected) cls = "border-rose-500 bg-rose-600 text-white";
//                 else cls = "border-border/40 opacity-60";
//               }
//               return (
//                 <button
//                   key={u}
//                   type="button"
//                   disabled={submitted}
//                   onClick={() => {
//                     playClickSfx();
//                     setUnitChoice(idx);
//                   }}
//                   className={`px-3.5 py-1.5 rounded-xl border text-xs font-mono transition-all cursor-pointer disabled:cursor-default ${cls}`}
//                 >
//                   {u}
//                 </button>
//               );
//             })}
//           </div>
//         </div>
//
//         {/* Action Buttons */}
//         <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
//           {!submitted ? (
//             <>
//               <Button
//                 size="lg"
//                 onClick={() => {
//                   playClickSfx();
//                   setSubmitted(true);
//                   window.scrollTo({ top: 0, behavior: "smooth" });
//                 }}
//                 className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-7"
//               >
//                 <CheckCircle2 className="w-5 h-5" />
//                 صحّح ورقة الامتحان (احسب درجتك من 10)
//               </Button>
//               <Button
//                 size="lg"
//                 variant="outline"
//                 onClick={handleRevealModelAnswers}
//                 className="gap-2"
//               >
//                 <Eye className="w-4 h-4" />
//                 إظهار الحل النموذجي بالكامل
//               </Button>
//             </>
//           ) : (
//             <div className="w-full space-y-4">
//               <div className="rounded-xl bg-secondary/50 border border-border/70 p-4 text-xs sm:text-sm text-foreground/90 leading-relaxed">
//                 <strong className="text-blue-600 dark:text-blue-400">ملخص الحل النموذجي: </strong>
//                 {scenario.modelSummaryAr}
//               </div>
//               {scenario.graphConfig && (
//                 <PhysicsGraphPlotter
//                   title={scenario.graphConfig.title}
//                   xLabel={scenario.graphConfig.xLabel}
//                   xUnitNote={scenario.graphConfig.xUnitNote}
//                   yLabel={scenario.graphConfig.yLabel}
//                   xDisplayScale={scenario.graphConfig.xDisplayScale}
//                   extendNegativeX={scenario.graphConfig.extendNegativeX}
//                   points={scenario.graphConfig.points}
//                   fit={scenario.graphConfig.fit}
//                   slopeBadge={scenario.graphConfig.badge}
//                 />
//               )}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
//