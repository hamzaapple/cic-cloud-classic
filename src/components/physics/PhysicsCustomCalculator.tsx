// import { useState, useMemo } from "react";
// import { Calculator, Plus, Trash2, Sparkles, CheckCircle2, AlertTriangle } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { playClickSfx } from "@/hooks/use-sfx";
// import {
//   type PhysicsExperimentId,
//   PHYSICS_EXPERIMENTS,
//   SAMPLE_VOLTMETER_ROWS,
//   SAMPLE_METER_BRIDGE_ROWS,
//   SAMPLE_GALVANOMETER_ROWS,
//   SAMPLE_GALVANOMETER_R,
//   SAMPLE_OHMS_LAW_ROWS,
//   analyzeVoltmeterExperiment,
//   analyzeMeterBridgeExperiment,
//   analyzeGalvanometerExperiment,
//   analyzeOhmsLawExperiment,
// } from "@/data/physics-lab-data";
// import { PhysicsGraphPlotter } from "./PhysicsGraphPlotter";
//
// interface PhysicsCustomCalculatorProps {
//   isAr: boolean;
// }
//
// /**
//  * Interactive "Enter Your Own Lab Readings" Graph & Slope Calculator for all 4 BS 121 experiments.
//  * Helps students verify their exact lab table, graph line, OA/OB intercepts, slope, and final answers!
//  */
// export function PhysicsCustomCalculator({ isAr }: PhysicsCustomCalculatorProps) {
//   const [selectedExp, setSelectedExp] = useState<PhysicsExperimentId>("voltmeter-rv");
//
//   const [vRows, setVRows] = useState(SAMPLE_VOLTMETER_ROWS);
//   const [mRows, setMRows] = useState(SAMPLE_METER_BRIDGE_ROWS);
//   const [gRows, setGRows] = useState(SAMPLE_GALVANOMETER_ROWS);
//   const [gSeriesR, setGSeriesR] = useState(SAMPLE_GALVANOMETER_R);
//   const [oRows, setORows] = useState(SAMPLE_OHMS_LAW_ROWS);
//
//   const vRes = useMemo(() => analyzeVoltmeterExperiment(vRows), [vRows]);
//   const mRes = useMemo(() => analyzeMeterBridgeExperiment(mRows), [mRows]);
//   const gRes = useMemo(() => analyzeGalvanometerExperiment(gRows, gSeriesR), [gRows, gSeriesR]);
//   const oRes = useMemo(() => analyzeOhmsLawExperiment(oRows), [oRows]);
//
//   return (
//     <div className="space-y-5">
//       <div className="glass-card rounded-2xl p-5 border border-blue-600/30 space-y-4">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div>
//             <h2 className="text-lg sm:text-xl font-display font-bold flex items-center gap-2">
//               <Calculator className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//               {isAr
//                 ? "حاسبة قراءاتك والرسم البياني (تأكّد من حسابات المعمل)"
//                 : "Your Lab Readings & Graph Calculator (BS 121)"}
//             </h2>
//             <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
//               {isAr
//                 ? "اكتب القراءات اللي طلعت معاك في المعمل (أو جرّب القراءات النموذجية)، وهيرسم لك الورقة البيانية ويحسب الميل و OA و OB و Rv و K و R و X_av فوراً!"
//                 : "Type your own real lab readings below to auto-plot the graph paper and verify your slope, intercepts, and final value!"}
//             </p>
//           </div>
//         </div>
//
//         {/* Experiment selector pills */}
//         <div className="flex flex-wrap gap-2">
//           {PHYSICS_EXPERIMENTS.map((exp) => (
//             <button
//               key={exp.id}
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setSelectedExp(exp.id);
//               }}
//               className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
//                 selectedExp === exp.id
//                   ? "bg-blue-600 text-white border-blue-600 shadow-sm"
//                   : "bg-secondary/60 text-foreground/80 border-border/60 hover:border-blue-600/50"
//               }`}
//             >
//               {exp.number}. {isAr ? exp.shortTitleAr : exp.shortTitleEn}
//             </button>
//           ))}
//         </div>
//       </div>
//
//       {/* EXP 1 CALCULATOR */}
//       {selectedExp === "voltmeter-rv" && (
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
//           <div className="lg:col-span-5 glass-card rounded-2xl p-4 border border-border/60 space-y-3">
//             <div className="flex items-center justify-between">
//               <span className="text-xs font-bold">{isAr ? "أدخل قيم R و V:" : "Enter R (Ω) & V (Volt):"}</span>
//               <div className="flex gap-1.5">
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   className="h-7 text-[11px] gap-1"
//                   onClick={() => setVRows(SAMPLE_VOLTMETER_ROWS)}
//                 >
//                   <Sparkles className="w-3 h-3 text-amber-500" />
//                   نموذج 10/10
//                 </Button>
//                 <Button
//                   size="sm"
//                   className="h-7 text-[11px] gap-1 bg-blue-600 text-white"
//                   onClick={() =>
//                     setVRows((p) => [...p, { r: (p[p.length - 1]?.r || 0) + 1000, v: 1.0 }])
//                   }
//                 >
//                   <Plus className="w-3 h-3" />
//                   صف
//                 </Button>
//               </div>
//             </div>
//
//             <div className="space-y-2" dir="ltr">
//               <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-muted-foreground px-1">
//                 <span className="col-span-4">R (Ω)</span>
//                 <span className="col-span-3">V (Volt)</span>
//                 <span className="col-span-4">1/V (auto)</span>
//                 <span className="col-span-1"></span>
//               </div>
//               {vRows.map((row, idx) => (
//                 <div key={idx} className="grid grid-cols-12 gap-2 items-center">
//                   <input
//                     type="number"
//                     value={row.r}
//                     onChange={(e) => {
//                       const val = Number(e.target.value);
//                       setVRows((p) => p.map((x, i) => (i === idx ? { ...x, r: val } : x)));
//                     }}
//                     className="col-span-4 h-8 px-2 rounded-lg bg-secondary/70 border border-border text-xs font-mono"
//                   />
//                   <input
//                     type="number"
//                     step="0.1"
//                     value={row.v}
//                     onChange={(e) => {
//                       const val = Number(e.target.value);
//                       setVRows((p) => p.map((x, i) => (i === idx ? { ...x, v: val } : x)));
//                     }}
//                     className="col-span-3 h-8 px-2 rounded-lg bg-secondary/70 border border-border text-xs font-mono"
//                   />
//                   <div className="col-span-4 h-8 px-2 rounded-lg bg-emerald-500/10 border border-blue-500/20 flex items-center text-xs font-mono font-bold text-emerald-700 dark:text-sky-300">
//                     {row.v > 0 ? (1 / row.v).toFixed(3) : "—"}
//                   </div>
//                   <button
//                     type="button"
//                     onClick={() => setVRows((p) => p.filter((_, i) => i !== idx))}
//                     className="col-span-1 text-muted-foreground hover:text-rose-500 cursor-pointer"
//                   >
//                     <Trash2 className="w-3.5 h-3.5" />
//                   </button>
//                 </div>
//               ))}
//             </div>
//
//             {vRes.rvOhm !== null && vRes.emfE !== null && (
//               <div className="rounded-xl bg-emerald-500/10 border border-blue-500/25 p-3.5 space-y-1.5 text-xs">
//                 <div className="font-bold text-emerald-700 dark:text-sky-300 flex items-center gap-1.5">
//                   <CheckCircle2 className="w-4 h-4" />
//                   {isAr ? "الحل النهائي الجاهز لورقة الإجابة:" : "Exam-Ready Solution:"}
//                 </div>
//                 <div dir="ltr" className="font-mono space-y-1">
//                   <div>OA (Y-intercept) = 1/E = {vRes.oa?.toFixed(3)} V⁻¹</div>
//                   <div className="font-bold text-amber-600 dark:text-amber-300">
//                     ∴ E = 1 / OA = {vRes.emfE.toFixed(2)} Volt
//                   </div>
//                   <div className="font-bold text-purple-600 dark:text-purple-300">
//                     ∴ Rv = |OB| = {Math.round(vRes.rvOhm)} Ω
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//           <div className="lg:col-span-7">
//             <PhysicsGraphPlotter
//               title="1/V (V⁻¹) vs R (Ω) — Custom Lab Plot"
//               xLabel="R"
//               xUnitNote="Ω"
//               yLabel="1/V (V⁻¹)"
//               points={vRes.points}
//               fit={vRes.fit}
//               extendNegativeX
//               oaLabel={vRes.oa ? `OA=${vRes.oa.toFixed(2)}` : undefined}
//               obLabel={vRes.rvOhm ? `OB=−${Math.round(vRes.rvOhm)}Ω` : undefined}
//               slopeBadge={vRes.rvOhm ? `Rv = ${Math.round(vRes.rvOhm)} Ω | E = ${vRes.emfE?.toFixed(2)} V` : undefined}
//             />
//           </div>
//         </div>
//       )}
//
//       {/* EXP 2 CALCULATOR */}
//       {selectedExp === "meter-bridge" && (
//         <div className="glass-card rounded-2xl p-5 border border-border/60 space-y-4">
//           <div className="flex flex-wrap items-center justify-between gap-2">
//             <span className="text-sm font-bold">
//               {isAr ? "أدخل قيم S و L₁ (ويتم حساب L₂ و X والمتوسط X_av تلقائياً):" : "Enter S (Ω) & L₁ (cm):"}
//             </span>
//             <div className="flex gap-1.5">
//               <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setMRows(SAMPLE_METER_BRIDGE_ROWS)}>
//                 <Sparkles className="w-3 h-3 text-amber-500" />
//                 نموذج 10/10
//               </Button>
//               <Button
//                 size="sm"
//                 className="h-7 text-xs gap-1 bg-blue-600 text-white"
//                 onClick={() => setMRows((p) => [...p, { s: (p[p.length - 1]?.s || 0) + 100, l1: 25 }])}
//               >
//                 <Plus className="w-3 h-3" />
//                 صف
//               </Button>
//             </div>
//           </div>
//
//           <div className="space-y-2" dir="ltr">
//             <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-muted-foreground px-1">
//               <span className="col-span-3">S (Ω)</span>
//               <span className="col-span-3">L₁ (cm)</span>
//               <span className="col-span-2">L₂ = 100−L₁</span>
//               <span className="col-span-3">X = S·(L₁/L₂)</span>
//               <span className="col-span-1"></span>
//             </div>
//             {mRows.map((row, idx) => {
//               const l2 = Math.max(0.1, 100 - row.l1);
//               const x = (row.s * row.l1) / l2;
//               return (
//                 <div key={idx} className="grid grid-cols-12 gap-2 items-center">
//                   <input
//                     type="number"
//                     value={row.s}
//                     onChange={(e) => {
//                       const val = Number(e.target.value);
//                       setMRows((p) => p.map((item, i) => (i === idx ? { ...item, s: val } : item)));
//                     }}
//                     className="col-span-3 h-8 px-2 rounded-lg bg-secondary/70 border border-border text-xs font-mono"
//                   />
//                   <input
//                     type="number"
//                     step="0.5"
//                     value={row.l1}
//                     onChange={(e) => {
//                       const val = Number(e.target.value);
//                       setMRows((p) => p.map((item, i) => (i === idx ? { ...item, l1: val } : item)));
//                     }}
//                     className="col-span-3 h-8 px-2 rounded-lg bg-secondary/70 border border-border text-xs font-mono"
//                   />
//                   <div className="col-span-2 h-8 px-2 rounded-lg bg-secondary/40 flex items-center text-xs font-mono">
//                     {(100 - row.l1).toFixed(1)}
//                   </div>
//                   <div className="col-span-3 h-8 px-2 rounded-lg bg-emerald-500/10 border border-blue-500/20 flex items-center text-xs font-mono font-bold text-emerald-700 dark:text-sky-300">
//                     {row.l1 > 0 && row.l1 < 100 ? `${x.toFixed(2)} Ω` : "—"}
//                   </div>
//                   <button
//                     type="button"
//                     onClick={() => setMRows((p) => p.filter((_, i) => i !== idx))}
//                     className="col-span-1 text-muted-foreground hover:text-rose-500 cursor-pointer"
//                   >
//                     <Trash2 className="w-3.5 h-3.5" />
//                   </button>
//                 </div>
//               );
//             })}
//           </div>
//
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
//             {mRes.xAvg !== null && (
//               <div className="rounded-xl bg-emerald-500/12 border border-blue-500/30 p-4 text-center">
//                 <div className="text-xs font-bold text-emerald-700 dark:text-sky-300">
//                   {isAr ? "المتوسط الحسابي X_av" : "Average Unknown Resistance X_av"}
//                 </div>
//                 <div dir="ltr" className="text-2xl font-mono font-extrabold mt-1">
//                   X_av = {mRes.xAvg.toFixed(2)} Ω
//                 </div>
//               </div>
//             )}
//             <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 flex items-center gap-2.5 text-xs">
//               <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
//               <span>
//                 {isAr
//                   ? "لا يوجد رسم بياني في القنطرة المترية — اكتب الجدول ثم X_av = (X₁ + X₂ + ...) / n فقط!"
//                   : "No graph is required for Meter Bridge — write the table and X_av average directly!"}
//               </span>
//             </div>
//           </div>
//         </div>
//       )}
//
//       {/* EXP 3 CALCULATOR */}
//       {selectedExp === "galvanometer-sensitivity" && (
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
//           <div className="lg:col-span-5 glass-card rounded-2xl p-4 border border-border/60 space-y-3">
//             <div className="flex flex-wrap items-center justify-between gap-2">
//               <span className="text-xs font-bold">{isAr ? "أدخل R الكبيرة وقراءات V و θ:" : "Enter Big R, V & θ:"}</span>
//               <div className="flex gap-1.5">
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   className="h-7 text-[11px] gap-1"
//                   onClick={() => {
//                     setGSeriesR(SAMPLE_GALVANOMETER_R);
//                     setGRows(SAMPLE_GALVANOMETER_ROWS);
//                   }}
//                 >
//                   <Sparkles className="w-3 h-3 text-amber-500" />
//                   نموذج 10/10
//                 </Button>
//                 <Button
//                   size="sm"
//                   className="h-7 text-[11px] gap-1 bg-blue-600 text-white"
//                   onClick={() => setGRows((p) => [...p, { v: 14, theta: 22 }])}
//                 >
//                   <Plus className="w-3 h-3" />
//                   صف
//                 </Button>
//               </div>
//             </div>
//
//             <div className="flex items-center justify-between gap-2 rounded-xl bg-secondary/50 p-2.5 text-xs" dir="ltr">
//               <label className="font-bold">Big Series Resistance R (Ω):</label>
//               <input
//                 type="number"
//                 value={gSeriesR}
//                 onChange={(e) => setGSeriesR(Number(e.target.value))}
//                 className="w-28 h-8 px-2 rounded-lg bg-background border border-border font-mono font-bold text-right"
//               />
//             </div>
//
//             <div className="space-y-2" dir="ltr">
//               <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-muted-foreground px-1">
//                 <span className="col-span-3">V (Volt)</span>
//                 <span className="col-span-4">I (×10⁻⁴ A)</span>
//                 <span className="col-span-4">θ (deg)</span>
//                 <span className="col-span-1"></span>
//               </div>
//               {gRows.map((row, idx) => (
//                 <div key={idx} className="grid grid-cols-12 gap-2 items-center">
//                   <input
//                     type="number"
//                     step="0.1"
//                     value={row.v}
//                     onChange={(e) => {
//                       const val = Number(e.target.value);
//                       setGRows((p) => p.map((x, i) => (i === idx ? { ...x, v: val } : x)));
//                     }}
//                     className="col-span-3 h-8 px-2 rounded-lg bg-secondary/70 border border-border text-xs font-mono"
//                   />
//                   <div className="col-span-4 h-8 px-2 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center text-xs font-mono font-bold text-sky-700 dark:text-sky-300">
//                     {gSeriesR > 0 ? ((row.v / gSeriesR) * 1e4).toFixed(2) : "—"}
//                   </div>
//                   <input
//                     type="number"
//                     step="0.5"
//                     value={row.theta}
//                     onChange={(e) => {
//                       const val = Number(e.target.value);
//                       setGRows((p) => p.map((x, i) => (i === idx ? { ...x, theta: val } : x)));
//                     }}
//                     className="col-span-4 h-8 px-2 rounded-lg bg-secondary/70 border border-border text-xs font-mono"
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setGRows((p) => p.filter((_, i) => i !== idx))}
//                     className="col-span-1 text-muted-foreground hover:text-rose-500 cursor-pointer"
//                   >
//                     <Trash2 className="w-3.5 h-3.5" />
//                   </button>
//                 </div>
//               ))}
//             </div>
//
//             {gRes.sensitivityK !== null && gRes.slopeDegPerA !== null && (
//               <div className="rounded-xl bg-emerald-500/10 border border-blue-500/25 p-3.5 space-y-1 text-xs" dir="ltr">
//                 <div className="font-mono">
//                   Slope = Δθ / ΔI = {(gRes.slopeDegPerA / 1e4).toFixed(2)} × 10⁴ deg/A
//                 </div>
//                 <div className="font-mono text-sm font-extrabold text-emerald-700 dark:text-sky-300">
//                   ∴ K = 1 / Slope = {(gRes.sensitivityK * 1e5).toFixed(2)} × 10⁻⁵ A/deg
//                 </div>
//               </div>
//             )}
//           </div>
//           <div className="lg:col-span-7">
//             <PhysicsGraphPlotter
//               title="θ (deg) vs I (×10⁻⁴ A) — Custom Lab Plot"
//               xLabel="I"
//               xUnitNote="×10⁻⁴ A"
//               yLabel="θ (deg)"
//               xDisplayScale={1e-4}
//               points={gRes.points}
//               fit={gRes.fit}
//               slopeBadge={
//                 gRes.sensitivityK ? `K = ${(gRes.sensitivityK * 1e5).toFixed(2)}×10⁻⁵ A/deg` : undefined
//               }
//             />
//           </div>
//         </div>
//       )}
//
//       {/* EXP 4 CALCULATOR */}
//       {selectedExp === "ohms-law" && (
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
//           <div className="lg:col-span-5 glass-card rounded-2xl p-4 border border-border/60 space-y-3">
//             <div className="flex items-center justify-between">
//               <span className="text-xs font-bold">{isAr ? "أدخل قراءات V (فولت) و I (مللي أمبير):" : "Enter V (Volt) & I (mA):"}</span>
//               <div className="flex gap-1.5">
//                 <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1" onClick={() => setORows(SAMPLE_OHMS_LAW_ROWS)}>
//                   <Sparkles className="w-3 h-3 text-amber-500" />
//                   نموذج 10/10
//                 </Button>
//                 <Button
//                   size="sm"
//                   className="h-7 text-[11px] gap-1 bg-blue-600 text-white"
//                   onClick={() => setORows((p) => [...p, { v: 3.0, iMa: 53 }])}
//                 >
//                   <Plus className="w-3 h-3" />
//                   صف
//                 </Button>
//               </div>
//             </div>
//
//             <div className="space-y-2" dir="ltr">
//               <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-muted-foreground px-1">
//                 <span className="col-span-4">V (Volt)</span>
//                 <span className="col-span-4">I (mA)</span>
//                 <span className="col-span-3">I (A)</span>
//                 <span className="col-span-1"></span>
//               </div>
//               {oRows.map((row, idx) => (
//                 <div key={idx} className="grid grid-cols-12 gap-2 items-center">
//                   <input
//                     type="number"
//                     step="0.1"
//                     value={row.v}
//                     onChange={(e) => {
//                       const val = Number(e.target.value);
//                       setORows((p) => p.map((x, i) => (i === idx ? { ...x, v: val } : x)));
//                     }}
//                     className="col-span-4 h-8 px-2 rounded-lg bg-secondary/70 border border-border text-xs font-mono"
//                   />
//                   <input
//                     type="number"
//                     step="1"
//                     value={row.iMa}
//                     onChange={(e) => {
//                       const val = Number(e.target.value);
//                       setORows((p) => p.map((x, i) => (i === idx ? { ...x, iMa: val } : x)));
//                     }}
//                     className="col-span-4 h-8 px-2 rounded-lg bg-secondary/70 border border-border text-xs font-mono"
//                   />
//                   <div className="col-span-3 h-8 px-2 rounded-lg bg-secondary/40 flex items-center text-[11px] font-mono">
//                     {(row.iMa / 1000).toFixed(3)}
//                   </div>
//                   <button
//                     type="button"
//                     onClick={() => setORows((p) => p.filter((_, i) => i !== idx))}
//                     className="col-span-1 text-muted-foreground hover:text-rose-500 cursor-pointer"
//                   >
//                     <Trash2 className="w-3.5 h-3.5" />
//                   </button>
//                 </div>
//               ))}
//             </div>
//
//             {oRes.resistanceOhm !== null && (
//               <div className="rounded-xl bg-emerald-500/10 border border-blue-500/25 p-3.5 space-y-1 text-xs" dir="ltr">
//                 <div className="font-mono text-base font-extrabold text-emerald-700 dark:text-sky-300">
//                   Slope = R = ΔV / ΔI = {oRes.resistanceOhm.toFixed(2)} Ω
//                 </div>
//                 <div className="font-mono text-[11px] text-muted-foreground">
//                   Linearity R² = {oRes.fit?.rSquared.toFixed(4)}
//                 </div>
//               </div>
//             )}
//           </div>
//           <div className="lg:col-span-7">
//             <PhysicsGraphPlotter
//               title="V (Volt) vs I (mA = ×10⁻³ A) — Custom Lab Plot"
//               xLabel="I"
//               xUnitNote="mA = ×10⁻³ A"
//               yLabel="V (Volt)"
//               xDisplayScale={1e-3}
//               points={oRes.points}
//               fit={oRes.fit}
//               slopeBadge={oRes.resistanceOhm ? `R = ${oRes.resistanceOhm.toFixed(2)} Ω` : undefined}
//             />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
//