// import { useState, useMemo, useEffect, useCallback } from "react";
// import {
//   Trophy,
//   Award,
//   CheckCircle2,
//   XCircle,
//   Play,
//   RotateCcw,
//   Eye,
//   ChevronLeft,
//   Terminal,
//   Binary,
//   GitBranch,
//   Code2,
//   ListChecks,
//   Sparkles,
//   FileCheck2,
//   Copy,
//   Link2,
//   Bot,
//   Languages,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { toast } from "sonner";
// import { playClickSfx } from "@/hooks/use-sfx";
// import { runCCode, type CRunResult } from "@/lib/c-runner";
// import { C_FINAL_QUIZ } from "@/data/c-curriculum-types";
// import {
//   C_PRACTICAL_EXAM_MODELS,
//   isConversionCorrect,
//   evaluateTestCaseOutput,
//   type CPracticalExamModel,
// } from "@/data/c-practical-exam-models";
// import { AnimatedConversionExplainer } from "./AnimatedConversionExplainer";
// import { AnimatedAlgorithmFlowchart } from "./AnimatedAlgorithmFlowchart";
// import { InteractiveFlowchartBuilder } from "./InteractiveFlowchartBuilder";
// import { InteractiveCodeCard } from "@/components/csharp/InteractiveCodeCard";
//
// export interface CExamAiSnapshot {
//   modelId: string;
//   modelNumber: number;
//   titleAr: string;
//   contextText: string;
//   studentCode: string;
//   lastOutput?: string;
// }
//
// interface CPracticalExamHubProps {
//   isAr: boolean;
//   /** Controlled active model id synced with URL sub-link `/learn/c/exams/:modelId` */
//   activeModelId?: string;
//   onSelectModel?: (modelId: string) => void;
//   onScoresChange?: (totalScoreOutOf60: number) => void;
//   /** Reports live active exam model + student attempt so the AI Tutor sees the exact exam! */
//   onAiContextChange?: (snapshot: CExamAiSnapshot) => void;
//   /** Opens the AI Tutor directly with an optional starter question */
//   onAskAi?: (prompt?: string) => void;
// }
//
// interface TestCaseEvalResult {
//   passed: boolean;
//   output: string;
//   error?: string;
// }
//
// interface ModelAttempt {
//   convAns: [string, string];
//   algoChoice: number | null;
//   pseudoDraft: string;
//   flowchartSummary: string;
//   code: string;
//   stdin: string;
//   runResult: CRunResult | null;
//   testResults: TestCaseEvalResult[] | null;
//   submitted: boolean;
// }
//
// type ExamLangView = "both" | "en" | "ar";
//
// const C_PRACTICAL_SCORES_KEY = "cic_c_practical_exam_scores_v1";
//
// function makeInitialAttempt(model: CPracticalExamModel): ModelAttempt {
//   return {
//     convAns: ["", ""],
//     algoChoice: null,
//     pseudoDraft: "",
//     flowchartSummary: "",
//     code: model.starterCode,
//     stdin: model.defaultStdin,
//     runResult: null,
//     testResults: null,
//     submitted: false,
//   };
// }
//
// function loadSavedCScores(): Record<string, number> {
//   try {
//     const raw = localStorage.getItem(C_PRACTICAL_SCORES_KEY);
//     if (!raw) return {};
//     const parsed = JSON.parse(raw);
//     return parsed && typeof parsed === "object" ? parsed : {};
//   } catch {
//     return {};
//   }
// }
//
// function saveCScores(scores: Record<string, number>) {
//   try {
//     localStorage.setItem(C_PRACTICAL_SCORES_KEY, JSON.stringify(scores));
//   } catch {}
// }
//
// function resolveModelIndex(idOrNum?: string): number {
//   if (!idOrNum) return 0;
//   const norm = idOrNum.trim().toLowerCase();
//   const idx = C_PRACTICAL_EXAM_MODELS.findIndex(
//     (m) => m.id.toLowerCase() === norm || String(m.number) === norm || `model-${m.number}` === norm
//   );
//   return idx >= 0 ? idx : 0;
// }
//
// export function CPracticalExamHub({
//   isAr,
//   activeModelId,
//   onSelectModel,
//   onScoresChange,
//   onAiContextChange,
//   onAskAi,
// }: CPracticalExamHubProps) {
//   const [subTab, setSubTab] = useState<"models" | "mcq">("models");
//   const [activeModelIdx, setActiveModelIdx] = useState<number>(() => resolveModelIndex(activeModelId));
//   // Default to Bilingual (English + Arabic) inside Self-Test Exams so students learn English terms with clear Arabic understanding!
//   const [langView, setLangView] = useState<ExamLangView>("both");
//   const [copiedSolution, setCopiedSolution] = useState<boolean>(false);
//
//   const [savedScores, setSavedScores] = useState<Record<string, number>>(() => loadSavedCScores());
//   const [attempts, setAttempts] = useState<Record<string, ModelAttempt>>(() => {
//     const init: Record<string, ModelAttempt> = {};
//     for (const m of C_PRACTICAL_EXAM_MODELS) init[m.id] = makeInitialAttempt(m);
//     return init;
//   });
//
//   // Sync controlled URL `:modelId` param when user navigates via link or browser Back/Forward
//   useEffect(() => {
//     if (!activeModelId) return;
//     const idx = resolveModelIndex(activeModelId);
//     setActiveModelIdx(idx);
//     setSubTab("models");
//   }, [activeModelId]);
//
//   const selectModelByIndex = (idx: number) => {
//     const clamped = Math.max(0, Math.min(C_PRACTICAL_EXAM_MODELS.length - 1, idx));
//     setActiveModelIdx(clamped);
//     onSelectModel?.(C_PRACTICAL_EXAM_MODELS[clamped].id);
//   };
//
//   // Secondary 20-Q rapid MCQ state
//   const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
//   const [quizSubmitted, setQuizSubmitted] = useState(false);
//
//   const model = C_PRACTICAL_EXAM_MODELS[activeModelIdx] || C_PRACTICAL_EXAM_MODELS[0];
//   const nextModel =
//     activeModelIdx < C_PRACTICAL_EXAM_MODELS.length - 1
//       ? C_PRACTICAL_EXAM_MODELS[activeModelIdx + 1]
//       : null;
//   const attempt = attempts[model.id];
//
//   const showBothLangs = langView === "both";
//   // In "EN + عربي" bilingual mode, keep friendly Arabic labels & explanations visible alongside English!
//   const showArPrimary = langView !== "en";
//
//   const updateAttempt = useCallback((id: string, patch: Partial<ModelAttempt>) => {
//     setAttempts((prev) => ({
//       ...prev,
//       [id]: { ...prev[id], ...patch },
//     }));
//   }, []);
//
//   const handleFlowchartSummaryChange = useCallback(
//     (summary: string) => {
//       updateAttempt(model.id, { flowchartSummary: summary });
//     },
//     [model.id, updateAttempt]
//   );
//
//   // Continuously publish the active Exam Model + Student Attempt to the AI Tutor!
//   useEffect(() => {
//     if (!onAiContextChange) return;
//     const convLines = model.conversions
//       .map(
//         (c, i) =>
//           `  - Problem ${i + 1}: (${c.value})_${c.fromBase} -> (?)_${c.toBase} | Correct Answer: ${c.answer} | Student typed: "${attempt.convAns[i] || "(empty)"}"`
//       )
//       .join("\n");
//     const sampleLines = model.sampleRuns
//       .map((s) => `  - Input: "${s.input}" -> Expected Output: "${s.output}" (${s.noteAr || s.noteEn || ""})`)
//       .join("\n");
//     const tcSummary = attempt.testResults
//       ? model.testCases
//           .map(
//             (tc, idx) =>
//               `  - ${tc.labelEn}: ${attempt.testResults![idx]?.passed ? "PASSED" : `FAILED (got: "${attempt.testResults![idx]?.output || attempt.testResults![idx]?.error || ""}")`}`
//           )
//           .join("\n")
//       : "  (Student has not submitted automated tests yet)";
//
//     const contextText = `=== اختبار عملي نشط (اختبر نفسك — CS 101) ===
// النموذج الحالي: ${model.titleAr} (${model.titleEn})
// الرابط المباشر: /learn/c/exams/${model.id}
// حالة التسليم: ${attempt.submitted ? "تم التسليم / عرض الحل" : "قيد الحل (ساعد الطالب بالتلميح والشرح الواضح بدون إفساد التعلم لو لم يطلب الحل كاملاً)"}
//
// [السؤال الأول — تحويل أنظمة العد (4 درجات)]:
// ${convLines}
//
// [السؤال الثاني — المطلوب البرمجي والخوارزمية (6 درجات)]:
// - المطلوب (EN): ${model.taskPromptEn}
// - المطلوب (AR): ${model.taskPromptAr}
// - المتطلبات: ${model.taskBulletsEn.join(" | ")}
// - أمثلة الإدخال والإخراج (Input / Output):
// ${sampleLines}
// - سؤال التحقق من الخوارزمية: ${model.algorithmCheckPromptEn} (الإجابة الصحيحة: ${model.algorithmCheckOptionsEn[model.algorithmCheckCorrectIdx]})
// - مسودة الطالب للـ Flowchart / Pseudocode:
// ${attempt.flowchartSummary || "(لم يكتب أو يرسم مسودة بعد)"}
//
// [الـ Pseudocode النموذجي]:
// ${model.pseudocodeLines.join("\n")}
//
// [كود C النموذجي المرجعي]:
// \`\`\`c
// ${model.modelSolutionCode}
// \`\`\`
//
// [مدخلات الطالب الحالية في stdin]: "${attempt.stdin}"
// [نتائج الاختبارات التلقائية لكود الطالب]:
// ${tcSummary}`;
//
//     onAiContextChange({
//       modelId: model.id,
//       modelNumber: model.number,
//       titleAr: `اختبر نفسك — نموذج ${model.number}: ${model.shortTitleAr}`,
//       contextText,
//       studentCode: attempt.code,
//       lastOutput: attempt.runResult
//         ? attempt.runResult.ok
//           ? attempt.runResult.output
//           : attempt.runResult.error
//         : undefined,
//     });
//   }, [model, attempt, onAiContextChange]);
//
//   const evaluateAllTestCases = (m: CPracticalExamModel, code: string): TestCaseEvalResult[] => {
//     return m.testCases.map((tc) => {
//       const res = runCCode(code, { stdin: tc.stdin });
//       if (!res.ok) {
//         return { passed: false, output: "", error: res.error };
//       }
//       return {
//         passed: evaluateTestCaseOutput(res.output, tc),
//         output: res.output.trim(),
//       };
//     });
//   };
//
//   const computeGrade = (m: CPracticalExamModel, att: ModelAttempt, tcResults: TestCaseEvalResult[] | null) => {
//     let q1 = 0;
//     if (isConversionCorrect(att.convAns[0], m.conversions[0].answer, m.conversions[0].toBase)) q1 += 2;
//     if (isConversionCorrect(att.convAns[1], m.conversions[1].answer, m.conversions[1].toBase)) q1 += 2;
//     const q2a = att.algoChoice === m.algorithmCheckCorrectIdx ? 2 : 0;
//     let q2b = 0;
//     if (tcResults && tcResults.length > 0) {
//       const passedCount = tcResults.filter((r) => r.passed).length;
//       q2b = Number(((passedCount / tcResults.length) * 4).toFixed(1));
//     }
//     const total = Number(Math.min(10, q1 + q2a + q2b).toFixed(1));
//     return { q1, q2a, q2b, total };
//   };
//
//   const currentGrade = useMemo(
//     () => computeGrade(model, attempt, attempt.testResults),
//     [model, attempt]
//   );
//
//   const handleRunCustomCode = (overrideStdin?: string) => {
//     playClickSfx();
//     const effectiveStdin = overrideStdin !== undefined ? overrideStdin : attempt.stdin;
//     const res = runCCode(attempt.code, { stdin: effectiveStdin });
//     updateAttempt(model.id, {
//       ...(overrideStdin !== undefined ? { stdin: overrideStdin } : {}),
//       runResult: res,
//     });
//   };
//
//   const handleSubmitModel = () => {
//     playClickSfx();
//     const tcResults = evaluateAllTestCases(model, attempt.code);
//     const runRes = runCCode(attempt.code, { stdin: attempt.stdin });
//     const updatedAtt: ModelAttempt = {
//       ...attempt,
//       runResult: runRes,
//       testResults: tcResults,
//       submitted: true,
//     };
//     const g = computeGrade(model, updatedAtt, tcResults);
//     updateAttempt(model.id, {
//       runResult: runRes,
//       testResults: tcResults,
//       submitted: true,
//     });
//
//     setSavedScores((prev) => {
//       const next = { ...prev, [model.id]: g.total };
//       saveCScores(next);
//       const sum = Number(
//         Object.values(next)
//           .reduce((a, b) => a + (b || 0), 0)
//           .toFixed(1)
//       );
//       onScoresChange?.(sum);
//       return next;
//     });
//
//     toast.success(
//       g.total >= 8
//         ? `ممتاز يا بطل! درجتك ${g.total} / 10 في نموذج (${model.number}) — شوف الشرح المتحرك بالأسفل 🏆`
//         : `تم تصحيح النموذج (${g.total} / 10) — راجع الشرح المتحرك للتحويلات والـ Flowchart وكود C بالأسفل!`
//     );
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };
//
//   const handleRevealSolution = () => {
//     playClickSfx();
//     const tcResults = evaluateAllTestCases(model, attempt.code);
//     updateAttempt(model.id, {
//       testResults: tcResults,
//       submitted: true,
//     });
//     toast.info(
//       showArPrimary
//         ? "تم فتح الإجابة النموذجية والشرح التفاعلي المتحرك (English + عربي) لكل خطوة!"
//         : "Model solution and animated bilingual walkthroughs unlocked!"
//     );
//   };
//
//   const handleResetModel = () => {
//     playClickSfx();
//     setAttempts((prev) => ({
//       ...prev,
//       [model.id]: makeInitialAttempt(model),
//     }));
//   };
//
//   const handleResetAllModels = () => {
//     playClickSfx();
//     const fresh: Record<string, ModelAttempt> = {};
//     for (const m of C_PRACTICAL_EXAM_MODELS) fresh[m.id] = makeInitialAttempt(m);
//     setAttempts(fresh);
//     setSavedScores({});
//     saveCScores({});
//     onScoresChange?.(0);
//     toast.info(showArPrimary ? "تمت إعادة تعيين جميع النماذج الستة للبدء من جديد." : "All 6 models reset.");
//   };
//
//   const handleCopyModelSolution = () => {
//     playClickSfx();
//     navigator.clipboard.writeText(model.modelSolutionCode);
//     setCopiedSolution(true);
//     toast.success(showArPrimary ? "تم نسخ كود C النموذجي" : "Model C code copied");
//     setTimeout(() => setCopiedSolution(false), 1600);
//   };
//
//   const handleCopyExamSubLink = () => {
//     playClickSfx();
//     const origin = typeof window !== "undefined" ? window.location.origin : "https://cic-cloud.com";
//     const shareUrl = `${origin}/learn/c/exams/${model.id}`;
//     navigator.clipboard?.writeText(shareUrl).catch(() => {});
//     toast.success(`تم نسخ رابط النموذج المباشر: /learn/c/exams/${model.id}`);
//   };
//
//   const handleLoadModelSolutionToEditor = () => {
//     playClickSfx();
//     const res = runCCode(model.modelSolutionCode, { stdin: model.defaultStdin });
//     const tcResults = evaluateAllTestCases(model, model.modelSolutionCode);
//     updateAttempt(model.id, {
//       code: model.modelSolutionCode,
//       stdin: model.defaultStdin,
//       runResult: res,
//       testResults: tcResults,
//     });
//     toast.success(
//       showArPrimary
//         ? "تم تحميل الحل النموذجي وتشغيله في المحرر — جرّب تعدّل المدخلات وتختبره بنفسك!"
//         : "Loaded & executed model solution in editor!"
//     );
//   };
//
//   const completedModelsCount = C_PRACTICAL_EXAM_MODELS.filter(
//     (m) => savedScores[m.id] !== undefined
//   ).length;
//   const totalScore = Number(
//     C_PRACTICAL_EXAM_MODELS.reduce((acc, m) => acc + (savedScores[m.id] ?? 0), 0).toFixed(1)
//   );
//   const totalPct = Math.round((totalScore / 60) * 100);
//
//   const mcqScore = useMemo(() => {
//     let correct = 0;
//     for (const q of C_FINAL_QUIZ) {
//       if (quizAnswers[q.id] === q.correctIndex) correct++;
//     }
//     return correct;
//   }, [quizAnswers]);
//
//   return (
//     <div className="space-y-5">
//       {/* Top General Self-Test Hub Header */}
//       <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/35 bg-gradient-to-l from-slate-500/[0.06] via-background to-blue-600/[0.05] space-y-4">
//         <div className="flex flex-wrap items-start justify-between gap-3">
//           <div className="space-y-1">
//             <div className="flex flex-wrap items-center gap-2">
//               <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
//                 <Trophy className="w-3.5 h-3.5" />
//                 {showArPrimary ? "اختبر نفسك — نماذج عملي شاملة (CS 101)" : "Test Yourself — Practical Models (CS 101)"}
//               </span>
//               <span
//                 dir="ltr"
//                 className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/80 border border-border/70 text-[10px] font-mono text-muted-foreground"
//               >
//                 <Link2 className="w-3 h-3 text-blue-600 dark:text-blue-400" />
//                 /learn/c/exams/{model.id}
//               </span>
//             </div>
//             <h2 className="text-xl font-display font-extrabold text-foreground">
//               {showArPrimary
//                 ? "اختبر نفسك: 6 نماذج عملية كاملة (أنظمة العد + رسم Flowchart + كود C)"
//                 : "Test Yourself: 6 Practical Models (Number Systems + Draw Flowchart + C Code)"}
//             </h2>
//             <p className="text-xs sm:text-sm text-muted-foreground">
//               {showArPrimary
//                 ? "كل نموذج من 10 درجات: مسألتان تحويل أنظمة عد (4 درجات) + رسم Flowchart أو Pseudocode بنفسك (درجتان) + كود C بالإنجليزي مع إدخال Input ومخرجات Output حية (4 درجات) + شرح متحرك باللغتين (English + عربي) + مساعد AI شايف النموذج وكودك!"
//                 : "10 marks per model: 2 number conversions (4 pts) + interactive Flowchart drawing studio (2 pts) + pure English C editor with live Input/Output & auto-grader (4 pts) + bilingual animated walkthrough + exam-aware AI Tutor!"}
//             </p>
//           </div>
//
//           <div className="flex flex-wrap items-center gap-2">
//             {/* Bilingual Study Mode Switcher */}
//             <div
//               dir="ltr"
//               className="inline-flex items-center rounded-xl bg-background/85 p-1 border border-border/70 gap-0.5"
//               title="لغة الشرح والأسئلة"
//             >
//               <Languages className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 mx-1.5 shrink-0" />
//               {(
//                 [
//                   { id: "both", label: "EN + عربي" },
//                   { id: "en", label: "EN" },
//                   { id: "ar", label: "عربي" },
//                 ] as const
//               ).map((opt) => (
//                 <button
//                   key={opt.id}
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setLangView(opt.id);
//                   }}
//                   className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
//                     langView === opt.id
//                       ? "bg-blue-600 text-white shadow-sm"
//                       : "text-muted-foreground hover:text-foreground"
//                   }`}
//                 >
//                   {opt.label}
//                 </button>
//               ))}
//             </div>
//
//             <div className="inline-flex rounded-xl bg-secondary/80 p-1 border border-border/60 gap-1">
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setSubTab("models");
//                 }}
//                 className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//                   subTab === "models"
//                     ? "bg-amber-500 text-white shadow-sm"
//                     : "text-muted-foreground hover:text-foreground"
//                 }`}
//               >
//                 <FileCheck2 className="w-3.5 h-3.5" />
//                 {showArPrimary ? "6 نماذج عملية" : "6 Models (/60)"}
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setSubTab("mcq");
//                 }}
//                 className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//                   subTab === "mcq"
//                     ? "bg-blue-600 text-white shadow-sm"
//                     : "text-muted-foreground hover:text-foreground"
//                 }`}
//               >
//                 <ListChecks className="w-3.5 h-3.5" />
//                 {showArPrimary ? "مراجعة (20 سؤال)" : "20 MCQs"}
//               </button>
//             </div>
//           </div>
//         </div>
//
//         {/* 60-Mark Progress & Quick Actions (Share Link + Ask AI) */}
//         {subTab === "models" && (
//           <>
//             <div className="rounded-xl bg-background/80 border border-border/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
//               <div className="flex items-center gap-3">
//                 <div className="w-12 h-12 rounded-[4px] bg-[#323232] text-white border-b-[3px] border-[#33afe1] flex flex-col items-center justify-center shrink-0">
//                   <span className="text-sm font-extrabold leading-none" dir="ltr">
//                     {totalScore}
//                   </span>
//                   <span className="text-[10px] opacity-90 font-mono" dir="ltr">
//                     / 60
//                   </span>
//                 </div>
//                 <div className="space-y-1">
//                   <div className="text-xs sm:text-sm font-bold text-foreground">
//                     {showArPrimary
//                       ? `مجموعك في النماذج: ${totalScore} / 60 (${totalPct}%) • أنجزت ${completedModelsCount} من 6 نماذج`
//                       : `Total Score: ${totalScore} / 60 (${totalPct}%) • ${completedModelsCount}/6 Models Completed`}
//                   </div>
//                   <div className="w-56 sm:w-72 h-2 rounded-[2px] bg-secondary overflow-hidden">
//                     <div
//                       className="h-full bg-[#33afe1] transition-all duration-300"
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
//                         `اشرحلي فكرة نموذج (${model.number}): ${model.shortTitleAr} وتحويلات الأنظمة والـ Flowchart خطوة بخطوة ببساطة.`
//                       );
//                     }}
//                     className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white"
//                   >
//                     <Bot className="w-3.5 h-3.5" />
//                     {showArPrimary ? "اسأل الـ AI عن النموذج ده" : "Ask AI About Model"}
//                   </Button>
//                 )}
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="outline"
//                   onClick={handleCopyExamSubLink}
//                   className="gap-1.5 text-xs"
//                 >
//                   <Link2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
//                   {showArPrimary ? "نسخ رابط النموذج" : "Copy Link"}
//                 </Button>
//                 <Button size="sm" variant="outline" onClick={handleResetAllModels} className="gap-1.5 text-xs">
//                   <RotateCcw className="w-3.5 h-3.5" />
//                   {showArPrimary ? "إعادة الكل" : "Reset All"}
//                 </Button>
//               </div>
//             </div>
//
//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
//               {C_PRACTICAL_EXAM_MODELS.map((m, idx) => {
//                 const isSelected = idx === activeModelIdx;
//                 const sc = savedScores[m.id];
//                 const isDone = sc !== undefined;
//                 return (
//                   <button
//                     key={m.id}
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       selectModelByIndex(idx);
//                     }}
//                     className={`p-3 rounded-[4px] border text-start transition-colors cursor-pointer space-y-1.5 ${
//                       isSelected
//                         ? "bg-[#33afe1] text-white border-[#33afe1]"
//                         : isDone
//                           ? "bg-[#f5fbfd] dark:bg-[#1f2e34] border-[#33afe1]/50 text-foreground hover:border-[#33afe1]"
//                           : "bg-secondary/40 border-border/70 text-foreground hover:bg-secondary/80"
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
//                         {showArPrimary ? `نموذج ${m.number}` : `Model ${m.number}`} • {m.badgeEn}
//                       </span>
//                       {isDone ? (
//                         <span
//                           dir="ltr"
//                           className={`text-[11px] font-mono font-extrabold flex items-center gap-1 ${
//                             isSelected ? "text-white" : "text-emerald-600 dark:text-sky-400"
//                           }`}
//                         >
//                           <CheckCircle2 className="w-3.5 h-3.5" />
//                           {sc}/10
//                         </span>
//                       ) : (
//                         <span
//                           className={`text-[10px] ${
//                             isSelected ? "text-blue-100" : "text-muted-foreground"
//                           }`}
//                         >
//                           {showArPrimary ? "10 درجات" : "10 pts"}
//                         </span>
//                       )}
//                     </div>
//                     <div className="text-xs font-bold leading-snug">
//                       {m.number}. {showBothLangs ? `${m.shortTitleEn} — ${m.shortTitleAr}` : showArPrimary ? m.shortTitleAr : m.shortTitleEn}
//                     </div>
//                   </button>
//                 );
//               })}
//             </div>
//           </>
//         )}
//       </div>
//
//       {/* ==================== TAB 1: ACTIVE SELF-TEST MODEL ==================== */}
//       {subTab === "models" && (
//         <div className="space-y-5">
//           {/* Post-Submit Grade Summary Banner */}
//           {attempt.submitted && (
//             <div className="glass-card rounded-2xl p-4 sm:p-5 border border-emerald-500/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
//               <div className="flex items-center gap-3">
//                 <div className="w-14 h-14 rounded-full border-2 border-emerald-500 bg-background flex flex-col items-center justify-center shrink-0">
//                   <span className="text-base font-extrabold text-emerald-600 dark:text-sky-400" dir="ltr">
//                     {currentGrade.total}
//                   </span>
//                   <span className="text-[10px] text-muted-foreground font-mono" dir="ltr">
//                     / 10
//                   </span>
//                 </div>
//                 <div className="space-y-0.5">
//                   <div className="font-extrabold text-sm sm:text-base text-foreground flex items-center gap-1.5">
//                     <Award className="w-4 h-4 text-amber-500" />
//                     {showArPrimary ? model.titleAr : model.titleEn}
//                   </div>
//                   <div className="text-xs text-muted-foreground">
//                     {showArPrimary
//                       ? `تحويل الأنظمة: ${currentGrade.q1}/4 • الخوارزمية: ${currentGrade.q2a}/2 • كود C: ${currentGrade.q2b}/4`
//                       : `Conversions: ${currentGrade.q1}/4 • Algorithm: ${currentGrade.q2a}/2 • C Code: ${currentGrade.q2b}/4`}
//                   </div>
//                 </div>
//               </div>
//               <div className="flex flex-wrap items-center gap-2">
//                 <Button size="sm" variant="outline" onClick={handleResetModel} className="gap-1.5 text-xs">
//                   <RotateCcw className="w-3.5 h-3.5" />
//                   {showArPrimary ? "إعادة المحاولة" : "Retry Model"}
//                 </Button>
//                 {nextModel && (
//                   <Button
//                     size="sm"
//                     onClick={() => {
//                       playClickSfx();
//                       selectModelByIndex(activeModelIdx + 1);
//                       window.scrollTo({ top: 0, behavior: "smooth" });
//                     }}
//                     className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white"
//                   >
//                     {showArPrimary ? `النموذج التالي: ${nextModel.shortTitleAr}` : `Next: ${nextModel.shortTitleEn}`}
//                     <ChevronLeft className="w-4 h-4" />
//                   </Button>
//                 )}
//               </div>
//             </div>
//           )}
//
//           {/* QUESTION 1 (4 MARKS): 2 NUMBER SYSTEM CONVERSIONS */}
//           <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-4">
//             <div className="flex flex-wrap items-center justify-between gap-2">
//               <div className="space-y-0.5">
//                 <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
//                   <span className="w-6 h-6 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
//                     <Binary className="w-4 h-4" />
//                   </span>
//                   {showBothLangs
//                     ? "السؤال الأول (4 درجات) — Question 1: Convert Numbering Systems"
//                     : showArPrimary
//                       ? "السؤال الأول (4 درجات): حوّل أنظمة العد التالية"
//                       : "Question 1 (4 Marks): Convert the Following Numbering Systems"}
//                 </h3>
//               </div>
//               <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">
//                 {attempt.submitted ? `${currentGrade.q1} / 4` : showArPrimary ? "4 درجات" : "4 Marks"}
//               </span>
//             </div>
//
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//               {model.conversions.map((conv, cIdx) => {
//                 const typed = attempt.convAns[cIdx];
//                 const ok = attempt.submitted && isConversionCorrect(typed, conv.answer, conv.toBase);
//                 const bad = attempt.submitted && !ok;
//                 return (
//                   <div
//                     key={conv.id}
//                     className={`rounded-xl p-4 border space-y-2.5 ${
//                       ok
//                         ? "bg-emerald-500/10 border-emerald-500/40"
//                         : bad
//                           ? "bg-rose-500/10 border-rose-500/40"
//                           : "bg-secondary/40 border-border/70"
//                     }`}
//                   >
//                     <div className="flex items-center justify-between gap-2 text-xs">
//                       <span className="font-bold text-muted-foreground">
//                         {showArPrimary ? `مسألة (${cIdx + 1}) — درجتان` : `Problem (${cIdx + 1}) — 2 pts`}
//                       </span>
//                       <div className="flex items-center gap-1.5">
//                         {onAskAi && (
//                           <button
//                             type="button"
//                             onClick={() => {
//                               playClickSfx();
//                               onAskAi(
//                                 `اشرحلي بالخطوات البسيطة ازاي نحول (${conv.value}) من النظام ${conv.fromBase} إلى النظام ${conv.toBase}${attempt.submitted ? ` وليه الناتج الصحيح (${conv.answer})_${conv.toBase}` : ""}؟`
//                               );
//                             }}
//                             className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 text-[10px] font-bold transition-colors cursor-pointer"
//                           >
//                             <Bot className="w-3 h-3" />
//                             {showArPrimary ? "ازاي؟ (اسأل الـ AI)" : "How? (Ask AI)"}
//                           </button>
//                         )}
//                         {attempt.submitted &&
//                           (ok ? (
//                             <CheckCircle2 className="w-4 h-4 text-emerald-500" />
//                           ) : (
//                             <XCircle className="w-4 h-4 text-rose-500" />
//                           ))}
//                       </div>
//                     </div>
//
//                     <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-base sm:text-lg font-extrabold" dir="ltr">
//                       <span className="px-2.5 py-1 rounded-lg bg-background border border-border text-foreground">
//                         ({conv.value})<sub className="text-xs text-blue-600 dark:text-blue-400">{conv.fromBase}</sub>
//                       </span>
//                       <span className="text-muted-foreground">→</span>
//                       <div className="inline-flex items-baseline gap-1">
//                         <span>(</span>
//                         <input
//                           type="text"
//                           disabled={attempt.submitted}
//                           value={typed}
//                           onChange={(e) => {
//                             const nextPair: [string, string] = [...attempt.convAns] as [string, string];
//                             nextPair[cIdx] = e.target.value;
//                             updateAttempt(model.id, { convAns: nextPair });
//                           }}
//                           placeholder="?"
//                           className={`w-32 h-9 px-2.5 text-center rounded-lg border text-sm font-mono font-extrabold uppercase ${
//                             ok
//                               ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-sky-300"
//                               : bad
//                                 ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
//                                 : "bg-background border-border focus:outline-none focus:border-blue-600"
//                           }`}
//                         />
//                         <span>)</span>
//                         <sub className="text-xs text-amber-600 dark:text-amber-400">{conv.toBase}</sub>
//                       </div>
//                     </div>
//
//                     {bad && (
//                       <div className="text-center text-xs font-mono font-bold text-emerald-700 dark:text-sky-300" dir="ltr">
//                         ✓ Correct Answer: ({conv.answer})_{conv.toBase}
//                       </div>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//
//             {/* Post-Submit Animated Step-by-Step Explainers for BOTH Conversions */}
//             {attempt.submitted && (
//               <div className="space-y-3 pt-2 border-t border-border/60">
//                 {model.conversions.map((conv) => (
//                   <AnimatedConversionExplainer key={conv.id} question={conv} isAr={showArPrimary} />
//                 ))}
//               </div>
//             )}
//           </div>
//
//           {/* QUESTION 2 (6 MARKS): ALGORITHM DESIGN (2) + C IMPLEMENTATION (4) */}
//           <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-5">
//             <div className="flex flex-wrap items-start justify-between gap-2">
//               <div className="space-y-1.5 flex-1 min-w-[240px]">
//                 <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
//                   <span className="w-6 h-6 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
//                     <Code2 className="w-4 h-4" />
//                   </span>
//                   {showBothLangs
//                     ? `السؤال الثاني (6 درجات): ${model.shortTitleAr} — ${model.shortTitleEn}`
//                     : showArPrimary
//                       ? `السؤال الثاني (6 درجات): ${model.shortTitleAr}`
//                       : `Question 2 (6 Marks): ${model.shortTitleEn}`}
//                 </h3>
//                 {showBothLangs ? (
//                   <div className="space-y-1">
//                     <p dir="ltr" className="text-xs sm:text-sm font-semibold text-foreground text-left leading-relaxed">
//                       {model.taskPromptEn}
//                     </p>
//                     <p dir="rtl" className="text-xs sm:text-sm text-muted-foreground text-right leading-relaxed">
//                       {model.taskPromptAr}
//                     </p>
//                   </div>
//                 ) : (
//                   <p
//                     dir={showArPrimary ? "rtl" : "ltr"}
//                     className={`text-xs sm:text-sm text-foreground/90 leading-relaxed ${showArPrimary ? "text-right" : "text-left"}`}
//                   >
//                     {showArPrimary ? model.taskPromptAr : model.taskPromptEn}
//                   </p>
//                 )}
//               </div>
//               <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-muted-foreground shrink-0">
//                 {attempt.submitted ? `${Number((currentGrade.q2a + currentGrade.q2b).toFixed(1))} / 6` : showArPrimary ? "6 درجات" : "6 Marks"}
//               </span>
//             </div>
//
//             {/* Bilingual Requirements & Clickable Sample Input / Output Cards */}
//             <div className="rounded-xl bg-secondary/40 border border-border/60 p-3.5 space-y-3">
//               {showBothLangs ? (
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   <ul dir="ltr" className="list-disc ps-5 space-y-1 text-xs text-foreground/90 text-left">
//                     {model.taskBulletsEn.map((b, i) => (
//                       <li key={i}>{b}</li>
//                     ))}
//                   </ul>
//                   <ul dir="rtl" className="list-disc ps-5 space-y-1 text-xs text-muted-foreground text-right">
//                     {model.taskBulletsAr.map((b, i) => (
//                       <li key={i}>{b}</li>
//                     ))}
//                   </ul>
//                 </div>
//               ) : (
//                 <ul
//                   dir={showArPrimary ? "rtl" : "ltr"}
//                   className={`list-disc ps-5 space-y-1 text-xs sm:text-sm text-foreground/90 ${showArPrimary ? "text-right" : "text-left"}`}
//                 >
//                   {(showArPrimary ? model.taskBulletsAr : model.taskBulletsEn).map((b, i) => (
//                     <li key={i}>{b}</li>
//                   ))}
//                 </ul>
//               )}
//
//               {/* Clear Input -> Output Cards (Click any card to test that exact Input!) */}
//               <div className="space-y-1.5">
//                 <div
//                   dir={showArPrimary ? "rtl" : "ltr"}
//                   className={`text-[11px] font-bold text-muted-foreground ${showArPrimary ? "text-right" : "text-left"}`}
//                 >
//                   {showArPrimary
//                     ? "أمثلة الإدخال والإخراج (Input → Output) — اضغط على أي مثال لتجربته مباشرة في المحرر:"
//                     : "Sample Input → Output (Click any example to load its Input & test):"}
//                 </div>
//                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2" dir="ltr">
//                   {model.sampleRuns.map((sr, i) => (
//                     <button
//                       key={i}
//                       type="button"
//                       onClick={() => handleRunCustomCode(sr.input)}
//                       className="rounded-xl bg-[#0d1117] hover:bg-slate-900 border border-slate-700/80 hover:border-blue-600 p-2.5 text-left transition-all cursor-pointer space-y-1"
//                     >
//                       <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
//                         <span className="text-sky-400 font-bold">Input: {sr.input}</span>
//                         <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-600/20 text-sky-300 font-bold">
//                           Run ❯
//                         </span>
//                       </div>
//                       <div className="text-[11px] font-mono text-sky-300 font-bold">
//                         Output: {sr.output}
//                       </div>
//                       {(sr.noteEn || sr.noteAr) && (
//                         <div className="text-[10px] text-slate-400">
//                           {showBothLangs
//                             ? `${sr.noteEn || ""} ${sr.noteAr ? `— ${sr.noteAr}` : ""}`
//                             : showArPrimary
//                               ? sr.noteAr || sr.noteEn
//                               : sr.noteEn}
//                         </div>
//                       )}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             </div>
//
//             {/* Q2 PART A: INTERACTIVE FLOWCHART DRAWING STUDIO + ALGORITHM CHECK — 2 MARKS */}
//             <div className="space-y-3 pt-2 border-t border-border/50">
//               <div className="flex flex-wrap items-center justify-between gap-2">
//                 <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
//                   <GitBranch className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
//                   {showBothLangs ? (
//                     <span>
//                       الخطوة (1) — ارسم الـ Flowchart أو اكتب Pseudocode{" "}
//                       <span dir="ltr" className="font-mono text-xs text-muted-foreground">
//                         (Step 1 — Algorithm Design: {model.algorithmArtifact})
//                       </span>
//                     </span>
//                   ) : showArPrimary ? (
//                     <span>
//                       الخطوة (1) — تصميم الخوارزمية (
//                       {model.algorithmArtifact === "flowchart"
//                         ? "ارسم Flowchart"
//                         : model.algorithmArtifact === "pseudocode"
//                           ? "اكتب Pseudocode"
//                           : "Flowchart و Pseudocode"}
//                       ) — درجتان
//                     </span>
//                   ) : (
//                     <span dir="ltr">
//                       Step (1) — Algorithm Design ({model.algorithmArtifact}) — 2 Marks
//                     </span>
//                   )}
//                 </h4>
//                 <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
//                   {attempt.submitted ? `${currentGrade.q2a} / 2` : showArPrimary ? "درجتان" : "2 pts"}
//                 </span>
//               </div>
//
//               {/* Interactive Flowchart Drawing Studio (Blocks + Arrows + Freehand Pen + LTR Pseudocode) */}
//               <InteractiveFlowchartBuilder
//                 modelId={model.id}
//                 algorithmArtifact={model.algorithmArtifact}
//                 pseudoDraft={attempt.pseudoDraft}
//                 onPseudoDraftChange={(val) => updateAttempt(model.id, { pseudoDraft: val })}
//                 onSummaryChange={handleFlowchartSummaryChange}
//                 disabled={attempt.submitted}
//                 isAr={showArPrimary}
//                 showBothLangs={showBothLangs}
//               />
//
//               {/* Graded Algorithm Comprehension Check */}
//               <div className="space-y-2">
//                 {showBothLangs ? (
//                   <div className="space-y-0.5">
//                     <div dir="ltr" className="text-xs font-bold text-foreground text-left">
//                       {model.algorithmCheckPromptEn}
//                     </div>
//                     <div dir="rtl" className="text-xs font-semibold text-muted-foreground text-right">
//                       {model.algorithmCheckPromptAr}
//                     </div>
//                   </div>
//                 ) : (
//                   <div
//                     dir={showArPrimary ? "rtl" : "ltr"}
//                     className={`text-xs font-bold text-foreground ${showArPrimary ? "text-right" : "text-left"}`}
//                   >
//                     {showArPrimary ? model.algorithmCheckPromptAr : model.algorithmCheckPromptEn}
//                   </div>
//                 )}
//
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                   {model.algorithmCheckOptionsEn.map((optEn, idx) => {
//                     const optAr = model.algorithmCheckOptionsAr[idx];
//                     const picked = attempt.algoChoice === idx;
//                     const isRight = idx === model.algorithmCheckCorrectIdx;
//                     let cls = "border-border/70 bg-background/70 hover:border-blue-600/50";
//                     if (!attempt.submitted && picked) {
//                       cls = "border-blue-600 bg-blue-600/12 text-blue-600 dark:text-blue-400 font-bold";
//                     } else if (attempt.submitted) {
//                       if (isRight) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-sky-300 font-bold";
//                       else if (picked) cls = "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300";
//                       else cls = "border-border/40 opacity-60";
//                     }
//                     return (
//                       <button
//                         key={idx}
//                         type="button"
//                         disabled={attempt.submitted}
//                         onClick={() => {
//                           playClickSfx();
//                           updateAttempt(model.id, { algoChoice: idx });
//                         }}
//                         className={`text-start px-3 py-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
//                       >
//                         <div className="space-y-0.5 flex-1">
//                           {showBothLangs ? (
//                             <>
//                               <div dir="ltr" className="text-left font-semibold">{optEn}</div>
//                               <div dir="rtl" className="text-right text-[11px] opacity-85">{optAr}</div>
//                             </>
//                           ) : (
//                             <div dir={showArPrimary ? "rtl" : "ltr"} className={showArPrimary ? "text-right" : "text-left"}>
//                               {showArPrimary ? optAr : optEn}
//                             </div>
//                           )}
//                         </div>
//                         {attempt.submitted && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
//                         {attempt.submitted && picked && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
//                       </button>
//                     );
//                   })}
//                 </div>
//               </div>
//
//               {/* Post-Submit Animated Flowchart + Pseudocode + Live Variable Trace */}
//               {attempt.submitted && (
//                 <AnimatedAlgorithmFlowchart
//                   model={model}
//                   isAr={showArPrimary}
//                   showBothLangs={showBothLangs}
//                 />
//               )}
//             </div>
//
//             {/* Q2 PART B: PURE ENGLISH C CODE EDITOR + LIVE INPUT/OUTPUT + AUTO-GRADER — 4 MARKS */}
//             <div className="space-y-3 pt-3 border-t border-border/50">
//               <div className="flex flex-wrap items-center justify-between gap-2">
//                 <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
//                   <Terminal className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//                   {showBothLangs
//                     ? "الخطوة (2) — اكتب وجرّب كود C بالإنجليزي (Step 2 — C Code with Live Input & Output)"
//                     : showArPrimary
//                       ? "الخطوة (2) — اكتب وجرّب الكود بلغة C (إدخال Input ومخرجات Output + تصحيح تلقائي — 4 درجات)"
//                       : "Step (2) — Implement & Run in C (Live Input/Output & Auto-Grader — 4 Marks)"}
//                 </h4>
//                 <div className="flex flex-wrap items-center gap-1.5">
//                   <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
//                     {attempt.submitted ? `${currentGrade.q2b} / 4` : showArPrimary ? "4 درجات" : "4 pts"}
//                   </span>
//                   {onAskAi && (
//                     <Button
//                       type="button"
//                       size="sm"
//                       variant="outline"
//                       onClick={() => {
//                         playClickSfx();
//                         onAskAi(
//                           `راجع كود الـ C اللي كاتبه حالياً في نموذج (${model.number}: ${model.shortTitleEn}) وقولي لو فيه خطأ أو ناقص حاجة وازاي أصلحه.`
//                         );
//                       }}
//                       className="h-8 text-xs gap-1 border-blue-600/40 text-blue-600 dark:text-blue-400 hover:bg-blue-600/10"
//                     >
//                       <Bot className="w-3.5 h-3.5" />
//                       {showArPrimary ? "اسأل الـ AI على كودك" : "Ask AI to Check Code"}
//                     </Button>
//                   )}
//                   <Button
//                     type="button"
//                     size="sm"
//                     onClick={() => handleRunCustomCode()}
//                     className="h-8 text-xs gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
//                   >
//                     <Play className="w-3.5 h-3.5 fill-current" />
//                     {showArPrimary ? "تشغيل كودك ❯" : "Run C Code ❯"}
//                   </Button>
//                 </div>
//               </div>
//
//               <div className="rounded-2xl overflow-hidden border border-slate-700/80 grid grid-cols-1 xl:grid-cols-12">
//                 <div className="xl:col-span-7 bg-[#0d1117] p-3.5 border-b xl:border-b-0 xl:border-e border-slate-800 space-y-2.5" dir="ltr">
//                   <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
//                     <span>main.c (Pure English • Editable)</span>
//                     <span>{attempt.code.split("\n").length} lines</span>
//                   </div>
//                   <textarea
//                     dir="ltr"
//                     spellCheck={false}
//                     value={attempt.code}
//                     onChange={(e) => updateAttempt(model.id, { code: e.target.value })}
//                     onKeyDown={(e) => {
//                       if (e.key === "Tab") {
//                         e.preventDefault();
//                         const el = e.currentTarget;
//                         const s = el.selectionStart;
//                         const end = el.selectionEnd;
//                         const updated = attempt.code.slice(0, s) + "    " + attempt.code.slice(end);
//                         updateAttempt(model.id, { code: updated });
//                         requestAnimationFrame(() => {
//                           el.selectionStart = el.selectionEnd = s + 4;
//                         });
//                       }
//                     }}
//                     rows={13}
//                     className="w-full bg-transparent text-[#e6edf3] font-mono text-xs sm:text-[13px] leading-relaxed text-left focus:outline-none resize-y"
//                   />
//                   <div className="pt-2 border-t border-slate-800 space-y-1.5">
//                     <div className="flex flex-wrap items-center justify-between gap-1.5">
//                       <label className="text-[11px] text-sky-400 font-mono font-bold">
//                         Input (stdin for scanf):
//                       </label>
//                       <div className="flex flex-wrap items-center gap-1">
//                         {model.sampleRuns.map((sr, i) => (
//                           <button
//                             key={i}
//                             type="button"
//                             onClick={() => handleRunCustomCode(sr.input)}
//                             className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10px] font-mono text-sky-300 cursor-pointer"
//                           >
//                             Try: {sr.input}
//                           </button>
//                         ))}
//                       </div>
//                     </div>
//                     <input
//                       type="text"
//                       dir="ltr"
//                       value={attempt.stdin}
//                       onChange={(e) => updateAttempt(model.id, { stdin: e.target.value })}
//                       className="w-full h-8 rounded-lg bg-slate-900 border border-slate-700 px-2.5 text-xs font-mono text-white text-left"
//                     />
//                   </div>
//                 </div>
//
//                 <div className="xl:col-span-5 bg-[#161b22] p-3.5 flex flex-col justify-between gap-3">
//                   <div className="space-y-2">
//                     <div className="text-xs font-semibold text-slate-300 border-b border-slate-800 pb-2 flex items-center justify-between" dir="ltr">
//                       <span>Output (stdout)</span>
//                       {attempt.runResult && (
//                         <span className="font-mono text-[11px] text-sky-400">
//                           {attempt.runResult.durationMs}ms
//                         </span>
//                       )}
//                     </div>
//                     {!attempt.runResult ? (
//                       <p className="text-xs text-slate-400 py-5 text-center">
//                         {showArPrimary
//                           ? "اضغط «تشغيل كودك ❯» أو اختر مثال Input لتشوف الـ Output فوراً."
//                           : "Click 'Run C Code' or any sample input to see Output immediately."}
//                       </p>
//                     ) : attempt.runResult.ok ? (
//                       <pre dir="ltr" className="text-xs font-mono text-sky-300 whitespace-pre-wrap leading-relaxed text-left">
//                         {attempt.runResult.output || "(No output)"}
//                       </pre>
//                     ) : (
//                       <div dir="ltr" className="text-xs font-mono text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-lg p-2.5 text-left">
//                         {attempt.runResult.error}
//                       </div>
//                     )}
//                   </div>
//
//                   {/* Automated Test Cases Panel (shown once submitted) */}
//                   {attempt.testResults && (
//                     <div className="space-y-1.5 pt-2 border-t border-slate-800">
//                       <div className="text-[11px] font-bold text-slate-300">
//                         {showArPrimary ? "نتائج الاختبارات التلقائية (Auto-Grader):" : "Automated Test Cases:"}
//                       </div>
//                       {model.testCases.map((tc, idx) => {
//                         const r = attempt.testResults![idx];
//                         return (
//                           <div
//                             key={idx}
//                             className={`rounded-lg px-2.5 py-1.5 text-[11px] border flex items-center justify-between gap-2 ${
//                               r.passed
//                                 ? "bg-emerald-500/15 border-emerald-500/40 text-sky-300"
//                                 : "bg-rose-500/15 border-rose-500/40 text-rose-300"
//                             }`}
//                           >
//                             <span className="truncate">{showArPrimary ? tc.labelAr : tc.labelEn}</span>
//                             {r.passed ? (
//                               <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
//                             ) : (
//                               <XCircle className="w-3.5 h-3.5 shrink-0" />
//                             )}
//                           </div>
//                         );
//                       })}
//                     </div>
//                   )}
//                 </div>
//               </div>
//
//               {/* Post-Submit Friendly Colloquial Concept Guide + Interactive Line-by-Line Model C Solution */}
//               {attempt.submitted && (
//                 <div className="space-y-3 pt-2">
//                   {/* Warm Egyptian Arabic ("بالعامية بالراحة") Concept Explanation Box */}
//                   <div className="rounded-2xl border border-blue-500/30 bg-blue-500/[0.06] p-4 space-y-2.5">
//                     <div className="text-xs sm:text-sm font-extrabold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
//                       <Sparkles className="w-4 h-4 shrink-0" />
//                       {showArPrimary
//                         ? `افهم الفكرة بالراحة بالعامية قبل ما تبص على الكود — ${model.shortTitleAr}:`
//                         : `Understand the Big Idea First — ${model.shortTitleEn}:`}
//                     </div>
//                     {showBothLangs ? (
//                       <div className="space-y-2">
//                         <div dir="rtl" className="space-y-1.5 text-xs sm:text-[13px] text-foreground leading-relaxed text-right">
//                           {model.conceptExplainAr.map((para, idx) => (
//                             <p key={idx} className="flex items-start gap-2">
//                               <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600/15 text-blue-700 dark:text-blue-300 text-[10px] font-extrabold shrink-0 mt-0.5">
//                                 {idx + 1}
//                               </span>
//                               <span>{para}</span>
//                             </p>
//                           ))}
//                         </div>
//                         <div dir="ltr" className="pt-2 border-t border-blue-500/20 space-y-1 text-[11px] text-muted-foreground leading-relaxed text-left">
//                           {model.conceptExplainEn.map((para, idx) => (
//                             <p key={idx}>• {para}</p>
//                           ))}
//                         </div>
//                       </div>
//                     ) : (
//                       <div
//                         dir={showArPrimary ? "rtl" : "ltr"}
//                         className={`space-y-1.5 text-xs sm:text-[13px] text-foreground leading-relaxed ${showArPrimary ? "text-right" : "text-left"}`}
//                       >
//                         {(showArPrimary ? model.conceptExplainAr : model.conceptExplainEn).map((para, idx) => (
//                           <p key={idx} className="flex items-start gap-2">
//                             <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600/15 text-blue-700 dark:text-blue-300 text-[10px] font-extrabold shrink-0 mt-0.5">
//                               {idx + 1}
//                             </span>
//                             <span>{para}</span>
//                           </p>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//
//                   <div className="flex flex-wrap items-center justify-between gap-2">
//                     <span className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
//                       <Sparkles className="w-4 h-4" />
//                       {showBothLangs
//                         ? "الحل النموذجي بلغة C — شرح كل سطر منين وليه بالعامية + English:"
//                         : showArPrimary
//                           ? "الحل النموذجي بلغة C — شرح كل سطر منين وليه بالعامية:"
//                           : "Model C Solution with Interactive Step-by-Step Breakdown:"}
//                     </span>
//                     <Button
//                       type="button"
//                       size="sm"
//                       variant="outline"
//                       onClick={handleLoadModelSolutionToEditor}
//                       className="gap-1.5 text-xs border-blue-600/40 text-blue-600 dark:text-blue-400 hover:bg-blue-600/10"
//                     >
//                       <Copy className="w-3.5 h-3.5" />
//                       {showArPrimary ? "تحميل الحل وتشغيله في المحرر" : "Load & Run Model Solution"}
//                     </Button>
//                   </div>
//
//                   <InteractiveCodeCard
//                     blockKey={`c-model-sol-${model.id}`}
//                     language="c"
//                     isAr={showArPrimary}
//                     textDir={showArPrimary ? "rtl" : "ltr"}
//                     title={
//                       showBothLangs
//                         ? `Model C Code — ${model.shortTitleEn} (${model.shortTitleAr})`
//                         : showArPrimary
//                           ? `كود C النموذجي — ${model.shortTitleAr}`
//                           : `Model C Code — ${model.shortTitleEn}`
//                     }
//                     code={model.modelSolutionCode}
//                     copied={copiedSolution}
//                     onCopy={handleCopyModelSolution}
//                     explicitSteps={model.modelSolutionSteps}
//                     bilingualSteps={showBothLangs}
//                   />
//                 </div>
//               )}
//             </div>
//           </div>
//
//           {/* Bottom Submit / Reveal Actions */}
//           {!attempt.submitted && (
//             <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
//               <Button
//                 size="lg"
//                 onClick={handleSubmitModel}
//                 className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 shadow-md shadow-blue-900/15"
//               >
//                 <CheckCircle2 className="w-5 h-5" />
//                 {showArPrimary
//                   ? `تسليم وتصحيح نموذج (${model.number}) وعرض الشرح المتحرك`
//                   : `Submit Model (${model.number}) & Show Animated Solution`}
//               </Button>
//               <Button size="lg" variant="outline" onClick={handleRevealSolution} className="gap-1.5 text-xs sm:text-sm">
//                 <Eye className="w-4 h-4" />
//                 {showArPrimary ? "عرض الإجابة والشرح المتحرك" : "Show Animated Solution"}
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
//             <div className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
//               <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//               {showArPrimary
//                 ? "مراجعة سريعة — 20 سؤال اختيار من متعدد تغطي سكاشن لغة C (سكشن 5 إلى 11)"
//                 : "Quick Review — 20 MCQs Covering C Sections 5–11"}
//             </div>
//             <div className="flex items-center gap-2">
//               <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
//                 {showArPrimary
//                   ? `تمت الإجابة: ${Object.keys(quizAnswers).length} / ${C_FINAL_QUIZ.length}`
//                   : `Answered: ${Object.keys(quizAnswers).length} / ${C_FINAL_QUIZ.length}`}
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
//                   {showArPrimary ? "إعادة" : "Reset"}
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
//                   {showArPrimary ? "نتيجتك:" : "Score:"} {mcqScore} / {C_FINAL_QUIZ.length} (
//                   {Math.round((mcqScore / C_FINAL_QUIZ.length) * 100)}%)
//                 </div>
//                 <div className="text-xs text-muted-foreground">
//                   {mcqScore >= 14
//                     ? "🎓 ممتاز! انتقل لـ «6 نماذج عملية» للتدرّب على المسائل الكاملة!"
//                     : "راجع الشرح تحت كل سؤال وحاول تاني."}
//                 </div>
//               </div>
//             </div>
//           )}
//
//           <div className="space-y-3">
//             {C_FINAL_QUIZ.map((q) => {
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
//                 {showArPrimary ? "تصحيح المراجعة السريعة" : "Grade Quick Review"}
//               </Button>
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }
//