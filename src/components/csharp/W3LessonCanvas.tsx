import { useState, useEffect, useMemo } from "react";
import {
  Play,
  Copy,
  Check,
  RotateCcw,
  Terminal,
  Lightbulb,
  BookOpen,
  X,
  Zap,
  Clock,
  Code2,
  Sparkles,
  ChevronDown,
  BookMarked,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { playClickSfx } from "@/hooks/use-sfx";
import { runCSharpCode, type CSharpRunResult } from "@/lib/csharp-runner";
import { runCCode, ensureRunnableC, suggestDefaultCStdin } from "@/lib/c-runner";
import { runAsmCode, ensureRunnableAsm } from "@/lib/asm-runner";
import { HighlightedCodeBlock } from "@/lib/code-highlight";
import {
  type W3Lesson,
  type W3LessonBlock,
  type CSharpContentLang,
  type ArabicLessonTranslation,
  ensureRunnableCSharp,
  sanitizeW3InlineHtml,
} from "@/data/csharp-w3-types";
import type { CSharpLesson } from "@/data/csharp-curriculum";
import type { Cs210LessonMeta } from "@/data/csharp-cs210-syllabus";
import { ContentLangToggle } from "./ContentLangToggle";

interface W3LessonCanvasProps {
  lesson: W3Lesson;
  demos: Record<string, string>;
  /** Programming language for the in-browser "Try it Yourself" runner */
  language?: "csharp" | "c" | "assembly";
  /** Current lesson explanation language ("en" default, "ar" meaning-based Arabic) */
  contentLang: CSharpContentLang;
  onChangeContentLang: (lang: CSharpContentLang) => void;
  /** Pre-generated meaning-based Arabic translation for this lesson */
  arTranslation?: ArabicLessonTranslation | null;
  /** Whether the Arabic translation bundle is currently loading */
  arLoading?: boolean;
  /** Optional Arabic curriculum companion guide (from CS 210 curriculum) */
  arabicCompanion?: CSharpLesson | null;
  /** Optional CS 210 syllabus alignment metadata (marks in-syllabus vs collapsible extra details) */
  syllabusMeta?: Cs210LessonMeta | null;
  /** Navigate to another lesson by its internal slug */
  onNavigateSlug: (slug: string) => void;
}

export function W3LessonCanvas({
  lesson,
  demos,
  language = "csharp",
  contentLang,
  onChangeContentLang,
  arTranslation,
  arLoading = false,
  arabicCompanion,
  syllabusMeta,
  onNavigateSlug,
}: W3LessonCanvasProps) {
  const isC = language === "c";
  const isAsm = language === "assembly";
  const isAr = contentLang === "ar";
  const [copiedBlockKey, setCopiedBlockKey] = useState<string | null>(null);
  const [showArabicGuide, setShowArabicGuide] = useState(false);
  const [showExtraDetails, setShowExtraDetails] = useState(false);
  // Inline Quick-Run results per example block key (run code in 1 click without opening modal!)
  const [inlineRuns, setInlineRuns] = useState<Record<string, { result: CSharpRunResult; stdinUsed: string }>>({});

  // Interactive "Try it Yourself" Runner Modal State
  const [runnerOpen, setRunnerOpen] = useState(false);
  const [runnerTitle, setRunnerTitle] = useState(
    isAsm ? "Try it Yourself — main.asm" : isC ? "Try it Yourself — main.c" : "Try it Yourself — Program.cs"
  );
  const [runnerStarterCode, setRunnerStarterCode] = useState("");
  const [runnerCode, setRunnerCode] = useState("");
  const [runnerStdin, setRunnerStdin] = useState("");
  const [runnerResult, setRunnerResult] = useState<CSharpRunResult | null>(null);

  const executeCode = (code: string, stdin: string, starter: string): CSharpRunResult =>
    isAsm
      ? runAsmCode(code, { stdin })
      : isC
        ? runCCode(code, { stdin, starterCode: starter })
        : runCSharpCode(code, { stdin, starterCode: starter });

  const ensureRunnable = (code: string) =>
    isAsm ? ensureRunnableAsm(code) : isC ? ensureRunnableC(code) : ensureRunnableCSharp(code);

  // Reset inline state when lesson changes
  useEffect(() => {
    setShowArabicGuide(false);
    setShowExtraDetails(false);
    setRunnerOpen(false);
    setRunnerResult(null);
    setInlineRuns({});
  }, [lesson.slug]);

  const splitAt =
    syllabusMeta?.inSyllabus &&
    typeof syllabusMeta.extraFromBlockIndex === "number" &&
    syllabusMeta.extraFromBlockIndex > 0 &&
    syllabusMeta.extraFromBlockIndex < lesson.blocks.length
      ? syllabusMeta.extraFromBlockIndex
      : lesson.blocks.length;

  // Estimate quick read time & extract clickable section anchors (only for core visible blocks!)
  const { readMinutes, exampleCount, sectionHeadings } = useMemo(() => {
    let words = 0;
    let exCount = 0;
    const headings: Array<{ idx: number; text: string }> = [];
    for (let i = 0; i < splitAt; i++) {
      const b = lesson.blocks[i];
      if (b.type === "h2") {
        const arText = isAr ? arTranslation?.blocks?.[String(i)]?.text : undefined;
        headings.push({ idx: i, text: arText || b.text });
        words += b.text.split(/\s+/).length;
      } else if (b.type === "p") {
        words += b.html.replace(/<[^>]+>/g, " ").split(/\s+/).length;
      } else if (b.type === "ul" || b.type === "ol") {
        words += b.items.join(" ").replace(/<[^>]+>/g, " ").split(/\s+/).length;
      } else if (b.type === "example") {
        exCount++;
        words += 20;
      }
    }
    return {
      readMinutes: Math.max(1, Math.min(12, Math.round(words / 145))),
      exampleCount: exCount,
      sectionHeadings: headings,
    };
  }, [lesson.blocks, splitAt, isAr, arTranslation]);

  const handleQuickRunInline = (key: string, codeOrDemoId: { demoId?: string | null; code?: string }) => {
    playClickSfx();
    const resolved =
      (codeOrDemoId.demoId && demos[codeOrDemoId.demoId]) ||
      ensureRunnable(codeOrDemoId.code || "");
    if (!resolved) return;
    const defaultStdin = isAsm
      ? /\bmov\s+ah\s*,\s*(?:1|0?1h)\b/i.test(resolved)
        ? "A"
        : ""
      : isC
        ? suggestDefaultCStdin(resolved)
        : resolved.includes("Console.ReadLine")
          ? "CIC Student\n20"
          : "";
    const result = executeCode(resolved, defaultStdin, resolved);
    setInlineRuns((prev) => ({ ...prev, [key]: { result, stdinUsed: defaultStdin } }));
  };

  // Close Try-it-Yourself modal on Escape key
  useEffect(() => {
    if (!runnerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRunnerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [runnerOpen]);

  // First runnable example on this page (for embedded bottom quick playground)
  const primaryExample = useMemo(() => {
    for (const demoId of lesson.demoIds || []) {
      if (demos[demoId]) {
        return { title: `${lesson.titleEn} — Try it Yourself`, code: demos[demoId] };
      }
    }
    for (const blk of lesson.blocks) {
      if (blk.type === "example" && blk.code) {
        return {
          title: blk.title || lesson.titleEn,
          code: blk.demoId && demos[blk.demoId] ? demos[blk.demoId] : ensureRunnable(blk.code),
        };
      }
    }
    return null;
  }, [lesson, demos, isC, isAsm]);

  const openTryIt = (codeOrDemoId: { demoId?: string | null; code?: string; title?: string }) => {
    playClickSfx();
    const resolved =
      (codeOrDemoId.demoId && demos[codeOrDemoId.demoId]) ||
      ensureRunnable(codeOrDemoId.code || "");
    if (!resolved) {
      toast.error("لا يوجد كود جاهز للتشغيل في هذا المثال");
      return;
    }
    const defaultStdin = isAsm
      ? /\bmov\s+ah\s*,\s*(?:1|0?1h)\b/i.test(resolved)
        ? "A"
        : ""
      : isC
        ? suggestDefaultCStdin(resolved)
        : resolved.includes("Console.ReadLine")
          ? "CIC Student\n20"
          : "";
    setRunnerTitle(codeOrDemoId.title || `Try it Yourself — ${lesson.titleEn}`);
    setRunnerStarterCode(resolved);
    setRunnerCode(resolved);
    setRunnerStdin(defaultStdin);
    setRunnerResult(executeCode(resolved, defaultStdin, resolved));
    setRunnerOpen(true);
  };

  const handleCopy = (code: string, key: string) => {
    playClickSfx();
    navigator.clipboard.writeText(code);
    setCopiedBlockKey(key);
    toast.success(isAsm ? "تم نسخ كود Assembly بنجاح" : isC ? "تم نسخ كود C بنجاح" : "تم نسخ كود C# بنجاح");
    setTimeout(() => setCopiedBlockKey(null), 1600);
  };

  // Delegate clicks on internal <a data-w3-slug="cs_*.php"> links
  const handleRichHtmlClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = (e.target as HTMLElement)?.closest?.("a[data-w3-slug]") as HTMLElement | null;
    if (target) {
      e.preventDefault();
      const slug = target.getAttribute("data-w3-slug");
      if (slug) {
        playClickSfx();
        onNavigateSlug(slug);
      }
    }
  };

  const renderBlock = (blk: W3LessonBlock, idx: number) => {
    const key = `${lesson.slug}-${idx}`;
    const arBlk = isAr ? arTranslation?.blocks?.[String(idx)] : undefined;
    const textDir = isAr && arBlk ? "rtl" : "ltr";
    const inlineCodeCls =
      "[&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-secondary [&_code]:text-rose-600 dark:[&_code]:text-emerald-300 [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:inline-block [&_code]:[direction:ltr] [&_code]:[unicode-bidi:isolate] [&_a]:text-[#04AA6D] [&_a]:underline [&_a]:font-semibold [&_a]:cursor-pointer";

    if (blk.type === "h2") {
      const headingText = isAr && arBlk?.text ? arBlk.text : blk.text;
      return (
        <h2
          key={key}
          id={`lesson-sec-${idx}`}
          dir={isAr && arBlk?.text ? "rtl" : "ltr"}
          className="scroll-mt-28 text-lg sm:text-xl font-bold text-foreground pt-4 first:pt-0 pb-1.5 border-b border-border/50 flex items-center gap-2"
        >
          <span className="w-1.5 h-5 rounded-full bg-[#04AA6D] shrink-0" />
          <span>{headingText}</span>
        </h2>
      );
    }

    if (blk.type === "h3") {
      const headingText = isAr && arBlk?.text ? arBlk.text : blk.text;
      return (
        <h3
          key={key}
          dir={isAr && arBlk?.text ? "rtl" : "ltr"}
          className="text-base font-bold text-foreground pt-2"
        >
          {headingText}
        </h3>
      );
    }

    if (blk.type === "p") {
      const htmlContent = isAr && arBlk?.html ? arBlk.html : blk.html;
      return (
        <p
          key={key}
          dir={isAr && arBlk?.html ? "rtl" : "ltr"}
          onClick={handleRichHtmlClick}
          className={`text-sm text-foreground/90 leading-relaxed ${inlineCodeCls}`}
          dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(htmlContent) }}
        />
      );
    }

    if (blk.type === "ul" || blk.type === "ol") {
      const Tag = blk.type === "ol" ? "ol" : "ul";
      const items = isAr && arBlk?.items && arBlk.items.length === blk.items.length ? arBlk.items : blk.items;
      const useRtl = Boolean(isAr && arBlk?.items && arBlk.items.length === blk.items.length);
      return (
        <Tag
          key={key}
          dir={useRtl ? "rtl" : "ltr"}
          onClick={handleRichHtmlClick}
          className={`space-y-1.5 ps-5 text-sm text-foreground/90 ${
            blk.type === "ol" ? "list-decimal" : "list-disc"
          } ${inlineCodeCls}`}
        >
          {items.map((itemHtml, li) => (
            <li
              key={li}
              className="leading-relaxed"
              dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(itemHtml) }}
            />
          ))}
        </Tag>
      );
    }

    if (blk.type === "note") {
      const noteParagraphs =
        isAr && arBlk?.paragraphs && arBlk.paragraphs.length === blk.paragraphs.length
          ? arBlk.paragraphs
          : blk.paragraphs;
      const noteBullets =
        isAr && arBlk?.bullets && blk.bullets && arBlk.bullets.length === blk.bullets.length
          ? arBlk.bullets
          : blk.bullets;
      const useRtl = Boolean(isAr && arBlk?.paragraphs && arBlk.paragraphs.length === blk.paragraphs.length);
      return (
        <div
          key={key}
          dir={useRtl ? "rtl" : "ltr"}
          onClick={handleRichHtmlClick}
          className={`rounded-xl bg-amber-500/12 border-s-4 border-amber-500 p-4 space-y-2 text-sm text-foreground/90 ${inlineCodeCls}`}
        >
          {noteParagraphs.map((pHtml, pi) => (
            <p
              key={pi}
              className="leading-relaxed"
              dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(pHtml) }}
            />
          ))}
          {noteBullets && noteBullets.length > 0 && (
            <ul className="list-disc ps-5 space-y-1">
              {noteBullets.map((bHtml, bi) => (
                <li
                  key={bi}
                  dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(bHtml) }}
                />
              ))}
            </ul>
          )}
        </div>
      );
    }

    if (blk.type === "table") {
      const headers =
        isAr && arBlk?.headers && arBlk.headers.length === blk.headers.length
          ? arBlk.headers
          : blk.headers;
      const useRtlTable = Boolean(isAr && (arBlk?.headers || arBlk?.rows));
      return (
        <div
          key={key}
          dir={useRtlTable ? "rtl" : "ltr"}
          className="overflow-x-auto rounded-xl border border-border/70 shadow-sm"
        >
          <table className="w-full text-xs sm:text-sm border-collapse">
            {headers.length > 0 && (
              <thead className="bg-secondary/80">
                <tr>
                  {headers.map((h, hi) => (
                    <th
                      key={hi}
                      className={`${useRtlTable ? "text-right" : "text-left"} px-3.5 py-2.5 font-bold text-foreground border-b border-border/70`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-border/50">
              {blk.rows.map((row, ri) => (
                <tr
                  key={ri}
                  className={ri % 2 === 1 ? "bg-secondary/25 hover:bg-secondary/45" : "hover:bg-secondary/35"}
                >
                  {row.map((cell, ci) => {
                    const arCell = isAr ? arBlk?.rows?.[String(ri)]?.[String(ci)] : undefined;
                    return (
                      <td key={ci} className="px-3.5 py-2.5 align-middle">
                        {cell.demoId ? (
                          <button
                            type="button"
                            onClick={() =>
                              openTryIt({
                                demoId: cell.demoId,
                                title: `${lesson.titleEn} — ${row[0]?.text || "Example"}`,
                              })
                            }
                            dir="ltr"
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#04AA6D] hover:bg-[#059862] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            {isAr ? "جرّب »" : "Try it »"}
                          </button>
                        ) : arCell ? (
                          /[\u0600-\u06FF]/.test(arCell) ? (
                            <span
                              dir="rtl"
                              onClick={handleRichHtmlClick}
                              className={`text-foreground/90 leading-relaxed ${inlineCodeCls}`}
                              dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(arCell) }}
                            />
                          ) : (
                            <span
                              dir="ltr"
                              onClick={handleRichHtmlClick}
                              className={`inline-block font-mono text-xs sm:text-sm ${
                                ci === 0 ? "font-bold text-[#04AA6D] dark:text-emerald-400" : "text-foreground/90"
                              }`}
                              dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(arCell) }}
                            />
                          )
                        ) : cell.html ? (
                          <span
                            dir="ltr"
                            onClick={handleRichHtmlClick}
                            className={`inline-block ${
                              ci === 0 ? "font-mono font-bold text-[#04AA6D] dark:text-emerald-400" : "text-foreground/90"
                            } [&_code]:font-mono [&_code]:px-1 [&_code]:rounded [&_code]:bg-secondary [&_a]:text-[#04AA6D] [&_a]:underline [&_a]:cursor-pointer`}
                            dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(cell.html) }}
                          />
                        ) : (
                          <span
                            dir="ltr"
                            className={`inline-block ${ci === 0 ? "font-mono font-bold text-primary" : ""}`}
                          >
                            {cell.text}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (blk.type === "output") {
      const outTitle = isAr && arBlk?.title ? arBlk.title : blk.title || (isAr ? "ناتج التشغيل" : "Result");
      return (
        <div
          key={key}
          dir="ltr"
          className="rounded-xl overflow-hidden border border-slate-700/80 bg-[#0d1117]"
        >
          <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5" dir={isAr ? "rtl" : "ltr"}>
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              {outTitle}
            </span>
          </div>
          <pre className="p-3.5 text-xs sm:text-[13px] font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
            {blk.code}
          </pre>
        </div>
      );
    }

    if (blk.type === "code") {
      return (
        <HighlightedCodeBlock
          key={key}
          code={blk.code}
          language={language}
          className="border border-slate-700/80"
        />
      );
    }

    // "example" block (interactive example card with Syntax Highlighting + 1-click Quick Run + Try it Yourself modal)
    const fullCode = blk.demoId && demos[blk.demoId] ? demos[blk.demoId] : blk.code;
    const displayCode = blk.code || fullCode;
    const exampleTitle = isAr && arBlk?.title ? arBlk.title : blk.title || (isAr ? "مثال عملي" : "Example");
    const exampleDescHtml = isAr && arBlk?.descriptionHtml ? arBlk.descriptionHtml : blk.descriptionHtml;
    const inlineRun = inlineRuns[key];

    return (
      <div
        key={key}
        dir={textDir}
        className="rounded-2xl bg-secondary/40 border border-border/70 p-4 space-y-3 hover:border-[#04AA6D]/40 transition-colors"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-bold text-sm text-foreground flex items-center gap-1.5">
            <Code2 className="w-4 h-4 text-[#04AA6D] shrink-0" />
            <span>{exampleTitle}</span>
          </h4>
          <div className="flex items-center gap-1.5" dir="ltr">
            {displayCode && (
              <button
                type="button"
                onClick={() => handleCopy(fullCode || displayCode, key)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background hover:bg-secondary text-xs font-medium border border-border/60 transition-colors cursor-pointer"
              >
                {copiedBlockKey === key ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    {isAr ? "تم النسخ" : "Copied"}
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    {isAr ? "نسخ الكود" : "Copy"}
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {exampleDescHtml && (
          <p
            dir={isAr && arBlk?.descriptionHtml ? "rtl" : "ltr"}
            onClick={handleRichHtmlClick}
            className={`text-xs sm:text-sm text-muted-foreground leading-relaxed ${inlineCodeCls}`}
            dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(exampleDescHtml) }}
          />
        )}

        {displayCode && (
          <HighlightedCodeBlock
            code={displayCode}
            language={language}
            className="border border-slate-700/80 border-s-4 border-s-[#04AA6D]"
          />
        )}

        {(blk.demoId || displayCode) && (
          <div className="flex flex-wrap items-center gap-2" dir="ltr">
            <button
              type="button"
              onClick={() =>
                openTryIt({
                  demoId: blk.demoId,
                  code: displayCode,
                  title: `${lesson.titleEn} — ${blk.title || "Example"}`,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#04AA6D] hover:bg-[#059862] text-white text-xs sm:text-sm font-bold shadow-sm transition-all hover:scale-[1.01] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {isAr ? "جرّب وعدّل » (Try it)" : "Try it Yourself »"}
            </button>

            <button
              type="button"
              onClick={() =>
                handleQuickRunInline(key, {
                  demoId: blk.demoId,
                  code: displayCode,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-background hover:bg-emerald-500/10 text-foreground hover:text-[#04AA6D] border border-border/70 hover:border-[#04AA6D]/50 text-xs font-bold transition-all cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500/30" />
              {isAr ? "تشغيل سريع هنا" : "Quick Run"}
            </button>
          </div>
        )}

        {/* Instant Inline Output Strip */}
        {inlineRun && (
          <div
            dir="ltr"
            className="rounded-xl overflow-hidden border border-slate-700/80 bg-[#0d1117] shadow-inner"
          >
            <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2 text-[11px]">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Output</span>
                <span className="text-slate-500 font-mono">({inlineRun.result.durationMs}ms)</span>
                {inlineRun.stdinUsed && (
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[10px]">
                    stdin: {inlineRun.stdinUsed.replace(/\n/g, " ")}
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() =>
                  setInlineRuns((prev) => {
                    const next = { ...prev };
                    delete next[key];
                    return next;
                  })
                }
                aria-label="إغلاق الناتج"
                className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-3 font-mono text-xs sm:text-[13px] whitespace-pre-wrap leading-relaxed">
              {inlineRun.result.ok ? (
                <span className="text-emerald-300">
                  {inlineRun.result.output || "(لا يوجد مخرجات نصية — تم التنفيذ بنجاح)"}
                </span>
              ) : (
                <span className="text-rose-400">{inlineRun.result.error}</span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Optional Arabic CS 210 Companion Summary Box */}
      {arabicCompanion && (
        <div className="glass-card rounded-2xl border border-primary/25 bg-primary/[0.04] overflow-hidden">
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setShowArabicGuide((v) => !v);
            }}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-primary/[0.04] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </span>
              <div>
                <div className="text-sm font-bold text-foreground">
                  ملخص وشرح الدرس بالعربي (منهج CS 210 — CIC)
                </div>
                <div className="text-xs text-muted-foreground line-clamp-1">
                  {arabicCompanion.summary}
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-primary shrink-0">
              {showArabicGuide ? "إخفاء الشرح العربي" : "عرض الشرح العربي"}
            </span>
          </button>

          {showArabicGuide && (
            <div className="px-5 pb-5 pt-2 border-t border-border/50 space-y-4">
              {arabicCompanion.sections.map((sec, sIdx) => (
                <div key={sIdx} className="space-y-2">
                  <h4 className="font-bold text-sm text-foreground">{sec.heading}</h4>
                  <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">{sec.body}</p>
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-1 ps-4 list-disc text-xs sm:text-sm text-foreground/90">
                      {sec.bullets.map((b, bi) => (
                        <li key={bi}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {sec.tip && (
                    <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 flex items-start gap-2 text-xs">
                      <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{sec.tip}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Bilingual Lesson Card (English Default + Meaning-Based Arabic Toggle) */}
      <div className="glass-card rounded-2xl p-5 sm:p-7 border border-border/60 space-y-4">
        {/* Inline Language Switcher + Micro Read-Time & Examples Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border/50">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/80 text-foreground/80 font-medium">
              <Clock className="w-3 h-3 text-[#04AA6D]" />
              {isAr ? `~${readMinutes} دقيقة قراءة` : `~${readMinutes} min read`}
            </span>
            {exampleCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-medium">
                <Zap className="w-3 h-3" />
                {isAr ? `${exampleCount} أمثلة تفاعلية` : `${exampleCount} live examples`}
              </span>
            )}
          </div>
          <ContentLangToggle
            value={contentLang}
            onChange={onChangeContentLang}
            loading={arLoading}
          />
        </div>

        {/* Quick Section Jump Pills (when lesson has 3+ headings — lets students scan & jump effortlessly!) */}
        {sectionHeadings.length >= 3 && (
          <div
            dir={isAr ? "rtl" : "ltr"}
            className="flex items-center gap-1.5 flex-wrap pb-1"
          >
            <span className="text-[11px] font-semibold text-muted-foreground me-1">
              {isAr ? "عناصر الدرس:" : "Jump to:"}
            </span>
            {sectionHeadings.slice(0, 7).map((sh) => (
              <button
                key={sh.idx}
                type="button"
                onClick={() => {
                  playClickSfx();
                  document.getElementById(`lesson-sec-${sh.idx}`)?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-secondary/60 hover:bg-[#04AA6D]/15 hover:text-[#04AA6D] text-foreground/80 border border-border/50 transition-colors cursor-pointer max-w-[200px] truncate"
              >
                {sh.text}
              </button>
            ))}
          </div>
        )}

        {/* Out-of-Syllabus Banner (for extra enrichment topics outside CS 210) */}
        {syllabusMeta && !syllabusMeta.inSyllabus && (
          <div
            dir="rtl"
            className="rounded-xl bg-amber-500/10 border border-amber-500/35 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-foreground/95 leading-relaxed"
          >
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-700 dark:text-amber-300 me-1.5">
                موضوع إضافي (خارج منهج CS 210):
              </span>
              <span className="text-muted-foreground">
                {syllabusMeta.extraReasonAr ||
                  "هذا الدرس للتوسّع والفهم الإضافي فقط وليس ضمن مواضيع امتحان CS 210 المقررة."}
              </span>
            </div>
          </div>
        )}

        {/* Concise CS 210 Lecture/Section Focus Note (only when present — keeps syllabus lessons aligned & focused!) */}
        {syllabusMeta?.inSyllabus && (isAr ? syllabusMeta.focusNoteAr : syllabusMeta.focusNoteEn || syllabusMeta.focusNoteAr) && (
          <div
            dir={isAr ? "rtl" : "ltr"}
            className="rounded-xl bg-[#04AA6D]/10 border border-[#04AA6D]/30 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-foreground/95 leading-relaxed"
          >
            <BookMarked className="w-4 h-4 text-[#04AA6D] dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#04AA6D] dark:text-emerald-400 me-1.5">
                {isAr
                  ? `ملخص منهج CS 210 (${syllabusMeta.refAr || "المقرر"}):`
                  : `CS 210 Focus (${syllabusMeta.refEn || "Syllabus"}):`}
              </span>
              <span>
                {isAr ? syllabusMeta.focusNoteAr : syllabusMeta.focusNoteEn || syllabusMeta.focusNoteAr}
              </span>
            </div>
          </div>
        )}

        {/* Conceptual Meaning Overview Banner in Arabic mode */}
        {isAr && arTranslation?.summaryAr && (
          <div
            dir="rtl"
            className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-foreground/95 leading-relaxed"
          >
            <Lightbulb className="w-4 h-4 text-[#04AA6D] dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#04AA6D] dark:text-emerald-400 me-1.5">
                الفكرة ببساطة:
              </span>
              <span
                className="[&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-background/80 [&_code]:text-rose-600 dark:[&_code]:text-emerald-300 [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:inline-block [&_code]:[direction:ltr] [&_code]:[unicode-bidi:isolate]"
                dangerouslySetInnerHTML={{ __html: sanitizeW3InlineHtml(arTranslation.summaryAr) }}
              />
            </div>
          </div>
        )}

        {/* Core Lesson Blocks (aligned to CS 210 scope) */}
        {lesson.blocks.slice(0, splitAt).map((blk, idx) => renderBlock(blk, idx))}

        {/* Expandable "عرض تفاصيل أخرى (خارج المنهج)" Drawer for extra blocks beyond CS 210 */}
        {splitAt < lesson.blocks.length && (
          <div className="pt-2">
            <div className="rounded-2xl border border-dashed border-amber-500/40 bg-amber-500/[0.04] overflow-hidden">
              <button
                type="button"
                dir="rtl"
                onClick={() => {
                  playClickSfx();
                  setShowExtraDetails((v) => !v);
                }}
                aria-expanded={showExtraDetails}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-amber-500/[0.08] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-foreground">
                      {showExtraDetails
                        ? "إخفاء التفاصيل الإضافية (خارج المنهج)"
                        : "عرض تفاصيل أخرى (خارج منهج CS 210)"}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      معلومات وأمثلة إضافية للتوسّع فقط — غير مطلوبة في حدود محاضرات CS 210
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0 transition-transform duration-200 ${
                    showExtraDetails ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showExtraDetails && (
                <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-amber-500/20 space-y-4">
                  {lesson.blocks.slice(splitAt).map((blk, relIdx) => renderBlock(blk, splitAt + relIdx))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick Launch Playground button if the page only had inline tables/demos */}
        {primaryExample && !lesson.blocks.some((b) => b.type === "example") && (
          <div className="pt-2" dir="ltr">
            <button
              type="button"
              onClick={() => openTryIt({ code: primaryExample.code, title: primaryExample.title })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#04AA6D] hover:bg-[#059862] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {isAr ? "جرّب الكود بنفسك الآن »" : "Try it Yourself »"}
            </button>
          </div>
        )}
      </div>

      {/* Live "Try it Yourself" Interactive C# Runner Modal */}
      {runnerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={runnerTitle}
          onClick={(e) => {
            if (e.target === e.currentTarget) setRunnerOpen(false);
          }}
        >
          <div className="w-full max-w-5xl rounded-2xl overflow-hidden bg-[#0d1117] border border-slate-700 shadow-2xl flex flex-col max-h-[92dvh]">
            {/* Top Bar */}
            <div className="bg-gradient-to-l from-[#04AA6D] to-[#059862] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Terminal className="w-4 h-4 shrink-0" />
                <span className="font-bold text-xs sm:text-sm truncate" dir="ltr">
                  {runnerTitle}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy(runnerCode, "modal-code")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium cursor-pointer"
                >
                  {copiedBlockKey === "modal-code" ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  نسخ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    setRunnerCode(runnerStarterCode);
                    setRunnerResult(executeCode(runnerStarterCode, runnerStdin, runnerStarterCode));
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  إعادة
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    setRunnerResult(executeCode(runnerCode, runnerStdin, runnerStarterCode));
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-lg bg-white text-[#04AA6D] hover:bg-emerald-50 text-xs font-bold shadow-sm cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  تشغيل (Run ❯)
                </button>
                <button
                  type="button"
                  onClick={() => setRunnerOpen(false)}
                  aria-label="إغلاق"
                  className="p-1.5 rounded-lg bg-black/20 hover:bg-black/35 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Split Editor + Live Console Output */}
            <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-y-auto">
              <div className="lg:col-span-7 p-4 border-b lg:border-b-0 lg:border-e border-slate-800 flex flex-col">
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2" dir="ltr">
                  <span className="font-mono">
                    {isAsm ? "main.asm — Intel 8086 (Editable)" : isC ? "main.c (Editable)" : "Program.cs (Editable)"}
                  </span>
                  <span>{runnerCode.split("\n").length} lines</span>
                </div>
                <textarea
                  dir="ltr"
                  spellCheck={false}
                  value={runnerCode}
                  onChange={(e) => setRunnerCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Tab") {
                      e.preventDefault();
                      const el = e.currentTarget;
                      const start = el.selectionStart;
                      const end = el.selectionEnd;
                      const updated = runnerCode.slice(0, start) + "  " + runnerCode.slice(end);
                      setRunnerCode(updated);
                      requestAnimationFrame(() => {
                        el.selectionStart = el.selectionEnd = start + 2;
                      });
                    }
                  }}
                  rows={16}
                  className="w-full flex-1 bg-transparent text-[#e6edf3] font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none resize-y"
                />
                {(isAsm
                  ? /\bmov\s+ah\s*,\s*(?:1|0?1h)\b/i.test(runnerCode)
                  : isC
                    ? /\b(scanf|fgets)\s*\(/.test(runnerCode)
                    : runnerCode.includes("Console.ReadLine")) && (
                  <div className="mt-3 pt-3 border-t border-slate-800 space-y-1">
                    <label className="text-[11px] text-emerald-400 font-semibold block">
                      {isAsm
                        ? "مدخلات INT 21h (AH=01h — حرف الإدخال):"
                        : isC
                          ? "مدخلات scanf() / fgets() (افصل بين القيم بمسافة أو سطر جديد):"
                          : "مدخلات Console.ReadLine() (كل إدخال في سطر):"}
                    </label>
                    <textarea
                      dir="ltr"
                      rows={2}
                      value={runnerStdin}
                      onChange={(e) => setRunnerStdin(e.target.value)}
                      className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-[#161b22] p-4 flex flex-col justify-between min-h-[220px]">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-300 border-b border-slate-800 pb-2">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                      ناتج التشغيل (Output)
                    </span>
                    {runnerResult && (
                      <span className="font-mono text-[11px] text-emerald-400">{runnerResult.durationMs}ms</span>
                    )}
                  </div>
                  {!runnerResult ? (
                    <p className="text-xs text-slate-400 py-6 text-center">اضغط «تشغيل (Run ❯)» لرؤية النتيجة.</p>
                  ) : runnerResult.ok ? (
                    <pre
                      dir="ltr"
                      className="text-xs sm:text-[13px] font-mono text-emerald-300 whitespace-pre-wrap break-words bg-black/35 rounded-xl p-3.5 border border-emerald-500/20 leading-relaxed"
                    >
                      {runnerResult.output || "(No output)"}
                    </pre>
                  ) : (
                    <div className="text-xs font-mono text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-xl p-3.5 whitespace-pre-wrap">
                      {runnerResult.error}
                    </div>
                  )}
                </div>

                <div className="text-[11px] text-slate-500 pt-3 mt-3 border-t border-slate-800">
                  💡 عدّل الكود وجرّب أي قيمة واضغط «تشغيل» فوراً!
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
