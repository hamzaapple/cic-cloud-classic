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
import { runCSharpCode, type CSharpRunResult } from "@/lib/csharp-runner";
import {
  CSHARP_LESSONS,
  CSHARP_FINAL_QUIZ,
  loadCSharpCompletedIds,
  saveCSharpCompletedIds,
  type CSharpLesson,
} from "@/data/csharp-curriculum";
import {
  loadW3CSharpBundle,
  loadArabicLessons,
  loadArabicExercises,
  loadCSharpContentLang,
  saveCSharpContentLang,
  loadCompletedExerciseKeys,
  saveCompletedExerciseKeys,
  type W3CSharpBundle,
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

const OOP_COURSE_ID = "b7afc4d8-2a2e-4f10-ba94-2a51a2930526";
const SIDEBAR_COLLAPSED_KEY = "cic_csharp_sidebar_collapsed_v1";

/** Backwards-compatible aliases from previous short lesson IDs to canonical lesson IDs */
const LEGACY_LESSON_ALIASES: Record<string, string> = {
  "classes-objects": "classes",
  "constructors-this": "constructors",
  "properties-encapsulation": "properties",
  abstraction: "abstract",
  interfaces: "interface",
  "enums-structs": "enums",
  "ref-out": "method-parameters-ref",
  "scope-recursion": "scope",
  "oop-intro": "oop",
  loops: "while-loop",
  collections: "hashset",
  datetime: "date",
  "lambda-linq": "linq",
  "howto-numbers": "howtos",
  "howto-strings-arrays": "howto-reverse-string",
};

const GROUP_ACCENTS: Record<string, string> = {
  "C# Tutorial": "from-emerald-500 to-teal-500",
  "C# Methods": "from-violet-500 to-purple-500",
  "C# Classes": "from-blue-500 to-cyan-500",
  "C# Errors": "from-rose-500 to-red-500",
  "C# Problem Solving": "from-amber-500 to-orange-500",
  "C# Data Structures": "from-indigo-500 to-blue-500",
  "C# Advanced": "from-pink-500 to-rose-500",
  "C# How To": "from-sky-500 to-cyan-500",
};

const PLAYGROUND_TEMPLATES: Array<{ label: string; code: string; expectedOutput: string; stdin?: string }> = [
  {
    label: "Hello CIC",
    code: `using System;

class Program
{
  static void Main(string[] args)
  {
    string name = "CIC CS Student";
    Console.WriteLine($"Welcome {name}!");
    for (int i = 1; i <= 5; i++)
    {
      Console.WriteLine($"Step {i}: Mastering C# & OOP");
    }
  }
}`,
    expectedOutput:
      "Welcome CIC CS Student!\nStep 1: Mastering C# & OOP\nStep 2: Mastering C# & OOP\nStep 3: Mastering C# & OOP\nStep 4: Mastering C# & OOP\nStep 5: Mastering C# & OOP",
  },
  {
    label: "Logical Operators",
    code: `using System;

class Program
{
  static void Main(string[] args)
  {
    int x = 5;
    Console.WriteLine(x > 3 && x < 10);
    Console.WriteLine(x > 3 || x < 4);
    Console.WriteLine(!(x > 3 && x < 10));
  }
}`,
    expectedOutput: "True\nTrue\nFalse",
  },
  {
    label: "OOP Polymorphism",
    code: `using System;

class Employee
{
  public string Name { get; set; }
  public Employee(string name) { Name = name; }
  public virtual double CalculateBonus() { return 500; }
}

class Developer : Employee
{
  public Developer(string name) : base(name) { }
  public override double CalculateBonus() { return 1500; }
}

class Program
{
  static void Main(string[] args)
  {
    Employee[] team = { new Employee("Omar"), new Developer("Salma") };
    foreach (Employee e in team)
    {
      Console.WriteLine($"{e.Name} Bonus = \${e.CalculateBonus()}");
    }
  }
}`,
    expectedOutput: "Omar Bonus = $500\nSalma Bonus = $1500",
  },
  {
    label: "LINQ & Collections",
    code: `using System;
using System.Linq;

class Program
{
  static void Main(string[] args)
  {
    int[] marks = { 62, 95, 88, 71, 99, 84 };
    var honors = marks.Where(m => m >= 85).OrderByDescending(m => m).ToArray();
    Console.WriteLine("Honors (>=85): " + string.Join(", ", honors));
    Console.WriteLine("Average: " + Math.Round(marks.Average(), 2));
  }
}`,
    expectedOutput: "Honors (>=85): 99, 95, 88\nAverage: 83.17",
  },
];

type PageMode = "learn" | "exercises" | "playground" | "quiz";

export default function LearnCSharpPage() {
  const { lessonId } = useParams<{ lessonId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialExerciseParam = searchParams.get("exercise");
  const [mode, setMode] = useState<PageMode>(initialExerciseParam ? "exercises" : "learn");
  const [activeExerciseTopic, setActiveExerciseTopic] = useState<string>(
    initialExerciseParam || "operators_logical"
  );

  const [bundle, setBundle] = useState<W3CSharpBundle | null>(null);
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
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCSharpCompletedIds());
  const [completedExKeys, setCompletedExKeys] = useState<string[]>(() => loadCompletedExerciseKeys());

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

  // Free Playground State
  const [freeCode, setFreeCode] = useState(PLAYGROUND_TEMPLATES[0].code);
  const [freeStdin, setFreeStdin] = useState("");
  const [freeResult, setFreeResult] = useState<CSharpRunResult | null>(null);
  const [freeStarter, setFreeStarter] = useState(PLAYGROUND_TEMPLATES[0]);

  // Final Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Load full C# interactive bundle (137 lessons, 85 exercise suites / 438 questions, 352 runnable demos)
  useEffect(() => {
    let active = true;
    loadW3CSharpBundle()
      .then((data) => {
        if (active) setBundle(data);
      })
      .catch((err) => {
        if (active) setBundleError(err?.message || "تعذر تحميل منهج C# التفاعلي");
      });
    return () => {
      active = false;
    };
  }, []);

  // Lazily load meaning-based Arabic translations ONLY when student selects Arabic mode (English default = 0 extra KB!)
  useEffect(() => {
    if (contentLang !== "ar") return;
    if (arLessons && arExercises) return;
    let active = true;
    setArLoading(true);
    Promise.all([loadArabicLessons(), loadArabicExercises()])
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

  // Sync ?exercise= query parameter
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

  // Build quick lookup maps
  const exerciseCountByTopic = useMemo(() => {
    const map: Record<string, number> = {};
    for (const ex of exercises) map[ex.topicSlug] = ex.questions.length;
    return map;
  }, [exercises]);

  const totalExercisesCount = useMemo(
    () => exercises.reduce((sum, e) => sum + e.questions.length, 0),
    [exercises]
  );

  // Resolve current lesson from URL param (supports slug, id, and legacy aliases)
  const activeLessonIndex = useMemo(() => {
    if (lessons.length === 0) return 0;
    if (!lessonId) return 0;
    const norm = lessonId.trim().toLowerCase();
    const aliased = LEGACY_LESSON_ALIASES[norm] || norm;
    const idx = lessons.findIndex(
      (l) =>
        l.id === aliased ||
        l.slug.toLowerCase() === aliased ||
        l.slug.replace(/^cs_/, "").replace(/\.php$/, "") === aliased
    );
    return idx >= 0 ? idx : 0;
  }, [lessons, lessonId]);

  const lesson: W3Lesson | undefined = lessons[activeLessonIndex];
  const prevLesson = activeLessonIndex > 0 ? lessons[activeLessonIndex - 1] : null;
  const nextLesson = activeLessonIndex < lessons.length - 1 ? lessons[activeLessonIndex + 1] : null;

  // Match optional Arabic companion lesson from existing CS 210 curriculum
  const arabicCompanion: CSharpLesson | null = useMemo(() => {
    if (!lesson) return null;
    return (
      CSHARP_LESSONS.find(
        (c) =>
          c.w3RefSlug === lesson.slug ||
          c.w3RefSlug === lesson.parentSlug ||
          c.id === lesson.id
      ) || null
    );
  }, [lesson]);

  const markCompleted = (id: string, forceComplete = false) => {
    setCompletedIds((prev) => {
      const exists = prev.includes(id);
      if (exists && forceComplete) return prev;
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      saveCSharpCompletedIds(next);
      return next;
    });
  };

  const markExerciseSolved = (key: string) => {
    setCompletedExKeys((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      saveCompletedExerciseKeys(next);
      return next;
    });
    // Also mark the current lesson completed when solving one of its exercises!
    if (lesson && key.startsWith(`${lesson.exerciseTopic}:`)) {
      markCompleted(lesson.id, true);
    }
  };

  const goToLesson = (idOrSlug: string) => {
    playClickSfx();
    const cleaned = idOrSlug
      .replace(/^cs_/, "")
      .replace(/\.php$/, "")
      .replace(/_/g, "-");
    setMode("learn");
    setSidebarOpen(false);
    navigate(`/learn/csharp/${cleaned}`);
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
    const res = runCSharpCode(freeCode, {
      stdin: freeStdin,
      starterCode: freeStarter.code,
      expectedOutput: freeStarter.expectedOutput,
    });
    setFreeResult(res);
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

  // Group all 137 C# lessons by curriculum section group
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

  // Close mobile sidebar drawer on Escape
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const completedIdSet = useMemo(() => new Set(completedIds), [completedIds]);

  const completedValidCount = useMemo(
    () => lessons.reduce((acc, l) => (completedIdSet.has(l.id) ? acc + 1 : acc), 0),
    [lessons, completedIdSet]
  );

  const completionPct = lessons.length
    ? Math.round((completedValidCount / lessons.length) * 100)
    : 0;

  const quizScore = useMemo(() => {
    let correct = 0;
    for (const q of CSHARP_FINAL_QUIZ) {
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
            placeholder="ابحث في الدروس (Logical, LINQ)..."
            className="ps-8 h-8 text-xs bg-secondary/50"
          />
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-muted-foreground">تقدّمك في مسار C#</span>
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
                  <span className="text-[10px] font-mono text-muted-foreground font-normal" dir="ltr">
                    ({grp.group})
                  </span>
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

        {/* Quick jump to Interactive Exercises & Final Quiz */}
        <div className="pt-2 border-t border-border/60 space-y-2">
          <button
            type="button"
            onClick={() => openExerciseArena(lesson?.exerciseTopic || "operators_logical")}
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
              الاختبار الشامل (25 سؤال OOP)
            </span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-16 pt-20 sm:pt-24 px-3 sm:px-6 max-w-[1440px] mx-auto" dir="rtl">
      {/* Top Academy Hero Header */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 mb-5 border border-[#04AA6D]/30 bg-gradient-to-l from-[#04AA6D]/[0.08] via-background to-primary/[0.05]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/course/${OOP_COURSE_ID}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                العودة لمقرر OOP (CS 210)
              </Link>
              <span className="text-muted-foreground/50">•</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#04AA6D]/15 text-[#04AA6D] dark:text-emerald-400">
                <Sparkles className="w-3 h-3" />
                أكاديمية CIC التفاعلية للـ C# و OOP
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2.5 text-foreground">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#04AA6D] to-teal-600 text-white flex items-center justify-center shadow-md shrink-0">
                <Code2 className="w-5 h-5" />
              </span>
              تعلم سي شارب مع CIC!
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {lessons.length || 137} درساً تفاعلياً باللغتين الإنجليزية والعربية بالمعنى • {Object.keys(demos).length || 352} مثال قابل للتشغيل المباشر •{" "}
              {exercises.length || 85} موضوع تمارين ({totalExercisesCount || 438} تمرين عملي)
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
                فهرس الدروس ({lessons.length || 137})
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
                الدروس ({lessons.length || 137})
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
                التمارين ({totalExercisesCount || 438})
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
                مختبر الكود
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
            جاري تحميل منهج C# التفاعلي الكامل (137 درساً و 438 تمريناً عملياً)...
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
          title={`فهرس الدروس (${lessons.length})`}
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
                  {/* Lesson Header Card */}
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
                          variant={completedIds.includes(lesson.id) ? "default" : "outline"}
                          onClick={() => {
                            playClickSfx();
                            markCompleted(lesson.id);
                          }}
                          className={`h-7 text-xs gap-1.5 rounded-full ${
                            completedIds.includes(lesson.id)
                              ? "bg-[#04AA6D] hover:bg-[#059862] text-white"
                              : ""
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {completedIds.includes(lesson.id) ? "مكتمل" : "تحديد كمكتمل"}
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

                    {/* Top Prev / Next Bar */}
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

                  {/* Full Bilingual Lesson Blocks + Interactive Try it Yourself Runner */}
                  <W3LessonCanvas
                    lesson={lesson}
                    demos={demos}
                    contentLang={contentLang}
                    onChangeContentLang={handleChangeContentLang}
                    arTranslation={arLessons?.[lesson.id] || null}
                    arLoading={arLoading}
                    arabicCompanion={arabicCompanion}
                    onNavigateSlug={(slug) => goToLesson(slug)}
                  />

                  {/* Embedded Interactive Exercise Suite for this exact lesson */}
                  {lesson.exerciseTopic && exercises.some((e) => e.topicSlug === lesson.exerciseTopic) && (
                    <W3ExerciseRunner
                      embedded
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

                  {/* Bottom Prev/Next Navigation */}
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
                        تقدّم للاختبار الشامل (25 سؤال)
                      </Button>
                    )}
                  </div>
                </>
              )}

              {/* ==================== FREE PLAYGROUND MODE ==================== */}
              {mode === "playground" && (
                <div className="glass-card rounded-2xl overflow-hidden border border-border/60">
                  <div className="p-4 sm:p-5 border-b border-border/60 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold flex items-center gap-2">
                        <Terminal className="w-5 h-5 text-[#04AA6D]" />
                        مختبر C# الحر — CIC Compiler Sandbox
                      </h2>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        اكتب أي كود C# أو OOP وجربه فوراً — اختر قالباً جاهزاً أو ابدأ من الصفر:
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {PLAYGROUND_TEMPLATES.map((tpl, i) => (
                        <Button
                          key={i}
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() => {
                            playClickSfx();
                            setFreeStarter(tpl);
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
                        rows={20}
                        className="w-full bg-transparent text-[#e6edf3] font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none resize-y"
                      />
                      {freeCode.includes("Console.ReadLine") && (
                        <div className="mt-3 pt-3 border-t border-slate-800">
                          <label className="text-[11px] text-emerald-400 block mb-1">Console.ReadLine Input:</label>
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
                        <span>النتيجة (Output)</span>
                        {freeResult && <span className="font-mono text-emerald-400">{freeResult.durationMs}ms</span>}
                      </div>
                      {!freeResult ? (
                        <p className="text-xs text-slate-400 py-8 text-center">اضغط «تشغيل الكود» لتنفيذ البرنامج هنا.</p>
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

              {/* ==================== FINAL 25-QUESTION EXAM MODE ==================== */}
              {mode === "quiz" && (
                <div className="space-y-5">
                  <div className="glass-card rounded-2xl p-5 sm:p-6 border border-amber-500/30 bg-gradient-to-l from-amber-500/[0.08] to-background">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-display font-bold flex items-center gap-2">
                          <Trophy className="w-5 h-5 text-amber-500" />
                          الاختبار الشامل: C# &amp; Object-Oriented Programming (CS 210)
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                          25 سؤالاً تغطي منهج C# و OOP بالكامل — احصل على 70% فأكثر لفتح شارة إتمام المسار!
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary">
                          تمت الإجابة: {Object.keys(quizAnswers).length} / {CSHARP_FINAL_QUIZ.length}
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
                              نتيجتك: {quizScore} / {CSHARP_FINAL_QUIZ.length} (
                              {Math.round((quizScore / CSHARP_FINAL_QUIZ.length) * 100)}%)
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {quizScore >= 18
                                ? "🎓 مبروك! حصلت على شارة «مُتقن سي شارب و OOP مع CIC!» — جاهز لامتحان CS 210!"
                                : "مجهود ممتاز! راجع التوضيحات بالأسفل وحاول مرة تانية للوصول لـ 70% فأكثر."}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3.5">
                    {CSHARP_FINAL_QUIZ.map((q) => {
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

      {/* Embedded AI Programming Tutor linked directly to /api/gemini */}
      <CodeAiTutorPanel
        language="csharp"
        lesson={lesson}
        lessonSummaryAr={lesson ? arLessons?.[lesson.id]?.summaryAr : undefined}
        currentCode={mode === "playground" ? freeCode : undefined}
        lastOutput={mode === "playground" ? (freeResult?.ok ? freeResult.output : freeResult?.error) : undefined}
      />
    </div>
  );
}
