import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  Code2,
  Play,
  RotateCcw,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Trophy,
  Terminal,
  Search,
  Sparkles,
  Menu,
  ArrowRight,
  Award,
  XCircle,
  Layers,
  ListChecks,
  Loader2,
  PanelRightOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { playClickSfx } from "@/hooks/use-sfx";
import { runCCode, suggestDefaultCStdin, type CRunResult } from "@/lib/c-runner";
import {
  loadCBundle,
  loadCArabicLessons,
  loadCArabicExercises,
  loadCCompletedIds,
  saveCCompletedIds,
  loadCCompletedExerciseKeys,
  saveCCompletedExerciseKeys,
  C_FINAL_QUIZ,
  type CBundle,
} from "@/data/c-curriculum-types";
import {
  loadCSharpContentLang,
  saveCSharpContentLang,
  type W3Lesson,
  type CSharpContentLang,
  type ArabicLessonsMap,
  type ArabicExercisesMap,
} from "@/data/csharp-w3-types";
import { W3LessonCanvas } from "@/components/csharp/W3LessonCanvas";
import { W3ExerciseRunner } from "@/components/csharp/W3ExerciseRunner";
import { ContentLangToggle } from "@/components/csharp/ContentLangToggle";
import { SlideableRightSidebar } from "@/components/csharp/SlideableRightSidebar";
import { CodeAiTutorPanel } from "@/components/csharp/CodeAiTutorPanel";

const INTRO_CS_COURSE_ID = "b9ad6dd1-3971-4248-aef2-be9b29d911e8";
const INTRO_AI_COURSE_ID = "d15f3518-4283-405f-8291-b50839e513b4";
const SIDEBAR_COLLAPSED_KEY = "cic_c_sidebar_collapsed_v1";

const GROUP_ACCENTS: Record<string, string> = {
  "C Basics (Sec 5)": "from-emerald-500 to-teal-500",
  "Variables & Input (Sec 6)": "from-blue-500 to-cyan-500",
  "C Operators (Sec 7)": "from-violet-500 to-purple-500",
  "Control Statements (Sec 8)": "from-amber-500 to-orange-500",
  "C Loops (Sec 9)": "from-rose-500 to-pink-500",
  "CS 101 Section Labs": "from-indigo-500 to-blue-600",
};

const C_PLAYGROUND_TEMPLATES: Array<{ label: string; code: string; stdin?: string }> = [
  {
    label: "Hello CIC (Sec 5)",
    code: `#include <stdio.h>

int main() {
  printf("Welcome to CIC Cloud — CS 101!\\n");
  printf("Line 1\\tTabbed Text\\n");
  int a = 5, b = 9, c = 1;
  int sum = a + b + c;
  float avg = sum / 3.0;
  printf("Sum = %d, Average = %.2f\\n", sum, avg);
  return 0;
}`,
  },
  {
    label: "Area & Input (Sec 6-7)",
    code: `#include <stdio.h>

int main() {
  float length, width, area;
  scanf("%f %f", &length, &width);
  area = length * width;
  printf("Length = %.1f, Width = %.1f\\n", length, width);
  printf("Rectangle Area = %.2f\\n", area);
  return 0;
}`,
    stdin: "12.5 4",
  },
  {
    label: "Traffic Light Switch (Sec 10)",
    code: `#include <stdio.h>

int main() {
  char color;
  scanf(" %c", &color);
  switch (color) {
    case 'R':
    case 'r':
      printf("Stop\\n");
      break;
    case 'Y':
    case 'y':
      printf("Get Ready\\n");
      break;
    case 'G':
    case 'g':
      printf("Go\\n");
      break;
    default:
      printf("Invalid color! Enter R, Y, or G\\n");
  }
  return 0;
}`,
    stdin: "G",
  },
  {
    label: "Factorial n! (Sec 11)",
    code: `#include <stdio.h>

int main() {
  int n;
  long fact = 1;
  scanf("%d", &n);
  if (n >= 0) {
    for (int i = 1; i <= n; i++) {
      fact *= i;
    }
    printf("%d! = %ld\\n", n, fact);
  } else {
    printf("Error: Number must be positive\\n");
  }
  return 0;
}`,
    stdin: "5",
  },
  {
    label: "Star Triangle (Sec 11)",
    code: `#include <stdio.h>

int main() {
  int rows;
  scanf("%d", &rows);
  for (int i = 1; i <= rows; i++) {
    for (int j = 1; j <= i; j++) {
      printf("* ");
    }
    printf("\\n");
  }
  return 0;
}`,
    stdin: "5",
  },
];

