import { useState, useMemo } from "react";
import {
  Trophy,
  Award,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Eye,
  ChevronLeft,
  Terminal,
  Binary,
  GitBranch,
  Code2,
  ListChecks,
  Sparkles,
  FileCheck2,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { playClickSfx } from "@/hooks/use-sfx";
import { runCCode, type CRunResult } from "@/lib/c-runner";
import { C_FINAL_QUIZ } from "@/data/c-curriculum-types";
import {
  C_PRACTICAL_EXAM_MODELS,
  isConversionCorrect,
  evaluateTestCaseOutput,
  type CPracticalExamModel,
} from "@/data/c-practical-exam-models";
import { AnimatedConversionExplainer } from "./AnimatedConversionExplainer";
import { AnimatedAlgorithmFlowchart } from "./AnimatedAlgorithmFlowchart";
import { InteractiveCodeCard } from "@/components/csharp/InteractiveCodeCard";

interface CPracticalExamHubProps {
  isAr: boolean;
  onScoresChange?: (totalScoreOutOf60: number) => void;
}

interface TestCaseEvalResult {
  passed: boolean;
  output: string;
  error?: string;
}

interface ModelAttempt {
  convAns: [string, string];
  algoChoice: number | null;
  pseudoDraft: string;
  code: string;
  stdin: string;
  runResult: CRunResult | null;
  testResults: TestCaseEvalResult[] | null;
  submitted: boolean;
}

const C_PRACTICAL_SCORES_KEY = "cic_c_practical_exam_scores_v1";

function makeInitialAttempt(model: CPracticalExamModel): ModelAttempt {
  return {
    convAns: ["", ""],
    algoChoice: null,
    pseudoDraft: "",
    code: model.starterCode,
    stdin: model.defaultStdin,
    runResult: null,
    testResults: null,
    submitted: false,
  };
}

function loadSavedCScores(): Record<string, number> {
  try {
    const raw = localStorage.getItem(C_PRACTICAL_SCORES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveCScores(scores: Record<string, number>) {
  try {
    localStorage.setItem(C_PRACTICAL_SCORES_KEY, JSON.stringify(scores));
  } catch {}
}

export function CPracticalExamHub({ isAr, onScoresChange }: CPracticalExamHubProps) {
  const [subTab, setSubTab] = useState<"models" | "mcq">("models");
  const [activeModelIdx, setActiveModelIdx] = useState<number>(0);
  const [copiedSolution, setCopiedSolution] = useState<boolean>(false);

  const [savedScores, setSavedScores] = useState<Record<string, number>>(() => loadSavedCScores());
  const [attempts, setAttempts] = useState<Record<string, ModelAttempt>>(() => {
    const init: Record<string, ModelAttempt> = {};
    for (const m of C_PRACTICAL_EXAM_MODELS) init[m.id] = makeInitialAttempt(m);
    return init;
  });

  // Secondary 20-Q rapid MCQ state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const model = C_PRACTICAL_EXAM_MODELS[activeModelIdx] || C_PRACTICAL_EXAM_MODELS[0];
  const nextModel =
    activeModelIdx < C_PRACTICAL_EXAM_MODELS.length - 1
      ? C_PRACTICAL_EXAM_MODELS[activeModelIdx + 1]
      : null;
  const attempt = attempts[model.id];

  const updateAttempt = (id: string, patch: Partial<ModelAttempt>) => {
    setAttempts((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const evaluateAllTestCases = (m: CPracticalExamModel, code: string): TestCaseEvalResult[] => {
    return m.testCases.map((tc) => {
      const res = runCCode(code, { stdin: tc.stdin });
      if (!res.ok) {
        return { passed: false, output: "", error: res.error };
      }
      return {
        passed: evaluateTestCaseOutput(res.output, tc),
        output: res.output.trim(),
      };
    });
  };

  const computeGrade = (m: CPracticalExamModel, att: ModelAttempt, tcResults: TestCaseEvalResult[] | null) => {
    // Q1: 2 conversions × 2 pts = 4 pts
    let q1 = 0;
    if (isConversionCorrect(att.convAns[0], m.conversions[0].answer, m.conversions[0].toBase)) q1 += 2;
    if (isConversionCorrect(att.convAns[1], m.conversions[1].answer, m.conversions[1].toBase)) q1 += 2;

    // Q2a: Algorithm logic check = 2 pts
    const q2a = att.algoChoice === m.algorithmCheckCorrectIdx ? 2 : 0;

    // Q2b: C implementation automated tests = 4 pts
    let q2b = 0;
    if (tcResults && tcResults.length > 0) {
      const passedCount = tcResults.filter((r) => r.passed).length;
      q2b = Number(((passedCount / tcResults.length) * 4).toFixed(1));
    }

    const total = Number(Math.min(10, q1 + q2a + q2b).toFixed(1));
    return { q1, q2a, q2b, total };
  };

  const currentGrade = useMemo(
    () => computeGrade(model, attempt, attempt.testResults),
    [model, attempt]
  );

  const handleRunCustomCode = () => {
    playClickSfx();
    const res = runCCode(attempt.code, { stdin: attempt.stdin });
    updateAttempt(model.id, { runResult: res });
  };

  const handleSubmitModel = () => {
    playClickSfx();
    const tcResults = evaluateAllTestCases(model, attempt.code);
    const runRes = runCCode(attempt.code, { stdin: attempt.stdin });
    const updatedAtt: ModelAttempt = {
      ...attempt,
      runResult: runRes,
      testResults: tcResults,
      submitted: true,
    };
    const g = computeGrade(model, updatedAtt, tcResults);
    updateAttempt(model.id, {
      runResult: runRes,
      testResults: tcResults,
      submitted: true,
    });

    setSavedScores((prev) => {
      const next = { ...prev, [model.id]: g.total };
      saveCScores(next);
      const sum = Number(
        Object.values(next)
          .reduce((a, b) => a + (b || 0), 0)
          .toFixed(1)
      );
      onScoresChange?.(sum);
      return next;
    });

    toast.success(
      g.total >= 8
        ? `ممتاز يا بطل! درجتك ${g.total} / 10 في نموذج (${model.number}) — شوف الشرح المتحرك بالأسفل 🏆`
        : `تم تصحيح النموذج (${g.total} / 10) — راجع الشرح المتحرك للتحويلات والـ Flowchart وكود C بالأسفل!`
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRevealSolution = () => {
    playClickSfx();
    const tcResults = evaluateAllTestCases(model, attempt.code);
    updateAttempt(model.id, {
      testResults: tcResults,
      submitted: true,
    });
    toast.info(
      isAr
        ? "تم فتح الإجابة النموذجية والشرح التفاعلي المتحرك لكل خطوة!"
        : "Model solution and animated step-by-step visualizers unlocked!"
    );
  };

  const handleResetModel = () => {
    playClickSfx();
    setAttempts((prev) => ({
      ...prev,
      [model.id]: makeInitialAttempt(model),
    }));
  };

  const handleResetAllModels = () => {
    playClickSfx();
    const fresh: Record<string, ModelAttempt> = {};
    for (const m of C_PRACTICAL_EXAM_MODELS) fresh[m.id] = makeInitialAttempt(m);
    setAttempts(fresh);
    setSavedScores({});
    saveCScores({});
    onScoresChange?.(0);
    toast.info(isAr ? "تمت إعادة تعيين جميع النماذج الستة للبدء من جديد." : "All 6 models reset.");
  };

  const handleCopyModelSolution = () => {
    playClickSfx();
    navigator.clipboard.writeText(model.modelSolutionCode);
    setCopiedSolution(true);
    toast.success(isAr ? "تم نسخ كود C النموذجي" : "Model C code copied");
    setTimeout(() => setCopiedSolution(false), 1600);
  };

  const handleLoadModelSolutionToEditor = () => {
    playClickSfx();
    const res = runCCode(model.modelSolutionCode, { stdin: model.defaultStdin });
    const tcResults = evaluateAllTestCases(model, model.modelSolutionCode);
    updateAttempt(model.id, {
      code: model.modelSolutionCode,
      stdin: model.defaultStdin,
      runResult: res,
      testResults: tcResults,
    });
    toast.success(
      isAr
        ? "تم تحميل الحل النموذجي وتشغيله في المحرر — جرّب تعدّل المدخلات وتختبره بنفسك!"
        : "Loaded & executed model solution in editor!"
    );
  };

  const completedModelsCount = C_PRACTICAL_EXAM_MODELS.filter(
    (m) => savedScores[m.id] !== undefined
  ).length;
  const totalScore = Number(
    C_PRACTICAL_EXAM_MODELS.reduce((acc, m) => acc + (savedScores[m.id] ?? 0), 0).toFixed(1)
  );
  const totalPct = Math.round((totalScore / 60) * 100);

  const mcqScore = useMemo(() => {
    let correct = 0;
    for (const q of C_FINAL_QUIZ) {
      if (quizAnswers[q.id] === q.correctIndex) correct++;
    }
    return correct;
  }, [quizAnswers]);

  return (
    <div className="space-y-5">
      {/* Top General Self-Test Hub Header */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/35 bg-gradient-to-l from-amber-500/[0.10] via-background to-[#04AA6D]/[0.06] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
              <Trophy className="w-3.5 h-3.5" />
              {isAr ? "اختبر نفسك — نماذج عملي شاملة (CS 101)" : "Test Yourself — Comprehensive Practical Models (CS 101)"}
            </div>
            <h2 className="text-xl font-display font-extrabold text-foreground">
              {isAr
                ? "اختبر نفسك: 6 نماذج عملية كاملة (أنظمة العد + الخوارزمية + كود C)"
                : "Test Yourself: 6 Complete Practical Models (Number Systems + Algorithm + C Code)"}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {isAr
                ? "كل نموذج مصمّم كاختبار عملي متكامل من 10 درجات: مسألتان تحويل أنظمة عد (4 درجات) + تصميم الخوارزمية Flowchart/Pseudocode (درجتان) + كتابة وتشغيل كود C بتصحيح تلقائي (4 درجات)، وبعد التسليم يفتح لك الشرح التفاعلي المتحرك (Animation) لكل خطوة!"
                : "Each model is a full 10-mark practical self-test: 2 number conversions (4 pts) + Flowchart/Pseudocode algorithm (2 pts) + live auto-graded C code (4 pts), followed by animated step-by-step visual solutions!"}
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-secondary/80 p-1 border border-border/60 gap-1">
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setSubTab("models");
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                subTab === "models"
                  ? "bg-amber-500 text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              {isAr ? "اختبر نفسك (6 نماذج عملية)" : "6 Practical Models (/60)"}
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setSubTab("mcq");
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                subTab === "mcq"
                  ? "bg-[#04AA6D] text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ListChecks className="w-4 h-4" />
              {isAr ? "مراجعة سريعة (20 سؤال)" : "Quick Review (20 MCQs)"}
            </button>
          </div>
        </div>

        {/* 60-Mark Progress & 6 Model Selector Grid */}
        {subTab === "models" && (
          <>
            <div className="rounded-xl bg-background/80 border border-border/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex flex-col items-center justify-center shadow-sm shrink-0">
                  <span className="text-sm font-extrabold leading-none" dir="ltr">
                    {totalScore}
                  </span>
                  <span className="text-[10px] opacity-90 font-mono" dir="ltr">
                    / 60
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="text-xs sm:text-sm font-bold text-foreground">
                    {isAr
                      ? `مجموعك في النماذج: ${totalScore} / 60 (${totalPct}%) • أنجزت ${completedModelsCount} من 6 نماذج`
                      : `Total Score: ${totalScore} / 60 (${totalPct}%) • ${completedModelsCount}/6 Models Completed`}
                  </div>
                  <div className="w-56 sm:w-72 h-2 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-[#04AA6D] transition-all duration-500"
                      style={{ width: `${totalPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <Button size="sm" variant="outline" onClick={handleResetAllModels} className="gap-1.5 text-xs">
                <RotateCcw className="w-3.5 h-3.5" />
                {isAr ? "إعادة كل النماذج" : "Reset All Models"}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {C_PRACTICAL_EXAM_MODELS.map((m, idx) => {
                const isSelected = idx === activeModelIdx;
                const sc = savedScores[m.id];
                const isDone = sc !== undefined;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      setActiveModelIdx(idx);
                    }}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer space-y-1.5 ${
                      isSelected
                        ? "bg-[#04AA6D] text-white border-[#04AA6D] shadow-md shadow-emerald-600/20"
                        : isDone
                          ? "bg-emerald-500/10 border-emerald-500/40 text-foreground hover:bg-emerald-500/15"
                          : "bg-secondary/40 border-border/70 text-foreground hover:bg-secondary/80"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {isAr ? `نموذج ${m.number}` : `Model ${m.number}`} • {isAr ? m.badgeAr : m.badgeEn}
                      </span>
                      {isDone ? (
                        <span
                          dir="ltr"
                          className={`text-[11px] font-mono font-extrabold flex items-center gap-1 ${
                            isSelected ? "text-white" : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {sc}/10
                        </span>
                      ) : (
                        <span
                          className={`text-[10px] ${
                            isSelected ? "text-emerald-100" : "text-muted-foreground"
                          }`}
                        >
                          {isAr ? "10 درجات" : "10 pts"}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold leading-snug">
                      {m.number}. {isAr ? m.shortTitleAr : m.shortTitleEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* ==================== TAB 1: ACTIVE SELF-TEST MODEL ==================== */}
      {subTab === "models" && (
        <div className="space-y-5">
          {/* Post-Submit Grade Summary Banner */}
          {attempt.submitted && (
            <div className="glass-card rounded-2xl p-4 sm:p-5 border border-emerald-500/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full border-2 border-emerald-500 bg-background flex flex-col items-center justify-center shrink-0">
                  <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400" dir="ltr">
                    {currentGrade.total}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono" dir="ltr">
                    / 10
                  </span>
                </div>
                <div className="space-y-0.5">
                  <div className="font-extrabold text-sm sm:text-base text-foreground flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" />
                    {isAr ? model.titleAr : model.titleEn}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {isAr
                      ? `تحويل الأنظمة: ${currentGrade.q1}/4 • الخوارزمية: ${currentGrade.q2a}/2 • كود C: ${currentGrade.q2b}/4`
                      : `Conversions: ${currentGrade.q1}/4 • Algorithm: ${currentGrade.q2a}/2 • C Code: ${currentGrade.q2b}/4`}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="outline" onClick={handleResetModel} className="gap-1.5 text-xs">
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isAr ? "إعادة المحاولة" : "Retry Model"}
                </Button>
                {nextModel && (
                  <Button
                    size="sm"
                    onClick={() => {
                      playClickSfx();
                      setActiveModelIdx(activeModelIdx + 1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="gap-1.5 text-xs bg-[#04AA6D] hover:bg-[#059862] text-white"
                  >
                    {isAr ? `النموذج التالي: ${nextModel.shortTitleAr}` : `Next: ${nextModel.shortTitleEn}`}
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* QUESTION 1 (4 MARKS): 2 NUMBER SYSTEM CONVERSIONS */}
          <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[#04AA6D]/15 text-[#04AA6D] flex items-center justify-center shrink-0">
                  <Binary className="w-4 h-4" />
                </span>
                {isAr
                  ? "السؤال الأول (4 درجات): حوّل أنظمة العد التالية"
                  : "Question 1 (4 Marks): Convert the Following Numbering Systems"}
              </h3>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">
                {attempt.submitted ? `${currentGrade.q1} / 4` : isAr ? "4 درجات" : "4 Marks"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {model.conversions.map((conv, cIdx) => {
                const typed = attempt.convAns[cIdx];
                const ok = attempt.submitted && isConversionCorrect(typed, conv.answer, conv.toBase);
                const bad = attempt.submitted && !ok;
                return (
                  <div
                    key={conv.id}
                    className={`rounded-xl p-4 border space-y-2.5 ${
                      ok
                        ? "bg-emerald-500/10 border-emerald-500/40"
                        : bad
                          ? "bg-rose-500/10 border-rose-500/40"
                          : "bg-secondary/40 border-border/70"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-muted-foreground">
                        {isAr ? `مسألة (${cIdx + 1}) — درجتان` : `Problem (${cIdx + 1}) — 2 pts`}
                      </span>
                      {attempt.submitted &&
                        (ok ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500" />
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-base sm:text-lg font-extrabold" dir="ltr">
                      <span className="px-2.5 py-1 rounded-lg bg-background border border-border text-foreground">
                        ({conv.value})<sub className="text-xs text-[#04AA6D]">{conv.fromBase}</sub>
                      </span>
                      <span className="text-muted-foreground">→</span>
                      <div className="inline-flex items-baseline gap-1">
                        <span>(</span>
                        <input
                          type="text"
                          disabled={attempt.submitted}
                          value={typed}
                          onChange={(e) => {
                            const nextPair: [string, string] = [...attempt.convAns] as [string, string];
                            nextPair[cIdx] = e.target.value;
                            updateAttempt(model.id, { convAns: nextPair });
                          }}
                          placeholder="?"
                          className={`w-32 h-9 px-2.5 text-center rounded-lg border text-sm font-mono font-extrabold uppercase ${
                            ok
                              ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                              : bad
                                ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
                                : "bg-background border-border focus:outline-none focus:border-[#04AA6D]"
                          }`}
                        />
                        <span>)</span>
                        <sub className="text-xs text-amber-600 dark:text-amber-400">{conv.toBase}</sub>
                      </div>
                    </div>

                    {bad && (
                      <div className="text-center text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300" dir="ltr">
                        ✓ Correct Answer: ({conv.answer})_{conv.toBase}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Post-Submit Animated Step-by-Step Explainers for BOTH Conversions */}
            {attempt.submitted && (
              <div className="space-y-3 pt-2 border-t border-border/60">
                {model.conversions.map((conv) => (
                  <AnimatedConversionExplainer key={conv.id} question={conv} isAr={isAr} />
                ))}
              </div>
            )}
          </div>

          {/* QUESTION 2 (6 MARKS): ALGORITHM DESIGN (2) + C IMPLEMENTATION (4) */}
          <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#04AA6D]/15 text-[#04AA6D] flex items-center justify-center shrink-0">
                    <Code2 className="w-4 h-4" />
                  </span>
                  {isAr
                    ? `السؤال الثاني (6 درجات): ${model.shortTitleAr}`
                    : `Question 2 (6 Marks): ${model.shortTitleEn}`}
                </h3>
                <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
                  {isAr ? model.taskPromptAr : model.taskPromptEn}
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">
                {attempt.submitted ? `${Number((currentGrade.q2a + currentGrade.q2b).toFixed(1))} / 6` : isAr ? "6 درجات" : "6 Marks"}
              </span>
            </div>

            {/* Requirements & Sample IO */}
            <div className="rounded-xl bg-secondary/40 border border-border/60 p-3.5 space-y-2">
              <ul className="list-disc ps-5 space-y-1 text-xs sm:text-sm text-foreground/90">
                {(isAr ? model.taskBulletsAr : model.taskBulletsEn).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              <div
                dir="ltr"
                className="rounded-lg bg-[#0d1117] border border-slate-700/80 px-3 py-1.5 font-mono text-xs text-emerald-300"
              >
                Sample: {model.sampleIO}
              </div>
            </div>

            {/* Q2 PART A: ALGORITHM (PSEUDOCODE / FLOWCHART) — 2 MARKS */}
            <div className="space-y-3 pt-2 border-t border-border/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
                  <GitBranch className="w-4 h-4 text-[#04AA6D]" />
                  {isAr
                    ? `الخطوة (1) — تصميم الخوارزمية (${model.algorithmArtifact === "flowchart" ? "Flowchart" : model.algorithmArtifact === "pseudocode" ? "Pseudocode" : "Flowchart & Pseudocode"}) — درجتان:`
                    : `Step (1) — Algorithm Design (${model.algorithmArtifact}) — 2 Marks:`}
                </h4>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                  {attempt.submitted ? `${currentGrade.q2a} / 2` : isAr ? "درجتان" : "2 pts"}
                </span>
              </div>

              {/* Optional Student Scratchpad for Pseudocode / Flowchart Steps */}
              <textarea
                rows={3}
                disabled={attempt.submitted}
                value={attempt.pseudoDraft}
                onChange={(e) => updateAttempt(model.id, { pseudoDraft: e.target.value })}
                placeholder={
                  isAr
                    ? "اكتب مسودة خطوات الحل (START → READ → شرط/لوب → PRINT → END) للتدريب — اختياري..."
                    : "Draft your Pseudocode / Flowchart steps here (optional practice)..."
                }
                className="w-full rounded-xl bg-background/80 border border-border/70 px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#04AA6D]"
              />

              {/* Graded Algorithm Comprehension Check */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-foreground">
                  {isAr ? model.algorithmCheckPromptAr : model.algorithmCheckPromptEn}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(isAr ? model.algorithmCheckOptionsAr : model.algorithmCheckOptionsEn).map((opt, idx) => {
                    const picked = attempt.algoChoice === idx;
                    const isRight = idx === model.algorithmCheckCorrectIdx;
                    let cls = "border-border/70 bg-background/70 hover:border-[#04AA6D]/50";
                    if (!attempt.submitted && picked) {
                      cls = "border-[#04AA6D] bg-[#04AA6D]/12 text-[#04AA6D] dark:text-emerald-300 font-bold";
                    } else if (attempt.submitted) {
                      if (isRight) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold";
                      else if (picked) cls = "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300";
                      else cls = "border-border/40 opacity-60";
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={attempt.submitted}
                        onClick={() => {
                          playClickSfx();
                          updateAttempt(model.id, { algoChoice: idx });
                        }}
                        className={`text-start px-3 py-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{opt}</span>
                        {attempt.submitted && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                        {attempt.submitted && picked && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Post-Submit Animated Flowchart + Pseudocode + Live Variable Trace */}
              {attempt.submitted && <AnimatedAlgorithmFlowchart model={model} isAr={isAr} />}
            </div>

            {/* Q2 PART B: LIVE C CODE EDITOR + AUTO-GRADED TEST CASES — 4 MARKS */}
            <div className="space-y-3 pt-3 border-t border-border/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-[#04AA6D]" />
                  {isAr
                    ? "الخطوة (2) — اكتب وجرّب الكود بلغة C (تصحيح تلقائي بـ Test Cases — 4 درجات):"
                    : "Step (2) — Implement & Run in C (Auto-Graded Test Cases — 4 Marks):"}
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                    {attempt.submitted ? `${currentGrade.q2b} / 4` : isAr ? "4 درجات" : "4 pts"}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleRunCustomCode}
                    className="h-8 text-xs gap-1.5 bg-[#04AA6D] hover:bg-[#059862] text-white"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {isAr ? "تشغيل كودك ❯" : "Run Your C Code ❯"}
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden border border-slate-700/80 grid grid-cols-1 xl:grid-cols-12">
                <div className="xl:col-span-7 bg-[#0d1117] p-3.5 border-b xl:border-b-0 xl:border-e border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400" dir="ltr">
                    <span>main.c (Editable)</span>
                    <span>{attempt.code.split("\n").length} lines</span>
                  </div>
                  <textarea
                    dir="ltr"
                    spellCheck={false}
                    value={attempt.code}
                    onChange={(e) => updateAttempt(model.id, { code: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Tab") {
                        e.preventDefault();
                        const el = e.currentTarget;
                        const s = el.selectionStart;
                        const end = el.selectionEnd;
                        const updated = attempt.code.slice(0, s) + "    " + attempt.code.slice(end);
                        updateAttempt(model.id, { code: updated });
                        requestAnimationFrame(() => {
                          el.selectionStart = el.selectionEnd = s + 4;
                        });
                      }
                    }}
                    rows={13}
                    className="w-full bg-transparent text-[#e6edf3] font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none resize-y"
                  />
                  <div className="pt-2 border-t border-slate-800 space-y-1">
                    <label className="text-[11px] text-emerald-400 block">
                      {isAr ? "مدخلات التجربة (scanf stdin — افصل بين القيم بمسافة):" : "Test stdin for scanf():"}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={attempt.stdin}
                      onChange={(e) => updateAttempt(model.id, { stdin: e.target.value })}
                      className="w-full h-8 rounded-lg bg-slate-900 border border-slate-700 px-2.5 text-xs font-mono text-white"
                    />
                  </div>
                </div>

                <div className="xl:col-span-5 bg-[#161b22] p-3.5 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-300 border-b border-slate-800 pb-2 flex items-center justify-between">
                      <span>{isAr ? "ناتج التشغيل (Output)" : "Console Output"}</span>
                      {attempt.runResult && (
                        <span className="font-mono text-[11px] text-emerald-400">
                          {attempt.runResult.durationMs}ms
                        </span>
                      )}
                    </div>
                    {!attempt.runResult ? (
                      <p className="text-xs text-slate-400 py-5 text-center">
                        {isAr ? "اضغط «تشغيل كودك ❯» لاختبار برنامجك قبل التسليم." : "Click 'Run Your C Code' to test."}
                      </p>
                    ) : attempt.runResult.ok ? (
                      <pre dir="ltr" className="text-xs font-mono text-emerald-300 whitespace-pre-wrap leading-relaxed">
                        {attempt.runResult.output || "(No output)"}
                      </pre>
                    ) : (
                      <div className="text-xs font-mono text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-lg p-2.5">
                        {attempt.runResult.error}
                      </div>
                    )}
                  </div>

                  {/* Automated Test Cases Panel (shown once submitted) */}
                  {attempt.testResults && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-800">
                      <div className="text-[11px] font-bold text-slate-300">
                        {isAr ? "نتائج الاختبارات التلقائية (Auto-Grader):" : "Automated Test Cases:"}
                      </div>
                      {model.testCases.map((tc, idx) => {
                        const r = attempt.testResults![idx];
                        return (
                          <div
                            key={idx}
                            className={`rounded-lg px-2.5 py-1.5 text-[11px] border flex items-center justify-between gap-2 ${
                              r.passed
                                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                                : "bg-rose-500/15 border-rose-500/40 text-rose-300"
                            }`}
                          >
                            <span className="truncate">{isAr ? tc.labelAr : tc.labelEn}</span>
                            {r.passed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5 shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Post-Submit Interactive Step-by-Step Model C Solution */}
              {attempt.submitted && (
                <div className="space-y-2.5 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#04AA6D] dark:text-emerald-400 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      {isAr
                        ? "الحل النموذجي بلغة C مع الشرح التفاعلي سطر بسطر:"
                        : "Model C Solution with Interactive Step-by-Step Breakdown:"}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleLoadModelSolutionToEditor}
                      className="gap-1.5 text-xs border-[#04AA6D]/40 text-[#04AA6D] hover:bg-[#04AA6D]/10"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {isAr ? "تحميل الحل وتشغيله في المحرر" : "Load & Run Model Solution"}
                    </Button>
                  </div>

                  <InteractiveCodeCard
                    blockKey={`c-model-sol-${model.id}`}
                    language="c"
                    isAr={isAr}
                    textDir={isAr ? "rtl" : "ltr"}
                    title={
                      isAr
                        ? `كود C النموذجي — ${model.shortTitleAr}`
                        : `Model C Code — ${model.shortTitleEn}`
                    }
                    code={model.modelSolutionCode}
                    copied={copiedSolution}
                    onCopy={handleCopyModelSolution}
                    explicitSteps={model.modelSolutionSteps}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Bottom Submit / Reveal Actions */}
          {!attempt.submitted && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button
                size="lg"
                onClick={handleSubmitModel}
                className="gap-2 bg-gradient-to-r from-[#04AA6D] to-teal-600 hover:from-[#059862] hover:to-teal-500 text-white px-8 shadow-md shadow-emerald-600/20"
              >
                <CheckCircle2 className="w-5 h-5" />
                {isAr
                  ? `تسليم وتصحيح نموذج (${model.number}) وعرض الشرح المتحرك`
                  : `Submit Model (${model.number}) & Show Animated Solution`}
              </Button>
              <Button size="lg" variant="outline" onClick={handleRevealSolution} className="gap-1.5 text-xs sm:text-sm">
                <Eye className="w-4 h-4" />
                {isAr ? "عرض الإجابة والشرح المتحرك" : "Show Animated Solution"}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: 20-QUESTION RAPID REVIEW BANK ==================== */}
      {subTab === "mcq" && (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#04AA6D]" />
              {isAr
                ? "مراجعة سريعة — 20 سؤال اختيار من متعدد تغطي سكاشن لغة C (سكشن 5 إلى 11)"
                : "Quick Review — 20 MCQs Covering C Sections 5–11"}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
                {isAr
                  ? `تمت الإجابة: ${Object.keys(quizAnswers).length} / ${C_FINAL_QUIZ.length}`
                  : `Answered: ${Object.keys(quizAnswers).length} / ${C_FINAL_QUIZ.length}`}
              </span>
              {quizSubmitted && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    playClickSfx();
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="gap-1.5 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isAr ? "إعادة" : "Reset"}
                </Button>
              )}
            </div>
          </div>

          {quizSubmitted && (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center gap-3">
              <Award className="w-9 h-9 text-amber-500 shrink-0" />
              <div>
                <div className="text-base font-extrabold text-foreground">
                  {isAr ? "نتيجتك:" : "Score:"} {mcqScore} / {C_FINAL_QUIZ.length} (
                  {Math.round((mcqScore / C_FINAL_QUIZ.length) * 100)}%)
                </div>
                <div className="text-xs text-muted-foreground">
                  {mcqScore >= 14
                    ? "🎓 ممتاز! انتقل لـ «اختبر نفسك (6 نماذج عملية)» للتدرّب على المسائل الكاملة!"
                    : "راجع الشرح تحت كل سؤال وحاول تاني."}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {C_FINAL_QUIZ.map((q) => {
              const picked = quizAnswers[q.id];
              return (
                <div key={q.id} className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-foreground leading-relaxed">
                      <span className="text-primary me-1.5">س{q.id}.</span>
                      {q.question}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0">
                      {q.topic}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => {
                      const isSelected = picked === idx;
                      const isRight = idx === q.correctIndex;
                      let styleCls = "border-border/70 bg-background/70 hover:border-primary/40";
                      if (!quizSubmitted && isSelected) {
                        styleCls = "border-primary bg-primary/12 text-primary font-semibold";
                      } else if (quizSubmitted) {
                        if (isRight) styleCls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold";
                        else if (isSelected) styleCls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                        else styleCls = "border-border/40 opacity-65";
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => {
                            playClickSfx();
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }));
                          }}
                          className={`text-start px-3 py-2 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${styleCls}`}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                          {quizSubmitted && isSelected && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div className="text-xs text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2">
                      <strong className="text-foreground">الشرح: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!quizSubmitted && (
            <div className="flex justify-center pt-2">
              <Button
                size="lg"
                onClick={() => {
                  playClickSfx();
                  setQuizSubmitted(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="gap-2 bg-[#04AA6D] hover:bg-[#059862] text-white px-8"
              >
                <CheckCircle2 className="w-5 h-5" />
                {isAr ? "تصحيح المراجعة السريعة" : "Grade Quick Review"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
