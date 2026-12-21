// import { useState, useMemo, useCallback, useEffect } from "react";
// import {
//   Trophy,
//   Award,
//   CheckCircle2,
//   XCircle,
//   RotateCcw,
//   Shuffle,
//   ChevronLeft,
//   Eye,
//   ListChecks,
//   Sparkles,
//   FileCheck2,
//   Calculator,
//   LineChart,
//   Puzzle,
//   Link2,
//   Bot,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { toast } from "sonner";
// import { playClickSfx } from "@/hooks/use-sfx";
// import {
//   PHYSICS_EXPERIMENTS,
//   PHYSICS_LAB_QUIZ,
//   type PhysicsExperimentId,
// } from "@/data/physics-lab-data";
// import { buildExamScenario, isCloseEnough } from "@/lib/physics-exam-scenarios";
// import type { CircuitCompType, CircuitValidationResult } from "@/lib/physics-circuit-validator";
// import { PhysicsCircuitBuilder } from "./PhysicsCircuitBuilder";
// import { InteractiveExamGraphCanvas } from "./InteractiveExamGraphCanvas";
// import { AnimatedPhysicsSolution } from "./AnimatedPhysicsSolution";
//
// export interface PhysicsExamAiSnapshot {
//   expId: PhysicsExperimentId;
//   expNumber: number;
//   titleAr: string;
//   contextText: string;
// }
//
// interface PhysicsComprehensiveExamProps {
//   isAr: boolean;
//   activeModelId?: string;
//   onSelectModel?: (expId: PhysicsExperimentId) => void;
//   onScoresChange?: (totalScoreOutOf40: number, completedModelsCount: number) => void;
//   onAiContextChange?: (snap: PhysicsExamAiSnapshot) => void;
//   onAskAi?: (prompt?: string) => void;
// }
//
// interface ModelAttemptState {
//   // Part 1 (2 Marks): Scattered symbols (1) + Circuit assembly (1)
//   symbolAns: Record<string, string>;
//   builderMode: "wire" | "draw";
//   sketchStrokeCount: number;
//   sketchSelfVerified: boolean;
//   circuitScorePct: number;
//   circuitValid: boolean;
//   // Part 2 (1 Mark): Direct Law calculation
//   directLawVal: string;
//   directLawUnit: number | null;
//   // Part 3 (7 Marks): Table + Graph Plot + Slope & Unit + Final Result & Unit
//   tableAns1: Record<number, string>;
//   tableAns2: Record<number, string>;
//   axesChoice: number | null;
//   graphPlotRatio: number;
//   slopeAns: string;
//   slopeUnitChoice: number | null;
//   finalAns: string;
//   secondaryAns: string;
//   unitChoice: number | null;
//   submitted: boolean;
//   resetToken: number;
// }
//
// const COMP_SCORES_STORAGE_KEY = "cic_physics_comp_exam_scores_v2";
//
// function createInitialAttempt(): ModelAttemptState {
//   return {
//     symbolAns: {},
//     builderMode: "wire",
//     sketchStrokeCount: 0,
//     sketchSelfVerified: false,
//     circuitScorePct: 0,
//     circuitValid: false,
//     directLawVal: "",
//     directLawUnit: null,
//     tableAns1: {},
//     tableAns2: {},
//     axesChoice: null,
//     graphPlotRatio: 0,
//     slopeAns: "",
//     slopeUnitChoice: null,
//     finalAns: "",
//     secondaryAns: "",
//     unitChoice: null,
//     submitted: false,
//     resetToken: 0,
//   };
// }
//
// function loadSavedModelScores(): Partial<Record<PhysicsExperimentId, number>> {
//   try {
//     const raw = localStorage.getItem(COMP_SCORES_STORAGE_KEY);
//     if (!raw) return {};
//     const parsed = JSON.parse(raw);
//     return parsed && typeof parsed === "object" ? parsed : {};
//   } catch {
//     return {};
//   }
// }
//
// function saveModelScores(scores: Partial<Record<PhysicsExperimentId, number>>) {
//   try {
//     localStorage.setItem(COMP_SCORES_STORAGE_KEY, JSON.stringify(scores));
//   } catch {}
// }
//
// /** Standalone crisp SVG electrical symbol badge for Part 1A (Identify Scattered Symbols) */
// function ScatteredSymbolSvg({ type }: { type: CircuitCompType }) {
//   return (
//     <svg viewBox="-65 -30 130 60" className="w-full h-14 bg-[#0d1117] rounded-lg border border-slate-700/80">
//       {type === "dc_source" && (
//         <g>
//           <line x1={-48} y1={0} x2={-10} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <line x1={-10} y1={-17} x2={-10} y2={17} stroke="#fbbf24" strokeWidth={3} />
//           <line x1={8} y1={-10} x2={8} y2={10} stroke="#fbbf24" strokeWidth={5} />
//           <line x1={8} y1={0} x2={48} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <text x={-21} y={-11} fill="#fbbf24" fontSize={11} fontWeight="bold" fontFamily="monospace">+</text>
//           <text x={15} y={-11} fill="#fbbf24" fontSize={11} fontWeight="bold" fontFamily="monospace">−</text>
//         </g>
//       )}
//       {type === "voltmeter" && (
//         <g>
//           <line x1={-48} y1={0} x2={-20} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <line x1={20} y1={0} x2={48} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <circle cx={0} cy={0} r={20} fill="#0f172a" stroke="#10b981" strokeWidth={2.6} />
//           <text x={0} y={5} textAnchor="middle" fill="#34d399" fontSize={15} fontWeight="bold" fontFamily="monospace">V</text>
//         </g>
//       )}
//       {type === "ammeter" && (
//         <g>
//           <line x1={-48} y1={0} x2={-20} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <line x1={20} y1={0} x2={48} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <circle cx={0} cy={0} r={20} fill="#0f172a" stroke="#f59e0b" strokeWidth={2.6} />
//           <text x={0} y={5} textAnchor="middle" fill="#fbbf24" fontSize={15} fontWeight="bold" fontFamily="monospace">A</text>
//         </g>
//       )}
//       {type === "galvanometer" && (
//         <g>
//           <line x1={-48} y1={0} x2={-20} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <line x1={20} y1={0} x2={48} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <circle cx={0} cy={0} r={20} fill="#0f172a" stroke="#a855f7" strokeWidth={2.6} />
//           <text x={0} y={5} textAnchor="middle" fill="#d8b4fe" fontSize={15} fontWeight="bold" fontFamily="monospace">G</text>
//         </g>
//       )}
//       {type === "resistance_box" && (
//         <g>
//           <line x1={-48} y1={0} x2={-28} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <polyline points="-28,0 -22,-10 -13,10 -4,-10 5,10 14,-10 23,10 28,0" fill="none" stroke="#38bdf8" strokeWidth={2.4} />
//           <line x1={-16} y1={15} x2={18} y2={-15} stroke="#38bdf8" strokeWidth={1.8} />
//           <polygon points="21,-18 12,-14 17,-8" fill="#38bdf8" />
//           <line x1={28} y1={0} x2={48} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//         </g>
//       )}
//       {type === "resistor" && (
//         <g>
//           <line x1={-48} y1={0} x2={-28} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//           <polyline points="-28,0 -22,-10 -13,10 -4,-10 5,10 14,-10 23,10 28,0" fill="none" stroke="#f472b6" strokeWidth={2.4} />
//           <line x1={28} y1={0} x2={48} y2={0} stroke="#94a3b8" strokeWidth={2.5} />
//         </g>
//       )}
//       {type === "rheostat" && (
//         <g>
//           <line x1={-52} y1={-4} x2={-32} y2={-4} stroke="#94a3b8" strokeWidth={2.3} />
//           <polyline points="-32,-4 -26,-13 -16,5 -6,-13 4,5 14,-13 24,5 32,-4" fill="none" stroke="#06b6d4" strokeWidth={2.4} />
//           <line x1={32} y1={-4} x2={52} y2={-4} stroke="#94a3b8" strokeWidth={2.3} />
//           <line x1={0} y1={22} x2={0} y2={6} stroke="#22d3ee" strokeWidth={2.4} />
//           <polygon points="0,3 -5,11 5,11" fill="#22d3ee" />
//         </g>
//       )}
//       {type === "rv_dotted" && (
//         <g>
//           <line x1={-48} y1={0} x2={-26} y2={0} stroke="#c084fc" strokeWidth={2} strokeDasharray="4,3" />
//           <polyline points="-26,0 -20,-9 -12,9 -4,-9 4,9 12,-9 20,9 26,0" fill="none" stroke="#c084fc" strokeWidth={2.2} strokeDasharray="4,2" />
//           <line x1={26} y1={0} x2={48} y2={0} stroke="#c084fc" strokeWidth={2} strokeDasharray="4,3" />
//         </g>
//       )}
//       {type === "meter_wire" && (
//         <g>
//           <rect x={-54} y={-4} width={108} height={10} rx={2} fill="#1e293b" stroke="#64748b" strokeWidth={1.5} />
//           <line x1={-54} y1={1} x2={54} y2={1} stroke="#e2e8f0" strokeWidth={2.5} />
//           <line x1={0} y1={-20} x2={0} y2={-4} stroke="#a855f7" strokeWidth={2.3} />
//           <polygon points="0,0 -4,-8 4,-8" fill="#a855f7" />
//           <text x={0} y={20} textAnchor="middle" fill="#cbd5e1" fontSize={9} fontFamily="monospace">0 — 100 cm</text>
//         </g>
//       )}
//     </svg>
//   );
// }
//
// function resolvePhysicsExpId(idOrNum?: string): PhysicsExperimentId {
//   if (!idOrNum) return "voltmeter-rv";
//   const norm = idOrNum.trim().toLowerCase();
//   const found = PHYSICS_EXPERIMENTS.find(
//     (e) => e.id.toLowerCase() === norm || String(e.number) === norm || `model-${e.number}` === norm
//   );
//   return found ? found.id : "voltmeter-rv";
// }
//
// export function PhysicsComprehensiveExam({
//   isAr,
//   activeModelId,
//   onSelectModel,
//   onScoresChange,
//   onAiContextChange,
//   onAskAi,
// }: PhysicsComprehensiveExamProps) {
//   const [subTab, setSubTab] = useState<"models" | "mcq">("models");
//   const [activeExpId, setActiveExpId] = useState<PhysicsExperimentId>(() =>
//     resolvePhysicsExpId(activeModelId)
//   );
//   const [seedOffset, setSeedOffset] = useState<number>(0);
//
//   useEffect(() => {
//     if (!activeModelId) return;
//     setActiveExpId(resolvePhysicsExpId(activeModelId));
//     setSubTab("models");
//   }, [activeModelId]);
//
//   const selectExpModel = (expId: PhysicsExperimentId) => {
//     setActiveExpId(expId);
//     onSelectModel?.(expId);
//   };
//   const [savedScores, setSavedScores] = useState<Partial<Record<PhysicsExperimentId, number>>>(() =>
//     loadSavedModelScores()
//   );
//
//   const [attempts, setAttempts] = useState<Record<PhysicsExperimentId, ModelAttemptState>>({
//     "voltmeter-rv": createInitialAttempt(),
//     "meter-bridge": createInitialAttempt(),
//     "galvanometer-sensitivity": createInitialAttempt(),
//     "ohms-law": createInitialAttempt(),
//   });
//
//   // Secondary 20-question rapid review state
//   const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
//   const [quizSubmitted, setQuizSubmitted] = useState(false);
//
//   const activeExpIndex = PHYSICS_EXPERIMENTS.findIndex((e) => e.id === activeExpId);
//   const activeExp = PHYSICS_EXPERIMENTS[activeExpIndex] || PHYSICS_EXPERIMENTS[0];
//   const nextExp =
//     activeExpIndex >= 0 && activeExpIndex < PHYSICS_EXPERIMENTS.length - 1
//       ? PHYSICS_EXPERIMENTS[activeExpIndex + 1]
//       : null;
//
//   const scenario = useMemo(
//     () => buildExamScenario(activeExpId, seedOffset + activeExpIndex),
//     [activeExpId, seedOffset, activeExpIndex]
//   );
//
//   const attempt = attempts[activeExpId];
//
//   // Report live active Physics Exam model context to AI Tutor!
//   useEffect(() => {
//     if (!onAiContextChange) return;
//     const rowsText = scenario.tableRows
//       .map(
//         (r, i) =>
//           `  Row ${i + 1}: Given=[${r.given.join(", ")}] | Expected=${r.expected}${r.expected2 !== undefined ? `, Expected2=${r.expected2}` : ""} | StudentTyped="${attempt.tableAns1[i] || ""}"`
//       )
//       .join("\n");
//     const contextText = `=== اختبار عملي فيزياء نشط (اختبر نفسك — BS 121) ===
// النموذج الحالي (${activeExp.number}): ${activeExp.titleAr} (${activeExp.titleEn})
// الرابط المباشر: /learn/physics-lab/exams/${activeExpId}
// التوزيع: س1 (درجتان: مكوّنات متفرّقة + توصيل الدائرة) + س2 (درجة: قانون مباشر) + س3 (7 درجات: جدول + رسم بياني + ميل + نواتج)
// حالة التسليم: ${attempt.submitted ? "تم التسليم" : "قيد الحل (ساعد الطالب بالتوضيح والتلميح)"}
//
// [السؤال 1 — المكوّنات المتفرّقة]: ${scenario.scatteredSymbols.map((s) => s.correctOption).join(" ، ")}
// [السؤال 2 — القانون المباشر]: ${scenario.directLaw.promptAr}
//   - القانون: ${scenario.directLaw.formulaHint}
//   - الناتج الصحيح: ${scenario.directLaw.expectedValue} ${scenario.directLaw.unitChoices[scenario.directLaw.correctUnitIdx]}
//   - إجابة الطالب الحالية: "${attempt.directLawVal || "(فارغ)"}"
//
// [السؤال 3 — جدول القراءات والنواتج]:
//   الأعمدة: ${scenario.tableHeaders.join(" | ")}
// ${rowsText}
//   - هل يوجد رسم بياني؟ ${scenario.hasGraph ? "نعم" : "لا يوجد رسم بياني (حساب X_av فقط)"}
//   ${scenario.expectedSlope !== undefined && scenario.slopeUnitChoices ? `- الميل الصحيح (Slope): ${scenario.expectedSlope} ${scenario.slopeUnitChoices[scenario.correctSlopeUnitIdx ?? 0]} (الطالب كتب: "${attempt.slopeAns || ""}")` : ""}
//   - الناتج النهائي الصحيح: ${scenario.expectedFinal} ${scenario.unitChoices[scenario.correctUnitIdx]}${scenario.altFinalValue !== undefined ? ` (أو ${scenario.altFinalValue} ${scenario.unitChoices[scenario.altFinalUnitIdx ?? 1]})` : ""} (الطالب كتب: "${attempt.finalAns || ""}")
//   ${scenario.expectedSecondary !== undefined ? `- الناتج الثانوي الصحيح (E): ${scenario.expectedSecondary} V (الطالب كتب: "${attempt.secondaryAns || ""}")` : ""}
//   - ملخص الحل النموذجي: ${scenario.modelSummaryAr}`;
//
//     onAiContextChange({
//       expId: activeExpId,
//       expNumber: activeExp.number,
//       titleAr: `اختبر نفسك — نموذج ${activeExp.number}: ${activeExp.shortTitleAr}`,
//       contextText,
//     });
//   }, [activeExp, activeExpId, scenario, attempt, onAiContextChange]);
//
//   const handleCopyPhysicsSubLink = () => {
//     playClickSfx();
//     const origin = typeof window !== "undefined" ? window.location.origin : "https://cic-cloud.com";
//     navigator.clipboard?.writeText(`${origin}/learn/physics-lab/exams/${activeExpId}`).catch(() => {});
//     toast.success(`تم نسخ رابط النموذج المباشر: /learn/physics-lab/exams/${activeExpId}`);
//   };
//
//   const updateAttempt = useCallback(
//     (expId: PhysicsExperimentId, patch: Partial<ModelAttemptState>) => {
//       setAttempts((prev) => ({
//         ...prev,
//         [expId]: { ...prev[expId], ...patch },
//       }));
//     },
//     []
//   );
//
//   const handleValidationChange = useCallback(
//     (res: CircuitValidationResult) => {
//       setAttempts((prev) => {
//         const cur = prev[activeExpId];
//         if (cur.circuitScorePct === res.score && cur.circuitValid === res.valid) return prev;
//         return {
//           ...prev,
//           [activeExpId]: { ...cur, circuitScorePct: res.score, circuitValid: res.valid },
//         };
//       });
//     },
//     [activeExpId]
//   );
//
//   const handleSketchStrokeCountChange = useCallback(
//     (count: number) => {
//       setAttempts((prev) => {
//         const cur = prev[activeExpId];
//         if (cur.sketchStrokeCount === count) return prev;
//         return {
//           ...prev,
//           [activeExpId]: { ...cur, sketchStrokeCount: count },
//         };
//       });
//     },
//     [activeExpId]
//   );
//
//   const handleModeTabChange = useCallback(
//     (tab: "wire" | "draw") => {
//       setAttempts((prev) => {
//         const cur = prev[activeExpId];
//         if (cur.builderMode === tab) return prev;
//         return {
//           ...prev,
//           [activeExpId]: { ...cur, builderMode: tab },
//         };
//       });
//     },
//     [activeExpId]
//   );
//
//   const handlePlotProgressChange = useCallback(
//     (ratio: number) => {
//       setAttempts((prev) => {
//         const cur = prev[activeExpId];
//         if (Math.abs(cur.graphPlotRatio - ratio) < 0.01) return prev;
//         return {
//           ...prev,
//           [activeExpId]: { ...cur, graphPlotRatio: ratio },
//         };
//       });
//     },
//     [activeExpId]
//   );
//
//   // Check if final answer matches either primary unit (e.g. kΩ) OR alternate unit (e.g. Ω)
//   const isFinalResultRight = useCallback(
//     (val: string, pickedUnit: number | null) => {
//       if (scenario.altFinalValue !== undefined && pickedUnit === scenario.altFinalUnitIdx) {
//         return isCloseEnough(val, scenario.altFinalValue, 0.08);
//       }
//       if (isCloseEnough(val, scenario.expectedFinal, 0.08)) return true;
//       // Also accept alternate numeric value if student didn't switch unit yet (separate unit check handles unit mark)
//       if (scenario.altFinalValue !== undefined && isCloseEnough(val, scenario.altFinalValue, 0.08)) return true;
//       return false;
//     },
//     [scenario]
//   );
//
//   const isFinalUnitRight = useCallback(
//     (val: string, pickedUnit: number | null) => {
//       if (pickedUnit === null) return false;
//       if (scenario.altFinalValue !== undefined && scenario.altFinalUnitIdx !== undefined) {
//         if (pickedUnit === scenario.correctUnitIdx) {
//           return !val || isCloseEnough(val, scenario.expectedFinal, 0.25) || !isCloseEnough(val, scenario.altFinalValue, 0.15);
//         }
//         if (pickedUnit === scenario.altFinalUnitIdx) {
//           return isCloseEnough(val, scenario.altFinalValue, 0.15);
//         }
//         return false;
//       }
//       return pickedUnit === scenario.correctUnitIdx;
//     },
//     [scenario]
//   );
//
//   // Exact 2 + 1 + 7 = 10 marks grading!
//   const grade = useMemo(() => {
//     // Part 1 (2 Marks): 1 pt scattered symbols (0.25 each) + 1 pt circuit build/draw
//     let symRight = 0;
//     for (const sym of scenario.scatteredSymbols) {
//       if (attempt.symbolAns[sym.id] === sym.correctOption) symRight++;
//     }
//     const symPts = (symRight / Math.max(1, scenario.scatteredSymbols.length)) * 1.0;
//     const wirePts = (attempt.circuitScorePct / 100) * 1.0;
//     const sketchPts =
//       attempt.sketchStrokeCount >= 2 && attempt.sketchSelfVerified
//         ? 1.0
//         : attempt.sketchStrokeCount >= 2
//           ? 0.5
//           : 0;
//     const buildPts = Math.max(wirePts, attempt.builderMode === "draw" ? sketchPts : wirePts);
//     const part1 = Number(Math.min(2, symPts + buildPts).toFixed(1));
//
//     // Part 2 (1 Mark): Direct Law numeric (0.7) + unit (0.3)
//     const dlValOk = isCloseEnough(attempt.directLawVal, scenario.directLaw.expectedValue, 0.05);
//     const dlUnitOk = attempt.directLawUnit === scenario.directLaw.correctUnitIdx;
//     const part2 = Number(((dlValOk ? 0.7 : 0) + (dlUnitOk ? 0.3 : 0)).toFixed(1));
//
//     // Part 3 (7 Marks):
//     let totalCells = 0;
//     let rightCells = 0;
//     scenario.tableRows.forEach((r, idx) => {
//       totalCells++;
//       if (isCloseEnough(attempt.tableAns1[idx] || "", r.expected, 0.05)) rightCells++;
//       if (r.expected2 !== undefined) {
//         totalCells++;
//         if (isCloseEnough(attempt.tableAns2[idx] || "", r.expected2, 0.05)) rightCells++;
//       }
//     });
//     const tableRatio = totalCells > 0 ? rightCells / totalCells : 0;
//
//     let part3 = 0;
//     if (scenario.hasGraph) {
//       // Table (2.0) + Axes (0.5) + Graph Plot (1.0) + Slope (1.0) + Slope Unit (0.5) + Final (1.5) + Unit (0.5) = 7.0
//       part3 += tableRatio * 2.0;
//       if (attempt.axesChoice === scenario.correctAxesIdx) part3 += 0.5;
//       part3 += attempt.graphPlotRatio * 1.0;
//       if (scenario.expectedSlope !== undefined && isCloseEnough(attempt.slopeAns, scenario.expectedSlope, 0.08)) {
//         part3 += 1.0;
//       }
//       if (scenario.correctSlopeUnitIdx !== undefined && attempt.slopeUnitChoice === scenario.correctSlopeUnitIdx) {
//         part3 += 0.5;
//       }
//       if (scenario.expectedSecondary !== undefined) {
//         if (isFinalResultRight(attempt.finalAns, attempt.unitChoice)) part3 += 1.0;
//         if (isCloseEnough(attempt.secondaryAns, scenario.expectedSecondary, 0.08)) part3 += 0.5;
//       } else if (isFinalResultRight(attempt.finalAns, attempt.unitChoice)) {
//         part3 += 1.5;
//       }
//       if (isFinalUnitRight(attempt.finalAns, attempt.unitChoice)) part3 += 0.5;
//     } else {
//       // Meter Bridge (No Graph): Table L2 & X (3.5) + No-Graph choice (1.5) + X_av (1.5) + Unit (0.5) = 7.0
//       part3 += tableRatio * 3.5;
//       if (attempt.axesChoice === scenario.correctAxesIdx) part3 += 1.5;
//       if (isFinalResultRight(attempt.finalAns, attempt.unitChoice)) part3 += 1.5;
//       if (isFinalUnitRight(attempt.finalAns, attempt.unitChoice)) part3 += 0.5;
//     }
//
//     part3 = Number(Math.min(7, part3).toFixed(1));
//     const total = Number(Math.min(10, part1 + part2 + part3).toFixed(1));
//     return { part1, part2, part3, total };
//   }, [attempt, scenario, isFinalResultRight, isFinalUnitRight]);
//
//   const persistScore = (expId: PhysicsExperimentId, score: number) => {
//     setSavedScores((prev) => {
//       const next = { ...prev, [expId]: score };
//       saveModelScores(next);
//       const completed = Object.keys(next).length;
//       const sum = Number(
//         Object.values(next)
//           .reduce((a, b) => a + (b || 0), 0)
//           .toFixed(1)
//       );
//       onScoresChange?.(sum, completed);
//       return next;
//     });
//   };
//
//   const handleSubmitModel = () => {
//     playClickSfx();
//     updateAttempt(activeExpId, { submitted: true });
//     persistScore(activeExpId, grade.total);
//     toast.success(
//       grade.total >= 8.5
//         ? `عاش يا بطل! جبت ${grade.total} / 10 في نموذج (${activeExp.number}) — شوف الشرح المتحرك بالأسفل 🏆`
//         : `تم تصحيح النموذج (${grade.total} / 10) — راجع الشرح التفاعلي المتحرك للحل النموذجي بالأسفل!`
//     );
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };
//
//   const handleRevealModelAnswers = () => {
//     playClickSfx();
//     const symMap: Record<string, string> = {};
//     for (const s of scenario.scatteredSymbols) symMap[s.id] = s.correctOption;
//     const t1: Record<number, string> = {};
//     const t2: Record<number, string> = {};
//     scenario.tableRows.forEach((r, idx) => {
//       t1[idx] = String(r.expected);
//       if (r.expected2 !== undefined) t2[idx] = String(r.expected2);
//     });
//     updateAttempt(activeExpId, {
//       symbolAns: symMap,
//       directLawVal: String(scenario.directLaw.expectedValue),
//       directLawUnit: scenario.directLaw.correctUnitIdx,
//       tableAns1: t1,
//       tableAns2: t2,
//       axesChoice: scenario.correctAxesIdx,
//       slopeAns: scenario.expectedSlope !== undefined ? String(scenario.expectedSlope) : "",
//       slopeUnitChoice: scenario.correctSlopeUnitIdx ?? null,
//       finalAns: String(scenario.expectedFinal),
//       secondaryAns: scenario.expectedSecondary !== undefined ? String(scenario.expectedSecondary) : "",
//       unitChoice: scenario.correctUnitIdx,
//       submitted: true,
//     });
//     toast.info(
//       isAr
//         ? "تم فتح الإجابة النموذجية والشرح التفاعلي المتحرك لكل خطوة (ويمكنك عرض توصيلة الدائرة الآن)!"
//         : "Model answers and animated step-by-step walkthrough unlocked!"
//     );
//   };
//
//   const handleResetCurrentModel = (newNumbers = false) => {
//     playClickSfx();
//     if (newNumbers) setSeedOffset((s) => s + 1);
//     setAttempts((prev) => ({
//       ...prev,
//       [activeExpId]: {
//         ...createInitialAttempt(),
//         resetToken: prev[activeExpId].resetToken + 1,
//       },
//     }));
//   };
//
//   const handleRegenerateAllModels = () => {
//     playClickSfx();
//     setSeedOffset((s) => s + 1);
//     setAttempts((prev) => ({
//       "voltmeter-rv": { ...createInitialAttempt(), resetToken: prev["voltmeter-rv"].resetToken + 1 },
//       "meter-bridge": { ...createInitialAttempt(), resetToken: prev["meter-bridge"].resetToken + 1 },
//       "galvanometer-sensitivity": {
//         ...createInitialAttempt(),
//         resetToken: prev["galvanometer-sensitivity"].resetToken + 1,
//       },
//       "ohms-law": { ...createInitialAttempt(), resetToken: prev["ohms-law"].resetToken + 1 },
//     }));
//     setSavedScores({});
//     saveModelScores({});
//     onScoresChange?.(0, 0);
//     toast.success(
//       isAr
//         ? "تم توليد 4 نماذج جديدة بأرقام مختلفة — ابدأ الاختبار الآن!"
//         : "Generated 4 fresh practical exam models with new lab numbers!"
//     );
//   };
//
//   const completedModelsCount = PHYSICS_EXPERIMENTS.filter(
//     (e) => savedScores[e.id] !== undefined
//   ).length;
//   const totalExamScore = Number(
//     PHYSICS_EXPERIMENTS.reduce((acc, e) => acc + (savedScores[e.id] ?? 0), 0).toFixed(1)
//   );
//   const totalPct = Math.round((totalExamScore / 40) * 100);
//
//   const mcqScore = useMemo(() => {
//     let correct = 0;
//     for (const q of PHYSICS_LAB_QUIZ) {
//       if (quizAnswers[q.id] === q.correctIndex) correct++;
//     }
//     return correct;
//   }, [quizAnswers]);
//
//   return (
//     <div className="space-y-5">
//       {/* Top Self-Test Hub Header */}
//       <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/35 bg-gradient-to-l from-slate-500/[0.06] via-background to-blue-600/[0.05] space-y-4">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div className="space-y-1">
//             <div className="flex flex-wrap items-center gap-2">
//               <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
//                 <Trophy className="w-3.5 h-3.5" />
//                 {isAr ? "اختبر نفسك — نماذج عملي الفيزياء الشاملة (BS 121)" : "Test Yourself — Comprehensive Physics Practical Models"}
//               </div>
//               <span
//                 dir="ltr"
//                 className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/80 border border-border/70 text-[10px] font-mono text-muted-foreground"
//               >
//                 <Link2 className="w-3 h-3 text-blue-600 dark:text-blue-400" />
//                 /learn/physics-lab/exams/{activeExpId}
//               </span>
//             </div>
//             <h2 className="text-xl font-display font-extrabold text-foreground">
//               {isAr
//                 ? "اختبر نفسك: 4 نماذج عملي كاملة (2 + 1 + 7 = 10 درجات لكل نموذج)"
//                 : "Test Yourself: 4 Complete Practical Exam Models (2 + 1 + 7 = 10 Marks Each)"}
//             </h2>
//             <p className="text-xs sm:text-sm text-muted-foreground">
//               {isAr
//                 ? "كل نموذج مقسّم لـ 3 أجزاء متكاملة: (1) تسمية المكوّنات المتفرّقة وتجميع الدائرة (درجتان) + (2) مسألة قانون مباشر (درجة) + (3) التجربة الأساسية بالجدول وورق الرسم البياني التفاعلي والميل ووحدته والنواتج (7 درجات) — مع شرح تفاعلي متحرك بعد التسليم!"
//                 : "Every model has 3 complete parts: (1) Identify scattered symbols & wire circuit (2 pts) + (2) Direct physical law problem (1 pt) + (3) Table, interactive millimeter graph plotting, Slope & units, and final results (7 pts) — with an animated walkthrough after submit!"}
//             </p>
//           </div>
//
//           <div className="inline-flex rounded-xl bg-secondary/80 p-1 border border-border/60 gap-1">
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setSubTab("models");
//               }}
//               className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//                 subTab === "models"
//                   ? "bg-amber-500 text-white shadow-sm"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               <FileCheck2 className="w-4 h-4" />
//               {isAr ? "اختبر نفسك (4 نماذج × 10)" : "4 Practical Models (/40)"}
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setSubTab("mcq");
//               }}
//               className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//                 subTab === "mcq"
//                   ? "bg-blue-600 text-white shadow-sm"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               <ListChecks className="w-4 h-4" />
//               {isAr ? "مراجعة سريعة (20 سؤال)" : "Quick Review (20 MCQs)"}
//             </button>
//           </div>
//         </div>
//
//         {/* 40-Mark Scoreboard + 4 Model Cards */}
//         {subTab === "models" && (
//           <>
//             <div className="rounded-xl bg-background/80 border border-border/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
//               <div className="flex items-center gap-3">
//                 <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex flex-col items-center justify-center shadow-sm shrink-0">
//                   <span className="text-sm font-extrabold leading-none" dir="ltr">
//                     {totalExamScore}
//                   </span>
//                   <span className="text-[10px] opacity-90 font-mono" dir="ltr">
//                     / 40
//                   </span>
//                 </div>
//                 <div className="space-y-1">
//                   <div className="text-xs sm:text-sm font-bold text-foreground">
//                     {isAr
//                       ? `مجموعك في النماذج: ${totalExamScore} / 40 (${totalPct}%) • أنجزت ${completedModelsCount} من 4 نماذج`
//                       : `Total Score: ${totalExamScore} / 40 (${totalPct}%) • ${completedModelsCount}/4 Models Completed`}
//                   </div>
//                   <div className="w-56 sm:w-72 h-2 rounded-full bg-secondary overflow-hidden">
//                     <div
//                       className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-600 transition-all duration-500"
//                       style={{ width: `${totalPct}%` }}
//                     />
//                   </div>
//                 </div>
//               </div>
//
//               <div className="flex flex-wrap items-center gap-2">
//                 {onAskAi && (
//                   <Button
//                     type="button"
//                     size="sm"
//                     onClick={() => {
//                       playClickSfx();
//                       onAskAi(
//                         `اشرحلي خطوات حل نموذج (${activeExp.number}: ${activeExp.shortTitleAr}) — الدائرة والجدول والرسم البياني والميل والوحدات ببساطة.`
//                       );
//                     }}
//                     className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white"
//                   >
//                     <Bot className="w-3.5 h-3.5" />
//                     {isAr ? "اسأل الـ AI عن النموذج ده" : "Ask AI About Model"}
//                   </Button>
//                 )}
//                 <Button size="sm" variant="outline" onClick={handleCopyPhysicsSubLink} className="gap-1.5 text-xs">
//                   <Link2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
//                   {isAr ? "نسخ رابط النموذج" : "Copy Link"}
//                 </Button>
//                 <Button size="sm" variant="outline" onClick={handleRegenerateAllModels} className="gap-1.5 text-xs">
//                   <Shuffle className="w-3.5 h-3.5 text-amber-500" />
//                   {isAr ? "أرقام جديدة" : "Fresh Numbers"}
//                 </Button>
//               </div>
//             </div>
//
//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
//               {PHYSICS_EXPERIMENTS.map((exp, idx) => {
//                 const isSelected = exp.id === activeExpId;
//                 const modelScore = savedScores[exp.id];
//                 const isDone = modelScore !== undefined;
//                 return (
//                   <button
//                     key={exp.id}
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       selectExpModel(exp.id);
//                     }}
//                     className={`p-3 rounded-[4px] border text-start transition-colors cursor-pointer space-y-1.5 ${
//                       isSelected
//                         ? "bg-[#33afe1] text-white border-[#33afe1]"
//                         : isDone
//                           ? "bg-[#f5fbfd] dark:bg-[#1f2e34] border-[#33afe1]/50 text-foreground hover:border-[#33afe1]"
//                           : "bg-secondary/50 border-border text-foreground hover:border-[#33afe1]"
//                     }`}
//                   >
//                     <div className="flex items-center justify-between gap-2">
//                       <span
//                         className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
//                           isSelected
//                             ? "bg-white/20 text-white"
//                             : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
//                         }`}
//                       >
//                         {isAr ? `نموذج ${idx + 1} (2+1+7)` : `Model ${idx + 1} (/10)`}
//                       </span>
//                       {isDone ? (
//                         <span
//                           dir="ltr"
//                           className={`text-[11px] font-mono font-extrabold flex items-center gap-1 ${
//                             isSelected ? "text-white" : "text-emerald-600 dark:text-sky-400"
//                           }`}
//                         >
//                           <CheckCircle2 className="w-3.5 h-3.5" />
//                           {modelScore}/10
//                         </span>
//                       ) : (
//                         <span className={`text-[10px] ${isSelected ? "text-blue-100" : "text-muted-foreground"}`}>
//                           {isAr ? "10 درجات" : "Pending"}
//                         </span>
//                       )}
//                     </div>
//                     <div className="text-xs font-bold leading-snug">
//                       {exp.number}. {isAr ? exp.shortTitleAr : exp.shortTitleEn}
//                     </div>
//                   </button>
//                 );
//               })}
//             </div>
//           </>
//         )}
//       </div>
//
//       {/* ==================== TAB 1: ACTIVE 10-MARK MODEL (2 + 1 + 7) ==================== */}
//       {subTab === "models" && (
//         <div className="space-y-5">
//           {/* Post-Submit Grade Banner + Animated Walkthrough */}
//           {attempt.submitted && (
//             <>
//               <div className="glass-card rounded-2xl p-4 sm:p-5 border border-emerald-500/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
//                 <div className="flex items-center gap-3">
//                   <div className="w-14 h-14 rounded-full border-2 border-emerald-500 bg-background flex flex-col items-center justify-center shrink-0">
//                     <span className="text-base font-extrabold text-emerald-600 dark:text-sky-400" dir="ltr">
//                       {grade.total}
//                     </span>
//                     <span className="text-[10px] text-muted-foreground font-mono" dir="ltr">
//                       / 10
//                     </span>
//                   </div>
//                   <div className="space-y-0.5">
//                     <div className="font-extrabold text-sm sm:text-base text-foreground flex items-center gap-1.5">
//                       <Award className="w-4 h-4 text-amber-500" />
//                       {isAr
//                         ? `نتيجة نموذج (${activeExp.number}): ${activeExp.shortTitleAr}`
//                         : `Model (${activeExp.number}) Score: ${activeExp.shortTitleEn}`}
//                     </div>
//                     <div className="text-xs text-muted-foreground">
//                       {isAr
//                         ? `س1 (المكوّنات والدائرة): ${grade.part1}/2 • س2 (القانون المباشر): ${grade.part2}/1 • س3 (الجدول والرسم والميل والنواتج): ${grade.part3}/7`
//                         : `Q1 (Symbols & Circuit): ${grade.part1}/2 • Q2 (Direct Law): ${grade.part2}/1 • Q3 (Table, Graph & Results): ${grade.part3}/7`}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="flex flex-wrap items-center gap-2">
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     onClick={() => handleResetCurrentModel(true)}
//                     className="gap-1.5 text-xs"
//                   >
//                     <RotateCcw className="w-3.5 h-3.5" />
//                     {isAr ? "إعادة بأرقام جديدة" : "Retry New Numbers"}
//                   </Button>
//                   {nextExp && (
//                     <Button
//                       size="sm"
//                       onClick={() => {
//                         playClickSfx();
//                         selectExpModel(nextExp.id);
//                         window.scrollTo({ top: 0, behavior: "smooth" });
//                       }}
//                       className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white"
//                     >
//                       {isAr ? `النموذج التالي: ${nextExp.shortTitleAr}` : `Next: ${nextExp.shortTitleEn}`}
//                       <ChevronLeft className="w-4 h-4" />
//                     </Button>
//                   )}
//                 </div>
//               </div>
//
//               <AnimatedPhysicsSolution
//                 scenario={scenario}
//                 expNumber={activeExp.number}
//                 expTitleAr={activeExp.shortTitleAr}
//                 expTitleEn={activeExp.shortTitleEn}
//                 isAr={isAr}
//               />
//             </>
//           )}
//
//           {/* ==================== PART 1 (2 MARKS): SCATTERED SYMBOLS + WIRE CIRCUIT ==================== */}
//           <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-4">
//             <div className="flex flex-wrap items-center justify-between gap-2">
//               <div className="space-y-0.5">
//                 <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
//                   <span className="w-6 h-6 rounded-[3px] bg-[#33afe1]/15 text-[#33afe1] flex items-center justify-center shrink-0">
//                     <Puzzle className="w-4 h-4" />
//                   </span>
//                   {isAr
//                     ? `السؤال الأول (درجتان): تعرّف على المكوّنات المتفرّقة وجمّع دائرة «${activeExp.shortTitleAr}»`
//                     : `Question 1 (2 Marks): Identify Scattered Symbols & Assemble "${activeExp.shortTitleEn}" Circuit`}
//                 </h3>
//                 <p className="text-xs text-muted-foreground">
//                   {isAr
//                     ? "أولاً اختر الاسم الصحيح لكل رمز كهربائي متفرّق (درجة)، ثم جمّع المكوّنات ووصّلها بالأسلاك أو ارسم الدائرة بنفسك (درجة)."
//                     : "First name each scattered electrical symbol (1 pt), then assemble & wire the circuit below (1 pt)."}
//                 </p>
//               </div>
//               <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">
//                 {attempt.submitted ? `${grade.part1} / 2` : isAr ? "درجتان" : "2 Marks"}
//               </span>
//             </div>
//
//             {/* Part 1A: 4 Scattered Symbols Grid */}
//             <div className="space-y-2">
//               <div className="text-xs font-bold text-foreground">
//                 {isAr ? "أ) سمّ كل مكوّن كهربائي من الرموز المتفرّقة التالية (درجة واحدة):" : "a) Name each scattered circuit component (1 Mark):"}
//               </div>
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
//                 {scenario.scatteredSymbols.map((sym, idx) => {
//                   const picked = attempt.symbolAns[sym.id] || "";
//                   const ok = attempt.submitted && picked === sym.correctOption;
//                   const bad = attempt.submitted && !ok;
//                   return (
//                     <div
//                       key={sym.id}
//                       className={`rounded-xl p-3 border space-y-2 ${
//                         ok
//                           ? "bg-emerald-500/10 border-emerald-500/40"
//                           : bad
//                             ? "bg-rose-500/10 border-rose-500/40"
//                             : "bg-secondary/40 border-border/70"
//                       }`}
//                     >
//                       <div className="flex items-center justify-between text-[11px] font-bold">
//                         <span>{isAr ? `رمز (${idx + 1})` : `Symbol (${idx + 1})`}</span>
//                         {attempt.submitted &&
//                           (ok ? (
//                             <CheckCircle2 className="w-4 h-4 text-emerald-500" />
//                           ) : (
//                             <XCircle className="w-4 h-4 text-rose-500" />
//                           ))}
//                       </div>
//                       <ScatteredSymbolSvg type={sym.compType} />
//                       <select
//                         disabled={attempt.submitted}
//                         value={picked}
//                         onChange={(e) =>
//                           updateAttempt(activeExpId, {
//                             symbolAns: { ...attempt.symbolAns, [sym.id]: e.target.value },
//                           })
//                         }
//                         className="w-full h-8 px-2 rounded-lg bg-background border border-border text-[11px] font-semibold focus:outline-none focus:border-blue-600"
//                       >
//                         <option value="">{isAr ? "-- اختر اسم المكوّن --" : "-- Select Name --"}</option>
//                         {scenario.scatteredChoices.map((c) => (
//                           <option key={c} value={c}>
//                             {c}
//                           </option>
//                         ))}
//                       </select>
//                       {bad && (
//                         <div className="text-[10px] font-bold text-emerald-700 dark:text-sky-300">
//                           ✓ {sym.correctOption}
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//
//             {/* Part 1B: Assemble & Wire / Sketch the Circuit */}
//             <div className="space-y-2 pt-2 border-t border-border/50">
//               <div className="text-xs font-bold text-foreground">
//                 {isAr
//                   ? "ب) جمّع المكوّنات ووصّلها لتكوين الدائرة الكاملة (أو ارسمها بالقلم) — درجة واحدة:"
//                   : "b) Assemble & wire the scattered components into the complete circuit (1 Mark):"}
//               </div>
//               <PhysicsCircuitBuilder
//                 isAr={isAr}
//                 initialExpId={activeExpId}
//                 embeddedExamMode
//                 allowModelReveal={attempt.submitted}
//                 resetToken={attempt.resetToken}
//                 onValidationChange={handleValidationChange}
//                 onSketchStrokeCountChange={handleSketchStrokeCountChange}
//                 onModeTabChange={handleModeTabChange}
//               />
//             </div>
//           </div>
//
//           {/* ==================== PART 2 (1 MARK): DIRECT PHYSICAL LAW QUESTION ==================== */}
//           <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-3">
//             <div className="flex flex-wrap items-center justify-between gap-2">
//               <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
//                 <span className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
//                   <Calculator className="w-4 h-4" />
//                 </span>
//                 {isAr
//                   ? "السؤال الثاني (درجة واحدة): مسألة تعويض مباشر على قانون من التجارب"
//                   : "Question 2 (1 Mark): Direct Law Calculation"}
//               </h3>
//               <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">
//                 {attempt.submitted ? `${grade.part2} / 1` : isAr ? "درجة واحدة" : "1 Mark"}
//               </span>
//             </div>
//
//             <p className="text-xs sm:text-sm text-foreground/95 leading-relaxed bg-secondary/40 rounded-xl p-3.5 border border-border/60">
//               {isAr ? scenario.directLaw.promptAr : scenario.directLaw.promptEn}
//             </p>
//
//             <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
//               <div className="md:col-span-5 flex items-center gap-2">
//                 <input
//                   type="text"
//                   inputMode="decimal"
//                   disabled={attempt.submitted}
//                   value={attempt.directLawVal}
//                   onChange={(e) => updateAttempt(activeExpId, { directLawVal: e.target.value })}
//                   placeholder={isAr ? "اكتب الناتج الرقمي..." : "Enter numeric result..."}
//                   dir="ltr"
//                   className={`flex-1 h-9 px-3 rounded-lg border text-sm font-mono font-bold ${
//                     attempt.submitted
//                       ? isCloseEnough(attempt.directLawVal, scenario.directLaw.expectedValue, 0.05)
//                         ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                         : "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                       : "bg-background border-border"
//                   }`}
//                 />
//                 {attempt.submitted && (
//                   <span className="text-xs font-mono font-bold text-emerald-600 dark:text-sky-400 shrink-0" dir="ltr">
//                     ✓ {scenario.directLaw.expectedValue}
//                   </span>
//                 )}
//               </div>
//
//               <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
//                 {scenario.directLaw.unitChoices.map((u, idx) => {
//                   const picked = attempt.directLawUnit === idx;
//                   const isRight = idx === scenario.directLaw.correctUnitIdx;
//                   let cls = "border-border/70 bg-background/70 hover:border-blue-600/50";
//                   if (!attempt.submitted && picked) {
//                     cls = "border-blue-600 bg-blue-600/12 text-blue-600 dark:text-blue-400 font-bold";
//                   } else if (attempt.submitted) {
//                     if (isRight) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-bold";
//                     else if (picked) cls = "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300";
//                     else cls = "border-border/40 opacity-60";
//                   }
//                   return (
//                     <button
//                       key={idx}
//                       type="button"
//                       disabled={attempt.submitted}
//                       onClick={() => {
//                         playClickSfx();
//                         updateAttempt(activeExpId, { directLawUnit: idx });
//                       }}
//                       dir="ltr"
//                       className={`px-2 py-2 rounded-lg border text-[11px] font-mono transition-all cursor-pointer disabled:cursor-default ${cls}`}
//                     >
//                       {u}
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//
//             {attempt.submitted && (
//               <div className="rounded-xl bg-emerald-500/10 border border-blue-500/25 px-3.5 py-2.5 text-xs text-foreground/95">
//                 <strong className="text-blue-600 dark:text-blue-400 me-1">{isAr ? "طريقة الحل:" : "Solution:"}</strong>
//                 {isAr ? scenario.directLaw.solutionStepsAr : scenario.directLaw.solutionStepsEn}
//               </div>
//             )}
//           </div>
//
//           {/* ==================== PART 3 (7 MARKS): TABLE + GRAPH + SLOPE + FINAL RESULT ==================== */}
//           <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-5">
//             <div className="flex flex-wrap items-center justify-between gap-2">
//               <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
//                 <span className="w-6 h-6 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
//                   <LineChart className="w-4 h-4" />
//                 </span>
//                 {isAr
//                   ? scenario.hasGraph
//                     ? "السؤال الثالث (7 درجات): أكمل الجدول + نقّط على ورق الرسم البياني واضبط الخط + احسب الميل ووحدته والناتج النهائي"
//                     : "السؤال الثالث (7 درجات): أكمل جدول القنطرة المترية (L₂ و X) واحسب المتوسط X_av ووحدته"
//                   : "Question 3 (7 Marks): Complete Table, Plot Graph, Calculate Slope & Units, Extract Final Result"}
//               </h3>
//               <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">
//                 {attempt.submitted ? `${grade.part3} / 7` : isAr ? "7 درجات" : "7 Marks"}
//               </span>
//             </div>
//
//             {/* 3A: Observation Table */}
//             <div className="space-y-2">
//               <div className="text-xs font-bold text-foreground">
//                 {isAr
//                   ? `أ) أكمل القيم المحسوبة في جدول القراءات (${scenario.hasGraph ? "درجتان" : "3.5 درجات"}):`
//                   : `a) Complete the calculated column(s) in the observation table:`}
//               </div>
//               <div className="overflow-x-auto rounded-xl border border-border/70">
//                 <table className="w-full text-xs text-center" dir="ltr">
//                   <thead className="bg-secondary/80 font-bold">
//                     <tr>
//                       {scenario.tableHeaders.map((h, i) => (
//                         <th key={i} className="py-2.5 px-3">
//                           {h}
//                         </th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-border/50 font-mono">
//                     {scenario.tableRows.map((row, idx) => {
//                       const ok1 = attempt.submitted && isCloseEnough(attempt.tableAns1[idx] || "", row.expected, 0.05);
//                       const bad1 = attempt.submitted && !ok1;
//                       const ok2 =
//                         row.expected2 !== undefined &&
//                         attempt.submitted &&
//                         isCloseEnough(attempt.tableAns2[idx] || "", row.expected2, 0.05);
//                       const bad2 = row.expected2 !== undefined && attempt.submitted && !ok2;
//
//                       return (
//                         <tr key={idx}>
//                           {row.given.map((g, gi) => (
//                             <td key={gi} className="py-2 px-3 font-bold text-foreground">
//                               {g}
//                             </td>
//                           ))}
//                           <td className="py-2 px-3">
//                             <div className="flex flex-col items-center gap-1">
//                               <input
//                                 type="text"
//                                 inputMode="decimal"
//                                 disabled={attempt.submitted}
//                                 value={attempt.tableAns1[idx] ?? ""}
//                                 onChange={(e) =>
//                                   updateAttempt(activeExpId, {
//                                     tableAns1: { ...attempt.tableAns1, [idx]: e.target.value },
//                                   })
//                                 }
//                                 placeholder={scenario.missingColLabel}
//                                 className={`w-28 h-8 px-2 text-center rounded-lg border text-xs font-mono font-bold ${
//                                   ok1
//                                     ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                                     : bad1
//                                       ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                                       : "bg-background border-border"
//                                 }`}
//                               />
//                               {bad1 && (
//                                 <span className="text-[10px] text-emerald-600 dark:text-sky-400 font-bold">
//                                   ✓ {row.expected}
//                                 </span>
//                               )}
//                             </div>
//                           </td>
//                           {row.expected2 !== undefined && (
//                             <td className="py-2 px-3">
//                               <div className="flex flex-col items-center gap-1">
//                                 <input
//                                   type="text"
//                                   inputMode="decimal"
//                                   disabled={attempt.submitted}
//                                   value={attempt.tableAns2[idx] ?? ""}
//                                   onChange={(e) =>
//                                     updateAttempt(activeExpId, {
//                                       tableAns2: { ...attempt.tableAns2, [idx]: e.target.value },
//                                     })
//                                   }
//                                   placeholder={scenario.missingCol2Label}
//                                   className={`w-28 h-8 px-2 text-center rounded-lg border text-xs font-mono font-bold ${
//                                     ok2
//                                       ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                                       : bad2
//                                         ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                                         : "bg-background border-border"
//                                   }`}
//                                 />
//                                 {bad2 && (
//                                   <span className="text-[10px] text-emerald-600 dark:text-sky-400 font-bold">
//                                     ✓ {row.expected2}
//                                   </span>
//                                 )}
//                               </div>
//                             </td>
//                           )}
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//
//             {/* 3B: Axes Choice + Interactive Millimeter Graph Paper (for Graph Experiments) */}
//             <div className="space-y-3">
//               <div className="text-xs font-bold text-foreground">
//                 {isAr
//                   ? "ب) اختر المحاور الصحيحة للرسم البياني (أو حدّد إن لم يوجد رسم):"
//                   : "b) Select the correct graph axes:"}
//               </div>
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                 {scenario.axesChoices.map((choice, idx) => {
//                   const picked = attempt.axesChoice === idx;
//                   const isRight = idx === scenario.correctAxesIdx;
//                   let cls = "border-border/70 bg-background/70 hover:border-blue-600/50";
//                   if (!attempt.submitted && picked) {
//                     cls = "border-blue-600 bg-blue-600/12 text-blue-600 dark:text-blue-400 font-bold";
//                   } else if (attempt.submitted) {
//                     if (isRight) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-bold";
//                     else if (picked) cls = "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300";
//                     else cls = "border-border/40 opacity-60";
//                   }
//                   return (
//                     <button
//                       key={idx}
//                       type="button"
//                       disabled={attempt.submitted}
//                       onClick={() => {
//                         playClickSfx();
//                         updateAttempt(activeExpId, { axesChoice: idx });
//                       }}
//                       className={`text-start px-3 py-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
//                     >
//                       <span>{choice}</span>
//                       {attempt.submitted && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
//                       {attempt.submitted && picked && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
//                     </button>
//                   );
//                 })}
//               </div>
//
//               {scenario.hasGraph && (
//                 <InteractiveExamGraphCanvas
//                   scenario={scenario}
//                   isAr={isAr}
//                   submitted={attempt.submitted}
//                   resetToken={attempt.resetToken}
//                   onPlotProgressChange={handlePlotProgressChange}
//                 />
//               )}
//             </div>
//
//             {/* 3C: Slope Value + Slope Unit (for Graph Experiments — 1.5 Marks) */}
//             {scenario.hasGraph && scenario.expectedSlope !== undefined && scenario.slopeUnitChoices && (
//               <div className="rounded-xl bg-amber-500/[0.06] border border-amber-500/30 p-4 space-y-3">
//                 <div className="text-xs font-bold text-foreground">
//                   {isAr ? `ج) ${scenario.slopePromptAr} (1.5 درجة)` : `c) ${scenario.slopePromptEn} (1.5 pts)`}
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
//                   <div className="md:col-span-5 flex items-center gap-2">
//                     <input
//                       type="text"
//                       inputMode="decimal"
//                       disabled={attempt.submitted}
//                       value={attempt.slopeAns}
//                       onChange={(e) => updateAttempt(activeExpId, { slopeAns: e.target.value })}
//                       placeholder={isAr ? "قيمة الميل (Slope)..." : "Slope value..."}
//                       dir="ltr"
//                       className={`flex-1 h-9 px-3 rounded-lg border text-sm font-mono font-bold ${
//                         attempt.submitted
//                           ? isCloseEnough(attempt.slopeAns, scenario.expectedSlope, 0.08)
//                             ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                             : "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                           : "bg-background border-border"
//                       }`}
//                     />
//                     {attempt.submitted && (
//                       <span className="text-xs font-mono font-bold text-emerald-600 dark:text-sky-400 shrink-0" dir="ltr">
//                         ✓ {scenario.expectedSlope}
//                       </span>
//                     )}
//                   </div>
//                   <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
//                     {scenario.slopeUnitChoices.map((su, idx) => {
//                       const picked = attempt.slopeUnitChoice === idx;
//                       const isRight = idx === scenario.correctSlopeUnitIdx;
//                       let cls = "border-border/70 bg-background/70 hover:border-blue-600/50";
//                       if (!attempt.submitted && picked) {
//                         cls = "border-blue-600 bg-blue-600/12 text-blue-600 dark:text-blue-400 font-bold";
//                       } else if (attempt.submitted) {
//                         if (isRight) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-bold";
//                         else if (picked) cls = "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300";
//                         else cls = "border-border/40 opacity-60";
//                       }
//                       return (
//                         <button
//                           key={idx}
//                           type="button"
//                           disabled={attempt.submitted}
//                           onClick={() => {
//                             playClickSfx();
//                             updateAttempt(activeExpId, { slopeUnitChoice: idx });
//                           }}
//                           dir="ltr"
//                           className={`px-2 py-2 rounded-lg border text-[11px] font-mono transition-all cursor-pointer disabled:cursor-default ${cls}`}
//                         >
//                           {su}
//                         </button>
//                       );
//                     })}
//                   </div>
//                 </div>
//               </div>
//             )}
//
//             {/* 3D: Final Physical Quantity + Unit (2 Marks) */}
//             <div className="space-y-3">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                 <div className="rounded-xl bg-secondary/40 border border-border/70 p-3.5 space-y-2">
//                   <label className="text-xs font-bold text-foreground block">
//                     {isAr ? `د) ${scenario.finalPromptAr}` : `d) ${scenario.finalPromptEn}`}
//                   </label>
//                   <div className="flex items-center gap-2">
//                     <input
//                       type="text"
//                       inputMode="decimal"
//                       disabled={attempt.submitted}
//                       value={attempt.finalAns}
//                       onChange={(e) => updateAttempt(activeExpId, { finalAns: e.target.value })}
//                       placeholder={isAr ? "اكتب الناتج الرقمي..." : "Enter value..."}
//                       dir="ltr"
//                       className={`flex-1 h-9 px-3 rounded-lg border text-sm font-mono font-bold ${
//                         attempt.submitted
//                           ? isFinalResultRight(attempt.finalAns, attempt.unitChoice)
//                             ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                             : "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                           : "bg-background border-border"
//                       }`}
//                     />
//                     {attempt.submitted && (
//                       <span className="text-xs font-mono font-bold text-emerald-600 dark:text-sky-400 shrink-0" dir="ltr">
//                         ✓ {scenario.expectedFinal}
//                         {scenario.altFinalValue !== undefined ? ` kΩ (${scenario.altFinalValue} Ω)` : ""}
//                       </span>
//                     )}
//                   </div>
//                 </div>
//
//                 {scenario.finalSecondaryPromptAr && scenario.expectedSecondary !== undefined && (
//                   <div className="rounded-xl bg-secondary/40 border border-border/70 p-3.5 space-y-2">
//                     <label className="text-xs font-bold text-foreground block">
//                       {isAr
//                         ? `د2) ${scenario.finalSecondaryPromptAr}`
//                         : `d2) ${scenario.finalSecondaryPromptEn || scenario.finalSecondaryPromptAr}`}
//                     </label>
//                     <div className="flex items-center gap-2">
//                       <input
//                         type="text"
//                         inputMode="decimal"
//                         disabled={attempt.submitted}
//                         value={attempt.secondaryAns}
//                         onChange={(e) => updateAttempt(activeExpId, { secondaryAns: e.target.value })}
//                         placeholder={isAr ? "اكتب قيمة E..." : "Enter E..."}
//                         dir="ltr"
//                         className={`flex-1 h-9 px-3 rounded-lg border text-sm font-mono font-bold ${
//                           attempt.submitted
//                             ? isCloseEnough(attempt.secondaryAns, scenario.expectedSecondary, 0.08)
//                               ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                               : "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                             : "bg-background border-border"
//                         }`}
//                       />
//                       {attempt.submitted && (
//                         <span className="text-xs font-mono font-bold text-emerald-600 dark:text-sky-400 shrink-0" dir="ltr">
//                           ✓ {scenario.expectedSecondary} V
//                         </span>
//                       )}
//                     </div>
//                   </div>
//                 )}
//               </div>
//
//               <div className="space-y-1.5">
//                 <div className="text-xs font-bold text-foreground">
//                   {isAr
//                     ? "اختر وحدة القياس المطابقة للقيمة التي كتبتها أعلاه (مثال: لو كتبت 2 اختر kΩ، ولو 2000 اختر Ω):"
//                     : "Choose the physical unit matching your value above:"}
//                 </div>
//                 <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
//                   {scenario.unitChoices.map((u, idx) => {
//                     const picked = attempt.unitChoice === idx;
//                     const isAllowedUnit =
//                       idx === scenario.correctUnitIdx || idx === scenario.altFinalUnitIdx;
//                     let cls = "border-border/70 bg-background/70 hover:border-blue-600/50";
//                     if (!attempt.submitted && picked) {
//                       cls = "border-blue-600 bg-blue-600/12 text-blue-600 dark:text-blue-400 font-bold";
//                     } else if (attempt.submitted) {
//                       if (picked && isFinalUnitRight(attempt.finalAns, idx)) {
//                         cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-bold";
//                       } else if (isAllowedUnit && !picked) {
//                         cls = "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-sky-300";
//                       } else if (picked) {
//                         cls = "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300";
//                       } else {
//                         cls = "border-border/40 opacity-60";
//                       }
//                     }
//                     return (
//                       <button
//                         key={idx}
//                         type="button"
//                         disabled={attempt.submitted}
//                         onClick={() => {
//                           playClickSfx();
//                           updateAttempt(activeExpId, { unitChoice: idx });
//                         }}
//                         dir="ltr"
//                         className={`px-3 py-2 rounded-xl border text-xs font-mono transition-all cursor-pointer disabled:cursor-default ${cls}`}
//                       >
//                         {u}
//                       </button>
//                     );
//                   })}
//                 </div>
//               </div>
//             </div>
//           </div>
//
//           {/* Submit / Reveal Actions */}
//           {!attempt.submitted && (
//             <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
//               <Button
//                 size="lg"
//                 onClick={handleSubmitModel}
//                 className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 shadow-md shadow-blue-900/15"
//               >
//                 <CheckCircle2 className="w-5 h-5" />
//                 {isAr
//                   ? `تسليم وتصحيح نموذج (${activeExp.number}) وعرض الشرح المتحرك`
//                   : `Submit Model (${activeExp.number}) & Show Animated Solution`}
//               </Button>
//               <Button size="lg" variant="outline" onClick={handleRevealModelAnswers} className="gap-1.5 text-xs sm:text-sm">
//                 <Eye className="w-4 h-4" />
//                 {isAr ? "عرض الإجابة والشرح المتحرك" : "Show Animated Solution"}
//               </Button>
//             </div>
//           )}
//         </div>
//       )}
//
//       {/* ==================== TAB 2: 20-QUESTION RAPID REVIEW BANK ==================== */}
//       {subTab === "mcq" && (
//         <div className="space-y-4">
//           <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 flex flex-wrap items-center justify-between gap-3">
//             <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-foreground">
//               <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//               <span>
//                 {isAr
//                   ? "بنك المراجعة السريعة — 20 سؤال اختيار من متعدد على التجارب الأربع"
//                   : "Quick Review Bank — 20 MCQs Across All 4 Experiments"}
//               </span>
//             </div>
//             <div className="flex items-center gap-2">
//               <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
//                 {isAr
//                   ? `تمت الإجابة: ${Object.keys(quizAnswers).length} / ${PHYSICS_LAB_QUIZ.length}`
//                   : `Answered: ${Object.keys(quizAnswers).length} / ${PHYSICS_LAB_QUIZ.length}`}
//               </span>
//               {quizSubmitted && (
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={() => {
//                     playClickSfx();
//                     setQuizAnswers({});
//                     setQuizSubmitted(false);
//                   }}
//                   className="gap-1.5 text-xs"
//                 >
//                   <RotateCcw className="w-3.5 h-3.5" />
//                   {isAr ? "إعادة" : "Reset"}
//                 </Button>
//               )}
//             </div>
//           </div>
//
//           {quizSubmitted && (
//             <div className="p-4 rounded-xl border border-blue-500/25 bg-emerald-500/10 flex items-center gap-3">
//               <Award className="w-9 h-9 text-amber-500 shrink-0" />
//               <div>
//                 <div className="text-base font-extrabold text-foreground">
//                   {isAr ? "نتيجتك:" : "Score:"} {mcqScore} / {PHYSICS_LAB_QUIZ.length} (
//                   {Math.round((mcqScore / PHYSICS_LAB_QUIZ.length) * 100)}%)
//                 </div>
//                 <div className="text-xs text-muted-foreground">
//                   {mcqScore >= 15
//                     ? "🎓 ممتاز! انتقل الآن لـ «اختبر نفسك (4 نماذج × 10)» للتدرّب على التجميع والتنقيط وحساب الميل!"
//                     : "راجع الشرح تحت كل سؤال وحاول تاني."}
//                 </div>
//               </div>
//             </div>
//           )}
//
//           <div className="space-y-3">
//             {PHYSICS_LAB_QUIZ.map((q) => {
//               const picked = quizAnswers[q.id];
//               return (
//                 <div key={q.id} className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-3">
//                   <div className="flex items-start justify-between gap-2">
//                     <h3 className="text-sm font-bold text-foreground leading-relaxed">
//                       <span className="text-primary me-1.5">س{q.id}.</span>
//                       {q.question}
//                     </h3>
//                     <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0">
//                       {q.topic}
//                     </span>
//                   </div>
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                     {q.options.map((opt, idx) => {
//                       const isSelected = picked === idx;
//                       const isRight = idx === q.correctIndex;
//                       let styleCls = "border-border/70 bg-background/70 hover:border-primary/40";
//                       if (!quizSubmitted && isSelected) {
//                         styleCls = "border-primary bg-primary/12 text-primary font-semibold";
//                       } else if (quizSubmitted) {
//                         if (isRight) styleCls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-semibold";
//                         else if (isSelected) styleCls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
//                         else styleCls = "border-border/40 opacity-65";
//                       }
//                       return (
//                         <button
//                           key={idx}
//                           type="button"
//                           disabled={quizSubmitted}
//                           onClick={() => {
//                             playClickSfx();
//                             setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }));
//                           }}
//                           className={`text-start px-3 py-2 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${styleCls}`}
//                         >
//                           <span>{opt}</span>
//                           {quizSubmitted && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
//                           {quizSubmitted && isSelected && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
//                         </button>
//                       );
//                     })}
//                   </div>
//                   {quizSubmitted && (
//                     <div className="text-xs text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2">
//                       <strong className="text-foreground">الشرح: </strong>
//                       {q.explanation}
//                     </div>
//                   )}
//                 </div>
//               );
//             })}
//           </div>
//
//           {!quizSubmitted && (
//             <div className="flex justify-center pt-2">
//               <Button
//                 size="lg"
//                 onClick={() => {
//                   playClickSfx();
//                   setQuizSubmitted(true);
//                   window.scrollTo({ top: 0, behavior: "smooth" });
//                 }}
//                 className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8"
//               >
//                 <CheckCircle2 className="w-5 h-5" />
//                 {isAr ? "تصحيح المراجعة السريعة وعرض النتيجة" : "Grade Quick Review"}
//               </Button>
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }
//