// import { useState, useMemo } from "react";
// import {
//   RotateCcw,
//   PlusCircle,
//   Trash2,
//   Sparkles,
//   Power,
//   Eye,
//   EyeOff,
//   CheckCircle2,
//   AlertTriangle,
//   ExternalLink,
//   Sliders,
//   FlaskConical,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { toast } from "sonner";
// import { playClickSfx } from "@/hooks/use-sfx";
// import {
//   type PhysicsExperiment,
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
// import { PhysicsCircuitDiagram } from "./PhysicsCircuitDiagram";
// import { PhysicsGraphPlotter } from "./PhysicsGraphPlotter";
//
// interface PhysicsVirtualLabProps {
//   experiment: PhysicsExperiment;
//   isAr: boolean;
// }
//
// /** Smooth animated analog dial gauge (Voltmeter / Ammeter / Galvanometer) */
// function AnalogDialGauge({
//   label,
//   valueText,
//   subText,
//   angleDeg,
//   minLabel,
//   maxLabel,
//   centerZero = false,
//   accentColor = "#10b981",
//   overload = false,
// }: {
//   label: string;
//   valueText: string;
//   subText?: string;
//   /** Needle angle in degrees: -55 (left) to +55 (right) */
//   angleDeg: number;
//   minLabel: string;
//   maxLabel: string;
//   centerZero?: boolean;
//   accentColor?: string;
//   overload?: boolean;
// }) {
//   const clamped = Math.max(-58, Math.min(58, angleDeg));
//   return (
//     <div
//       className={`rounded-xl bg-[#0d1117] border p-3 flex flex-col items-center justify-between ${
//         overload ? "border-rose-500/80 shadow-lg shadow-rose-500/15" : "border-slate-700/80"
//       }`}
//     >
//       <div className="text-[11px] font-bold text-slate-300 tracking-wide">{label}</div>
//       <svg viewBox="0 0 180 105" className="w-full max-w-[175px] h-auto my-1">
//         {/* Dial Arc */}
//         <path
//           d="M 22 92 A 68 68 0 0 1 158 92"
//           fill="none"
//           stroke={overload ? "#f43f5e" : "#334155"}
//           strokeWidth="7"
//           strokeLinecap="round"
//         />
//         {/* Green Null Zone for Center-Zero Galvanometer */}
//         {centerZero && (
//           <path
//             d="M 85 24 A 68 68 0 0 1 95 24"
//             fill="none"
//             stroke="#10b981"
//             strokeWidth="8"
//             strokeLinecap="round"
//           />
//         )}
//         {/* Scale Ticks */}
//         {[-50, -25, 0, 25, 50].map((a) => {
//           const rad = ((a - 90) * Math.PI) / 180;
//           const x1 = 90 + Math.cos(rad) * 58;
//           const y1 = 92 + Math.sin(rad) * 58;
//           const x2 = 90 + Math.cos(rad) * 68;
//           const y2 = 92 + Math.sin(rad) * 68;
//           return (
//             <line
//               key={a}
//               x1={x1}
//               y1={y1}
//               x2={x2}
//               y2={y2}
//               stroke={a === 0 && centerZero ? "#34d399" : "#94a3b8"}
//               strokeWidth={a === 0 ? "2.4" : "1.4"}
//             />
//           );
//         })}
//         {/* Min / Center / Max labels */}
//         <text x="20" y="102" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
//           {minLabel}
//         </text>
//         {centerZero && (
//           <text x="90" y="16" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="bold" fontFamily="monospace">
//             0
//           </text>
//         )}
//         <text x="160" y="102" textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
//           {maxLabel}
//         </text>
//
//         {/* Animated Needle */}
//         <g
//           style={{
//             transform: `rotate(${clamped}deg)`,
//             transformOrigin: "90px 92px",
//             transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
//           }}
//         >
//           <line x1="90" y1="92" x2="90" y2="30" stroke={overload ? "#f43f5e" : accentColor} strokeWidth="2.8" strokeLinecap="round" />
//           <polygon points="90,26 86,36 94,36" fill={overload ? "#f43f5e" : accentColor} />
//         </g>
//         <circle cx="90" cy="92" r="5.5" fill="#e2e8f0" stroke="#0d1117" strokeWidth="1.8" />
//       </svg>
//       <div
//         dir="ltr"
//         className={`font-mono text-sm font-extrabold ${overload ? "text-rose-400" : "text-sky-300"}`}
//       >
//         {valueText}
//       </div>
//       {subText && (
//         <div dir="ltr" className="font-mono text-[10px] text-slate-400">
//           {subText}
//         </div>
//       )}
//     </div>
//   );
// }
//
// /**
//  * Interactive Virtual Lab Apparatus Simulator for all 4 Year 1 Physics (BS 121) experiments
//  * + collapsible embedded PhET Colorado HTML5 simulation.
//  */
// export function PhysicsVirtualLab({ experiment, isAr }: PhysicsVirtualLabProps) {
//   const [exp1KeyOn, setExp1KeyOn] = useState(true);
//   const [exp1E, setExp1E] = useState(3.0);
//   const [exp1TrueRv, setExp1TrueRv] = useState(2800);
//   const [exp1HideTarget, setExp1HideTarget] = useState(false);
//   const [exp1BoxR, setExp1BoxR] = useState(1000);
//   const [exp1Rows, setExp1Rows] = useState<Array<{ r: number; v: number }>>(SAMPLE_VOLTMETER_ROWS);
//
//   const exp1LiveV = exp1KeyOn ? Number(((exp1E * exp1TrueRv) / (exp1BoxR + exp1TrueRv)).toFixed(2)) : 0;
//   const exp1Analysis = useMemo(() => analyzeVoltmeterExperiment(exp1Rows), [exp1Rows]);
//
//   // ---------------- EXP 2: METER BRIDGE STATE ----------------
//   const [exp2TrueX, setExp2TrueX] = useState(78);
//   const [exp2HideTarget, setExp2HideTarget] = useState(false);
//   const [exp2BoxS, setExp2BoxS] = useState(100);
//   const [exp2Jockey, setExp2Jockey] = useState(43.8);
//   const [exp2Rows, setExp2Rows] = useState<Array<{ s: number; l1: number }>>(SAMPLE_METER_BRIDGE_ROWS);
//
//   const exp2NullL1 = (100 * exp2TrueX) / (exp2TrueX + exp2BoxS);
//   const exp2Diff = exp2Jockey - exp2NullL1;
//   const exp2Balanced = Math.abs(exp2Diff) <= 0.4;
//   // Galvanometer deflection angle proportional to imbalance (-55 to +55 deg)
//   const exp2GalvAngle = Math.max(-55, Math.min(55, exp2Diff * 3.4));
//   const exp2Analysis = useMemo(() => analyzeMeterBridgeExperiment(exp2Rows), [exp2Rows]);
//
//   // ---------------- EXP 3: GALVANOMETER SENSITIVITY STATE ----------------
//   const [exp3TrueK, setExp3TrueK] = useState(1.67e-5); // A/deg
//   const [exp3HideTarget, setExp3HideTarget] = useState(false);
//   const [exp3SeriesR, setExp3SeriesR] = useState(SAMPLE_GALVANOMETER_R);
//   const [exp3SmallRDemo, setExp3SmallRDemo] = useState(false);
//   const [exp3SupplyE, setExp3SupplyE] = useState(15);
//   const [exp3SliderPct, setExp3SliderPct] = useState(67);
//   const [exp3Rows, setExp3Rows] = useState<Array<{ v: number; theta: number }>>(SAMPLE_GALVANOMETER_ROWS);
//
//   const exp3EffR = exp3SmallRDemo ? 500 : exp3SeriesR;
//   const exp3LiveV = Number(((exp3SupplyE * exp3SliderPct) / 100).toFixed(2));
//   const exp3LiveI = exp3LiveV / exp3EffR;
//   const exp3RawTheta = exp3LiveI / exp3TrueK;
//   const exp3Overload = exp3RawTheta > 30;
//   const exp3LiveTheta = Number(Math.min(30, exp3RawTheta).toFixed(1));
//   const exp3Analysis = useMemo(
//     () => analyzeGalvanometerExperiment(exp3Rows, exp3SeriesR),
//     [exp3Rows, exp3SeriesR]
//   );
//
//   // ---------------- EXP 4: OHM'S LAW STATE ----------------
//   const [exp4KeyOn, setExp4KeyOn] = useState(true);
//   const [exp4E, setExp4E] = useState(5.0);
//   const [exp4TrueR, setExp4TrueR] = useState(56.8);
//   const [exp4HideTarget, setExp4HideTarget] = useState(false);
//   const [exp4RheoR, setExp4RheoR] = useState(50);
//   const [exp4Rows, setExp4Rows] = useState<Array<{ v: number; iMa: number }>>(SAMPLE_OHMS_LAW_ROWS);
//
//   const exp4LiveI = exp4KeyOn ? exp4E / (exp4TrueR + exp4RheoR) : 0;
//   const exp4LiveIMa = Number((exp4LiveI * 1000).toFixed(1));
//   const exp4LiveV = Number((exp4LiveI * exp4TrueR).toFixed(2));
//   const exp4Analysis = useMemo(() => analyzeOhmsLawExperiment(exp4Rows), [exp4Rows]);
//
//   const phetUrl = isAr ? experiment.phetSim.urlAr : experiment.phetSim.urlEn;
//
//   return (
//     <div className="space-y-4">
//       {/* ==================== DEDICATED CIC INTERACTIVE LAB BENCH ==================== */}
//       <div className="glass-card rounded-2xl overflow-hidden border border-blue-600/35 shadow-lg">
//         {/* Top Bench Header */}
//         <div className="bg-gradient-to-l from-blue-600 to-indigo-600 text-white px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
//           <div className="flex items-center gap-2.5">
//             <span className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
//               <FlaskConical className="w-4 h-4" />
//             </span>
//             <div>
//               <div className="font-bold text-sm sm:text-base">
//                 {isAr
//                   ? `المعمل التفاعلي المباشر — تجربة ${experiment.number}`
//                   : `Interactive Virtual Lab Bench — Exp ${experiment.number}`}
//               </div>
//               <div className="text-[11px] text-blue-50/90">
//                 {isAr
//                   ? "غيّر القيم بإيدك، شوف قراءة الأجهزة لحظياً، سجّل في الجدول، وشوف الرسم البياني والميل بيتحسبوا فوراً!"
//                   : "Adjust controls, watch live instruments respond, record into the lab table, and see the live graph & calculations!"}
//               </div>
//             </div>
//           </div>
//         </div>
//
//         {/* ==================== BENCH 1: VOLTMETER Rv ==================== */}
//         {experiment.id === "voltmeter-rv" && (
//           <div className="p-4 sm:p-5 space-y-5">
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//               {/* Left: Live Schematic + Analog Voltmeter */}
//               <div className="lg:col-span-6 space-y-3">
//                 <PhysicsCircuitDiagram
//                   experimentId="voltmeter-rv"
//                   isAr={isAr}
//                   liveValues={{
//                     e: `${exp1E}V`,
//                     r: `${exp1BoxR}Ω`,
//                     v: `${exp1LiveV}V`,
//                     keyClosed: exp1KeyOn,
//                   }}
//                 />
//                 <div className="grid grid-cols-2 gap-3">
//                   <AnalogDialGauge
//                     label={isAr ? "الفولتميتر (V)" : "Voltmeter (V)"}
//                     valueText={`${exp1LiveV.toFixed(2)} V`}
//                     subText={exp1LiveV > 0 ? `1/V = ${(1 / exp1LiveV).toFixed(3)} V⁻¹` : "Key OFF"}
//                     angleDeg={-52 + (exp1LiveV / Math.max(exp1E, 3)) * 104}
//                     minLabel="0V"
//                     maxLabel={`${exp1E}V`}
//                   />
//                   <div className="rounded-xl bg-[#0d1117] border border-slate-700/80 p-3 flex flex-col justify-between text-xs">
//                     <div className="text-slate-400 font-semibold">
//                       {isAr ? "قراءة الجدول الحالية" : "Current Reading"}
//                     </div>
//                     <div dir="ltr" className="font-mono space-y-1 text-slate-200 my-1">
//                       <div>
//                         R = <span className="text-sky-400 font-bold">{exp1BoxR} Ω</span>
//                       </div>
//                       <div>
//                         V = <span className="text-sky-300 font-bold">{exp1LiveV.toFixed(2)} V</span>
//                       </div>
//                       <div>
//                         1/V ={" "}
//                         <span className="text-amber-300 font-bold">
//                           {exp1LiveV > 0 ? (1 / exp1LiveV).toFixed(3) : "—"} V⁻¹
//                         </span>
//                       </div>
//                     </div>
//                     <div className="text-[10px] text-slate-400">
//                       {exp1HideTarget
//                         ? isAr
//                           ? "وضع الامتحان: Rv مخفية — احسبها من الرسم!"
//                           : "Exam Mode: Rv hidden — find it from OB!"
//                         : `True Rv = ${exp1TrueRv} Ω, E = ${exp1E} V`}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//
//               {/* Right: Interactive Controls */}
//               <div className="lg:col-span-6 space-y-3.5 rounded-xl bg-secondary/40 border border-border/70 p-4">
//                 <div className="flex flex-wrap items-center justify-between gap-2">
//                   <span className="text-xs font-bold flex items-center gap-1.5">
//                     <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
//                     {isAr ? "أدوات التحكم في المعمل" : "Lab Bench Controls"}
//                   </span>
//                   <div className="flex flex-wrap gap-1.5">
//                     <button
//                       type="button"
//                       onClick={() => {
//                         playClickSfx();
//                         setExp1KeyOn((k) => !k);
//                       }}
//                       className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
//                         exp1KeyOn ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
//                       }`}
//                     >
//                       <Power className="w-3 h-3" />
//                       {exp1KeyOn ? "Plug Key: ON" : "Plug Key: OFF"}
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => {
//                         playClickSfx();
//                         const nextHide = !exp1HideTarget;
//                         setExp1HideTarget(nextHide);
//                         if (nextHide) {
//                           const pool = [1800, 2200, 2600, 3200, 3600, 4200];
//                           setExp1TrueRv(pool[Math.floor(Math.random() * pool.length)]);
//                           setExp1Rows([]);
//                           toast.info("وضع الامتحان: تم إخفاء قيمة Rv وتصفير الجدول — خُد قراءاتك وطلّعها من الرسم!");
//                         }
//                       }}
//                       className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 cursor-pointer"
//                     >
//                       {exp1HideTarget ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
//                       {exp1HideTarget ? (isAr ? "إظهار Rv الحقيقية" : "Reveal Rv") : (isAr ? "وضع الامتحان (إخفاء Rv)" : "Exam Mode")}
//                     </button>
//                   </div>
//                 </div>
//
//                 {/* Resistance Box R Slider + Decade Buttons */}
//                 <div className="space-y-2">
//                   <div className="flex items-center justify-between text-xs">
//                     <label className="font-semibold">
//                       {isAr ? "صندوق المقاومات (Resistance Box R):" : "Resistance Box (R):"}
//                     </label>
//                     <span dir="ltr" className="font-mono font-bold text-blue-600 dark:text-blue-400">
//                       {exp1BoxR} Ω
//                     </span>
//                   </div>
//                   <input
//                     type="range"
//                     min={0}
//                     max={6000}
//                     step={200}
//                     value={exp1BoxR}
//                     onChange={(e) => setExp1BoxR(Number(e.target.value))}
//                     className="w-full accent-[#2563eb] cursor-pointer"
//                   />
//                   <div className="flex flex-wrap gap-1.5" dir="ltr">
//                     {[1000, 2000, 3000, 4000, 5000].map((val) => (
//                       <button
//                         key={val}
//                         type="button"
//                         onClick={() => {
//                           playClickSfx();
//                           setExp1BoxR(val);
//                         }}
//                         className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold border cursor-pointer ${
//                           exp1BoxR === val
//                             ? "bg-blue-600 text-white border-blue-600"
//                             : "bg-background border-border hover:border-blue-600"
//                         }`}
//                       >
//                         {val} Ω
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//
//                 {/* Supply Voltage E Selector */}
//                 <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/50 text-xs">
//                   <span className="font-semibold">{isAr ? "مصدر الجهد (DC E):" : "DC Supply (E):"}</span>
//                   <div className="flex gap-1.5" dir="ltr">
//                     {[3, 5, 6].map((v) => (
//                       <button
//                         key={v}
//                         type="button"
//                         onClick={() => {
//                           playClickSfx();
//                           setExp1E(v);
//                         }}
//                         className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold border cursor-pointer ${
//                           exp1E === v ? "bg-emerald-600 text-white border-emerald-600" : "bg-background border-border"
//                         }`}
//                       >
//                         {v} V
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//
//                 {/* Record & Sample Action Buttons */}
//                 <div className="flex flex-wrap gap-2 pt-2">
//                   <Button
//                     size="sm"
//                     disabled={!exp1KeyOn || exp1LiveV <= 0}
//                     onClick={() => {
//                       playClickSfx();
//                       setExp1Rows((prev) => {
//                         const filtered = prev.filter((row) => row.r !== exp1BoxR);
//                         return [...filtered, { r: exp1BoxR, v: exp1LiveV }].sort((a, b) => a.r - b.r);
//                       });
//                       toast.success(`تم تسجيل القراءة: R = ${exp1BoxR} Ω → V = ${exp1LiveV} V`);
//                     }}
//                     className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs"
//                   >
//                     <PlusCircle className="w-3.5 h-3.5" />
//                     {isAr ? "سجّل القراءة في الجدول" : "Record Reading"}
//                   </Button>
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     onClick={() => {
//                       playClickSfx();
//                       setExp1E(3);
//                       setExp1TrueRv(2800);
//                       setExp1HideTarget(false);
//                       setExp1Rows(SAMPLE_VOLTMETER_ROWS);
//                     }}
//                     className="gap-1.5 text-xs"
//                   >
//                     <Sparkles className="w-3.5 h-3.5 text-amber-500" />
//                     {isAr ? "تحميل قراءات المعمل (10/10)" : "Load Real Lab Data"}
//                   </Button>
//                   <Button
//                     size="sm"
//                     variant="ghost"
//                     onClick={() => {
//                       playClickSfx();
//                       setExp1Rows([]);
//                     }}
//                     className="gap-1 text-xs text-muted-foreground"
//                   >
//                     <RotateCcw className="w-3.5 h-3.5" />
//                     {isAr ? "تصفير الجدول" : "Clear"}
//                   </Button>
//                 </div>
//               </div>
//             </div>
//
//             {/* Live Table + Live Extrapolated Graph */}
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//               <div className="lg:col-span-5 space-y-3">
//                 <div className="rounded-xl border border-border/70 overflow-hidden">
//                   <table className="w-full text-xs text-center" dir="ltr">
//                     <thead className="bg-secondary/80 font-bold">
//                       <tr>
//                         <th className="py-2 px-2">R (Ω)</th>
//                         <th className="py-2 px-2">V (Volt)</th>
//                         <th className="py-2 px-2">1/V (V⁻¹)</th>
//                         <th className="py-2 px-1 w-8"></th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-border/50 font-mono">
//                       {exp1Rows.length === 0 ? (
//                         <tr>
//                           <td colSpan={4} className="py-4 text-muted-foreground font-sans">
//                             {isAr ? "سجّل قراءتين على الأقل لرسم الخط المستقيم" : "Record 2+ readings to plot"}
//                           </td>
//                         </tr>
//                       ) : (
//                         exp1Rows.map((row) => (
//                           <tr key={row.r} className="hover:bg-secondary/30">
//                             <td className="py-1.5 px-2 font-bold text-sky-600 dark:text-sky-400">{row.r}</td>
//                             <td className="py-1.5 px-2">{row.v.toFixed(2)}</td>
//                             <td className="py-1.5 px-2 text-emerald-600 dark:text-sky-400 font-bold">
//                               {(1 / row.v).toFixed(3)}
//                             </td>
//                             <td className="py-1.5 px-1">
//                               <button
//                                 type="button"
//                                 onClick={() => setExp1Rows((p) => p.filter((x) => x.r !== row.r))}
//                                 className="text-muted-foreground hover:text-rose-500 cursor-pointer"
//                                 aria-label="حذف"
//                               >
//                                 <Trash2 className="w-3.5 h-3.5" />
//                               </button>
//                             </td>
//                           </tr>
//                         ))
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//
//                 {exp1Analysis.rvOhm !== null && exp1Analysis.emfE !== null && (
//                   <div className="rounded-xl bg-emerald-500/10 border border-blue-500/25 p-3.5 space-y-1.5 text-xs">
//                     <div className="font-bold text-emerald-700 dark:text-sky-300 flex items-center gap-1.5">
//                       <CheckCircle2 className="w-4 h-4" />
//                       {isAr ? "النتائج المحسوبة من الرسم البياني:" : "Calculated Results from Graph:"}
//                     </div>
//                     <div dir="ltr" className="font-mono grid grid-cols-2 gap-2 pt-1">
//                       <div className="rounded-lg bg-background/80 p-2 border border-border/60">
//                         <div className="text-[10px] text-muted-foreground">OA = 1/E</div>
//                         <div className="font-bold text-amber-600 dark:text-amber-300">
//                           {exp1Analysis.oa?.toFixed(3)} V⁻¹
//                         </div>
//                         <div className="text-[11px] font-bold text-foreground">
//                           ⇒ E = {exp1Analysis.emfE.toFixed(2)} V
//                         </div>
//                       </div>
//                       <div className="rounded-lg bg-background/80 p-2 border border-border/60">
//                         <div className="text-[10px] text-muted-foreground">|OB| = Rv</div>
//                         <div className="font-bold text-purple-600 dark:text-purple-300">
//                           Rv = {Math.round(exp1Analysis.rvOhm)} Ω
//                         </div>
//                         <div className="text-[10px] text-muted-foreground">
//                           R² = {exp1Analysis.fit?.rSquared.toFixed(4)}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>
//
//               <div className="lg:col-span-7">
//                 <PhysicsGraphPlotter
//                   title="Graph: 1/V (Volt⁻¹) vs R (Ω) — with Negative X-Intercept OB = −Rv"
//                   xLabel="R"
//                   yLabel="1/V (V⁻¹)"
//                   xUnitNote="Ω"
//                   points={exp1Analysis.points}
//                   fit={exp1Analysis.fit}
//                   extendNegativeX
//                   oaLabel={exp1Analysis.oa ? `A (1/E=${exp1Analysis.oa.toFixed(2)})` : undefined}
//                   obLabel={exp1Analysis.rvOhm ? `B (−${Math.round(exp1Analysis.rvOhm)}Ω)` : undefined}
//                   slopeBadge={
//                     exp1Analysis.rvOhm
//                       ? `Rv = ${Math.round(exp1Analysis.rvOhm)} Ω | E = ${exp1Analysis.emfE?.toFixed(2)} V`
//                       : undefined
//                   }
//                 />
//               </div>
//             </div>
//           </div>
//         )}
//
//         {/* ==================== BENCH 2: METER BRIDGE ==================== */}
//         {experiment.id === "meter-bridge" && (
//           <div className="p-4 sm:p-5 space-y-5">
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//               <div className="lg:col-span-6 space-y-3">
//                 <PhysicsCircuitDiagram
//                   experimentId="meter-bridge"
//                   isAr={isAr}
//                   liveValues={{
//                     r: `${exp2BoxS}Ω`,
//                     l1: exp2Jockey,
//                     balanced: exp2Balanced,
//                   }}
//                 />
//                 <div className="grid grid-cols-2 gap-3">
//                   <AnalogDialGauge
//                     label={isAr ? "الجلفانوميتر (G — مؤشر الصفر)" : "Center-Zero Galvanometer (G)"}
//                     valueText={exp2Balanced ? "0.0 (اتزان!)" : exp2Diff > 0 ? `+${Math.min(30, Math.abs(exp2Diff * 1.4)).toFixed(1)}` : `−${Math.min(30, Math.abs(exp2Diff * 1.4)).toFixed(1)}`}
//                     subText={exp2Balanced ? "Null Point Reached (I_G = 0)" : exp2Diff > 0 ? "Move Jockey LEFT (←)" : "Move Jockey RIGHT (→)"}
//                     angleDeg={exp2GalvAngle}
//                     minLabel="-30"
//                     maxLabel="+30"
//                     centerZero
//                     accentColor={exp2Balanced ? "#10b981" : "#fbbf24"}
//                   />
//                   <div className="rounded-xl bg-[#0d1117] border border-slate-700/80 p-3 flex flex-col justify-between text-xs">
//                     <div className="flex items-center justify-between">
//                       <span className="text-slate-400 font-semibold">{isAr ? "مسطرة القنطرة (100 سم)" : "100 cm Scale"}</span>
//                       {exp2Balanced && (
//                         <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 text-[10px] font-bold">
//                           Null ✓
//                         </span>
//                       )}
//                     </div>
//                     <div dir="ltr" className="font-mono space-y-1 text-slate-200 my-1">
//                       <div>
//                         S = <span className="text-sky-400 font-bold">{exp2BoxS} Ω</span>
//                       </div>
//                       <div>
//                         L₁ = <span className="text-pink-400 font-bold">{exp2Jockey.toFixed(1)} cm</span>
//                       </div>
//                       <div>
//                         L₂ = <span className="text-cyan-300 font-bold">{(100 - exp2Jockey).toFixed(1)} cm</span>
//                       </div>
//                       <div className="pt-1 border-t border-slate-800">
//                         X = S·(L₁/L₂) ={" "}
//                         <span className="text-sky-300 font-bold">
//                           {((exp2BoxS * exp2Jockey) / Math.max(0.1, 100 - exp2Jockey)).toFixed(2)} Ω
//                         </span>
//                       </div>
//                     </div>
//                     <div className="text-[10px] text-slate-400">
//                       {exp2HideTarget
//                         ? isAr
//                           ? "وضع الامتحان: X مخفية — هات الاتزان!"
//                           : "Exam Mode: X hidden — find null point!"
//                         : `True Unknown X = ${exp2TrueX} Ω`}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//
//               <div className="lg:col-span-6 space-y-3.5 rounded-xl bg-secondary/40 border border-border/70 p-4">
//                 <div className="flex flex-wrap items-center justify-between gap-2">
//                   <span className="text-xs font-bold flex items-center gap-1.5">
//                     <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
//                     {isAr ? "حرك قلم التلامس (Jockey) وابحث عن الصفر" : "Slide Jockey to Find Zero Deflection"}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       const nextHide = !exp2HideTarget;
//                       setExp2HideTarget(nextHide);
//                       if (nextHide) {
//                         const pool = [45, 65, 82, 115, 150, 210];
//                         setExp2TrueX(pool[Math.floor(Math.random() * pool.length)]);
//                         setExp2Rows([]);
//                         toast.info("وضع الامتحان: مقاومة مجهولة جديدة X! حرّك الزالق وهات الاتزان لـ 4 قيم S.");
//                       }
//                     }}
//                     className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 cursor-pointer"
//                   >
//                     {exp2HideTarget ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
//                     {exp2HideTarget ? (isAr ? "إظهار X الحقيقية" : "Reveal X") : (isAr ? "وضع الامتحان (إخفاء X)" : "Exam Mode")}
//                   </button>
//                 </div>
//
//                 {/* Resistance Box S buttons */}
//                 <div className="space-y-1.5">
//                   <div className="flex items-center justify-between text-xs">
//                     <span className="font-semibold">{isAr ? "صندوق المقاومات المعلومة (S):" : "Resistance Box (S):"}</span>
//                     <span dir="ltr" className="font-mono font-bold text-blue-600 dark:text-blue-400">
//                       {exp2BoxS} Ω
//                     </span>
//                   </div>
//                   <div className="flex flex-wrap gap-1.5" dir="ltr">
//                     {[50, 100, 200, 300, 400, 500].map((sVal) => (
//                       <button
//                         key={sVal}
//                         type="button"
//                         onClick={() => {
//                           playClickSfx();
//                           setExp2BoxS(sVal);
//                         }}
//                         className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold border cursor-pointer ${
//                           exp2BoxS === sVal
//                             ? "bg-blue-600 text-white border-blue-600"
//                             : "bg-background border-border hover:border-blue-600"
//                         }`}
//                       >
//                         {sVal} Ω
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//
//                 {/* 100cm Meter Ruler Jockey Slider + Fine Controls */}
//                 <div className="space-y-2 pt-1 border-t border-border/50">
//                   <div className="flex items-center justify-between text-xs">
//                     <span className="font-semibold">
//                       {isAr ? "موقع قلم التلامس على السلك (L₁):" : "Jockey Position along 100 cm Wire (L₁):"}
//                     </span>
//                     <span dir="ltr" className="font-mono font-bold text-pink-500">
//                       {exp2Jockey.toFixed(1)} cm
//                     </span>
//                   </div>
//                   <input
//                     type="range"
//                     min={5}
//                     max={95}
//                     step={0.1}
//                     value={exp2Jockey}
//                     onChange={(e) => setExp2Jockey(Number(e.target.value))}
//                     className="w-full accent-[#2563eb] cursor-pointer"
//                   />
//                   <div className="flex flex-wrap items-center justify-between gap-1.5" dir="ltr">
//                     <div className="flex gap-1">
//                       {[-1, -0.1, 0.1, 1].map((delta) => (
//                         <button
//                           key={delta}
//                           type="button"
//                           onClick={() =>
//                             setExp2Jockey((v) => Number(Math.max(5, Math.min(95, v + delta)).toFixed(1)))
//                           }
//                           className="px-2 py-1 rounded-md bg-background border border-border text-[11px] font-mono hover:border-blue-600 cursor-pointer"
//                         >
//                           {delta > 0 ? `+${delta}` : delta} cm
//                         </button>
//                       ))}
//                     </div>
//                     <button
//                       type="button"
//                       onClick={() => {
//                         playClickSfx();
//                         setExp2Jockey(Number(exp2NullL1.toFixed(1)));
//                       }}
//                       className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-sky-300 border border-blue-500/25 text-[11px] font-bold cursor-pointer"
//                     >
//                       {isAr ? "تثبيت عند الاتزان 🎯" : "Snap to Null 🎯"}
//                     </button>
//                   </div>
//                 </div>
//
//                 <div className="flex flex-wrap gap-2 pt-2">
//                   <Button
//                     size="sm"
//                     onClick={() => {
//                       playClickSfx();
//                       if (!exp2Balanced) {
//                         toast.warning("الجلفانوميتر لسه مش عند الصفر! حرّك الزالق لحد ما يقرأ 0 الأول.");
//                         return;
//                       }
//                       setExp2Rows((prev) => {
//                         const filtered = prev.filter((r) => r.s !== exp2BoxS);
//                         return [...filtered, { s: exp2BoxS, l1: Number(exp2Jockey.toFixed(1)) }].sort(
//                           (a, b) => a.s - b.s
//                         );
//                       });
//                       toast.success(`تم تسجيل نقطة الاتزان عند S = ${exp2BoxS} Ω, L₁ = ${exp2Jockey.toFixed(1)} cm`);
//                     }}
//                     className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs"
//                   >
//                     <PlusCircle className="w-3.5 h-3.5" />
//                     {isAr ? "سجّل نقطة الاتزان في الجدول" : "Record Null Point"}
//                   </Button>
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     onClick={() => {
//                       playClickSfx();
//                       setExp2HideTarget(false);
//                       setExp2TrueX(78);
//                       setExp2Rows(SAMPLE_METER_BRIDGE_ROWS);
//                     }}
//                     className="gap-1.5 text-xs"
//                   >
//                     <Sparkles className="w-3.5 h-3.5 text-amber-500" />
//                     {isAr ? "تحميل قراءات المعمل (10/10)" : "Load Real Lab Data"}
//                   </Button>
//                   <Button
//                     size="sm"
//                     variant="ghost"
//                     onClick={() => setExp2Rows([])}
//                     className="gap-1 text-xs text-muted-foreground"
//                   >
//                     <RotateCcw className="w-3.5 h-3.5" />
//                     {isAr ? "تصفير" : "Clear"}
//                   </Button>
//                 </div>
//               </div>
//             </div>
//
//             {/* Observation Table + No-Graph Reminder */}
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//               <div className="lg:col-span-8 rounded-xl border border-border/70 overflow-x-auto">
//                 <table className="w-full text-xs text-center" dir="ltr">
//                   <thead className="bg-secondary/80 font-bold">
//                     <tr>
//                       <th className="py-2 px-2">S (Ω)</th>
//                       <th className="py-2 px-2">L₁ (cm)</th>
//                       <th className="py-2 px-2">L₂ = 100 − L₁ (cm)</th>
//                       <th className="py-2 px-2">X = S · (L₁ / L₂) (Ω)</th>
//                       <th className="py-2 px-1 w-8"></th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-border/50 font-mono">
//                     {exp2Analysis.rows.length === 0 ? (
//                       <tr>
//                         <td colSpan={5} className="py-4 text-muted-foreground font-sans">
//                           {isAr ? "أوجد نقطة الاتزان وسجّل القراءات لحساب المتوسط X_av" : "Record null points to calculate X_av"}
//                         </td>
//                       </tr>
//                     ) : (
//                       exp2Analysis.rows.map((r) => (
//                         <tr key={r.s} className="hover:bg-secondary/30">
//                           <td className="py-1.5 px-2 font-bold text-sky-600 dark:text-sky-400">{r.s}</td>
//                           <td className="py-1.5 px-2">{r.l1.toFixed(1)}</td>
//                           <td className="py-1.5 px-2">{r.l2.toFixed(1)}</td>
//                           <td className="py-1.5 px-2 font-bold text-emerald-600 dark:text-sky-400">
//                             {r.x.toFixed(2)} Ω
//                           </td>
//                           <td className="py-1.5 px-1">
//                             <button
//                               type="button"
//                               onClick={() => setExp2Rows((p) => p.filter((item) => item.s !== r.s))}
//                               className="text-muted-foreground hover:text-rose-500 cursor-pointer"
//                             >
//                               <Trash2 className="w-3.5 h-3.5" />
//                             </button>
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//
//               <div className="lg:col-span-4 space-y-3">
//                 {exp2Analysis.xAvg !== null && (
//                   <div className="rounded-xl bg-emerald-500/12 border border-blue-500/30 p-4 text-center space-y-1">
//                     <div className="text-xs font-bold text-emerald-700 dark:text-sky-300">
//                       {isAr ? "المتوسط الحسابي للمقاومة المجهولة" : "Average Unknown Resistance"}
//                     </div>
//                     <div dir="ltr" className="text-2xl font-mono font-extrabold text-foreground">
//                       X_av = {exp2Analysis.xAvg.toFixed(2)} Ω
//                     </div>
//                     <div className="text-[11px] text-muted-foreground">
//                       ({exp2Analysis.rows.length} {isAr ? "قراءات مسجلة" : "readings averaged"})
//                     </div>
//                   </div>
//                 )}
//                 <div className="rounded-xl bg-amber-500/12 border border-amber-500/35 p-3.5 text-xs flex items-start gap-2">
//                   <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
//                   <div>
//                     <span className="font-bold text-amber-700 dark:text-amber-300 block mb-0.5">
//                       {isAr ? "لا يوجد رسم بياني في القنطرة المترية!" : "NO Graph in Meter Bridge!"}
//                     </span>
//                     <span className="text-muted-foreground leading-relaxed">
//                       {isAr
//                         ? "احسب X من القانون في كل صف، واجمعهم واقسم على عددهم للحصول على X_av مباشرة."
//                         : "Simply compute X = S·(L₁/L₂) per row and average them for X_av."}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//
//         {/* ==================== BENCH 3: GALVANOMETER SENSITIVITY ==================== */}
//         {experiment.id === "galvanometer-sensitivity" && (
//           <div className="p-4 sm:p-5 space-y-5">
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//               <div className="lg:col-span-6 space-y-3">
//                 <PhysicsCircuitDiagram
//                   experimentId="galvanometer-sensitivity"
//                   isAr={isAr}
//                   liveValues={{
//                     e: `${exp3SupplyE}V`,
//                     r: `${(exp3EffR / 1000).toFixed(1)}kΩ`,
//                     v: `V=${exp3LiveV}V`,
//                     theta: `θ=${exp3LiveTheta}°`,
//                   }}
//                 />
//                 <div className="grid grid-cols-2 gap-3">
//                   <AnalogDialGauge
//                     label={isAr ? "الجلفانوميتر (θ)" : "Galvanometer (θ)"}
//                     valueText={exp3Overload ? "OVERLOAD! (>30°)" : `${exp3LiveTheta}°`}
//                     subText={`I = ${(exp3LiveI * 1e4).toFixed(2)} × 10⁻⁴ A`}
//                     angleDeg={-52 + (exp3LiveTheta / 30) * 104}
//                     minLabel="0°"
//                     maxLabel="30°"
//                     accentColor="#c084fc"
//                     overload={exp3Overload}
//                   />
//                   <AnalogDialGauge
//                     label={isAr ? "الفولتميتر (V)" : "Voltmeter (V)"}
//                     valueText={`${exp3LiveV.toFixed(2)} V`}
//                     subText={`Big R = ${exp3EffR} Ω`}
//                     angleDeg={-52 + (exp3LiveV / exp3SupplyE) * 104}
//                     minLabel="0V"
//                     maxLabel={`${exp3SupplyE}V`}
//                   />
//                 </div>
//               </div>
//
//               <div className="lg:col-span-6 space-y-3.5 rounded-xl bg-secondary/40 border border-border/70 p-4">
//                 <div className="flex flex-wrap items-center justify-between gap-2">
//                   <span className="text-xs font-bold flex items-center gap-1.5">
//                     <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
//                     {isAr ? "تحكم في مجزّئ الجهد والمقاومة الكبيرة R" : "Potential Divider & Big R Controls"}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       const nextHide = !exp3HideTarget;
//                       setExp3HideTarget(nextHide);
//                       if (nextHide) {
//                         const pool = [1.2e-5, 1.5e-5, 2.0e-5, 2.5e-5];
//                         setExp3TrueK(pool[Math.floor(Math.random() * pool.length)]);
//                         setExp3Rows([]);
//                         toast.info("وضع الامتحان: تم إخفاء قيمة K — سجّل 4–5 قراءات واستنتج K = 1/Slope!");
//                       }
//                     }}
//                     className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 cursor-pointer"
//                   >
//                     {exp3HideTarget ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
//                     {exp3HideTarget ? (isAr ? "إظهار K الحقيقية" : "Reveal K") : (isAr ? "وضع الامتحان" : "Exam Mode")}
//                   </button>
//                 </div>
//
//                 {/* Rheostat Potential Divider Slider */}
//                 <div className="space-y-1.5">
//                   <div className="flex items-center justify-between text-xs">
//                     <span className="font-semibold">
//                       {isAr ? "زالق الريوستات (مجزّئ الجهد):" : "Rheostat Slider (Potential Divider):"}
//                     </span>
//                     <span dir="ltr" className="font-mono font-bold text-blue-600 dark:text-blue-400">
//                       {exp3SliderPct}% → V = {exp3LiveV} V
//                     </span>
//                   </div>
//                   <input
//                     type="range"
//                     min={10}
//                     max={95}
//                     step={1}
//                     value={exp3SliderPct}
//                     onChange={(e) => setExp3SliderPct(Number(e.target.value))}
//                     className="w-full accent-[#2563eb] cursor-pointer"
//                   />
//                 </div>
//
//                 {/* Series Resistor R presets + Interactive "Small R" Viva Demo! */}
//                 <div className="space-y-2 pt-1 border-t border-border/50">
//                   <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
//                     <span className="font-semibold">{isAr ? "المقاومة الكبيرة (R):" : "Big Series Resistor (R):"}</span>
//                     <div className="flex gap-1.5" dir="ltr">
//                       {[
//                         { label: "6.2 kΩ (PDF)", r: 6200, e: 2 },
//                         { label: "39.4 kΩ (10/10)", r: 39400, e: 15 },
//                       ].map((p) => (
//                         <button
//                           key={p.r}
//                           type="button"
//                           onClick={() => {
//                             playClickSfx();
//                             setExp3SmallRDemo(false);
//                             setExp3SeriesR(p.r);
//                             setExp3SupplyE(p.e);
//                             setExp3Rows([]);
//                           }}
//                           className={`px-2 py-1 rounded-md text-[11px] font-mono font-bold border cursor-pointer ${
//                             !exp3SmallRDemo && exp3SeriesR === p.r
//                               ? "bg-blue-600 text-white border-blue-600"
//                               : "bg-background border-border"
//                           }`}
//                         >
//                           {p.label}
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//
//                   {/* Interactive Viva Demonstration: What if we used a SMALL resistance? */}
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       setExp3SmallRDemo((v) => !v);
//                     }}
//                     className={`w-full text-start px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
//                       exp3SmallRDemo
//                         ? "bg-rose-500/15 border-rose-500/50 text-rose-600 dark:text-rose-300"
//                         : "bg-background border-border/70 hover:border-amber-500/50 text-muted-foreground"
//                     }`}
//                   >
//                     <span className="flex items-center gap-1.5">
//                       <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
//                       {exp3SmallRDemo
//                         ? isAr
//                           ? "تحذير! مقاومة صغيرة (500 Ω) ⇒ تيار عالي يحرق الجلفانوميتر!"
//                           : "Danger! Small R (500 Ω) pegs/burns the galvanometer!"
//                         : isAr
//                           ? "جرّب سؤال التجربة: ماذا يحدث لو وضعنا مقاومة صغيرة بدل كبيرة؟"
//                           : "Test Lab Question: What happens if we use a SMALL resistor?"}
//                     </span>
//                     <span className="text-[10px] underline shrink-0">{exp3SmallRDemo ? "إرجاع R" : "جرّب"}</span>
//                   </button>
//                 </div>
//
//                 <div className="flex flex-wrap gap-2 pt-1">
//                   <Button
//                     size="sm"
//                     disabled={exp3Overload || exp3LiveV <= 0}
//                     onClick={() => {
//                       playClickSfx();
//                       setExp3Rows((prev) => {
//                         const filtered = prev.filter((r) => Math.abs(r.v - exp3LiveV) > 0.05);
//                         return [...filtered, { v: exp3LiveV, theta: exp3LiveTheta }].sort((a, b) => a.v - b.v);
//                       });
//                       toast.success(`تم تسجيل القراءة: V = ${exp3LiveV} V, θ = ${exp3LiveTheta}°`);
//                     }}
//                     className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs"
//                   >
//                     <PlusCircle className="w-3.5 h-3.5" />
//                     {isAr ? "سجّل القراءة في الجدول" : "Record Reading"}
//                   </Button>
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     onClick={() => {
//                       playClickSfx();
//                       setExp3SmallRDemo(false);
//                       setExp3SeriesR(SAMPLE_GALVANOMETER_R);
//                       setExp3SupplyE(15);
//                       setExp3HideTarget(false);
//                       setExp3TrueK(1.67e-5);
//                       setExp3Rows(SAMPLE_GALVANOMETER_ROWS);
//                     }}
//                     className="gap-1.5 text-xs"
//                   >
//                     <Sparkles className="w-3.5 h-3.5 text-amber-500" />
//                     {isAr ? "تحميل قراءات المعمل (10/10)" : "Load Real Lab Data"}
//                   </Button>
//                   <Button size="sm" variant="ghost" onClick={() => setExp3Rows([])} className="gap-1 text-xs text-muted-foreground">
//                     <RotateCcw className="w-3.5 h-3.5" />
//                     {isAr ? "تصفير" : "Clear"}
//                   </Button>
//                 </div>
//               </div>
//             </div>
//
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//               <div className="lg:col-span-5 space-y-3">
//                 <div className="rounded-xl border border-border/70 overflow-hidden">
//                   <table className="w-full text-xs text-center" dir="ltr">
//                     <thead className="bg-secondary/80 font-bold">
//                       <tr>
//                         <th className="py-2 px-2">V (Volt)</th>
//                         <th className="py-2 px-2">I = V/R (×10⁻⁴ A)</th>
//                         <th className="py-2 px-2">θ (deg)</th>
//                         <th className="py-2 px-1 w-8"></th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-border/50 font-mono">
//                       {exp3Analysis.points.length === 0 ? (
//                         <tr>
//                           <td colSpan={4} className="py-4 text-muted-foreground font-sans">
//                             {isAr ? "سجّل قراءتين على الأقل لرسم θ مقابل I" : "Record 2+ readings to plot θ vs I"}
//                           </td>
//                         </tr>
//                       ) : (
//                         exp3Analysis.points.map((pt, idx) => (
//                           <tr key={idx} className="hover:bg-secondary/30">
//                             <td className="py-1.5 px-2">{pt.v.toFixed(2)}</td>
//                             <td className="py-1.5 px-2 text-sky-600 dark:text-sky-400 font-bold">
//                               {(pt.iAmp * 1e4).toFixed(2)}
//                             </td>
//                             <td className="py-1.5 px-2 text-purple-600 dark:text-purple-300 font-bold">
//                               {pt.theta}
//                             </td>
//                             <td className="py-1.5 px-1">
//                               <button
//                                 type="button"
//                                 onClick={() => setExp3Rows((p) => p.filter((_, i) => i !== idx))}
//                                 className="text-muted-foreground hover:text-rose-500 cursor-pointer"
//                               >
//                                 <Trash2 className="w-3.5 h-3.5" />
//                               </button>
//                             </td>
//                           </tr>
//                         ))
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//
//                 {exp3Analysis.sensitivityK !== null && exp3Analysis.slopeDegPerA !== null && (
//                   <div className="rounded-xl bg-emerald-500/10 border border-blue-500/25 p-3.5 space-y-1.5 text-xs">
//                     <div className="font-bold text-emerald-700 dark:text-sky-300 flex items-center gap-1.5">
//                       <CheckCircle2 className="w-4 h-4" />
//                       {isAr ? "الميل وحساسية الجلفانوميتر K:" : "Slope & Sensitivity K:"}
//                     </div>
//                     <div dir="ltr" className="font-mono space-y-1 pt-1">
//                       <div>
//                         Slope = Δθ / ΔI ={" "}
//                         <span className="text-sky-600 dark:text-sky-400 font-bold">
//                           {(exp3Analysis.slopeDegPerA / 1e4).toFixed(2)} × 10⁴ deg/A
//                         </span>
//                       </div>
//                       <div className="text-sm font-extrabold text-emerald-700 dark:text-sky-300">
//                         K = 1 / Slope = {(exp3Analysis.sensitivityK * 1e5).toFixed(2)} × 10⁻⁵ A/deg
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>
//
//               <div className="lg:col-span-7">
//                 <PhysicsGraphPlotter
//                   title="Graph: Deflection θ (deg) vs Current I (×10⁻⁴ A)"
//                   xLabel="I"
//                   xUnitNote="×10⁻⁴ A"
//                   yLabel="θ (deg)"
//                   xDisplayScale={1e-4}
//                   points={exp3Analysis.points}
//                   fit={exp3Analysis.fit}
//                   slopeBadge={
//                     exp3Analysis.sensitivityK
//                       ? `K = ${(exp3Analysis.sensitivityK * 1e5).toFixed(2)}×10⁻⁵ A/deg`
//                       : undefined
//                   }
//                 />
//               </div>
//             </div>
//           </div>
//         )}
//
//         {/* ==================== BENCH 4: OHM'S LAW ==================== */}
//         {experiment.id === "ohms-law" && (
//           <div className="p-4 sm:p-5 space-y-5">
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//               <div className="lg:col-span-6 space-y-3">
//                 <PhysicsCircuitDiagram
//                   experimentId="ohms-law"
//                   isAr={isAr}
//                   liveValues={{
//                     e: `${exp4E}V`,
//                     r: exp4HideTarget ? "R=?" : `${exp4TrueR}Ω`,
//                     v: `${exp4LiveV}V`,
//                     i: `${exp4LiveIMa}mA`,
//                     keyClosed: exp4KeyOn,
//                   }}
//                 />
//                 <div className="grid grid-cols-2 gap-3">
//                   <AnalogDialGauge
//                     label={isAr ? "الفولتميتر (V عبر R)" : "Voltmeter (V across R)"}
//                     valueText={`${exp4LiveV.toFixed(2)} V`}
//                     subText={exp4KeyOn ? "Parallel across R" : "Key OFF"}
//                     angleDeg={-52 + (exp4LiveV / exp4E) * 104}
//                     minLabel="0V"
//                     maxLabel={`${exp4E}V`}
//                   />
//                   <AnalogDialGauge
//                     label={isAr ? "الأميتر (I في الدائرة)" : "Ammeter (Series I)"}
//                     valueText={`${exp4LiveIMa.toFixed(1)} mA`}
//                     subText={`${(exp4LiveIMa / 1000).toFixed(4)} A`}
//                     angleDeg={-52 + Math.min(1, exp4LiveIMa / 120) * 104}
//                     minLabel="0mA"
//                     maxLabel="120mA"
//                     accentColor="#fbbf24"
//                   />
//                 </div>
//               </div>
//
//               <div className="lg:col-span-6 space-y-3.5 rounded-xl bg-secondary/40 border border-border/70 p-4">
//                 <div className="flex flex-wrap items-center justify-between gap-2">
//                   <span className="text-xs font-bold flex items-center gap-1.5">
//                     <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
//                     {isAr ? "أدوات التحكم — تجربة قانون أوم" : "Ohm's Law Bench Controls"}
//                   </span>
//                   <div className="flex flex-wrap gap-1.5">
//                     <button
//                       type="button"
//                       onClick={() => {
//                         playClickSfx();
//                         setExp4KeyOn((k) => !k);
//                       }}
//                       className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
//                         exp4KeyOn ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
//                       }`}
//                     >
//                       <Power className="w-3 h-3" />
//                       {exp4KeyOn ? "Key: ON" : "Key: OFF"}
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => {
//                         playClickSfx();
//                         const nextHide = !exp4HideTarget;
//                         setExp4HideTarget(nextHide);
//                         if (nextHide) {
//                           const pool = [33, 47, 68, 82, 100, 120];
//                           setExp4TrueR(pool[Math.floor(Math.random() * pool.length)]);
//                           setExp4Rows([]);
//                           toast.info("وضع الامتحان: مقاومة مجهولة جديدة! خُد قراءاتك وطلّع R من الميل!");
//                         }
//                       }}
//                       className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 cursor-pointer"
//                     >
//                       {exp4HideTarget ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
//                       {exp4HideTarget ? (isAr ? "إظهار R الحقيقية" : "Reveal R") : (isAr ? "وضع الامتحان" : "Exam Mode")}
//                     </button>
//                   </div>
//                 </div>
//
//                 {/* Rheostat slider */}
//                 <div className="space-y-1.5">
//                   <div className="flex items-center justify-between text-xs">
//                     <span className="font-semibold">{isAr ? "مقاومة الريوستات (تغيير التيار):" : "Rheostat Resistance:"}</span>
//                     <span dir="ltr" className="font-mono font-bold text-blue-600 dark:text-blue-400">
//                       {exp4RheoR} Ω
//                     </span>
//                   </div>
//                   <input
//                     type="range"
//                     min={10}
//                     max={150}
//                     step={5}
//                     value={exp4RheoR}
//                     onChange={(e) => setExp4RheoR(Number(e.target.value))}
//                     className="w-full accent-[#2563eb] cursor-pointer"
//                   />
//                 </div>
//
//                 {/* Unknown resistor preset selector */}
//                 {!exp4HideTarget && (
//                   <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/50 text-xs">
//                     <span className="font-semibold">{isAr ? "المقاومة المجهولة R:" : "Resistor R:"}</span>
//                     <div className="flex gap-1.5" dir="ltr">
//                       {[56.8, 100, 150].map((val) => (
//                         <button
//                           key={val}
//                           type="button"
//                           onClick={() => {
//                             playClickSfx();
//                             setExp4TrueR(val);
//                             setExp4Rows([]);
//                           }}
//                           className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold border cursor-pointer ${
//                             exp4TrueR === val ? "bg-emerald-600 text-white border-emerald-600" : "bg-background border-border"
//                           }`}
//                         >
//                           {val} Ω
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//
//                 <div className="flex flex-wrap gap-2 pt-2">
//                   <Button
//                     size="sm"
//                     disabled={!exp4KeyOn || exp4LiveIMa <= 0}
//                     onClick={() => {
//                       playClickSfx();
//                       setExp4Rows((prev) => {
//                         const filtered = prev.filter((r) => Math.abs(r.iMa - exp4LiveIMa) > 0.4);
//                         return [...filtered, { v: exp4LiveV, iMa: exp4LiveIMa }].sort((a, b) => a.iMa - b.iMa);
//                       });
//                       toast.success(`تم تسجيل القراءة: V = ${exp4LiveV} V, I = ${exp4LiveIMa} mA`);
//                     }}
//                     className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs"
//                   >
//                     <PlusCircle className="w-3.5 h-3.5" />
//                     {isAr ? "سجّل القراءة في الجدول" : "Record Reading"}
//                   </Button>
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     onClick={() => {
//                       playClickSfx();
//                       setExp4HideTarget(false);
//                       setExp4TrueR(56.8);
//                       setExp4E(5);
//                       setExp4Rows(SAMPLE_OHMS_LAW_ROWS);
//                     }}
//                     className="gap-1.5 text-xs"
//                   >
//                     <Sparkles className="w-3.5 h-3.5 text-amber-500" />
//                     {isAr ? "تحميل قراءات المعمل (10/10)" : "Load Real Lab Data"}
//                   </Button>
//                   <Button size="sm" variant="ghost" onClick={() => setExp4Rows([])} className="gap-1 text-xs text-muted-foreground">
//                     <RotateCcw className="w-3.5 h-3.5" />
//                     {isAr ? "تصفير" : "Clear"}
//                   </Button>
//                 </div>
//               </div>
//             </div>
//
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//               <div className="lg:col-span-5 space-y-3">
//                 <div className="rounded-xl border border-border/70 overflow-hidden">
//                   <table className="w-full text-xs text-center" dir="ltr">
//                     <thead className="bg-secondary/80 font-bold">
//                       <tr>
//                         <th className="py-2 px-2">V (Volt)</th>
//                         <th className="py-2 px-2">I (mA)</th>
//                         <th className="py-2 px-2">I (Ampere)</th>
//                         <th className="py-2 px-1 w-8"></th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-border/50 font-mono">
//                       {exp4Analysis.points.length === 0 ? (
//                         <tr>
//                           <td colSpan={4} className="py-4 text-muted-foreground font-sans">
//                             {isAr ? "سجّل قراءتين على الأقل لرسم V مقابل I" : "Record 2+ readings to plot V vs I"}
//                           </td>
//                         </tr>
//                       ) : (
//                         exp4Analysis.points.map((pt, idx) => (
//                           <tr key={idx} className="hover:bg-secondary/30">
//                             <td className="py-1.5 px-2 font-bold text-emerald-600 dark:text-sky-400">
//                               {pt.v.toFixed(2)}
//                             </td>
//                             <td className="py-1.5 px-2">{pt.iMa.toFixed(1)}</td>
//                             <td className="py-1.5 px-2 text-sky-600 dark:text-sky-400">
//                               {pt.iAmp.toFixed(4)}
//                             </td>
//                             <td className="py-1.5 px-1">
//                               <button
//                                 type="button"
//                                 onClick={() => setExp4Rows((p) => p.filter((_, i) => i !== idx))}
//                                 className="text-muted-foreground hover:text-rose-500 cursor-pointer"
//                               >
//                                 <Trash2 className="w-3.5 h-3.5" />
//                               </button>
//                             </td>
//                           </tr>
//                         ))
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//
//                 {exp4Analysis.resistanceOhm !== null && (
//                   <div className="rounded-xl bg-emerald-500/10 border border-blue-500/25 p-3.5 space-y-1 text-xs">
//                     <div className="font-bold text-emerald-700 dark:text-sky-300 flex items-center gap-1.5">
//                       <CheckCircle2 className="w-4 h-4" />
//                       {isAr ? "قيمة المقاومة من ميل الخط (Slope = R):" : "Resistance from Slope (Slope = R):"}
//                     </div>
//                     <div dir="ltr" className="font-mono text-base font-extrabold text-foreground pt-0.5">
//                       R = ΔV / ΔI = {exp4Analysis.resistanceOhm.toFixed(2)} Ω
//                     </div>
//                     <div className="text-[11px] text-muted-foreground">
//                       R² = {exp4Analysis.fit?.rSquared.toFixed(4)} —{" "}
//                       {isAr ? "خط مستقيم من الأصل ✓ تحقق قانون أوم!" : "Straight line through origin ✓ Ohm's Law verified!"}
//                     </div>
//                   </div>
//                 )}
//               </div>
//
//               <div className="lg:col-span-7">
//                 <PhysicsGraphPlotter
//                   title="Graph: Voltage V (Volt) vs Current I (×10⁻³ A / mA)"
//                   xLabel="I"
//                   xUnitNote="mA = ×10⁻³ A"
//                   yLabel="V (Volt)"
//                   xDisplayScale={1e-3}
//                   points={exp4Analysis.points}
//                   fit={exp4Analysis.fit}
//                   slopeBadge={
//                     exp4Analysis.resistanceOhm
//                       ? `Slope = R = ${exp4Analysis.resistanceOhm.toFixed(2)} Ω`
//                       : undefined
//                   }
//                 />
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//
//       {/* ==================== BONUS: OFFICIAL PHET COLORADO DIRECT LAUNCH CARD ==================== */}
//       <div className="glass-card rounded-2xl border border-sky-500/25 bg-sky-500/[0.04] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
//         <div className="flex items-center gap-2.5 min-w-0">
//           <span className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
//             <ExternalLink className="w-4 h-4" />
//           </span>
//           <div className="min-w-0">
//             <div className="text-xs sm:text-sm font-bold text-foreground">
//               {isAr
//                 ? `محاكي خارجي إضافي جاهز: ${experiment.phetSim.titleAr}`
//                 : `Bonus External Simulator: ${experiment.phetSim.titleEn}`}
//             </div>
//             <div className="text-[11px] text-muted-foreground">
//               {isAr
//                 ? `${experiment.phetSim.noteAr} (يُفتح مباشرة بملء الشاشة في نافذة مستقلة)`
//                 : `${experiment.phetSim.noteEn} (opens fullscreen in a new tab)`}
//             </div>
//           </div>
//         </div>
//         <a
//           href={phetUrl}
//           target="_blank"
//           rel="noopener noreferrer"
//           onClick={() => playClickSfx()}
//           className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-sm transition-colors shrink-0"
//         >
//           <ExternalLink className="w-3.5 h-3.5" />
//           {isAr ? "افتح محاكي PhET الآن" : "Launch PhET Sim"}
//         </a>
//       </div>
//     </div>
//   );
// }
//