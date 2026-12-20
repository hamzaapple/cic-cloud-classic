import { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, X, Loader2, Trash2, Code2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { callGeminiApiWithMeta } from "@/lib/gemini";
import { playClickSfx } from "@/hooks/use-sfx";
import type { W3Lesson } from "@/data/csharp-w3-types";

interface ChatMsg {
  role: "user" | "model";
  text: string;
  provider?: string;
}

interface CodeAiTutorPanelProps {
  /** Subject context ("c" CS 101, "csharp" CS 210, "assembly" CS 220, "file-processing" CS 221, "physics" BS 121) */
  language: "c" | "csharp" | "assembly" | "physics" | "file-processing";
  /** Current active lesson (gives the AI exact context!) */
  lesson?: W3Lesson | null;
  /** Optional Arabic conceptual summary for richer context */
  lessonSummaryAr?: string;
  /** Optional custom context text (e.g. for Physics Practical experiments or Self-Test Exam models) */
  customContext?: string;
  /** Optional custom title shown in the AI drawer header */
  customTitleAr?: string;
  /** Optional custom quick prompt chips (e.g. exam-specific questions) */
  customQuickPrompts?: string[];
  /** Optional custom floating pill label */
  launcherLabelAr?: string;
  /** Optional external trigger to open the AI drawer and optionally auto-send a question */
  externalOpenRequest?: { nonce: number; prompt?: string } | null;
  /** Optional current code snippet in the playground/lesson/exam */
  currentCode?: string;
  /** Optional last execution output/error */
  lastOutput?: string;
}

function buildLessonPlainContext(lesson?: W3Lesson | null, summaryAr?: string): string {
  if (!lesson) return "";
  const parts: string[] = [
    `الدرس الحالي: ${lesson.titleAr} (${lesson.titleEn})`,
    `القسم: ${lesson.groupAr} (${lesson.group})`,
  ];
  if (summaryAr) parts.push(`الخلاصة: ${summaryAr.replace(/<[^>]+>/g, "")}`);

  let charBudget = 3200;
  for (const blk of lesson.blocks || []) {
    if (charBudget <= 0) break;
    let piece = "";
    if (blk.type === "h2" || blk.type === "h3") piece = `## ${blk.text}`;
    else if (blk.type === "p") piece = blk.html.replace(/<[^>]+>/g, "");
    else if (blk.type === "ul" || blk.type === "ol") piece = blk.items.map((x) => `- ${x.replace(/<[^>]+>/g, "")}`).join("\n");
    else if (blk.type === "note") piece = blk.paragraphs.map((x) => x.replace(/<[^>]+>/g, "")).join(" ");
    else if (blk.type === "example" && blk.code) piece = `Example (${blk.title}):\n${blk.code}`;
    if (piece) {
      parts.push(piece.slice(0, charBudget));
      charBudget -= piece.length;
    }
  }
  return parts.join("\n");
}

/**
 * Lightweight markdown/code renderer for AI Tutor replies (clean LTR code blocks inside RTL Arabic replies).
 */
function renderTutorText(text: string) {
  const segments = text.split(/(```[\s\S]*?```)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith("```") && seg.endsWith("```")) {
      const inner = seg.slice(3, -3).replace(/^[a-zA-Z0-9+#-]+\n/, "").trim();
      return (
        <pre
          key={i}
          dir="ltr"
          className="my-2 rounded-lg bg-[#0d1117] text-sky-300 p-2.5 text-[11px] sm:text-xs font-mono overflow-x-auto border border-slate-700/80 leading-relaxed"
        >
          {inner}
        </pre>
      );
    }
    // Render inline `code` and **bold** cleanly
    const lines = seg.split("\n");
    return (
      <div key={i} className="space-y-1">
        {lines.map((line, li) => {
          if (!line.trim()) return <div key={li} className="h-1" />;
          const tokens = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
          return (
            <p key={li} className="leading-relaxed">
              {tokens.map((tok, ti) => {
                if (tok.startsWith("`") && tok.endsWith("`")) {
                  return (
                    <code
                      key={ti}
                      dir="ltr"
                      className="inline-block px-1.5 py-0.5 rounded bg-secondary text-rose-600 dark:text-sky-300 font-mono text-[0.88em] [unicode-bidi:isolate]"
                    >
                      {tok.slice(1, -1)}
                    </code>
                  );
                }
                if (tok.startsWith("**") && tok.endsWith("**")) {
                  return (
                    <strong key={ti} className="font-bold text-foreground">
                      {tok.slice(2, -2)}
                    </strong>
                  );
                }
                return <span key={ti}>{tok}</span>;
              })}
            </p>
          );
        })}
      </div>
    );
  });
}

/**
 * Embedded AI Programming Tutor Drawer for C (Year 1 CS 101), C# (Year 2 CS 210), & 8086 Assembly (Year 2 CS 220).
 * Uses the platform's multi-provider /api/gemini backend with full lesson & code awareness.
 */
export function CodeAiTutorPanel({
  language,
  lesson,
  lessonSummaryAr,
  customContext,
  customTitleAr,
  customQuickPrompts,
  launcherLabelAr,
  externalOpenRequest,
  currentCode,
  lastOutput,
}: CodeAiTutorPanelProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastHandledNonceRef = useRef<number>(0);

  const langLabel =
    language === "physics"
      ? "عملي الفيزياء (BS 121)"
      : language === "file-processing"
        ? "معالجة الملفات C# (File Processing — CS 221)"
        : language === "assembly"
          ? "تنظيم الحاسب ولغة التجميع 8086 (CS 220)"
          : language === "c"
            ? "لغة C (CS 101)"
            : "لغة C# و OOP (CS 210)";

  // Reset conversation subtly only when user clicks clear; keep scroll pinned to latest message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  // Close drawer on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const quickPrompts =
    customQuickPrompts && customQuickPrompts.length > 0
      ? customQuickPrompts
      : language === "physics"
      ? [
          "اشرحلي فكرة التجربة دي والدايرة بتاعتها ببساطة قبل امتحان العملي",
          "إيه أهم الأسئلة على التجربة دي وازاي أكمل الرسمة والجدول والنواتج صح؟",
          "ازاي أرسم الرسم البياني وأحسب الميل أو التقاطع من غير غلط؟",
          "إيه أكتر الأخطاء اللي الطلبة بتقع فيها في التجربة دي؟",
        ]
      : language === "file-processing"
        ? [
            "اشرحلي الدرس ده والفرق بين FileMode / Seek / Flush ببساطة",
            "اشرحلي ليه بنجمع +2 في الحذف المنطقي وازاي Squeeze و Primary Index بيشتغلوا",
            "اديني سؤال عملي أو تتبّع كود على نفس مستوى سكاشن File Processing",
            "ساعدني في تصميم ملفات وفورمات مشروع File Processing بتاعي",
          ]
        : language === "assembly"
        ? [
            "اشرحلي الدرس ده والـ Registers / Flags ببساطة",
            "تتبّع قيم AX و BX و CX والأعلام خطوة بخطوة في أمثلة الدرس",
            "اديني سؤال امتحان على نفس مستوى سكاشن CS 220 مع الحل",
            "إيه أشهر الأخطاء اللي الطلبة بيقعوا فيها في الموضوع ده؟",
          ]
        : language === "c"
          ? [
              "اشرحلي الدرس ده بأسلوب مبسّط وأمثلة سهلة",
              "إيه أكتر أخطاء بيغلط فيها الطلبة في الدرس ده في الامتحان؟",
              "اديني سؤال تدريب عملي على الدرس ده مع الحل خطوة بخطوة",
              "ايه الفرق بين المفاهيم اللي في الدرس ده بمثال C واضح؟",
            ]
          : [
              "اشرحلي الدرس ده بأمثلة أبسط",
              "إيه أشهر أسئلة امتحان CS 210 على الموضوع ده؟",
              "اديني تحدي كود C# صغير على الدرس ده",
            ];

  const handleSend = async (customPrompt?: string) => {
    const q = (customPrompt ?? input).trim();
    if (!q || loading) return;
    playClickSfx();
    setInput("");

    const nextHistory = [...messages, { role: "user" as const, text: q }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const lessonContext = customContext || buildLessonPlainContext(lesson, lessonSummaryAr);
      const extraCodeCtx = currentCode?.trim()
        ? `\n\nكود الطالب الحالي في المحرر:\n\`\`\`${language}\n${currentCode.slice(0, 1500)}\n\`\`\`${
            lastOutput ? `\nآخر ناتج/خطأ:\n${lastOutput.slice(0, 400)}` : ""
          }`
        : "";

          const systemInstruction =
        language === "physics"
          ? `أنت معيد فيزياء عملية ذكي وودود في منصة CIC Cloud تشرح ${langLabel} لطلاب الفرقة الأولى حاسبات.
القواعد (أسلوب CIC Cloud الموحّد):
1. اشرح بالعربية الواضحة السلسة (فهم ومعنى بدون حشو أو مقدمات مملة)، مع الحفاظ على الرموز والقوانين ووحدات القياس بالإنجليزية بشكل مرتب وواضح ($...$ للمعادلات).
2. اربط إجابتك مباشرة بالتجربة أو نموذج الاختبار الحالي المرفق (توصيل ورسم الدائرة، القانون المباشر، ملء الجدول، رسم المحاور والخط المستقيم، حساب الميل ΔY/ΔX ووحدته، واستخراج النواتج النهائية).
3. لو الطالب أعطاك قراءات جدول أو سأل عن إجابته، راجعها بدقة واشرح الخطوة والوحدة النهائية بوضوح.
4. لا تذكر أسماء مزودي الذكاء الاصطناعي أو W3Schools نهائياً.`
          : `أنت معيد برمجة ذكي وودود في منصة CIC Cloud تشرح ${langLabel} لطلاب حاسبات.
القواعد (أسلوب CIC Cloud الموحّد):
1. اشرح بالعربية الواضحة السلسة (بالفهم والمعنى بدون ترجمة حرفية أو حشو)، مع إبقاء الأكواد والمصطلحات البرمجية بالإنجليزية النقية 100% داخل \`code\` أو بلوكات \`\`\`${language}.
2. اربط إجابتك مباشرة بسياق الدرس أو نموذج «اختبر نفسك» الحالي المرفق (مسائل تحويل أنظمة العد، خريطة التدفق Flowchart، الـ Pseudocode، وكود الطالب في المحرر).
3. لو الطالب بيسأل عن خطأ في كوده، حدّد السطر وسبب الخطأ واكتب التصحيح الإنجليزي النظيف مع شرح مبسّط ليه صح.
4. ممنوع ذكر W3Schools أو أسماء مزودي الذكاء الاصطناعي نهائياً.`;

      const res = await callGeminiApiWithMeta({
        prompt: q,
        listContent: `${lessonContext}${extraCodeCtx}`.trim(),
        history: messages.slice(-6).map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
        systemInstruction,
        maxOutputTokens: 1600,
        temperature: 0.4,
        skipPdfDownload: true,
      });

      setMessages((prev) => [
        ...prev,
        { role: "model", text: res.text, provider: res.model || res.provider },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: `عذراً، تعذر الاتصال بالمساعد الذكي حالياً (${err?.message || "خطأ مؤقت"}). جرّب مرة تانية بعد لحظات.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Handle external open/ask requests (e.g. "Ask AI about this Exam Model" button!)
  useEffect(() => {
    if (!externalOpenRequest || externalOpenRequest.nonce <= lastHandledNonceRef.current) return;
    lastHandledNonceRef.current = externalOpenRequest.nonce;
    setOpen(true);
    if (externalOpenRequest.prompt && externalOpenRequest.prompt.trim()) {
      void handleSend(externalOpenRequest.prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalOpenRequest]);

  return (
    <>
      {/* Floating Bottom-Start AI Tutor Launcher Pill (calm Apple Slate/Blue — zero neon green!) */}
      {!open && (
        <button
          type="button"
          onClick={() => {
            playClickSfx();
            setOpen(true);
          }}
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-900/20 border border-white/15 transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
          aria-label="اسأل المساعد الذكي AI"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{launcherLabelAr || (language === "physics" ? "اسأل الـ AI عن التجربة" : "اسأل الـ AI عن الدرس")}</span>
        </button>
      )}

      {/* Slide-up / Floating AI Tutor Chat Panel */}
      {open && (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label={`المساعد الذكي — ${langLabel}`}
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-[420px] z-50 rounded-2xl overflow-hidden bg-background border border-blue-500/30 shadow-2xl flex flex-col max-h-[82dvh]"
        >
          {/* Header */}
          <div className="bg-gradient-to-l from-blue-600 to-indigo-600 text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="font-bold text-sm truncate">مساعد CIC الذكي — {langLabel}</div>
                <div className="text-[11px] text-blue-50/90 truncate">
                  {customTitleAr || (lesson ? `الدرس: ${lesson.titleAr}` : "جاهز للإجابة على أي سؤال")}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    setMessages([]);
                  }}
                  title="مسح المحادثة"
                  aria-label="مسح المحادثة"
                  className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setOpen(false);
                }}
                aria-label="إغلاق المساعد الذكي"
                className="p-1.5 rounded-lg bg-black/20 hover:bg-black/35 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-[260px] bg-card/50">
            {messages.length === 0 ? (
              <div className="space-y-3 py-2">
                <div className="rounded-xl bg-emerald-500/10 border border-blue-500/20 p-3 text-xs text-foreground/90 leading-relaxed flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    أهلاً بيك! أنا مرتبط مباشرة بـ{" "}
                    <strong className="text-foreground">{customTitleAr || lesson?.titleAr || langLabel}</strong>{" "}
                    {language === "physics"
                      ? "وأقدر أشرحلك رسم وتوصيل الدايرة، الاشتقاق، ملء الجدول، الرسم البياني، وحساب النواتج النهائية."
                      : "وأقدر أشرحلك أي سطر كود، أصلحلك خطأ، أو أعملك سؤال تدريب على نفس مستوى السكاشن."}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-muted-foreground">أسئلة سريعة:</div>
                  {quickPrompts.map((qp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(qp)}
                      className="w-full text-start px-3 py-2 rounded-xl border border-border/70 bg-background hover:border-blue-600/60 hover:bg-blue-500/[0.06] text-xs font-medium text-foreground transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Code2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>{qp}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === "user" ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] ${
                      m.role === "user"
                        ? "bg-blue-600 text-white rounded-tr-sm font-medium"
                        : "bg-background border border-border/70 text-foreground/95 rounded-tl-sm shadow-sm"
                    }`}
                  >
                    {m.role === "user" ? m.text : renderTutorText(m.text)}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-end">
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-background border border-border/70 text-xs text-muted-foreground">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                  <span>المساعد الذكي بيفكر...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 border-t border-border/60 bg-background flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`اسأل عن ${customTitleAr || lesson?.titleAr || langLabel}...`}
              disabled={loading}
              className="flex-1 h-9 px-3 rounded-xl bg-secondary/60 border border-border/60 text-xs sm:text-sm focus:outline-none focus:border-blue-600"
            />
            <Button
              type="submit"
              size="sm"
              disabled={loading || !input.trim()}
              className="h-9 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shrink-0"
              aria-label="إرسال"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
