// import { useState, useEffect, useMemo } from "react";
// import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, ArrowUp, Sparkles } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import type { ConversionQuestion, NumberBase } from "@/data/c-practical-exam-models";
//
// interface AnimatedConversionExplainerProps {
//   question: ConversionQuestion;
//   isAr: boolean;
// }
//
// const HEX_CHARS = "0123456789ABCDEF";
//
// function baseName(base: NumberBase, isAr: boolean) {
//   if (base === 2) return isAr ? "ثنائي (Base 2)" : "Binary (Base 2)";
//   if (base === 8) return isAr ? "ثماني (Base 8)" : "Octal (Base 8)";
//   if (base === 10) return isAr ? "عشري (Base 10)" : "Decimal (Base 10)";
//   return isAr ? "سداسي عشري (Base 16)" : "Hexadecimal (Base 16)";
// }
//
// interface DivisionRow {
//   dividend: number;
//   quotient: number;
//   remainder: number;
//   digit: string;
// }
//
// interface BitGroup {
//   bits: string;
//   digit: string;
//   decimal: number;
// }
//
// interface PositionalCol {
//   digit: string;
//   digitVal: number;
//   power: number;
//   weight: number;
//   product: number;
// }
//
// /**
//  * Interactive Animated Visualizer for Intro-to-CS Number System Conversions:
//  *   - Binary / Octal / Hex → Decimal (Positional Weights & Live Running Sum)
//  *   - Decimal → Binary / Octal / Hex (Repeated Division + Upward Remainder Read ↑)
//  *   - Binary → Octal (3-bit groups) & Binary → Hex (4-bit groups)
//  *   - Octal → Binary (3-bit expansion) & Hex → Binary (4-bit expansion)
//  */
// export function AnimatedConversionExplainer({
//   question,
//   isAr,
// }: AnimatedConversionExplainerProps) {
//   const { value, fromBase, toBase, answer } = question;
//
//   const model = useMemo(() => {
//     const clean = value.trim().toUpperCase();
//
//     // Case 1: Any base (2, 8, 16) -> Base 10 (Positional Weights)
//     if (toBase === 10) {
//       const cols: PositionalCol[] = clean.split("").map((ch, idx, arr) => {
//         const power = arr.length - 1 - idx;
//         const digitVal = parseInt(ch, fromBase);
//         const weight = Math.pow(fromBase, power);
//         return {
//           digit: ch,
//           digitVal,
//           power,
//           weight,
//           product: digitVal * weight,
//         };
//       });
//       return { kind: "toDecimal" as const, cols, totalSteps: cols.length + 1 };
//     }
//
//     // Case 2: Base 10 -> Base 2 / 8 / 16 (Repeated Division)
//     if (fromBase === 10) {
//       let cur = parseInt(clean, 10);
//       const rows: DivisionRow[] = [];
//       if (cur === 0) {
//         rows.push({ dividend: 0, quotient: 0, remainder: 0, digit: "0" });
//       } else {
//         while (cur > 0) {
//           const q = Math.floor(cur / toBase);
//           const r = cur % toBase;
//           rows.push({ dividend: cur, quotient: q, remainder: r, digit: HEX_CHARS[r] });
//           cur = q;
//         }
//       }
//       return { kind: "fromDecimal" as const, rows, totalSteps: rows.length + 1 };
//     }
//
//     // Case 3: Base 2 -> Base 8 (3-bit groups) or Base 16 (4-bit groups)
//     if (fromBase === 2 && (toBase === 8 || toBase === 16)) {
//       const groupSize = toBase === 8 ? 3 : 4;
//       const padLen = Math.ceil(clean.length / groupSize) * groupSize;
//       const padded = clean.padStart(padLen, "0");
//       const groups: BitGroup[] = [];
//       for (let i = 0; i < padded.length; i += groupSize) {
//         const bits = padded.slice(i, i + groupSize);
//         const dec = parseInt(bits, 2);
//         groups.push({ bits, decimal: dec, digit: HEX_CHARS[dec] });
//       }
//       return { kind: "binToGroup" as const, groupSize, padded, groups, totalSteps: groups.length + 1 };
//     }
//
//     // Case 4: Base 8 or 16 -> Base 2 (Expand each digit into 3 or 4 bits)
//     const groupSize = fromBase === 8 ? 3 : 4;
//     const groups: BitGroup[] = clean.split("").map((ch) => {
//       const dec = parseInt(ch, fromBase);
//       return {
//         digit: ch,
//         decimal: dec,
//         bits: dec.toString(2).padStart(groupSize, "0"),
//       };
//     });
//     return { kind: "groupToBin" as const, groupSize, groups, totalSteps: groups.length + 1 };
//   }, [value, fromBase, toBase]);
//
//   // step = 1..totalSteps (start at final step so answer is visible immediately, or let student click Play to animate from step 1!)
//   const [step, setStep] = useState<number>(model.totalSteps);
//   const [playing, setPlaying] = useState<boolean>(false);
//
//   useEffect(() => {
//     setStep(model.totalSteps);
//     setPlaying(false);
//   }, [question.id, model.totalSteps]);
//
//   useEffect(() => {
//     if (!playing) return;
//     if (step >= model.totalSteps) {
//       setPlaying(false);
//       return;
//     }
//     const timer = setTimeout(() => {
//       setStep((s) => Math.min(model.totalSteps, s + 1));
//     }, 950);
//     return () => clearTimeout(timer);
//   }, [playing, step, model.totalSteps]);
//
//   const handlePlayToggle = () => {
//     if (playing) {
//       setPlaying(false);
//       return;
//     }
//     if (step >= model.totalSteps) {
//       setStep(1);
//     }
//     setPlaying(true);
//   };
//
//   return (
//     <div className="rounded-xl border border-blue-600/30 bg-background/85 p-3.5 sm:p-4 space-y-3">
//       {/* Header & Animation Controls */}
//       <div className="flex flex-wrap items-center justify-between gap-2">
//         <div className="flex items-center gap-2 flex-wrap">
//           <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 text-[11px] font-bold">
//             <Sparkles className="w-3 h-3" />
//             {isAr ? "شرح متحرك خطوة بخطوة" : "Animated Step-by-Step"}
//           </span>
//           <span dir="ltr" className="font-mono text-xs sm:text-sm font-extrabold text-foreground">
//             ({value})<sub>{fromBase}</sub> → ({answer})<sub>{toBase}</sub>
//           </span>
//           <span className="text-[11px] text-muted-foreground">
//             {baseName(fromBase, isAr)} ← {baseName(toBase, isAr)}
//           </span>
//         </div>
//
//         <div className="flex items-center gap-1" dir="ltr">
//           <Button
//             type="button"
//             size="sm"
//             onClick={handlePlayToggle}
//             className="h-7 px-2.5 text-[11px] gap-1 bg-blue-600 hover:bg-blue-700 text-white"
//           >
//             {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
//             {playing ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل الشرح" : "Animate"}
//           </Button>
//           <Button
//             type="button"
//             size="sm"
//             variant="outline"
//             disabled={step <= 1}
//             onClick={() => {
//               setPlaying(false);
//               setStep((s) => Math.max(1, s - 1));
//             }}
//             className="h-7 w-7 p-0"
//             aria-label="Previous step"
//           >
//             <ChevronLeft className="w-3.5 h-3.5" />
//           </Button>
//           <span className="text-[11px] font-mono px-1.5 text-muted-foreground">
//             {step}/{model.totalSteps}
//           </span>
//           <Button
//             type="button"
//             size="sm"
//             variant="outline"
//             disabled={step >= model.totalSteps}
//             onClick={() => {
//               setPlaying(false);
//               setStep((s) => Math.min(model.totalSteps, s + 1));
//             }}
//             className="h-7 w-7 p-0"
//             aria-label="Next step"
//           >
//             <ChevronRight className="w-3.5 h-3.5" />
//           </Button>
//           <Button
//             type="button"
//             size="sm"
//             variant="outline"
//             onClick={() => {
//               setPlaying(false);
//               setStep(1);
//             }}
//             className="h-7 w-7 p-0"
//             aria-label="Reset animation"
//           >
//             <RotateCcw className="w-3 h-3" />
//           </Button>
//         </div>
//       </div>
//
//       {/* CASE 1: POSITIONAL WEIGHTS (TO DECIMAL) */}
//       {model.kind === "toDecimal" && (
//         <div className="space-y-3">
//           <div className="text-xs text-muted-foreground">
//             {isAr
//               ? `نضرب كل خانة في وزنها (${fromBase} أس ترتيب الخانة من اليمين بدءاً من 0) ثم نجمع النواتج:`
//               : `Multiply each digit by its positional weight (${fromBase}^position from right starting at 0), then sum:`}
//           </div>
//           <div className="flex flex-wrap justify-center gap-2" dir="ltr">
//             {model.cols.map((col, idx) => {
//               const revealed = idx < step;
//               const isActive = idx === step - 1;
//               const isNonZero = col.digitVal > 0;
//               return (
//                 <div
//                   key={idx}
//                   className={`min-w-[68px] rounded-xl p-2 border text-center font-mono transition-all duration-300 ${
//                     isActive
//                       ? "scale-105 border-blue-600 bg-blue-600/20 shadow-md shadow-emerald-500/20"
//                       : revealed
//                         ? isNonZero
//                           ? "border-emerald-500/40 bg-emerald-500/10"
//                           : "border-border/50 bg-secondary/40 opacity-65"
//                         : "border-dashed border-border/50 bg-secondary/20 opacity-35"
//                   }`}
//                 >
//                   <div className="text-[10px] text-muted-foreground">
//                     {fromBase}
//                     <sup>{col.power}</sup> = {col.weight}
//                   </div>
//                   <div className="text-lg font-extrabold text-foreground my-0.5">{col.digit}</div>
//                   <div
//                     className={`text-[11px] font-bold ${
//                       revealed && isNonZero ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground"
//                     }`}
//                   >
//                     {revealed ? (col.digitVal > 9 ? `${col.digitVal}×${col.weight}=${col.product}` : `+${col.product}`) : "?"}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//           <div
//             dir="ltr"
//             className="rounded-lg bg-[#0d1117] border border-slate-700/80 px-3 py-2 text-center font-mono text-xs sm:text-sm text-sky-300 font-bold"
//           >
//             {(() => {
//               const activeCols = model.cols.slice(0, Math.min(step, model.cols.length));
//               const nonZeroTerms = activeCols.filter((c) => c.product > 0).map((c) => c.product);
//               const running = activeCols.reduce((a, c) => a + c.product, 0);
//               return `${nonZeroTerms.join(" + ") || "0"} = ${running}${step >= model.totalSteps ? `  ⇒  (${answer})₁₀ ✓` : " ..."}`;
//             })()}
//           </div>
//         </div>
//       )}
//
//       {/* CASE 2: REPEATED DIVISION (FROM DECIMAL) */}
//       {model.kind === "fromDecimal" && (
//         <div className="space-y-2.5">
//           <div className="text-xs text-muted-foreground">
//             {isAr
//               ? `نقسم العدد العشري على ${toBase} تكرارياً حتى يصل خارج القسمة إلى 0، ثم نقرأ البواقي من أسفل إلى أعلى ↑:`
//               : `Repeatedly divide by ${toBase} until quotient reaches 0, then read remainders from BOTTOM to TOP ↑:`}
//           </div>
//           <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
//             <div className="md:col-span-8 space-y-1.5" dir="ltr">
//               {model.rows.map((row, idx) => {
//                 const revealed = idx < step;
//                 const isActive = idx === step - 1;
//                 return (
//                   <div
//                     key={idx}
//                     className={`rounded-lg px-3 py-2 border font-mono text-xs flex items-center justify-between gap-2 transition-all duration-300 ${
//                       isActive
//                         ? "border-blue-600 bg-blue-600/15 scale-[1.01]"
//                         : revealed
//                           ? "border-border/70 bg-secondary/40"
//                           : "border-dashed border-border/40 opacity-30"
//                     }`}
//                   >
//                     <span>
//                       <strong>{row.dividend}</strong> ÷ {toBase} ={" "}
//                       <strong className="text-sky-600 dark:text-sky-300">{revealed ? row.quotient : "?"}</strong>
//                     </span>
//                     <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-extrabold">
//                       rem = {revealed ? (row.remainder >= 10 ? `${row.remainder} (${row.digit})` : row.digit) : "?"}
//                     </span>
//                   </div>
//                 );
//               })}
//             </div>
//             <div className="md:col-span-4">
//               <div
//                 className={`rounded-xl p-3 border text-center space-y-1 transition-all duration-300 ${
//                   step >= model.totalSteps
//                     ? "border-emerald-500 bg-emerald-500/15 shadow-sm"
//                     : "border-border/60 bg-secondary/30 opacity-60"
//                 }`}
//               >
//                 <div className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400">
//                   <ArrowUp className="w-3.5 h-3.5 animate-bounce" />
//                   {isAr ? "اقرأ البواقي من أسفل لأعلى" : "Read Bottom → Top"}
//                 </div>
//                 <div dir="ltr" className="font-mono text-lg font-extrabold text-foreground">
//                   {step >= model.totalSteps ? `(${answer})_${toBase}` : "..."}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//
//       {/* CASE 3: BINARY -> OCTAL (3-BIT) OR HEX (4-BIT) */}
//       {model.kind === "binToGroup" && (
//         <div className="space-y-3">
//           <div className="text-xs text-muted-foreground">
//             {isAr
//               ? `نقسّم العدد الثنائي من اليمين إلى مجموعات من ${model.groupSize} بت (ونكمّل اليسار بأصفار إذا لزم)، ثم نحوّل كل مجموعة لرقم واحد:`
//               : `Split binary from the right into ${model.groupSize}-bit groups (pad left with 0s), then convert each group:`}
//           </div>
//           <div className="flex flex-wrap justify-center gap-3" dir="ltr">
//             {model.groups.map((grp, idx) => {
//               const revealed = idx < step;
//               const isActive = idx === step - 1;
//               return (
//                 <div
//                   key={idx}
//                   className={`rounded-xl p-2.5 border text-center font-mono min-w-[96px] transition-all duration-300 ${
//                     isActive
//                       ? "scale-105 border-blue-600 bg-blue-600/20 shadow-md"
//                       : revealed
//                         ? "border-emerald-500/40 bg-emerald-500/10"
//                         : "border-dashed border-border/50 opacity-40"
//                   }`}
//                 >
//                   <div className="text-sm font-bold tracking-widest text-sky-600 dark:text-sky-300">
//                     {grp.bits}
//                   </div>
//                   <div className="text-[11px] text-muted-foreground my-0.5">↓</div>
//                   <div className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
//                     {revealed ? (grp.decimal >= 10 ? `${grp.digit} (${grp.decimal})` : grp.digit) : "?"}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//           {step >= model.totalSteps && (
//             <div
//               dir="ltr"
//               className="rounded-lg bg-[#0d1117] border border-emerald-500/40 px-3 py-2 text-center font-mono text-sm text-sky-300 font-extrabold"
//             >
//               ({value})₂ = ({answer})_{toBase} ✓
//             </div>
//           )}
//         </div>
//       )}
//
//       {/* CASE 4: OCTAL / HEX -> BINARY */}
//       {model.kind === "groupToBin" && (
//         <div className="space-y-3">
//           <div className="text-xs text-muted-foreground">
//             {isAr
//               ? `نحوّل كل خانة من النظام ${fromBase === 8 ? "الثماني" : "السداسي عشري"} إلى ${model.groupSize} بت ثنائي بشكل مستقل ثم ندمجها:`
//               : `Expand each base-${fromBase} digit independently into ${model.groupSize} binary bits, then concatenate:`}
//           </div>
//           <div className="flex flex-wrap justify-center gap-3" dir="ltr">
//             {model.groups.map((grp, idx) => {
//               const revealed = idx < step;
//               const isActive = idx === step - 1;
//               return (
//                 <div
//                   key={idx}
//                   className={`rounded-xl p-2.5 border text-center font-mono min-w-[96px] transition-all duration-300 ${
//                     isActive
//                       ? "scale-105 border-blue-600 bg-blue-600/20 shadow-md"
//                       : revealed
//                         ? "border-emerald-500/40 bg-emerald-500/10"
//                         : "border-dashed border-border/50 opacity-40"
//                   }`}
//                 >
//                   <div className="text-lg font-extrabold text-amber-600 dark:text-amber-300">
//                     {grp.digit}
//                     {grp.decimal >= 10 ? <span className="text-[11px] ms-1">({grp.decimal})</span> : null}
//                   </div>
//                   <div className="text-[11px] text-muted-foreground my-0.5">↓ ({model.groupSize} bits)</div>
//                   <div className="text-sm font-extrabold tracking-widest text-blue-600 dark:text-blue-400">
//                     {revealed ? grp.bits : "?".repeat(model.groupSize)}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//           {step >= model.totalSteps && (
//             <div
//               dir="ltr"
//               className="rounded-lg bg-[#0d1117] border border-emerald-500/40 px-3 py-2 text-center font-mono text-sm text-sky-300 font-extrabold"
//             >
//               ({value})_{fromBase} = ({answer})₂ ✓
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }
//