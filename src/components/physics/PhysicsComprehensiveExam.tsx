import { useState, useMemo, useCallback } from "react";
import {
  Trophy,
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Shuffle,
  ChevronLeft,
  Eye,
  Cable,
  PenTool,
  ListChecks,
  Sparkles,
  FileCheck2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { playClickSfx } from "@/hooks/use-sfx";
import {
  PHYSICS_EXPERIMENTS,
  PHYSICS_LAB_QUIZ,
  type PhysicsExperimentId,
} from "@/data/physics-lab-data";
import { buildExamScenario, isCloseEnough } from "@/lib/physics-exam-scenarios";
import type { CircuitValidationResult } from "@/lib/physics-circuit-validator";
import { PhysicsCircuitBuilder } from "./PhysicsCircuitBuilder";
import { PhysicsCircuitDiagram } from "./PhysicsCircuitDiagram";
import { PhysicsGraphPlotter } from "./PhysicsGraphPlotter";

interface PhysicsComprehensiveExamProps {
  isAr: boolean;
  onScoresChange?: (totalScoreOutOf40: number, completedModelsCount: number) => void;
}

interface ModelAttemptState {
  tableAns1: Record<number, string>;
  tableAns2: Record<number, string>;
  axesChoice: number | null;
  finalAns: string;
  secondaryAns: string;
  unitChoice: number | null;
  submitted: boolean;
  sketchSelfVerified: boolean;
  builderMode: "wire" | "draw";
  sketchStrokeCount: number;
  circuitScorePct: number;
  circuitValid: boolean;
  resetToken: number;
}

const COMP_SCORES_STORAGE_KEY = "cic_physics_comp_exam_scores_v1";

function createInitialAttempt(): ModelAttemptState {
  return {
    tableAns1: {},
    tableAns2: {},
    axesChoice: null,
    finalAns: "",
    secondaryAns: "",
    unitChoice: null,
    submitted: false,
    sketchSelfVerified: false,
    builderMode: "wire",
    sketchStrokeCount: 0,
    circuitScorePct: 0,
    circuitValid: false,
    resetToken: 0,
  };
}

function loadSavedModelScores(): Partial<Record<PhysicsExperimentId, number>> {
  try {
    const raw = localStorage.getItem(COMP_SCORES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveModelScores(scores: Partial<Record<PhysicsExperimentId, number>>) {
  try {
    localStorage.setItem(COMP_SCORES_STORAGE_KEY, JSON.stringify(scores));
  } catch {}
}

export function PhysicsComprehensiveExam({
  isAr,
  onScoresChange,
}: PhysicsComprehensiveExamProps) {
  const [subTab, setSubTab] = useState<"models" | "mcq">("models");
  const [activeExpId, setActiveExpId] = useState<PhysicsExperimentId>("voltmeter-rv");
  const [seedOffset, setSeedOffset] = useState<number>(0);
  const [savedScores, setSavedScores] = useState<Partial<Record<PhysicsExperimentId, number>>>(() =>
    loadSavedModelScores()
  );

  // Per-experiment exam attempt state (preserved when switching between Models 1..4)
  const [attempts, setAttempts] = useState<Record<PhysicsExperimentId, ModelAttemptState>>({
    "voltmeter-rv": createInitialAttempt(),
    "meter-bridge": createInitialAttempt(),
    "galvanometer-sensitivity": createInitialAttempt(),
    "ohms-law": createInitialAttempt(),
  });

  // Secondary 20-question rapid review state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const activeExpIndex = PHYSICS_EXPERIMENTS.findIndex((e) => e.id === activeExpId);
  const activeExp = PHYSICS_EXPERIMENTS[activeExpIndex] || PHYSICS_EXPERIMENTS[0];
  const nextExp =
    activeExpIndex >= 0 && activeExpIndex < PHYSICS_EXPERIMENTS.length - 1
      ? PHYSICS_EXPERIMENTS[activeExpIndex + 1]
      : null;

  const scenario = useMemo(
    () => buildExamScenario(activeExpId, seedOffset + activeExpIndex),
    [activeExpId, seedOffset, activeExpIndex]
  );

  const attempt = attempts[activeExpId];

  const updateAttempt = useCallback(
    (expId: PhysicsExperimentId, patch: Partial<ModelAttemptState>) => {
      setAttempts((prev) => ({
        ...prev,
        [expId]: { ...prev[expId], ...patch },
      }));
    },
    []
  );

  const handleValidationChange = useCallback(
    (res: CircuitValidationResult) => {
      setAttempts((prev) => {
        const cur = prev[activeExpId];
        if (cur.circuitScorePct === res.score && cur.circuitValid === res.valid) return prev;
        return {
          ...prev,
          [activeExpId]: {
            ...cur,
            circuitScorePct: res.score,
            circuitValid: res.valid,
          },
        };
      });
    },
    [activeExpId]
  );

  const handleSketchStrokeCountChange = useCallback(
    (count: number) => {
      setAttempts((prev) => {
        const cur = prev[activeExpId];
        if (cur.sketchStrokeCount === count) return prev;
        return {
          ...prev,
          [activeExpId]: { ...cur, sketchStrokeCount: count },
        };
      });
    },
    [activeExpId]
  );

  const handleModeTabChange = useCallback(
    (tab: "wire" | "draw") => {
      setAttempts((prev) => {
        const cur = prev[activeExpId];
        if (cur.builderMode === tab) return prev;
        return {
          ...prev,
          [activeExpId]: { ...cur, builderMode: tab },
        };
      });
    },
    [activeExpId]
  );

  // Calculate exact grade out of 10 for the current model
  const grade = useMemo(() => {
    // Part 1 (4 pts): Wire netlist auto-score OR freehand sketch verified by student after comparing with Figure (1)
    const wirePts = Number(((attempt.circuitScorePct / 100) * 4).toFixed(1));
    const sketchPts =
      attempt.sketchStrokeCount >= 2 && attempt.sketchSelfVerified
        ? 4
        : attempt.sketchStrokeCount >= 2
          ? 2
          : 0;
    const part1 = Math.max(wirePts, attempt.builderMode === "draw" ? sketchPts : wirePts);

    // Part 2 (3 pts): Table calculation cells
    let totalCells = 0;
    let rightCells = 0;
    scenario.tableRows.forEach((r, idx) => {
      totalCells++;
      if (isCloseEnough(attempt.tableAns1[idx] || "", r.expected)) rightCells++;
      if (r.expected2 !== undefined) {
        totalCells++;
        if (isCloseEnough(attempt.tableAns2[idx] || "", r.expected2)) rightCells++;
      }
    });
    const part2 = totalCells > 0 ? Number(((rightCells / totalCells) * 3).toFixed(1)) : 0;

    // Part 3 (3 pts): Axes (1) + Final Result(s) (1.5) + Unit (0.5)
    let part3 = 0;
    if (attempt.axesChoice === scenario.correctAxesIdx) part3 += 1;
    if (scenario.expectedSecondary !== undefined) {
      if (isCloseEnough(attempt.finalAns, scenario.expectedFinal)) part3 += 1;
      if (isCloseEnough(attempt.secondaryAns, scenario.expectedSecondary)) part3 += 0.5;
    } else if (isCloseEnough(attempt.finalAns, scenario.expectedFinal)) {
      part3 += 1.5;
    }
    if (attempt.unitChoice === scenario.correctUnitIdx) part3 += 0.5;

    const total = Number(Math.min(10, part1 + part2 + part3).toFixed(1));
    return { part1, part2, part3, total };
  }, [attempt, scenario]);

  const persistScore = (expId: PhysicsExperimentId, score: number) => {
    setSavedScores((prev) => {
      const next = { ...prev, [expId]: score };
      saveModelScores(next);
      const completed = Object.keys(next).length;
      const sum = Number(
        Object.values(next)
          .reduce((a, b) => a + (b || 0), 0)
          .toFixed(1)
      );
      onScoresChange?.(sum, completed);
      return next;
    });
  };

  const handleSubmitModel = () => {
    playClickSfx();
    updateAttempt(activeExpId, { submitted: true });
    persistScore(activeExpId, grade.total);
    toast.success(
      grade.total >= 8.5
        ? `عاش يا بطل! جبت ${grade.total} / 10 في نموذج تجربة ${activeExp.number}! 🏆`
        : `تم تصحيح النموذج (${grade.total} / 10) — راجع الدائرة النموذجية والرسم البياني بالأسفل.`
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleSketchVerified = () => {
    playClickSfx();
    const nextVal = !attempt.sketchSelfVerified;
    updateAttempt(activeExpId, { sketchSelfVerified: nextVal });
    if (attempt.submitted) {
      const wirePts = Number(((attempt.circuitScorePct / 100) * 4).toFixed(1));
      const newSketchPts = attempt.sketchStrokeCount >= 2 && nextVal ? 4 : 2;
      const newPart1 = Math.max(wirePts, newSketchPts);
      const newTotal = Number(Math.min(10, newPart1 + grade.part2 + grade.part3).toFixed(1));
      persistScore(activeExpId, newTotal);
    }
  };

  const handleRevealModelAnswers = () => {
    playClickSfx();
    const t1: Record<number, string> = {};
    const t2: Record<number, string> = {};
    scenario.tableRows.forEach((r, idx) => {
      t1[idx] = String(r.expected);
      if (r.expected2 !== undefined) t2[idx] = String(r.expected2);
    });
    updateAttempt(activeExpId, {
      tableAns1: t1,
      tableAns2: t2,
      axesChoice: scenario.correctAxesIdx,
      finalAns: String(scenario.expectedFinal),
      secondaryAns: scenario.expectedSecondary !== undefined ? String(scenario.expectedSecondary) : "",
      unitChoice: scenario.correctUnitIdx,
      submitted: true,
    });
    toast.info(
      isAr
        ? "تم عرض الحل النموذجي للجدول والنواتج — ويمكنك الآن الضغط على «عرض التوصيلة النموذجية (الحل)» داخل لوحة الدائرة!"
        : "Model answers revealed! You can now also click 'Show Model Solution' in the circuit workbench."
    );
  };

  const handleResetCurrentModel = (newNumbers = false) => {
    playClickSfx();
    if (newNumbers) setSeedOffset((s) => s + 1);
    setAttempts((prev) => ({
      ...prev,
      [activeExpId]: {
        ...createInitialAttempt(),
        resetToken: prev[activeExpId].resetToken + 1,
      },
    }));
  };

  const handleRegenerateAllModels = () => {
    playClickSfx();
    setSeedOffset((s) => s + 1);
    setAttempts((prev) => ({
      "voltmeter-rv": { ...createInitialAttempt(), resetToken: prev["voltmeter-rv"].resetToken + 1 },
      "meter-bridge": { ...createInitialAttempt(), resetToken: prev["meter-bridge"].resetToken + 1 },
      "galvanometer-sensitivity": {
        ...createInitialAttempt(),
        resetToken: prev["galvanometer-sensitivity"].resetToken + 1,
      },
      "ohms-law": { ...createInitialAttempt(), resetToken: prev["ohms-law"].resetToken + 1 },
    }));
    setSavedScores({});
    saveModelScores({});
    onScoresChange?.(0, 0);
    toast.success(
      isAr
        ? "تم توليد امتحان عملي شامل جديد بأرقام مختلفة لكل التجارب الأربع! 🎲"
        : "Generated a brand-new 4-model comprehensive exam with fresh lab numbers!"
    );
  };

  const completedModelsCount = PHYSICS_EXPERIMENTS.filter(
    (e) => savedScores[e.id] !== undefined
  ).length;
  const totalExamScore = Number(
    PHYSICS_EXPERIMENTS.reduce((acc, e) => acc + (savedScores[e.id] ?? 0), 0).toFixed(1)
  );
  const totalPct = Math.round((totalExamScore / 40) * 100);

  const mcqScore = useMemo(() => {
    let correct = 0;
    for (const q of PHYSICS_LAB_QUIZ) {
      if (quizAnswers[q.id] === q.correctIndex) correct++;
    }
    return correct;
  }, [quizAnswers]);

  return (
    <div className="space-y-5">
      {/* Top Comprehensive Exam Hub Banner */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/35 bg-gradient-to-l from-amber-500/[0.10] via-background to-[#04AA6D]/[0.06] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
              <Trophy className="w-3.5 h-3.5" />
              {isAr ? "الامتحان العملي الشامل — BS 121 (4 نماذج كاملة)" : "Comprehensive Practical Exam — BS 121 (4 Full Models)"}
            </div>
            <h2 className="text-xl font-display font-extrabold text-foreground">
              {isAr
                ? "امتحان عملي شامل للفيزياء: ارسم كل تجربة واستخرج نواتجها (40 درجة)"
                : "Comprehensive Physics Practical Exam: Build/Draw Every Circuit & Compute Results (/40)"}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {isAr
                ? "4 نماذج عملية كاملة تغطي كل تجارب المنهج: في كل نموذج بتركّب أو ترسم الدائرة بنفسك (4 درجات) + تكمل جدول القراءات (3 درجات) + تحدد المحاور وتطلع النواتج النهائية والوحدة (3 درجات)!"
                : "4 complete hands-on exam models covering every experiment: wire/sketch the circuit (4 pts) + complete the observation table (3 pts) + pick axes, results & units (3 pts)!"}
            </p>
          </div>

          {/* Sub-tab Switcher: 4 Full Practical Models vs 20-Q Rapid Review */}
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
              {isAr ? "نماذج الامتحان الشامل (4 × 10)" : "4 Full Exam Models (/40)"}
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

        {/* Comprehensive 40-Mark Scoreboard + 4 Model Cards */}
        {subTab === "models" && (
          <>
            <div className="rounded-xl bg-background/80 border border-border/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex flex-col items-center justify-center shadow-sm shrink-0">
                  <span className="text-sm font-extrabold leading-none" dir="ltr">
                    {totalExamScore}
                  </span>
                  <span className="text-[10px] opacity-90 font-mono" dir="ltr">
                    / 40
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="text-xs sm:text-sm font-bold text-foreground">
                    {isAr
                      ? `مجموع الامتحان الشامل: ${totalExamScore} / 40 (${totalPct}%) • تم تسليم ${completedModelsCount} من 4 نماذج`
                      : `Comprehensive Total: ${totalExamScore} / 40 (${totalPct}%) • ${completedModelsCount}/4 Models Submitted`}
                  </div>
                  <div className="w-56 sm:w-72 h-2 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-[#04AA6D] transition-all duration-500"
                      style={{ width: `${totalPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleRegenerateAllModels}
                  className="gap-1.5 text-xs"
                >
                  <Shuffle className="w-3.5 h-3.5 text-amber-500" />
                  {isAr ? "توليد امتحان جديد (أرقام جديدة)" : "New Exam Attempt 🎲"}
                </Button>
              </div>
            </div>

            {/* 4 Exam Model Switcher Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {PHYSICS_EXPERIMENTS.map((exp, idx) => {
                const isSelected = exp.id === activeExpId;
                const modelScore = savedScores[exp.id];
                const isDone = modelScore !== undefined;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      setActiveExpId(exp.id);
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
                        {isAr ? `نموذج ${idx + 1} (10 درجات)` : `Model ${idx + 1} (10 pts)`}
                      </span>
                      {isDone ? (
                        <span
                          dir="ltr"
                          className={`text-[11px] font-mono font-extrabold flex items-center gap-1 ${
                            isSelected ? "text-white" : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {modelScore}/10
                        </span>
                      ) : (
                        <span
                          className={`text-[10px] ${
                            isSelected ? "text-emerald-100" : "text-muted-foreground"
                          }`}
                        >
                          {isAr ? "لم يُحل" : "Pending"}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold leading-snug">
                      {exp.number}. {isAr ? exp.shortTitleAr : exp.shortTitleEn}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* All 4 Models Completed Trophy Banner */}
            {completedModelsCount === 4 && (
              <div className="rounded-xl p-4 border border-emerald-500/45 bg-emerald-500/15 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Award className="w-10 h-10 text-amber-500 shrink-0" />
                  <div>
                    <div className="text-sm sm:text-base font-extrabold text-foreground">
                      {totalExamScore >= 34
                        ? `🎓 ممتاز يا بطل! أنهيت الـ 4 نماذج بدرجة ${totalExamScore} / 40 (${totalPct}%) — جاهز تقفّل امتحان العملي!`
                        : `أتممت الـ 4 نماذج بدرجة ${totalExamScore} / 40 (${totalPct}%) — راجع النماذج الأقل درجة وحاول تاني!`}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {PHYSICS_EXPERIMENTS.map(
                        (e, i) => `نموذج ${i + 1}: ${savedScores[e.id] ?? 0}/10`
                      ).join(" • ")}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ==================== TAB 1: 4 FULL PRACTICAL EXAM MODELS ==================== */}
      {subTab === "models" && (
        <div className="space-y-5">
          {/* Post-Submit Grade Summary Banner for Active Model */}
          {attempt.submitted && (
            <div className="glass-card rounded-2xl p-4 sm:p-5 border border-emerald-500/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full border-2 border-emerald-500 bg-background flex flex-col items-center justify-center shrink-0">
                  <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400" dir="ltr">
                    {grade.total}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono" dir="ltr">
                    / 10
                  </span>
                </div>
                <div className="space-y-0.5">
                  <div className="font-extrabold text-sm sm:text-base text-foreground flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" />
                    {isAr
                      ? `نتيجة نموذج (${activeExp.number}): ${activeExp.shortTitleAr}`
                      : `Model (${activeExp.number}) Score: ${activeExp.shortTitleEn}`}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {isAr
                      ? `رسم/تركيب الدائرة: ${grade.part1}/4 • جدول القراءات: ${grade.part2}/3 • المحاور والنواتج: ${grade.part3}/3`
                      : `Circuit Build/Draw: ${grade.part1}/4 • Data Table: ${grade.part2}/3 • Axes & Results: ${grade.part3}/3`}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleResetCurrentModel(true)}
                  className="gap-1.5 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isAr ? "إعادة بأرقام جديدة" : "Retry New Numbers"}
                </Button>
                {nextExp && (
                  <Button
                    size="sm"
                    onClick={() => {
                      playClickSfx();
                      setActiveExpId(nextExp.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="gap-1.5 text-xs bg-[#04AA6D] hover:bg-[#059862] text-white"
                  >
                    {isAr ? `النموذج التالي: ${nextExp.shortTitleAr}` : `Next Model: ${nextExp.shortTitleEn}`}
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* QUESTION 1 (4 MARKS): BUILD OR DRAW THE CIRCUIT YOURSELF */}
          <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#04AA6D]/15 text-[#04AA6D] flex items-center justify-center text-xs font-extrabold shrink-0">
                    1
                  </span>
                  {isAr
                    ? `السؤال الأول (4 درجات): ارسم أو ركّب الدائرة الكهربائية لتجربة «${activeExp.shortTitleAr}»`
                    : `Question 1 (4 Marks): Wire or Draw the Circuit for "${activeExp.shortTitleEn}"`}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {isAr
                    ? "ركّب المكوّنات ووصّلها بالأسلاك ليصحّحها النظام كهربائياً (4/4 تلقائياً)، أو بدّل للرسم الحر بالقلم وارسم الشكل (1) من ذاكرتك!"
                    : "Wire the components for automatic 4/4 electrical grading, or switch to Freehand Sketch to draw Figure (1) from memory!"}
                </p>
              </div>
              <span
                className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full ${
                  attempt.submitted
                    ? grade.part1 >= 3.5
                      ? "bg-emerald-500 text-white"
                      : "bg-amber-500 text-white"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {attempt.submitted ? `${grade.part1} / 4` : isAr ? "4 درجات" : "4 Marks"}
              </span>
            </div>

            <PhysicsCircuitBuilder
              isAr={isAr}
              initialExpId={activeExpId}
              embeddedExamMode
              allowModelReveal={attempt.submitted}
              resetToken={attempt.resetToken}
              onValidationChange={handleValidationChange}
              onSketchStrokeCountChange={handleSketchStrokeCountChange}
              onModeTabChange={handleModeTabChange}
            />

            {/* Post-submit Official Figure (1) Side-by-Side Comparison + Self-Check for Freehand Sketch */}
            {attempt.submitted && (
              <div className="rounded-xl border border-[#04AA6D]/35 bg-[#04AA6D]/[0.05] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
                    {attempt.builderMode === "draw" ? (
                      <PenTool className="w-4 h-4 text-[#04AA6D]" />
                    ) : (
                      <Cable className="w-4 h-4 text-[#04AA6D]" />
                    )}
                    {isAr
                      ? "الدائرة النموذجية الرسمية — الشكل (1) للمقارنة:"
                      : "Official Model Circuit — Figure (1) for Comparison:"}
                  </div>
                  {attempt.builderMode === "draw" && attempt.sketchStrokeCount >= 2 && (
                    <Button
                      size="sm"
                      variant={attempt.sketchSelfVerified ? "default" : "outline"}
                      onClick={handleToggleSketchVerified}
                      className={`gap-1.5 text-xs ${
                        attempt.sketchSelfVerified ? "bg-[#04AA6D] hover:bg-[#059862] text-white" : ""
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {attempt.sketchSelfVerified
                        ? isAr
                          ? "تم اعتماد رسمتي اليدوية (4/4 ✓)"
                          : "Sketch Verified (4/4 ✓)"
                        : isAr
                          ? "رسمتي مطابقة للشكل (1) — احتسب 4/4"
                          : "My Sketch Matches Figure (1) — Claim 4/4"}
                    </Button>
                  )}
                </div>
                <div className="max-w-xl mx-auto">
                  <PhysicsCircuitDiagram experimentId={activeExpId} isAr={isAr} />
                </div>
              </div>
            )}
          </div>

          {/* QUESTION 2 (3 MARKS): COMPLETE OBSERVATION TABLE */}
          <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[#04AA6D]/15 text-[#04AA6D] flex items-center justify-center text-xs font-extrabold shrink-0">
                  2
                </span>
                {isAr
                  ? "السؤال الثاني (3 درجات): احسب وأكمل جدول القراءات العملية"
                  : "Question 2 (3 Marks): Calculate & Complete the Observation Table"}
              </h3>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">
                {attempt.submitted ? `${grade.part2} / 3` : isAr ? "3 درجات" : "3 Marks"}
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border/70">
              <table className="w-full text-xs text-center" dir="ltr">
                <thead className="bg-secondary/80 font-bold">
                  <tr>
                    {scenario.tableHeaders.map((h, i) => (
                      <th key={i} className="py-2.5 px-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50 font-mono">
                  {scenario.tableRows.map((row, idx) => {
                    const ok1 = attempt.submitted && isCloseEnough(attempt.tableAns1[idx] || "", row.expected);
                    const bad1 = attempt.submitted && !ok1;
                    const ok2 =
                      row.expected2 !== undefined &&
                      attempt.submitted &&
                      isCloseEnough(attempt.tableAns2[idx] || "", row.expected2);
                    const bad2 = row.expected2 !== undefined && attempt.submitted && !ok2;

                    return (
                      <tr key={idx}>
                        {row.given.map((g, gi) => (
                          <td key={gi} className="py-2 px-3 font-bold text-foreground">
                            {g}
                          </td>
                        ))}
                        <td className="py-2 px-3">
                          <div className="flex flex-col items-center gap-1">
                            <input
                              type="text"
                              inputMode="decimal"
                              disabled={attempt.submitted}
                              value={attempt.tableAns1[idx] ?? ""}
                              onChange={(e) =>
                                updateAttempt(activeExpId, {
                                  tableAns1: { ...attempt.tableAns1, [idx]: e.target.value },
                                })
                              }
                              placeholder={scenario.missingColLabel}
                              className={`w-28 h-8 px-2 text-center rounded-lg border text-xs font-mono font-bold ${
                                ok1
                                  ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                                  : bad1
                                    ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
                                    : "bg-background border-border"
                              }`}
                            />
                            {bad1 && (
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                                ✓ {row.expected}
                              </span>
                            )}
                          </div>
                        </td>
                        {row.expected2 !== undefined && (
                          <td className="py-2 px-3">
                            <div className="flex flex-col items-center gap-1">
                              <input
                                type="text"
                                inputMode="decimal"
                                disabled={attempt.submitted}
                                value={attempt.tableAns2[idx] ?? ""}
                                onChange={(e) =>
                                  updateAttempt(activeExpId, {
                                    tableAns2: { ...attempt.tableAns2, [idx]: e.target.value },
                                  })
                                }
                                placeholder={scenario.missingCol2Label}
                                className={`w-28 h-8 px-2 text-center rounded-lg border text-xs font-mono font-bold ${
                                  ok2
                                    ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                                    : bad2
                                      ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
                                      : "bg-background border-border"
                                }`}
                              />
                              {bad2 && (
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                                  ✓ {row.expected2}
                                </span>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* QUESTION 3 (3 MARKS): AXES, FINAL CALCULATED RESULTS & UNIT */}
          <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[#04AA6D]/15 text-[#04AA6D] flex items-center justify-center text-xs font-extrabold shrink-0">
                  3
                </span>
                {isAr
                  ? "السؤال الثالث (3 درجات): حدّد محاور الرسم البياني واستخرج النواتج النهائية والوحدة"
                  : "Question 3 (3 Marks): Choose Graph Axes, Final Results & Unit"}
              </h3>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">
                {attempt.submitted ? `${grade.part3} / 3` : isAr ? "3 درجات" : "3 Marks"}
              </span>
            </div>

            {/* 3a: Graph Axes */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-foreground">
                {isAr ? "أ) ما هي محاور الرسم البياني الصحيحة لهذه التجربة؟ (درجة واحدة)" : "a) Correct graph axes for this experiment? (1 pt)"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {scenario.axesChoices.map((choice, idx) => {
                  const picked = attempt.axesChoice === idx;
                  const isRight = idx === scenario.correctAxesIdx;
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
                        updateAttempt(activeExpId, { axesChoice: idx });
                      }}
                      className={`text-start px-3 py-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span>{choice}</span>
                      {attempt.submitted && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                      {attempt.submitted && picked && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3b: Final Numerical Result(s) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl bg-secondary/40 border border-border/70 p-3.5 space-y-2">
                <label className="text-xs font-bold text-foreground block">
                  {isAr ? `ب) ${scenario.finalPromptAr}` : `b) ${scenario.finalPromptEn}`}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="decimal"
                    disabled={attempt.submitted}
                    value={attempt.finalAns}
                    onChange={(e) => updateAttempt(activeExpId, { finalAns: e.target.value })}
                    placeholder={isAr ? "اكتب الناتج الرقمي..." : "Enter value..."}
                    dir="ltr"
                    className={`flex-1 h-9 px-3 rounded-lg border text-sm font-mono font-bold ${
                      attempt.submitted
                        ? isCloseEnough(attempt.finalAns, scenario.expectedFinal)
                          ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
                        : "bg-background border-border"
                    }`}
                  />
                  {attempt.submitted && (
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0" dir="ltr">
                      ✓ {scenario.expectedFinal}
                    </span>
                  )}
                </div>
              </div>

              {scenario.finalSecondaryPromptAr && scenario.expectedSecondary !== undefined && (
                <div className="rounded-xl bg-secondary/40 border border-border/70 p-3.5 space-y-2">
                  <label className="text-xs font-bold text-foreground block">
                    {isAr
                      ? `ب2) ${scenario.finalSecondaryPromptAr}`
                      : `b2) ${scenario.finalSecondaryPromptEn || scenario.finalSecondaryPromptAr}`}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={attempt.submitted}
                      value={attempt.secondaryAns}
                      onChange={(e) => updateAttempt(activeExpId, { secondaryAns: e.target.value })}
                      placeholder={isAr ? "اكتب قيمة E..." : "Enter E..."}
                      dir="ltr"
                      className={`flex-1 h-9 px-3 rounded-lg border text-sm font-mono font-bold ${
                        attempt.submitted
                          ? isCloseEnough(attempt.secondaryAns, scenario.expectedSecondary)
                            ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                            : "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
                          : "bg-background border-border"
                      }`}
                    />
                    {attempt.submitted && (
                      <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0" dir="ltr">
                        ✓ {scenario.expectedSecondary}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 3c: Physical Unit */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-foreground">
                {isAr ? "ج) اختر وحدة القياس الصحيحة للناتج النهائي (نصف درجة):" : "c) Correct physical unit? (0.5 pt)"}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {scenario.unitChoices.map((u, idx) => {
                  const picked = attempt.unitChoice === idx;
                  const isRight = idx === scenario.correctUnitIdx;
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
                        updateAttempt(activeExpId, { unitChoice: idx });
                      }}
                      dir="ltr"
                      className={`px-3 py-2 rounded-xl border text-xs font-mono transition-all cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      {u}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Post-Submit Explanation + Official Millimeter Graph */}
            {attempt.submitted && (
              <div className="pt-3 border-t border-border/50 space-y-3">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs sm:text-sm text-foreground/95 leading-relaxed">
                  <strong className="text-[#04AA6D] me-1">
                    {isAr ? "ملخص الحل النموذجي:" : "Model Solution Summary:"}
                  </strong>
                  {isAr ? scenario.modelSummaryAr : scenario.modelSummaryEn}
                </div>
                {scenario.graphConfig && (
                  <PhysicsGraphPlotter
                    title={scenario.graphConfig.title}
                    xLabel={scenario.graphConfig.xLabel}
                    yLabel={scenario.graphConfig.yLabel}
                    xDisplayScale={scenario.graphConfig.xDisplayScale}
                    xUnitNote={scenario.graphConfig.xUnitNote}
                    extendNegativeX={scenario.graphConfig.extendNegativeX}
                    points={scenario.graphConfig.points}
                    fit={scenario.graphConfig.fit}
                    annotationBadge={scenario.graphConfig.badge}
                  />
                )}
              </div>
            )}
          </div>

          {/* Submit / Reveal / Next Model Bar */}
          {!attempt.submitted && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button
                size="lg"
                onClick={handleSubmitModel}
                className="gap-2 bg-gradient-to-r from-[#04AA6D] to-teal-600 hover:from-[#059862] hover:to-teal-500 text-white px-8 shadow-md shadow-emerald-600/20"
              >
                <CheckCircle2 className="w-5 h-5" />
                {isAr
                  ? `تسليم وتصحيح نموذج (${activeExp.number}) الآن`
                  : `Submit & Grade Model (${activeExp.number})`}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleRevealModelAnswers}
                className="gap-1.5 text-xs sm:text-sm"
              >
                <Eye className="w-4 h-4" />
                {isAr ? "عرض الحل النموذجي" : "Show Model Answers"}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: 20-QUESTION RAPID REVIEW BANK ==================== */}
      {subTab === "mcq" && (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-foreground">
              <Sparkles className="w-4 h-4 text-[#04AA6D]" />
              <span>
                {isAr
                  ? "بنك المراجعة السريعة — 20 سؤال اختيار من متعدد على التجارب الأربع"
                  : "Quick Review Bank — 20 MCQs Across All 4 Experiments"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
                {isAr
                  ? `تمت الإجابة: ${Object.keys(quizAnswers).length} / ${PHYSICS_LAB_QUIZ.length}`
                  : `Answered: ${Object.keys(quizAnswers).length} / ${PHYSICS_LAB_QUIZ.length}`}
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
                  {isAr ? "نتيجتك:" : "Your Score:"} {mcqScore} / {PHYSICS_LAB_QUIZ.length} (
                  {Math.round((mcqScore / PHYSICS_LAB_QUIZ.length) * 100)}%)
                </div>
                <div className="text-xs text-muted-foreground">
                  {mcqScore >= 15
                    ? "🎓 ممتاز! انتقل الآن لـ «نماذج الامتحان الشامل» لترسم الدوائر وتحسب النواتج بنفسك!"
                    : "راجع الشرح تحت كل سؤال وجرّب تاني."}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {PHYSICS_LAB_QUIZ.map((q) => {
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
                        if (isRight) {
                          styleCls =
                            "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold";
                        } else if (isSelected) {
                          styleCls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                        } else {
                          styleCls = "border-border/40 opacity-65";
                        }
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
                          {quizSubmitted && isRight && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          )}
                          {quizSubmitted && isSelected && !isRight && (
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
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
                {isAr ? "تصحيح المراجعة السريعة وعرض النتيجة" : "Grade Quick Review"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
