import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  FlaskConical,
  ArrowRight,
  Sparkles,
  BookOpen,
  FileSpreadsheet,
  FileCheck2,
  Calculator,
  Trophy,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Lightbulb,
  AlertTriangle,
  HelpCircle,
  Layers,
  Menu,
  PanelRightOpen,
  RotateCcw,
  Award,
  XCircle,
  Zap,
  Wrench,
  LineChart,
  Sigma,
  Cable,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { playClickSfx } from "@/hooks/use-sfx";
import {
  PHYSICS_EXPERIMENTS,
  PHYSICS_LAB_QUIZ,
  type PhysicsExperiment,
  type PhysicsExperimentId,
} from "@/data/physics-lab-data";
import {
  loadCSharpContentLang,
  saveCSharpContentLang,
  type CSharpContentLang,
} from "@/data/csharp-w3-types";
import {
  loadPhysicsLabCompletedIds,
  savePhysicsLabCompletedIds,
} from "@/lib/csharp-progress";
import { ContentLangToggle } from "@/components/csharp/ContentLangToggle";
import { SlideableRightSidebar } from "@/components/csharp/SlideableRightSidebar";
import { CodeAiTutorPanel } from "@/components/csharp/CodeAiTutorPanel";
import { PhysicsVirtualLab } from "@/components/physics/PhysicsVirtualLab";
import { PhysicsCircuitDiagram } from "@/components/physics/PhysicsCircuitDiagram";
import { PhysicsCustomCalculator } from "@/components/physics/PhysicsCustomCalculator";
import { PhysicsExamPaperTrainer } from "@/components/physics/PhysicsExamPaperTrainer";
import { PhysicsCircuitBuilder } from "@/components/physics/PhysicsCircuitBuilder";

const PHYSICS_COURSE_ID = "44fef7f7-f0a1-49af-b861-2407d3c9a6bd";
const SIDEBAR_COLLAPSED_KEY = "cic_physics_lab_sidebar_collapsed_v1";

type PageMode = "experiment" | "builder" | "exampaper" | "cheatsheet" | "calculator" | "quiz";

function buildExperimentAiContext(exp: PhysicsExperiment): string {
  const eqs = exp.keyEquations.map((e) => `- ${e.labelEn}: ${e.formula} [${e.unit}]`).join("\n");
  const steps = exp.theorySteps.map((s) => `${s.titleEn}: ${s.formula} — ${s.noteEn}`).join("\n");
  const qaList = exp.vivaQuestions.map((v) => `Q: ${v.qEn}\nA: ${v.aEn}`).join("\n");
  return `التجربة الحالية (${exp.number}): ${exp.titleAr} (${exp.titleEn})
الهدف: ${exp.objectiveAr}
الفكرة: ${exp.conceptSummaryAr}
الأدوات: ${exp.componentsAr.join("، ")}
الاشتقاق:
${steps}
القوانين:
${eqs}
الرسم البياني: ${exp.graphSpec.hasGraph ? `Y=${exp.graphSpec.yAxisEn}, X=${exp.graphSpec.xAxisEn}, Slope=${exp.graphSpec.slopeEn}` : "لا يوجد رسم بياني (حساب X_av فقط)"}
أسئلة الكراسة على التجربة:
${qaList}`;
}

