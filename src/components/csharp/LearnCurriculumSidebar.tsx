import { useState, useEffect, useMemo, useRef } from "react";
import {
  Search,
  X,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ListChecks,
  Trophy,
  Zap,
  Sparkles,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { playClickSfx } from "@/hooks/use-sfx";
import type { W3Lesson } from "@/data/csharp-w3-types";

export interface LearnCurriculumSidebarProps {
  /** Short path label shown in the progress header (e.g., "مسار لغة C" or "مسار C#") */
  trackLabel: string;
  /** Search input placeholder */
  searchPlaceholder: string;
  /** All lessons in curriculum order */
  lessons: W3Lesson[];
  /** Currently active lesson id */
  activeLessonId?: string;
  /** Current page mode */
  mode: "learn" | "exercises" | "playground" | "quiz";
  /** Completed lesson IDs */
  completedIdSet: Set<string>;
  /** Total solved individual exercises (for XP motivation) */
  solvedExercisesCount: number;
  /** Map of exerciseTopic -> number of questions */
  exerciseCountByTopic: Record<string, number>;
  /** Total exercises across all topics */
  totalExercisesCount: number;
  /** Label for final exam button (e.g. "20 سؤال CS 101" or "25 سؤال OOP") */
  examLabel: string;
  /** Accent gradient map per group */
  groupAccents: Record<string, string>;
  /** Handlers */
  onSelectLesson: (id: string) => void;
  onOpenExercises: () => void;
  onOpenQuiz: () => void;
}

type SidebarFilter = "all" | "remaining" | "with_ex";

function getRankInfo(pct: number): { label: string; badgeCls: string } {
  if (pct >= 95) {
    return {
      label: "خبير المسار 🏆",
      badgeCls: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    };
  }
  if (pct >= 60) {
    return {
      label: "على بُعد خطوات 🚀",
      badgeCls: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
    };
  }
  if (pct >= 25) {
    return {
      label: "بطل الكود 🔥",
      badgeCls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    };
  }
  if (pct >= 1) {
    return {
      label: "منطلق بقوة ⚡",
      badgeCls: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
    };
  }
  return {
    label: "بداية الرحلة ✨",
    badgeCls: "bg-secondary text-muted-foreground border-border/70",
  };
}

/**
 * Unified, engaging right-hand curriculum sidebar shared by both Year 1 (C) & Year 2 (C#).
 * Features:
 * - Gamified progress bar + rank badge + XP counter
 * - Instant search + quick filter pills (All / Remaining / Exercises)
 * - Collapsible unit accordions with per-unit mini progress bars
 * - Smooth auto-scroll to active lesson & clean visual tree for sub-lessons
 */
export function LearnCurriculumSidebar({
  trackLabel,
  searchPlaceholder,
  lessons,
  activeLessonId,
  mode,
  completedIdSet,
  solvedExercisesCount,
  exerciseCountByTopic,
  totalExercisesCount,
  examLabel,
  groupAccents,
  onSelectLesson,
  onOpenExercises,
  onOpenQuiz,
}: LearnCurriculumSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<SidebarFilter>("all");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const activeItemRef = useRef<HTMLButtonElement | null>(null);

  const activeGroup = useMemo(
    () => lessons.find((l) => l.id === activeLessonId)?.group || lessons[0]?.group || "",
    [lessons, activeLessonId]
  );

  // Auto-open the unit containing the newly selected lesson so navigation never hides the active item
  useEffect(() => {
    if (!activeGroup) return;
    setCollapsedGroups((prev) => {
      if (!prev[activeGroup]) return prev;
      return { ...prev, [activeGroup]: false };
    });
  }, [activeGroup]);

  // Gently keep active lesson visible in sidebar
  useEffect(() => {
    if (mode !== "learn") return;
    const el = activeItemRef.current;
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [activeLessonId, mode]);

  const completedValidCount = useMemo(
    () => lessons.reduce((acc, l) => (completedIdSet.has(l.id) ? acc + 1 : acc), 0),
    [lessons, completedIdSet]
  );
  const completionPct = lessons.length ? Math.round((completedValidCount / lessons.length) * 100) : 0;
  const totalXp = completedValidCount * 20 + solvedExercisesCount * 10;
  const rank = getRankInfo(completionPct);

  // Group lessons (preserving curriculum order) with search + quick filters
  const groupedLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const groupOrder: string[] = [];
    const byGroup: Record<string, { group: string; groupAr: string; items: W3Lesson[]; totalInGroup: number; doneInGroup: number }> = {};

    for (const l of lessons) {
      if (!byGroup[l.group]) {
        groupOrder.push(l.group);
        byGroup[l.group] = { group: l.group, groupAr: l.groupAr, items: [], totalInGroup: 0, doneInGroup: 0 };
      }
      byGroup[l.group].totalInGroup++;
      if (completedIdSet.has(l.id)) byGroup[l.group].doneInGroup++;

      if (filter === "remaining" && completedIdSet.has(l.id)) continue;
      if (filter === "with_ex" && !(l.exerciseTopic && (exerciseCountByTopic[l.exerciseTopic] || 0) > 0)) continue;
      if (q) {
        const hay = `${l.titleAr} ${l.titleEn} ${l.label} ${l.id} ${l.slug} ${l.group} ${l.groupAr}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      byGroup[l.group].items.push(l);
    }

    return groupOrder.map((g) => byGroup[g]).filter((g) => g.items.length > 0);
  }, [lessons, searchQuery, filter, completedIdSet, exerciseCountByTopic]);

  const isFiltering = Boolean(searchQuery.trim()) || filter !== "all";

  const toggleGroup = (groupName: string) => {
    playClickSfx();
    setCollapsedGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top Progress, XP Motivation & Search */}
      <div className="p-3 border-b border-border/60 space-y-2.5 bg-secondary/15">
        {/* Search Box */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="ps-8 pe-7 h-8 text-xs bg-background/80 border-border/70 focus-visible:ring-[#04AA6D]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="مسح البحث"
              className="absolute top-1/2 -translate-y-1/2 end-2 p-0.5 rounded text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quick Filter Chips */}
        <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-secondary/70 border border-border/50 text-[11px] font-semibold">
          {(
            [
              { key: "all", label: "الكل" },
              { key: "remaining", label: "المتبقي" },
              { key: "with_ex", label: "بتمارين" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                playClickSfx();
                setFilter(tab.key);
              }}
              className={`py-1 rounded-md transition-all cursor-pointer ${
                filter === tab.key
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Progress + XP Bar */}
        <div className="rounded-xl bg-background/80 border border-border/60 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-1.5 text-[11px] font-semibold">
            <span className="text-muted-foreground truncate">تقدّمك في {trackLabel}</span>
            <span className="text-[#04AA6D] dark:text-emerald-400 font-bold shrink-0">
              {completedValidCount} / {lessons.length} ({completionPct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#04AA6D] via-emerald-400 to-teal-400 transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-1.5 pt-0.5">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${rank.badgeCls}`}
            >
              {rank.label}
            </span>
            <span
              title="تكسب +20 XP لكل درس مكتمل و +10 XP لكل تمرين محلول"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25 font-mono"
              dir="ltr"
            >
              <Zap className="w-2.5 h-2.5 fill-current" />
              {totalXp} XP
            </span>
          </div>
        </div>
      </div>

      {/* Collapsible Units & Lessons List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
        {groupedLessons.length === 0 ? (
          <div className="py-8 px-3 text-center space-y-2">
            <Sparkles className="w-6 h-6 text-[#04AA6D] mx-auto opacity-70" />
            <p className="text-xs font-medium text-muted-foreground">
              {filter === "remaining" && completedValidCount === lessons.length
                ? "ممتاز! أنهيت كل دروس المسار 🎉"
                : "لا توجد دروس مطابقة للبحث أو الفلتر الحالي"}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setFilter("all");
              }}
              className="text-xs font-bold text-[#04AA6D] hover:underline cursor-pointer"
            >
              عرض كل الدروس
            </button>
          </div>
        ) : (
          groupedLessons.map((grp) => {
            const accent = groupAccents[grp.group] || "from-emerald-500 to-teal-500";
            const grpPct = grp.totalInGroup ? Math.round((grp.doneInGroup / grp.totalInGroup) * 100) : 0;
            const grpComplete = grp.totalInGroup > 0 && grp.doneInGroup === grp.totalInGroup;
            const isCollapsed = !isFiltering && Boolean(collapsedGroups[grp.group]);

            return (
              <div
                key={grp.group}
                className="rounded-xl border border-border/50 bg-background/40 overflow-hidden"
              >
                {/* Unit Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleGroup(grp.group)}
                  className="w-full px-2.5 py-2 flex items-center justify-between gap-2 hover:bg-secondary/60 transition-colors cursor-pointer text-start"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${accent} shrink-0`} />
                      <span className="text-[11px] font-bold text-foreground truncate">{grp.groupAr}</span>
                      <span
                        className="text-[10px] font-mono text-muted-foreground font-normal truncate"
                        dir="ltr"
                      >
                        ({grp.group})
                      </span>
                    </div>
                    {grp.doneInGroup > 0 && (
                      <div className="h-1 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#04AA6D] transition-all duration-300"
                          style={{ width: `${grpPct}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                        grpComplete
                          ? "bg-[#04AA6D]/15 text-[#04AA6D] dark:text-emerald-400"
                          : "text-muted-foreground"
                      }`}
                    >
                      {grp.doneInGroup}/{grp.totalInGroup}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${
                        isCollapsed ? "rotate-90" : ""
                      }`}
                    />
                  </div>
                </button>

                {/* Unit Lessons */}
                {!isCollapsed && (
                  <div className="px-1.5 pb-1.5 pt-0.5 space-y-0.5 border-t border-border/40">
                    {grp.items.map((item) => {
                      const isActive = mode === "learn" && item.id === activeLessonId;
                      const isDone = completedIdSet.has(item.id);
                      const qCount = item.exerciseTopic ? exerciseCountByTopic[item.exerciseTopic] : 0;

                      return (
                        <button
                          key={item.slug}
                          ref={isActive ? activeItemRef : undefined}
                          type="button"
                          onClick={() => onSelectLesson(item.id)}
                          className={`w-full text-start py-1.5 rounded-lg text-xs transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
                            item.isSub
                              ? "ps-4 pe-2 ms-1.5 w-[calc(100%-0.375rem)] border-s-2 border-border/60 rounded-s-none"
                              : "px-2.5"
                          } ${
                            isActive
                              ? "bg-[#04AA6D] text-white font-semibold shadow-sm !border-s-emerald-200"
                              : isDone
                                ? "hover:bg-secondary/80 text-foreground/75"
                                : "hover:bg-secondary/80 text-foreground/90"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="truncate flex items-center gap-1.5">
                              {isDone && (
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isActive ? "text-white" : "text-[#04AA6D]"
                                  }`}
                                />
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

                          {qCount > 0 && (
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                                isActive
                                  ? "bg-white/20 text-white"
                                  : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                              }`}
                            >
                              {qCount}q
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Quick Jump to Interactive Exercises & Final Exam */}
        <div className="pt-2 border-t border-border/60 space-y-2">
          <button
            type="button"
            onClick={onOpenExercises}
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
            onClick={onOpenQuiz}
            className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
              mode === "quiz"
                ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md"
                : "bg-amber-500/12 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20"
            }`}
          >
            <span className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              الاختبار الشامل ({examLabel})
            </span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