type PageMode = "learn" | "exercises" | "playground" | "quiz";

export default function LearnCPage() {
  const { lessonId } = useParams<{ lessonId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const introCourseId = useMemo(() => {
    try {
      return localStorage.getItem("cic_dept_context") === "ai_cyber"
        ? INTRO_AI_COURSE_ID
        : INTRO_CS_COURSE_ID;
    } catch {
      return INTRO_CS_COURSE_ID;
    }
  }, []);

  const initialExerciseParam = searchParams.get("exercise");
  const [mode, setMode] = useState<PageMode>(initialExerciseParam ? "exercises" : "learn");
  const [activeExerciseTopic, setActiveExerciseTopic] = useState<string>(
    initialExerciseParam || "syntax"
  );

  const [bundle, setBundle] = useState<CBundle | null>(null);
  const [bundleError, setBundleError] = useState<string | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [contentLang, setContentLang] = useState<CSharpContentLang>(() => loadCSharpContentLang());
  const [arLessons, setArLessons] = useState<ArabicLessonsMap | null>(null);
  const [arExercises, setArExercises] = useState<ArabicExercisesMap | null>(null);
  const [arLoading, setArLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCCompletedIds());
  const [completedExKeys, setCompletedExKeys] = useState<string[]>(() => loadCCompletedExerciseKeys());

  // Free Playground State
  const [freeCode, setFreeCode] = useState(C_PLAYGROUND_TEMPLATES[0].code);
  const [freeStdin, setFreeStdin] = useState(C_PLAYGROUND_TEMPLATES[0].stdin || "");
  const [freeResult, setFreeResult] = useState<CRunResult | null>(null);

  // Final Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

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

  // Load Year 1 C curriculum bundle (55 lessons, 38 exercise suites / 165 questions, 185 demos)
  useEffect(() => {
    let active = true;
    loadCBundle()
      .then((data) => {
        if (active) setBundle(data);
      })
      .catch((err) => {
        if (active) setBundleError(err?.message || "تعذر تحميل منهج لغة C التفاعلي");
      });
    return () => {
      active = false;
    };
  }, []);

  // Lazily load meaning-based Arabic translations ONLY when Arabic mode is selected
  useEffect(() => {
    if (contentLang !== "ar") return;
    if (arLessons && arExercises) return;
    let active = true;
    setArLoading(true);
    Promise.all([loadCArabicLessons(), loadCArabicExercises()])
      .then(([lAr, eAr]) => {
        if (active) {
          setArLessons(lAr);
          setArExercises(eAr);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setArLoading(false);
      });
    return () => {
      active = false;
    };
  }, [contentLang, arLessons, arExercises]);

  useEffect(() => {
    const exParam = searchParams.get("exercise");
    if (exParam) {
      setActiveExerciseTopic(exParam.replace(/^xrcise_/, "").replace(/1$/, ""));
      setMode("exercises");
    }
  }, [searchParams]);

  const lessons = bundle?.lessons || [];
  const exercises = bundle?.exercises || [];
  const demos = bundle?.demos || {};

  const exerciseCountByTopic = useMemo(() => {
    const map: Record<string, number> = {};
    for (const ex of exercises) map[ex.topicSlug] = ex.questions.length;
    return map;
  }, [exercises]);

  const totalExercisesCount = useMemo(
    () => exercises.reduce((sum, e) => sum + e.questions.length, 0),
    [exercises]
  );

  const activeLessonIndex = useMemo(() => {
    if (lessons.length === 0) return 0;
    if (!lessonId) return 0;
    const norm = lessonId.trim().toLowerCase();
    const idx = lessons.findIndex(
      (l) =>
        l.id === norm ||
        l.slug.toLowerCase() === norm ||
        l.slug.replace(/^c_/, "").replace(/\.php$/, "").replace(/_/g, "-") === norm
    );
    return idx >= 0 ? idx : 0;
  }, [lessons, lessonId]);

  const lesson: W3Lesson | undefined = lessons[activeLessonIndex];
  const prevLesson = activeLessonIndex > 0 ? lessons[activeLessonIndex - 1] : null;
  const nextLesson = activeLessonIndex < lessons.length - 1 ? lessons[activeLessonIndex + 1] : null;

  const markCompleted = (id: string, forceComplete = false) => {
    setCompletedIds((prev) => {
      const exists = prev.includes(id);
      if (exists && forceComplete) return prev;
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      saveCCompletedIds(next);
      return next;
    });
  };

  const markExerciseSolved = (key: string) => {
    setCompletedExKeys((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      saveCCompletedExerciseKeys(next);
      return next;
    });
    if (lesson && key.startsWith(`${lesson.exerciseTopic}:`)) {
      markCompleted(lesson.id, true);
    }
  };

  const goToLesson = (idOrSlug: string) => {
    playClickSfx();
    const cleaned = idOrSlug
      .replace(/^c_/, "")
      .replace(/\.php$/, "")
      .replace(/_/g, "-");
    setMode("learn");
    setSidebarOpen(false);
    navigate(`/learn/c/${cleaned}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openExerciseArena = (topicSlug: string) => {
    playClickSfx();
    setActiveExerciseTopic(topicSlug);
    setMode("exercises");
    setSidebarOpen(false);
    setSearchParams({ exercise: topicSlug }, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRunFreeCode = () => {
    playClickSfx();
    const effectiveStdin = freeStdin || suggestDefaultCStdin(freeCode);
    if (!freeStdin && effectiveStdin) setFreeStdin(effectiveStdin);
    setFreeResult(runCCode(freeCode, { stdin: effectiveStdin }));
  };

  const handleEditorKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    value: string,
    setter: (v: string) => void
  ) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = value.substring(0, start) + "  " + value.substring(end);
      setter(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const groupedLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const groupOrder: string[] = [];
    const byGroup: Record<string, { group: string; groupAr: string; items: W3Lesson[] }> = {};

    for (const l of lessons) {
      if (q) {
        const hay = `${l.titleAr} ${l.titleEn} ${l.label} ${l.id} ${l.slug} ${l.group} ${l.groupAr}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      if (!byGroup[l.group]) {
        groupOrder.push(l.group);
        byGroup[l.group] = { group: l.group, groupAr: l.groupAr, items: [] };
      }
      byGroup[l.group].items.push(l);
    }

    return groupOrder.map((g) => byGroup[g]);
  }, [lessons, searchQuery]);

  const completedIdSet = useMemo(() => new Set(completedIds), [completedIds]);
  const completedValidCount = useMemo(
    () => lessons.reduce((acc, l) => (completedIdSet.has(l.id) ? acc + 1 : acc), 0),
    [lessons, completedIdSet]
  );
  const completionPct = lessons.length ? Math.round((completedValidCount / lessons.length) * 100) : 0;

  const quizScore = useMemo(() => {
    let correct = 0;
    for (const q of C_FINAL_QUIZ) {
      if (quizAnswers[q.id] === q.correctIndex) correct++;
    }
    return correct;
  }, [quizAnswers]);

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-border/60 space-y-2.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-3" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في الدروس (scanf, switch, for)..."
            className="ps-8 h-8 text-xs bg-secondary/50"
          />
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-muted-foreground">تقدّمك في مسار لغة C</span>
            <span className="text-[#04AA6D] dark:text-emerald-400">
              {completedValidCount} / {lessons.length} ({completionPct}%)
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#04AA6D] to-teal-400 transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {groupedLessons.map((grp) => {
          const accent = GROUP_ACCENTS[grp.group] || "from-emerald-500 to-teal-500";
          const grpDone = grp.items.reduce((acc, i) => (completedIdSet.has(i.id) ? acc + 1 : acc), 0);
          return (
            <div key={grp.group} className="space-y-1">
              <div className="px-2 py-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-foreground flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${accent}`} />
                  <span>{grp.groupAr}</span>
                </span>
                <span className="text-[10px] font-semibold text-muted-foreground shrink-0">
                  {grpDone}/{grp.items.length}
                </span>
              </div>

              <div className="space-y-0.5">
                {grp.items.map((item) => {
                  const isActive = mode === "learn" && item.id === lesson?.id;
                  const isDone = completedIdSet.has(item.id);
                  const qCount = item.exerciseTopic ? exerciseCountByTopic[item.exerciseTopic] : 0;

                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => goToLesson(item.id)}
                      className={`w-full text-start py-1.5 rounded-lg text-xs transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
                        item.isSub ? "ps-5 pe-2" : "px-2.5"
                      } ${
                        isActive
                          ? "bg-[#04AA6D] text-white font-semibold shadow-sm"
                          : "hover:bg-secondary/80 text-foreground/85"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate flex items-center gap-1">
                          {item.isSub && (
                            <span className={`text-[10px] ${isActive ? "text-emerald-100" : "text-muted-foreground"}`}>
                              ↳
                            </span>
                          )}
                          <span className="truncate">{item.titleAr}</span>
                        </div>
                        <div
                          dir="ltr"
                          className={`text-[10px] truncate font-mono ${
                            isActive ? "text-emerald-100" : "text-muted-foreground"
                          }`}
                        >
                          {item.label}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {qCount > 0 && (
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                            }`}
                          >
                            {qCount}q
                          </span>
                        )}
                        {isDone && (
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-white" : "text-[#04AA6D]"}`}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="pt-2 border-t border-border/60 space-y-2">
          <button
            type="button"
            onClick={() => openExerciseArena(lesson?.exerciseTopic || "syntax")}
            className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
              mode === "exercises"
                ? "bg-[#04AA6D] text-white shadow-md"
                : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20"
            }`}
          >
            <span className="flex items-center gap-2">
              <ListChecks className="w-4 h-4" />
              بنك التمارين التفاعلية ({totalExercisesCount} تمرين)
            </span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setMode("quiz");
              setSidebarOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
              mode === "quiz"
                ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md"
                : "bg-amber-500/12 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20"
            }`}
          >
            <span className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              الاختبار الشامل (20 سؤال CS 101)
            </span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-20 pt-20 sm:pt-24 px-3 sm:px-6 max-w-[1440px] mx-auto" dir="rtl">
      {/* Top Academy Hero Header */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 mb-5 border border-[#04AA6D]/30 bg-gradient-to-l from-[#04AA6D]/[0.08] via-background to-primary/[0.05]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/course/${introCourseId}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                العودة لمقرر Intro to CS (CS 101)
              </Link>
              <span className="text-muted-foreground/50">•</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#04AA6D]/15 text-[#04AA6D] dark:text-emerald-400">
                <Sparkles className="w-3 h-3" />
                أكاديمية CIC التفاعلية للغة C — سنة أولى (سكشن 5 – 11)
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2.5 text-foreground">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-[#04AA6D] text-white flex items-center justify-center shadow-md shrink-0">
                <Code2 className="w-5 h-5" />
              </span>
              تعلّم لغة C مع CIC!
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {lessons.length || 55} درساً مطابقاً لسكاشن Intro to CS باللغتين الإنجليزية والعربية بالمعنى •{" "}
              {Object.keys(demos).length || 185} مثال كود قابل للتشغيل المباشر •{" "}
              {totalExercisesCount || 165} تمرين تفاعلي + مساعد AI مدمج
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode !== "exercises" && desktopSidebarCollapsed && (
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
                إظهار الفهرس
              </Button>
            )}

            {mode === "learn" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden gap-1.5"
              >
                <Menu className="w-4 h-4" />
                فهرس الدروس ({lessons.length || 55})
              </Button>
            )}

            <div className="inline-flex flex-wrap rounded-xl bg-secondary/70 p-1 border border-border/60 gap-0.5">
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setMode("learn");
                  if (searchParams.has("exercise")) setSearchParams({}, { replace: true });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "learn"
                    ? "bg-[#04AA6D] text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                الدروس ({lessons.length || 55})
              </button>
              <button
                type="button"
                onClick={() => openExerciseArena(lesson?.exerciseTopic || activeExerciseTopic)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "exercises"
                    ? "bg-[#04AA6D] text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <ListChecks className="w-3.5 h-3.5" />
                التمارين ({totalExercisesCount || 165})
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setMode("playground");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "playground"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                مختبر C الحر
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
                الاختبار الشامل
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading / Error State */}
      {!bundle && !bundleError && (
        <div className="glass-card rounded-2xl p-12 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#04AA6D] mx-auto" />
          <p className="text-sm font-medium text-muted-foreground">
            جاري تحميل منهج لغة C التفاعلي الكامل (55 درساً و 165 تمريناً عملياً)...
          </p>
        </div>
      )}

      {bundleError && (
        <div className="glass-card rounded-2xl p-8 text-center space-y-3 border border-rose-500/30">
          <p className="text-sm text-rose-500 font-semibold">{bundleError}</p>
          <Button size="sm" onClick={() => window.location.reload()}>
            إعادة المحاولة
          </Button>
        </div>
      )}

      {/* ==================== FULL INTERACTIVE EXERCISES ARENA MODE ==================== */}
      {bundle && mode === "exercises" && (
        <W3ExerciseRunner
          languageLabel="C"
          allTopics={exercises}
          topicSlug={activeExerciseTopic}
          onSelectTopic={(slug) => {
            setActiveExerciseTopic(slug);
            setSearchParams({ exercise: slug }, { replace: true });
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onOpenLesson={(lId) => goToLesson(lId)}
          completedKeys={completedExKeys}
          onMarkSolved={markExerciseSolved}
          contentLang={contentLang}
          onChangeContentLang={handleChangeContentLang}
          arExercises={arExercises}
          arLoading={arLoading}
          sidebarCollapsed={desktopSidebarCollapsed}
          onSidebarCollapsedChange={handleDesktopSidebarCollapsedChange}
        />
      )}

      {/* ==================== LESSONS / PLAYGROUND / QUIZ LAYOUT ==================== */}
      {bundle && mode !== "exercises" && (
        <SlideableRightSidebar
          title={`فهرس دروس C (${lessons.length})`}
          icon={<Layers className="w-4 h-4 text-[#04AA6D] shrink-0" />}
          desktopCollapsed={desktopSidebarCollapsed}
          onDesktopCollapsedChange={handleDesktopSidebarCollapsedChange}
          mobileOpen={sidebarOpen}
          onMobileOpenChange={setSidebarOpen}
          sidebarContent={renderSidebarContent()}
        >
          {/* ==================== LEARN MODE ==================== */}
          {mode === "learn" && lesson && (
            <>
              <div className="glass-card rounded-2xl p-5 sm:p-6 border border-border/60 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-gradient-to-r ${
                        GROUP_ACCENTS[lesson.group] || "from-[#04AA6D] to-teal-500"
                      }`}
                    >
                      {lesson.groupAr}
                    </span>
                    <span className="text-xs text-muted-foreground font-mono" dir="ltr">
                      {lesson.titleEn}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <ContentLangToggle
                      value={contentLang}
                      onChange={handleChangeContentLang}
                      loading={arLoading}
                    />
                    {lesson.exerciseTopic && (
                      <button
                        type="button"
                        onClick={() => openExerciseArena(lesson.exerciseTopic!)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#04AA6D]/15 text-[#04AA6D] dark:text-emerald-400 hover:bg-[#04AA6D]/25 transition-colors cursor-pointer"
                      >
                        <ListChecks className="w-3 h-3" />
                        تمارين الدرس ({exerciseCountByTopic[lesson.exerciseTopic] || 0})
                      </button>
                    )}
                    <Button
                      size="sm"
                      variant={completedIdSet.has(lesson.id) ? "default" : "outline"}
                      onClick={() => {
                        playClickSfx();
                        markCompleted(lesson.id);
                      }}
                      className={`h-7 text-xs gap-1.5 rounded-full ${
                        completedIdSet.has(lesson.id)
                          ? "bg-[#04AA6D] hover:bg-[#059862] text-white"
                          : ""
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {completedIdSet.has(lesson.id) ? "مكتمل" : "تحديد كمكتمل"}
                    </Button>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground">
                    {activeLessonIndex + 1}. {lesson.titleAr}
                  </h2>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5" dir="ltr">
                    {lesson.titleEn}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!prevLesson}
                    onClick={() => prevLesson && goToLesson(prevLesson.id)}
                    className="gap-1 text-xs"
                  >
                    <ChevronRight className="w-4 h-4" />
                    الدرس السابق
                  </Button>
                  <span className="text-xs text-muted-foreground font-medium">
                    درس {activeLessonIndex + 1} من {lessons.length}
                  </span>
                  {nextLesson ? (
                    <Button
                      size="sm"
                      onClick={() => goToLesson(nextLesson.id)}
                      className="gap-1 text-xs bg-[#04AA6D] hover:bg-[#059862] text-white"
                    >
                      الدرس التالي
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => setMode("quiz")}
                      className="gap-1 text-xs bg-amber-500 hover:bg-amber-600 text-white"
                    >
                      الاختبار الشامل
                      <Trophy className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              <W3LessonCanvas
                language="c"
                lesson={lesson}
                demos={demos}
                contentLang={contentLang}
                onChangeContentLang={handleChangeContentLang}
                arTranslation={arLessons?.[lesson.id] || null}
                arLoading={arLoading}
                onNavigateSlug={(slug) => goToLesson(slug)}
              />

              {lesson.exerciseTopic && exercises.some((e) => e.topicSlug === lesson.exerciseTopic) && (
                <W3ExerciseRunner
                  embedded
                  languageLabel="C"
                  allTopics={exercises}
                  topicSlug={lesson.exerciseTopic}
                  onSelectTopic={(slug) => openExerciseArena(slug)}
                  onOpenFullArena={(slug) => openExerciseArena(slug)}
                  completedKeys={completedExKeys}
                  onMarkSolved={markExerciseSolved}
                  contentLang={contentLang}
                  onChangeContentLang={handleChangeContentLang}
                  arExercises={arExercises}
                  arLoading={arLoading}
                />
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Button
                  variant="outline"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && goToLesson(prevLesson.id)}
                  className="gap-1.5"
                >
                  <ChevronRight className="w-4 h-4" />
                  {prevLesson ? `السابق: ${prevLesson.titleAr}` : "بداية المنهج"}
                </Button>

                {nextLesson ? (
                  <Button
                    onClick={() => goToLesson(nextLesson.id)}
                    className="gap-1.5 bg-[#04AA6D] hover:bg-[#059862] text-white"
                  >
                    {`التالي: ${nextLesson.titleAr}`}
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={() => setMode("quiz")}
                    className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-white"
                  >
                    <Trophy className="w-4 h-4" />
                    تقدّم للاختبار الشامل (20 سؤال)
                  </Button>
                )}
              </div>
            </>
          )}

          {/* ==================== FREE C PLAYGROUND MODE ==================== */}
          {mode === "playground" && (
            <div className="glass-card rounded-2xl overflow-hidden border border-border/60">
              <div className="p-4 sm:p-5 border-b border-border/60 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-[#04AA6D]" />
                    مختبر لغة C الحر — CIC C Sandbox (CS 101)
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    اكتب أي كود C (من سكشن 5 لحد 11) وجرّبه مباشرة في المتصفح مع دعم كامل لـ printf و scanf:
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {C_PLAYGROUND_TEMPLATES.map((tpl, i) => (
                    <Button
                      key={i}
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => {
                        playClickSfx();
                        setFreeCode(tpl.code);
                        setFreeStdin(tpl.stdin || "");
                        setFreeResult(null);
                      }}
                    >
                      {tpl.label}
                    </Button>
                  ))}
                  <Button
                    size="sm"
                    onClick={handleRunFreeCode}
                    className="h-8 text-xs gap-1.5 bg-[#04AA6D] hover:bg-[#059862] text-white"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    تشغيل الكود
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12">
                <div className="xl:col-span-7 bg-[#0d1117] p-4 border-b xl:border-b-0 xl:border-e border-slate-800">
                  <textarea
                    dir="ltr"
                    spellCheck={false}
                    value={freeCode}
                    onChange={(e) => setFreeCode(e.target.value)}
                    onKeyDown={(e) => handleEditorKeyDown(e, freeCode, setFreeCode)}
                    rows={18}
                    className="w-full bg-transparent text-[#e6edf3] font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none resize-y"
                  />
                  {/\b(scanf|fgets)\s*\(/.test(freeCode) && (
                    <div className="mt-3 pt-3 border-t border-slate-800">
                      <label className="text-[11px] text-emerald-400 block mb-1">
                        مدخلات scanf() / fgets() (افصل القيم بمسافة أو سطر جديد):
                      </label>
                      <textarea
                        dir="ltr"
                        rows={2}
                        value={freeStdin}
                        onChange={(e) => setFreeStdin(e.target.value)}
                        className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
                      />
                    </div>
                  )}
                </div>
                <div className="xl:col-span-5 bg-[#161b22] p-4 min-h-[260px]">
                  <div className="text-xs font-semibold text-slate-300 border-b border-slate-800 pb-2 mb-3 flex items-center justify-between">
                    <span>ناتج التشغيل (Output)</span>
                    {freeResult && <span className="font-mono text-emerald-400">{freeResult.durationMs}ms</span>}
                  </div>
                  {!freeResult ? (
                    <p className="text-xs text-slate-400 py-8 text-center">اضغط «تشغيل الكود» لتنفيذ برنامج C هنا.</p>
                  ) : freeResult.ok ? (
                    <pre dir="ltr" className="text-xs sm:text-[13px] font-mono text-emerald-300 whitespace-pre-wrap">
                      {freeResult.output || "(No output)"}
                    </pre>
                  ) : (
                    <div className="text-xs font-mono text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-xl p-3">
                      {freeResult.error}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== FINAL 20-QUESTION CS 101 EXAM MODE ==================== */}
          {mode === "quiz" && (
            <div className="space-y-5">
              <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/30 bg-gradient-to-l from-amber-500/[0.08] to-background">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-display font-bold flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500" />
                      الاختبار الشامل: لغة C (Intro to CS — CS 101)
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                      20 سؤالاً تغطي جميع سكاشن لغة C (سكشن 5 إلى 11) — احصل على 70% فأكثر لإتقان المنهج!
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
                      تمت الإجابة: {Object.keys(quizAnswers).length} / {C_FINAL_QUIZ.length}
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
                          نتيجتك: {quizScore} / {C_FINAL_QUIZ.length} (
                          {Math.round((quizScore / C_FINAL_QUIZ.length) * 100)}%)
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {quizScore >= 14
                            ? "🎓 ممتاز! جاهز تماماً لامتحان العملي والنظري في Intro to Computer Science (CS 101)!"
                            : "مجهود جميل! راجع الشرح تحت كل سؤال وحاول تاني للوصول لـ 70% فأكثر."}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3.5">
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
                            if (isRight) {
                              styleCls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold";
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
                    تصحيح الاختبار وعرض النتيجة
                  </Button>
                </div>
              )}
            </div>
          )}
        </SlideableRightSidebar>
      )}

      {/* Embedded AI Programming Tutor linked directly to the platform's /api/gemini */}
      <CodeAiTutorPanel
        language="c"
        lesson={lesson}
        lessonSummaryAr={lesson ? arLessons?.[lesson.id]?.summaryAr : undefined}
        currentCode={mode === "playground" ? freeCode : undefined}
        lastOutput={mode === "playground" ? (freeResult?.ok ? freeResult.output : freeResult?.error) : undefined}
      />
    </div>
  );
}