export default function LearnPhysicsLabPage() {
  const { experimentId } = useParams<{ experimentId?: string }>();
  const navigate = useNavigate();

  const [mode, setMode] = useState<PageMode>("experiment");
  const [contentLang, setContentLang] = useState<CSharpContentLang>(() => loadCSharpContentLang());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
    } catch {
      return false;
    }
  });

  const [completedIds, setCompletedIds] = useState<string[]>(() => loadPhysicsLabCompletedIds());
  const [openVivaIdx, setOpenVivaIdx] = useState<number | null>(0);
  const [builderExpId, setBuilderExpId] = useState<PhysicsExperimentId>("voltmeter-rv");

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const isAr = contentLang === "ar";

  const activeIdx = useMemo(() => {
    if (!experimentId) return 0;
    const norm = experimentId.trim().toLowerCase();
    const found = PHYSICS_EXPERIMENTS.findIndex(
      (e) => e.id === norm || String(e.number) === norm
    );
    return found >= 0 ? found : 0;
  }, [experimentId]);

  const experiment = PHYSICS_EXPERIMENTS[activeIdx];
  const prevExp = activeIdx > 0 ? PHYSICS_EXPERIMENTS[activeIdx - 1] : null;
  const nextExp = activeIdx < PHYSICS_EXPERIMENTS.length - 1 ? PHYSICS_EXPERIMENTS[activeIdx + 1] : null;

  useEffect(() => {
    setOpenVivaIdx(0);
  }, [experiment.id]);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const handleDesktopSidebarCollapsedChange = (collapsed: boolean) => {
    setDesktopSidebarCollapsed(collapsed);
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? "1" : "0");
    } catch {}
  };

  const handleChangeContentLang = (nextLang: CSharpContentLang) => {
    setContentLang(nextLang);
    saveCSharpContentLang(nextLang);
  };

  const toggleCompleted = (id: string, forceComplete = false) => {
    setCompletedIds((prev) => {
      const exists = prev.includes(id);
      if (exists && forceComplete) return prev;
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      savePhysicsLabCompletedIds(next);
      return next;
    });
  };

  const goToExperiment = (id: string) => {
    playClickSfx();
    setMode("experiment");
    setSidebarOpen(false);
    navigate(`/learn/physics-lab/${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openBuilderFor = (id: PhysicsExperimentId) => {
    playClickSfx();
    setBuilderExpId(id);
    setMode("builder");
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCompleteAndNext = () => {
    playClickSfx();
    if (!completedSet.has(experiment.id)) {
      toggleCompleted(experiment.id, true);
      toast.success(
        nextExp
          ? "عاش يا بطل! +25 XP — خلصت التجربة وانتقلت للتجربة التالية 🎉"
          : "ممتاز! +25 XP — أتممت الـ 4 تجارب، جرّب دلوقتي نموذج ورقة الامتحان 🏆"
      );
    }
    if (nextExp) {
      goToExperiment(nextExp.id);
    } else {
      setMode("exampaper");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const quizScore = useMemo(() => {
    let correct = 0;
    for (const q of PHYSICS_LAB_QUIZ) {
      if (quizAnswers[q.id] === q.correctIndex) correct++;
    }
    return correct;
  }, [quizAnswers]);

  const progressPct = Math.round((completedIds.length / PHYSICS_EXPERIMENTS.length) * 100);
  const xpPoints = completedIds.length * 25 + (quizSubmitted ? quizScore * 5 : 0);

  const sidebarNode = (
    <div className="flex flex-col h-full">
      {/* Progress & XP Summary */}
      <div className="p-3.5 border-b border-border/60 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-foreground">تقدمك في عملي الفيزياء</span>
          <span className="font-mono font-bold text-[#04AA6D]" dir="ltr">
            {completedIds.length} / {PHYSICS_EXPERIMENTS.length} ({progressPct}%)
          </span>
        </div>
        <div className="h-2 rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#04AA6D] to-teal-400 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[11px] font-bold">
            <Zap className="w-3 h-3 fill-current" />
            {xpPoints} XP
          </span>
          <span className="text-[11px] text-muted-foreground font-medium">
            {completedIds.length === 4
              ? "جاهز للـ 10/10 🏆"
              : completedIds.length >= 2
                ? "ممتاز — كمّل الباقي!"
                : "بداية المعمل ⚡"}
          </span>
        </div>
      </div>

      {/* Experiments List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        <div className="px-2 py-1 text-[11px] font-bold text-muted-foreground">
          التجارب الأربعة المقررة (BS 121)
        </div>
        {PHYSICS_EXPERIMENTS.map((exp) => {
          const isActive = mode === "experiment" && exp.id === experiment.id;
          const isDone = completedSet.has(exp.id);
          return (
            <button
              key={exp.id}
              type="button"
              onClick={() => goToExperiment(exp.id)}
              className={`w-full text-start px-3 py-2.5 rounded-xl text-xs transition-all flex items-start gap-2.5 cursor-pointer ${
                isActive
                  ? "bg-[#04AA6D] text-white shadow-md shadow-emerald-600/20"
                  : "hover:bg-secondary/80 text-foreground/90"
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 className={`w-4 h-4 ${isActive ? "text-white" : "text-[#04AA6D]"}`} />
                ) : (
                  <Circle className={`w-4 h-4 ${isActive ? "text-emerald-100" : "text-muted-foreground/50"}`} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-bold leading-snug">
                  {exp.number}. {exp.shortTitleAr}
                </div>
                <div
                  dir="ltr"
                  className={`text-[10px] font-mono truncate mt-0.5 ${
                    isActive ? "text-emerald-50/90" : "text-muted-foreground"
                  }`}
                >
                  {exp.shortTitleEn}
                </div>
              </div>
            </button>
          );
        })}

        {/* Quick Exam Toolkit Shortcuts */}
        <div className="pt-3 mt-3 border-t border-border/60 space-y-1.5">
          <div className="px-2 py-1 text-[11px] font-bold text-muted-foreground">
            أدوات ليلة الامتحان
          </div>
          <button
            type="button"
            onClick={() => openBuilderFor(experiment.id)}
            className={`w-full text-start px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              mode === "builder"
                ? "bg-[#04AA6D] text-white"
                : "bg-cyan-500/12 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300"
            }`}
          >
            <Cable className="w-4 h-4 shrink-0" />
            <span>ارسم وركّب الدائرة بنفسك</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setMode("exampaper");
              setSidebarOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`w-full text-start px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              mode === "exampaper"
                ? "bg-[#04AA6D] text-white"
                : "bg-emerald-500/12 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            <FileCheck2 className="w-4 h-4 shrink-0" />
            <span>ورقة امتحان العملي (أكمل الرسمة + الجدول)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setMode("cheatsheet");
              setSidebarOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`w-full text-start px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              mode === "cheatsheet"
                ? "bg-[#04AA6D] text-white"
                : "bg-secondary/50 hover:bg-secondary text-foreground"
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0" />
            <span>ملخص ليلة الامتحان (كل التجارب)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setMode("calculator");
              setSidebarOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`w-full text-start px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              mode === "calculator"
                ? "bg-[#04AA6D] text-white"
                : "bg-secondary/50 hover:bg-secondary text-foreground"
            }`}
          >
            <Calculator className="w-4 h-4 shrink-0" />
            <span>حاسبة قراءاتك والرسم البياني</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setMode("quiz");
              setSidebarOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`w-full text-start px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              mode === "quiz"
                ? "bg-amber-500 text-white"
                : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300"
            }`}
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span>أسئلة على التجارب (20 سؤال)</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-20 pt-20 sm:pt-24 px-3 sm:px-6 max-w-[1440px] mx-auto" dir="rtl">
      {/* Top Hero Header */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 mb-5 border border-[#04AA6D]/30 bg-gradient-to-l from-[#04AA6D]/[0.08] via-background to-primary/[0.05]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/course/${PHYSICS_COURSE_ID}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                العودة لمقرر الفيزياء (BS 121)
              </Link>
              <span className="text-muted-foreground/50">•</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#04AA6D]/15 text-[#04AA6D] dark:text-emerald-400">
                <Sparkles className="w-3 h-3" />
                معمل CIC التفاعلي للفيزياء العملية — سنة أولى (4 تجارب)
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2.5 text-foreground">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#04AA6D] to-teal-600 text-white flex items-center justify-center shadow-md shrink-0">
                <FlaskConical className="w-5 h-5" />
              </span>
              معمل عملي الفيزياء مع CIC! (BS 121)
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              التجارب الأربع كاملة مع محاكيات تفاعلية حية بالجدول والرسم البياني + ورشة تركيب ورسم الدوائر بنفسك بالأسلاك والقلم + محاكي ورقة امتحان العملي (أكمل الرسمة والجدول والنواتج) + ملخص ليلة الامتحان + حاسبة قراءاتك + 20 سؤال على التجارب ومساعد AI
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {desktopSidebarCollapsed && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  playClickSfx();
                  handleDesktopSidebarCollapsedChange(false);
                }}
                className="hidden lg:inline-flex gap-1.5"
              >
                <PanelRightOpen className="w-4 h-4 text-[#04AA6D]" />
                إظهار القائمة
              </Button>
            )}

            <Button
              size="sm"
              variant="outline"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden gap-1.5"
            >
              <Menu className="w-4 h-4" />
              التجارب (4)
            </Button>

            <div className="inline-flex flex-wrap rounded-xl bg-secondary/70 p-1 border border-border/60 gap-0.5">
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setMode("experiment");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "experiment"
                    ? "bg-[#04AA6D] text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                التجارب والمحاكي (4)
              </button>
              <button
                type="button"
                onClick={() => openBuilderFor(experiment.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "builder"
                    ? "bg-[#04AA6D] text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Cable className="w-3.5 h-3.5" />
                ارسم وركّب الدائرة
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setMode("exampaper");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "exampaper"
                    ? "bg-[#04AA6D] text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                امتحان العملي (أكمل الرسمة)
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setMode("cheatsheet");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "cheatsheet"
                    ? "bg-[#04AA6D] text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                ملخص الامتحان
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setMode("calculator");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "calculator"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                حاسبة قراءاتك
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setMode("quiz");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "quiz"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                أسئلة على التجارب (20)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Layout with Slideable Right Sidebar */}
      <SlideableRightSidebar
        title="تجارب عملي الفيزياء (4)"
        icon={<Layers className="w-4 h-4 text-[#04AA6D] shrink-0" />}
        desktopCollapsed={desktopSidebarCollapsed}
        onDesktopCollapsedChange={handleDesktopSidebarCollapsedChange}
        mobileOpen={sidebarOpen}
        onMobileOpenChange={setSidebarOpen}
        sidebarContent={sidebarNode}
      >
        {/* ==================== EXPERIMENT & SIMULATOR MODE ==================== */}
        {mode === "experiment" && (
          <div className="space-y-5">
            {/* Experiment Header Card */}
            <div className="glass-card rounded-2xl p-5 sm:p-6 border border-border/60 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold text-white bg-gradient-to-r ${experiment.accentGradient}`}
                >
                  {isAr ? experiment.badgeAr : experiment.badgeEn}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <ContentLangToggle value={contentLang} onChange={handleChangeContentLang} />
                  <Button
                    size="sm"
                    variant={completedSet.has(experiment.id) ? "default" : "outline"}
                    onClick={() => {
                      playClickSfx();
                      toggleCompleted(experiment.id);
                    }}
                    className={`h-7 text-xs gap-1.5 rounded-full ${
                      completedSet.has(experiment.id) ? "bg-[#04AA6D] hover:bg-[#059862] text-white" : ""
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {completedSet.has(experiment.id) ? "تمت المراجعة" : "تحديد كمكتمل"}
                  </Button>
                </div>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground">
                  {experiment.number}. {experiment.titleAr}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground font-mono mt-0.5" dir="ltr">
                  Experiment ({experiment.number}): {experiment.titleEn}
                </p>
              </div>

              {/* Conceptual Summary Banner */}
              <div
                dir={isAr ? "rtl" : "ltr"}
                className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-foreground/95 leading-relaxed"
              >
                <Lightbulb className="w-4 h-4 text-[#04AA6D] dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#04AA6D] dark:text-emerald-400 me-1.5">
                    {isAr ? "الخلاصة ببساطة:" : "Core Idea:"}
                  </span>
                  <span>{isAr ? experiment.conceptSummaryAr : experiment.conceptSummaryEn}</span>
                </div>
              </div>

              {/* Quick Prev/Next Bar */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!prevExp}
                  onClick={() => prevExp && goToExperiment(prevExp.id)}
                  className="gap-1 text-xs"
                >
                  <ChevronRight className="w-4 h-4" />
                  التجربة السابقة
                </Button>
                <span className="text-xs text-muted-foreground font-medium">
                  تجربة {experiment.number} من {PHYSICS_EXPERIMENTS.length}
                </span>
                {nextExp ? (
                  <Button
                    size="sm"
                    onClick={() => goToExperiment(nextExp.id)}
                    className="gap-1 text-xs bg-[#04AA6D] hover:bg-[#059862] text-white"
                  >
                    التجربة التالية
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => setMode("cheatsheet")}
                    className="gap-1 text-xs bg-amber-500 hover:bg-amber-600 text-white"
                  >
                    ورقة ليلة الامتحان
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>

            {/* LIVE INTERACTIVE SIMULATOR + BONUS PHET SIMULATOR */}
            <PhysicsVirtualLab experiment={experiment} isAr={isAr} />

            {/* OBJECTIVE, COMPONENTS & EXAM CIRCUIT DIAGRAM */}
            <div className="glass-card rounded-2xl p-5 sm:p-6 border border-border/60 space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-6 space-y-4" dir={isAr ? "rtl" : "ltr"}>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold flex items-center gap-2 text-foreground">
                      <span className="w-1.5 h-5 rounded-full bg-[#04AA6D]" />
                      {isAr ? "الغرض من التجربة (Objective)" : "Objective (Aim)"}
                    </h3>
                    <p className="text-sm text-foreground/90 leading-relaxed">
                      {isAr ? experiment.objectiveAr : experiment.objectiveEn}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-base font-bold flex items-center gap-2 text-foreground">
                      <Wrench className="w-4 h-4 text-[#04AA6D]" />
                      {isAr ? "الأدوات المستخدمة (Components)" : "Apparatus & Components"}
                    </h3>
                    <ul className="space-y-1.5 ps-5 list-disc text-sm text-foreground/90">
                      {(isAr ? experiment.componentsAr : experiment.componentsEn).map((comp, i) => (
                        <li key={i}>{comp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-2.5">
                  <div className="text-xs font-bold text-muted-foreground">
                    {isAr
                      ? "رسم الدائرة المطلوب في ورقة الامتحان — الشكل (1):"
                      : "Official Exam Circuit Diagram — Figure (1):"}
                  </div>
                  <PhysicsCircuitDiagram experimentId={experiment.id} isAr={isAr} />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => openBuilderFor(experiment.id)}
                    className="w-full gap-2 bg-gradient-to-r from-[#04AA6D] to-teal-600 hover:from-[#059862] hover:to-teal-500 text-white text-xs font-bold shadow-sm"
                  >
                    <Cable className="w-4 h-4" />
                    {isAr
                      ? "جرّب تركّب أو ترسم الدائرة دي بنفسك الآن (بالأسلاك والقلم)"
                      : "Try Wiring or Sketching This Circuit Yourself Now"}
                  </Button>
                </div>
              </div>

              {/* STEP-BY-STEP THEORY & DERIVATION */}
              <div className="pt-4 border-t border-border/50 space-y-3">
                <h3 className="text-base sm:text-lg font-bold flex items-center gap-2 text-foreground">
                  <Sigma className="w-5 h-5 text-[#04AA6D]" />
                  {isAr ? "النظرية واستنتاج القانون خطوة بخطوة (Theory)" : "Theory & Step-by-Step Derivation"}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {experiment.theorySteps.map((step, i) => (
                    <div
                      key={i}
                      dir={isAr ? "rtl" : "ltr"}
                      className="rounded-xl bg-secondary/40 border border-border/70 p-4 space-y-2"
                    >
                      <div className="font-bold text-xs sm:text-sm text-foreground">
                        {isAr ? step.titleAr : step.titleEn}
                      </div>
                      <div
                        dir="ltr"
                        className="rounded-lg bg-[#0d1117] text-emerald-300 font-mono text-xs sm:text-[13px] font-bold px-3 py-2 border border-slate-700/80 overflow-x-auto"
                      >
                        {step.formula}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {isAr ? step.noteAr : step.noteEn}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Key Equations Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                  {experiment.keyEquations.map((eq, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-[#04AA6D]/10 border border-[#04AA6D]/30 p-3 space-y-1"
                    >
                      <div className="text-[11px] font-bold text-[#04AA6D] dark:text-emerald-400">
                        {isAr ? eq.labelAr : eq.labelEn}
                      </div>
                      <div dir="ltr" className="font-mono text-xs font-extrabold text-foreground">
                        {eq.formula}
                      </div>
                      <div dir="ltr" className="text-[10px] font-mono text-muted-foreground">
                        Unit: {eq.unit}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* PRACTICAL STEPS & GRAPH SPECIFICATIONS */}
              <div className="pt-4 border-t border-border/50 grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-2.5" dir={isAr ? "rtl" : "ltr"}>
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full bg-[#04AA6D]" />
                    {isAr ? "الخطوات العملية داخل المعمل (Practical Steps)" : "Lab Procedure (Practical Steps)"}
                  </h3>
                  <ol className="space-y-1.5 ps-5 list-decimal text-xs sm:text-sm text-foreground/90 leading-relaxed">
                    {(isAr ? experiment.practicalStepsAr : experiment.practicalStepsEn).map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>
                </div>

                <div className="lg:col-span-5 space-y-2.5">
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <LineChart className="w-4 h-4 text-[#04AA6D]" />
                    {isAr ? "مواصفات الرسم البياني والميل" : "Graph & Slope Specification"}
                  </h3>
                  {experiment.graphSpec.hasGraph ? (
                    <div className="rounded-xl bg-secondary/50 border border-border/70 p-4 space-y-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground font-semibold">{isAr ? "المحور الرأسي (Y):" : "Y-Axis:"}</span>
                        <span className="font-mono font-bold text-foreground" dir="ltr">
                          {isAr ? experiment.graphSpec.yAxisAr : experiment.graphSpec.yAxisEn}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground font-semibold">{isAr ? "المحور الأفقي (X):" : "X-Axis:"}</span>
                        <span className="font-mono font-bold text-foreground" dir="ltr">
                          {isAr ? experiment.graphSpec.xAxisAr : experiment.graphSpec.xAxisEn}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-border/60 space-y-1">
                        <div className="font-bold text-[#04AA6D] dark:text-emerald-400">
                          {isAr ? experiment.graphSpec.slopeAr : experiment.graphSpec.slopeEn}
                        </div>
                        {experiment.graphSpec.yInterceptAr && (
                          <div className="text-foreground/90">
                            • {isAr ? experiment.graphSpec.yInterceptAr : experiment.graphSpec.yInterceptEn}
                          </div>
                        )}
                        {experiment.graphSpec.xInterceptAr && (
                          <div className="text-purple-600 dark:text-purple-300 font-semibold">
                            • {isAr ? experiment.graphSpec.xInterceptAr : experiment.graphSpec.xInterceptEn}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-amber-500/12 border border-amber-500/35 p-4 text-xs sm:text-sm space-y-1.5">
                      <div className="font-extrabold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        {isAr ? "لا يوجد رسم بياني في هذه التجربة!" : "NO Graph Required!"}
                      </div>
                      <p className="text-foreground/90 leading-relaxed">
                        {isAr ? experiment.graphSpec.noGraphNoteAr : experiment.graphSpec.noGraphNoteEn}
                      </p>
                    </div>
                  )}
                  <div className="text-[11px] text-muted-foreground bg-secondary/40 rounded-xl p-3 border border-border/50">
                    📊 {isAr ? experiment.sampleDataNoteAr : experiment.sampleDataNoteEn}
                  </div>
                </div>
              </div>

              {/* EXAM TRAPS */}
              <div className="pt-4 border-t border-border/50 space-y-2.5">
                <h3 className="text-base font-bold flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-4 h-4" />
                  {isAr ? "أهم فخاخ امتحان العملي (انتبه لها!)" : "Critical Lab Exam Traps to Avoid"}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {experiment.examTraps.map((trap, i) => (
                    <div
                      key={i}
                      dir={isAr ? "rtl" : "ltr"}
                      className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 space-y-1"
                    >
                      <div className="font-bold text-xs sm:text-sm text-amber-800 dark:text-amber-200">
                        ⚠️ {isAr ? trap.titleAr : trap.titleEn}
                      </div>
                      <p className="text-xs text-foreground/85 leading-relaxed">
                        {isAr ? trap.detailAr : trap.detailEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* MANUAL QUESTIONS ON THE EXPERIMENT */}
            <div className="glass-card rounded-2xl p-5 sm:p-6 border border-border/60 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-bold flex items-center gap-2 text-foreground">
                  <HelpCircle className="w-5 h-5 text-[#04AA6D]" />
                  {isAr
                    ? "أسئلة على التجربة من الكراسة (مع الإجابات النموذجية)"
                    : "Lab Manual Questions on This Experiment (with Model Answers)"}
                </h3>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-secondary text-muted-foreground">
                  {experiment.vivaQuestions.length} {isAr ? "أسئلة" : "questions"}
                </span>
              </div>
              <div className="space-y-2">
                {experiment.vivaQuestions.map((vq, idx) => {
                  const isOpen = openVivaIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-border/70 bg-secondary/30 overflow-hidden"
                    >
                      <button
                        type="button"
                        dir={isAr ? "rtl" : "ltr"}
                        onClick={() => {
                          playClickSfx();
                          setOpenVivaIdx(isOpen ? null : idx);
                        }}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-secondary/50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {vq.fromManual && (
                            <span className="px-2 py-0.5 rounded-full bg-[#04AA6D]/15 text-[#04AA6D] dark:text-emerald-400 text-[10px] font-bold shrink-0">
                              {isAr ? "من الكراسة" : "Manual"}
                            </span>
                          )}
                          <span className="font-bold text-xs sm:text-sm text-foreground">
                            {isAr ? vq.qAr : vq.qEn}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div
                          dir={isAr ? "rtl" : "ltr"}
                          className="px-4 pb-3.5 pt-2 border-t border-border/50 text-xs sm:text-sm text-foreground/90 leading-relaxed bg-background/60"
                        >
                          <strong className="text-[#04AA6D] me-1">{isAr ? "الإجابة:" : "Answer:"}</strong>
                          {isAr ? vq.aAr : vq.aEn}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Complete & Next CTA */}
            <div className="glass-card rounded-2xl p-4 border border-border/60 flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="outline"
                disabled={!prevExp}
                onClick={() => prevExp && goToExperiment(prevExp.id)}
                className="gap-1.5 text-xs sm:text-sm"
              >
                <ChevronRight className="w-4 h-4" />
                {prevExp ? `السابق: ${prevExp.shortTitleAr}` : "أول تجربة"}
              </Button>
              <Button
                onClick={handleCompleteAndNext}
                className="gap-2 bg-gradient-to-r from-[#04AA6D] to-teal-600 hover:from-[#059862] hover:to-teal-500 text-white shadow-md shadow-emerald-600/20 text-xs sm:text-sm"
              >
                {!completedSet.has(experiment.id) && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-mono"
                    dir="ltr"
                  >
                    <Zap className="w-2.5 h-2.5 fill-current" />
                    +25 XP
                  </span>
                )}
                <span>
                  {nextExp
                    ? completedSet.has(experiment.id)
                      ? `التالي: ${nextExp.shortTitleAr}`
                      : `أكمل وانتقل: ${nextExp.shortTitleAr}`
                    : "تدرّب على ورقة امتحان العملي (10/10)"}
                </span>
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ==================== BUILD & SKETCH CIRCUIT YOURSELF MODE ==================== */}
        {mode === "builder" && (
          <PhysicsCircuitBuilder isAr={isAr} initialExpId={builderExpId} />
        )}

        {/* ==================== INTERACTIVE EXAM PAPER SIMULATOR MODE ==================== */}
        {mode === "exampaper" && <PhysicsExamPaperTrainer isAr={isAr} />}

        {/* ==================== ONE-PAGE EXAM NIGHT CHEAT SHEET MODE ==================== */}
        {mode === "cheatsheet" && (
          <div className="space-y-5">
            <div className="glass-card rounded-2xl p-5 sm:p-6 border border-[#04AA6D]/35 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-display font-extrabold flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-[#04AA6D]" />
                    ورقة ليلة امتحان عملي الفيزياء — الـ 4 تجارب في صفحة واحدة!
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                    مقارنة شاملة للقوانين والمحاور والميل والتقاطع ورسومات الدوائر الأربع عشان تدخل المعمل ضامن الـ 10/10.
                  </p>
                </div>
                <ContentLangToggle value={contentLang} onChange={handleChangeContentLang} />
              </div>

              {/* Master Comparison Table */}
              <div className="overflow-x-auto rounded-xl border border-border/70">
                <table className="w-full text-xs border-collapse">
                  <thead className="bg-[#04AA6D]/15 text-foreground font-bold">
                    <tr>
                      <th className="px-3 py-2.5 text-start border-b border-border/70">التجربة</th>
                      <th className="px-3 py-2.5 text-start border-b border-border/70">القانون الأساسي</th>
                      <th className="px-3 py-2.5 text-start border-b border-border/70">المحور الرأسي (Y) × الأفقي (X)</th>
                      <th className="px-3 py-2.5 text-start border-b border-border/70">المطلوب من الرسم / الحساب</th>
                      <th className="px-3 py-2.5 text-start border-b border-border/70">الوحدة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    <tr className="hover:bg-secondary/30">
                      <td className="px-3 py-2.5 font-bold">1. المقاومة الداخلية للفولتميتر (Rv)</td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">1/V = (1/(E·Rv))·R + 1/E</td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">Y: 1/V (V⁻¹) vs X: R (Ω) + سالب!</td>
                      <td className="px-3 py-2.5">
                        <span className="font-bold text-amber-600 dark:text-amber-300">OA = 1/E ⇒ E = 1/OA</span>
                        <br />
                        <span className="font-bold text-purple-600 dark:text-purple-300">|OB| = Rv (تقاطع سيني سالب بالموجب)</span>
                      </td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">Rv: Ω, E: V</td>
                    </tr>
                    <tr className="bg-secondary/20 hover:bg-secondary/40">
                      <td className="px-3 py-2.5 font-bold">2. القنطرة المترية (Meter Bridge)</td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">X = S · (L₁ / L₂), L₂ = 100−L₁</td>
                      <td className="px-3 py-2.5 font-bold text-amber-600 dark:text-amber-300">لا يوجد رسم بياني!</td>
                      <td className="px-3 py-2.5">
                        نحسب X في كل صف ثم المتوسط: <span className="font-mono font-bold" dir="ltr">X_av = ΣX / n</span>
                      </td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">X: Ω</td>
                    </tr>
                    <tr className="hover:bg-secondary/30">
                      <td className="px-3 py-2.5 font-bold">3. حساسية الجلفانوميتر (K)</td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">I = V/R = K·θ ⇒ θ = (1/K)·I</td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">Y: θ (deg) vs X: I (×10⁻⁴ A)</td>
                      <td className="px-3 py-2.5">
                        <span className="font-mono font-bold text-[#04AA6D]" dir="ltr">Slope = 1/K ⇒ K = 1/Slope</span>
                        <br />
                        <span className="text-[11px] text-muted-foreground">الريوستات = مجزّئ جهد (Potential Divider)</span>
                      </td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">A / deg</td>
                    </tr>
                    <tr className="bg-secondary/20 hover:bg-secondary/40">
                      <td className="px-3 py-2.5 font-bold">4. تحقيق قانون أوم (Ohm's Law)</td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">V = R · I  (T = const)</td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">Y: V (V) vs X: I (A أو ×10⁻³)</td>
                      <td className="px-3 py-2.5">
                        <span className="font-mono font-bold text-[#04AA6D]" dir="ltr">Slope = ΔV/ΔI = R</span>
                        <br />
                        <span className="text-[11px] text-muted-foreground">خط مستقيم من الأصل = تحقق قانون أوم</span>
                      </td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">Ω = V / A</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* All 4 Official Circuit Diagrams Side-by-Side (2x2 Grid) */}
            <div className="glass-card rounded-2xl p-5 sm:p-6 border border-border/60 space-y-4">
              <h3 className="text-base sm:text-lg font-bold text-foreground">
                رسومات الدوائر الأربع (احفظ شكل كل دائرة قبل دخول المعمل):
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PHYSICS_EXPERIMENTS.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-border/70 bg-secondary/30 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-foreground">
                        {exp.number}. {exp.shortTitleAr}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => openBuilderFor(exp.id)}
                          className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                        >
                          ركّبها بنفسك
                        </button>
                        <button
                          type="button"
                          onClick={() => goToExperiment(exp.id)}
                          className="text-[11px] font-bold text-[#04AA6D] hover:underline cursor-pointer"
                        >
                          افتح المحاكي ←
                        </button>
                      </div>
                    </div>
                    <PhysicsCircuitDiagram experimentId={exp.id} isAr={isAr} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== CUSTOM LAB DATA & GRAPH CALCULATOR MODE ==================== */}
        {mode === "calculator" && <PhysicsCustomCalculator isAr={isAr} />}

        {/* ==================== 20-QUESTION EXPERIMENTS QUIZ MODE ==================== */}
        {mode === "quiz" && (
          <div className="space-y-5">
            <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/30 bg-gradient-to-l from-amber-500/[0.08] to-background">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-display font-bold flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    أسئلة تدريبية على تجارب عملي الفيزياء (BS 121)
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    20 سؤالاً على التجارب الأربع (توصيل الدوائر، القوانين، المحاور، وحسابات الفولتميتر والقنطرة المترية والجلفانوميتر وقانون أوم)!
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
                    تمت الإجابة: {Object.keys(quizAnswers).length} / {PHYSICS_LAB_QUIZ.length}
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
                      إعادة الاختبار
                    </Button>
                  )}
                </div>
              </div>

              {quizSubmitted && (
                <div className="mt-4 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Award className="w-10 h-10 text-amber-500 shrink-0" />
                    <div>
                      <div className="text-base font-extrabold text-foreground">
                        نتيجتك: {quizScore} / {PHYSICS_LAB_QUIZ.length} (
                        {Math.round((quizScore / PHYSICS_LAB_QUIZ.length) * 100)}%)
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {quizScore >= 15
                          ? "🎓 عاش! جاهز تدخل امتحان عملي الفيزياء وتقفل الـ 10/10 في الرسمة والجدول والنواتج!"
                          : "مجهود ممتاز! راجع الشرح تحت كل سؤال وحاول تاني لتقفيل الدرجة."}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3.5">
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
                  تصحيح الاختبار وعرض النتيجة
                </Button>
              </div>
            )}
          </div>
        )}
      </SlideableRightSidebar>

      {/* Embedded AI Lab Tutor aware of the current Physics experiment */}
      <CodeAiTutorPanel
        language="physics"
        customTitleAr={`تجربة ${experiment.number}: ${experiment.shortTitleAr}`}
        customContext={buildExperimentAiContext(experiment)}
      />
    </div>
  );
}
