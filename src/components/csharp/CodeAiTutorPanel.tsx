// import { useState, useRef, useEffect } from "react";
// import { Bot, Send, Sparkles, X, Loader2, Trash2, Code2, MessageSquare } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { FormattedAiText } from "@/components/FormattedAiText";
// import { callGeminiApiWithMeta } from "@/lib/gemini";
// import { playClickSfx } from "@/hooks/use-sfx";
// import type { W3Lesson } from "@/data/csharp-w3-types";
//
// interface ChatMsg {
//   role: "user" | "model";
//   text: string;
//   provider?: string;
// }
//
// interface CodeAiTutorPanelProps {
//   /** Subject context ("c" CS 101, "csharp" CS 210, "assembly" CS 220, "file-processing" CS 221, "physics" BS 121) */
//   language: "c" | "csharp" | "assembly" | "physics" | "file-processing";
//   /** Current active lesson (gives the AI exact context!) */
//   lesson?: W3Lesson | null;
//   /** Optional Arabic conceptual summary for richer context */
//   lessonSummaryAr?: string;
//   /** Optional custom context text (e.g. for Physics Practical experiments or Self-Test Exam models) */
//   customContext?: string;
//   /** Optional custom title shown in the AI drawer header */
//   customTitleAr?: string;
//   /** Optional custom quick prompt chips (e.g. exam-specific questions) */
//   customQuickPrompts?: string[];
//   /** Optional custom floating pill label */
//   launcherLabelAr?: string;
//   /** Optional external trigger to open the AI drawer and optionally auto-send a question */
//   externalOpenRequest?: { nonce: number; prompt?: string } | null;
//   /** Optional current code snippet in the playground/lesson/exam */
//   currentCode?: string;
//   /** Optional last execution output/error */
//   lastOutput?: string;
// }
//
// function buildLessonPlainContext(lesson?: W3Lesson | null, summaryAr?: string): string {
//   if (!lesson) return "";
//   const parts: string[] = [
//     `الدرس الحالي: ${lesson.titleAr} (${lesson.titleEn})`,
//     `القسم: ${lesson.groupAr} (${lesson.group})`,
//   ];
//   if (summaryAr) parts.push(`الخلاصة: ${summaryAr.replace(/<[^>]+>/g, "")}`);
//
//   let charBudget = 3200;
//   for (const blk of lesson.blocks || []) {
//     if (charBudget <= 0) break;
//     let piece = "";
//     if (blk.type === "h2" || blk.type === "h3") piece = `## ${blk.text}`;
//     else if (blk.type === "p") piece = blk.html.replace(/<[^>]+>/g, "");
//     else if (blk.type === "ul" || blk.type === "ol") piece = blk.items.map((x) => `- ${x.replace(/<[^>]+>/g, "")}`).join("\n");
//     else if (blk.type === "note") piece = blk.paragraphs.map((x) => x.replace(/<[^>]+>/g, "")).join(" ");
//     else if (blk.type === "example" && blk.code) piece = `Example (${blk.title}):\n${blk.code}`;
//     if (piece) {
//       parts.push(piece.slice(0, charBudget));
//       charBudget -= piece.length;
//     }
//   }
//   return parts.join("\n");
// }
//
// /**
//  * Embedded AI Programming Tutor Drawer for C (Year 1 CS 101), C# (Year 2 CS 210), & 8086 Assembly (Year 2 CS 220).
//  * Uses the platform's multi-provider /api/gemini backend with full lesson & code awareness.
//  */
// export function CodeAiTutorPanel({
//   language,
//   lesson,
//   lessonSummaryAr,
//   customContext,
//   customTitleAr,
//   customQuickPrompts,
//   launcherLabelAr,
//   externalOpenRequest,
//   currentCode,
//   lastOutput,
// }: CodeAiTutorPanelProps) {
//   const [open, setOpen] = useState(false);
//   const [messages, setMessages] = useState<ChatMsg[]>([]);
//   const [input, setInput] = useState("");
//   const [loading, setLoading] = useState(false);
//   const scrollRef = useRef<HTMLDivElement | null>(null);
//   const lastHandledNonceRef = useRef<number>(0);
//
//   const langLabel =
//     language === "physics"
//       ? "عملي الفيزياء (BS 121)"
//       : language === "file-processing"
//         ? "معالجة الملفات C# (File Processing — CS 221)"
//         : language === "assembly"
//           ? "تنظيم الحاسب ولغة التجميع 8086 (CS 220)"
//           : language === "c"
//             ? "لغة C (CS 101)"
//             : "لغة C# و OOP (CS 210)";
//
//   // Reset conversation subtly only when user clicks clear; keep scroll pinned to latest message
//   useEffect(() => {
//     if (scrollRef.current) {
//       scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
//     }
//   }, [messages, loading, open]);
//
//   // Close drawer on Escape
//   useEffect(() => {
//     if (!open) return;
//     const onKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") setOpen(false);
//     };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [open]);
//
//   const quickPrompts =
//     customQuickPrompts && customQuickPrompts.length > 0
//       ? customQuickPrompts
//       : language === "physics"
//       ? [
//           "اشرحلي فكرة التجربة دي والدايرة بتاعتها ببساطة قبل امتحان العملي",
//           "إيه أهم الأسئلة على التجربة دي وازاي أكمل الرسمة والجدول والنواتج صح؟",
//           "ازاي أرسم الرسم البياني وأحسب الميل أو التقاطع من غير غلط؟",
//           "إيه أكتر الأخطاء اللي الطلبة بتقع فيها في التجربة دي؟",
//         ]
//       : language === "file-processing"
//         ? [
//             "اشرحلي الدرس ده والفرق بين FileMode / Seek / Flush ببساطة",
//             "اشرحلي ليه بنجمع +2 في الحذف المنطقي وازاي Squeeze و Primary Index بيشتغلوا",
//             "اديني سؤال عملي أو تتبّع كود على نفس مستوى سكاشن File Processing",
//             "ساعدني في تصميم ملفات وفورمات مشروع File Processing بتاعي",
//           ]
//         : language === "assembly"
//         ? [
//             "اشرحلي الدرس ده والـ Registers / Flags ببساطة",
//             "تتبّع قيم AX و BX و CX والأعلام خطوة بخطوة في أمثلة الدرس",
//             "اديني سؤال امتحان على نفس مستوى سكاشن CS 220 مع الحل",
//             "إيه أشهر الأخطاء اللي الطلبة بيقعوا فيها في الموضوع ده؟",
//           ]
//         : language === "c"
//           ? [
//               "اشرحلي الدرس ده بأسلوب مبسّط وأمثلة سهلة",
//               "إيه أكتر أخطاء بيغلط فيها الطلبة في الدرس ده في الامتحان؟",
//               "اديني سؤال تدريب عملي على الدرس ده مع الحل خطوة بخطوة",
//               "ايه الفرق بين المفاهيم اللي في الدرس ده بمثال C واضح؟",
//             ]
//           : [
//               "اشرحلي الدرس ده بأمثلة أبسط",
//               "إيه أشهر أسئلة امتحان CS 210 على الموضوع ده؟",
//               "اديني تحدي كود C# صغير على الدرس ده",
//             ];
//
//   const handleSend = async (customPrompt?: string) => {
//     const q = (customPrompt ?? input).trim();
//     if (!q || loading) return;
//     playClickSfx();
//     setInput("");
//
//     const nextHistory = [...messages, { role: "user" as const, text: q }];
//     setMessages(nextHistory);
//     setLoading(true);
//
//     try {
//       const lessonContext = customContext || buildLessonPlainContext(lesson, lessonSummaryAr);
//       const extraCodeCtx = currentCode?.trim()
//         ? `\n\nكود الطالب الحالي في المحرر:\n\`\`\`${language}\n${currentCode.slice(0, 1500)}\n\`\`\`${
//             lastOutput ? `\nآخر ناتج/خطأ:\n${lastOutput.slice(0, 400)}` : ""
//           }`
//         : "";
//
//       const systemInstruction =
//         language === "physics"
//           ? `أنت معيد فيزياء عملية شاطر وودود في منصة CIC Cloud تشرح ${langLabel} لطلاب الفرقة الأولى حاسبات بالعامية المصرية السهلة والمريحة.
// القواعد الصارمة:
// 1. القاعدة الذهبية: أجب على سؤال الطالب الأخير **بالضبط وبشكل مباشر ومختصر**! لا تشرح أجزاء أخرى من التجربة لم يسأل عنها.
// 2. اتكلم بالعامية المصرية الهادية البسيطة (بالراحة كأنك قاعد مع زميلك بتفهمه الفكرة من الأول وليه كل خطوة اتعملت كده)، مع الحفاظ على الرموز والقوانين ووحدات القياس بالإنجليزية ($...$ للمعادلات).
// 3. استعن بالسياق المرجعي للتجربة أو النموذج الحالي فقط فيما يخص سؤال الطالب (توصيل الدائرة، قانون مباشر، جدول، رسم بياني، ميل ΔY/ΔX، أو وحدات).
// 4. لا تذكر أسماء مزودي الذكاء الاصطناعي أو W3Schools نهائياً.`
//           : `أنت معيد برمجة شاطر وودود في منصة CIC Cloud تشرح ${langLabel} لطلاب حاسبات بالعامية المصرية السهلة والمريحة جداً.
// القواعد الصارمة:
// 1. القاعدة الذهبية (الأهم): أجب على **سؤال الطالب الأخير بالضبط وبشكل مباشر**!
//    - لو الطالب سأل عن **تحويل أنظمة عد** (مثل «130 من عشري لـ 16 طلعت 82 ازاي» أو لصق سطر التحويل وسأل «ازاي»)، اشرح **خطوات تحويل هذا الرقم فقط** بالراحة بالعامية **وممنوع نهائياً** الكلام عن كود C أو أخطاء المحرر أو الـ Flowchart طالما لم يسأل عنهم!
//    - لو سأل عن **Flowchart أو Pseudocode**، أجب عن الخوارزمية فقط ولا تكتب كود C إلا لو طلب.
//    - **ممنوع تماماً** مراجعة كود الطالب في المحرر أو تصحيحه أو ذكر أخطاء الاختبارات التلقائية إلا إذا سأل الطالب صراحةً عن الكود أو خطأ التشغيل!
// 2. أسلوب الشرح: اتكلم بالعامية المصرية البسيطة المريحة بالراحة خالص — لو بتشرح مسألة زي الفاكتوريال أو اللوب أو الكود، ابدأ الأول بـ «يعني إيه أصلاً الفكرة دي؟» بمثال واقعي سهل، وبعدين اشرح **كل سطر جه منين وليه كتبناه كده**! وأبقِ كل الأكواد وتعليقات الكود والمصطلحات البرمجية بالإنجليزية النقية 100%.
// 3. ممنوع ذكر W3Schools أو أسماء مزودي الذكاء الاصطناعي نهائياً.`;
//
//       const res = await callGeminiApiWithMeta({
//         prompt: q,
//         listContent: `${lessonContext}${extraCodeCtx}`.trim(),
//         history: messages.slice(-6).map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
//         systemInstruction,
//         maxOutputTokens: 1600,
//         temperature: 0.4,
//         skipPdfDownload: true,
//       });
//
//       setMessages((prev) => [
//         ...prev,
//         { role: "model", text: res.text, provider: res.model || res.provider },
//       ]);
//     } catch (err: any) {
//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "model",
//           text: `عذراً، تعذر الاتصال بالمساعد الذكي حالياً (${err?.message || "خطأ مؤقت"}). جرّب مرة تانية بعد لحظات.`,
//         },
//       ]);
//     } finally {
//       setLoading(false);
//     }
//   };
//
//   // Handle external open/ask requests (e.g. "Ask AI about this Exam Model" button!)
//   useEffect(() => {
//     if (!externalOpenRequest || externalOpenRequest.nonce <= lastHandledNonceRef.current) return;
//     lastHandledNonceRef.current = externalOpenRequest.nonce;
//     setOpen(true);
//     if (externalOpenRequest.prompt && externalOpenRequest.prompt.trim()) {
//       void handleSend(externalOpenRequest.prompt);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [externalOpenRequest]);
//
//   return (
//     <>
//       {/* Floating Bottom-Start AI Tutor Launcher Pill (calm Apple Slate/Blue — zero neon green!) */}
//       {!open && (
//         <button
//           type="button"
//           onClick={() => {
//             playClickSfx();
//             setOpen(true);
//           }}
//           className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-[3px] bg-[#323232] hover:bg-[#33afe1] text-white font-bold text-xs sm:text-sm shadow-lg border-2 border-[#33afe1] transition-colors duration-200 cursor-pointer"
//           aria-label="اسأل المساعد الذكي AI"
//         >
//           <Sparkles className="w-4 h-4 shrink-0 text-[#33afe1] group-hover:text-white" />
//           <span>{launcherLabelAr || (language === "physics" ? "اسأل الـ AI عن التجربة" : "اسأل الـ AI عن الدرس")}</span>
//         </button>
//       )}
//
//       {/* Classic Solid Charcoal + Cyan AI Tutor Panel */}
//       {open && (
//         <div
//           dir="rtl"
//           role="dialog"
//           aria-modal="true"
//           aria-label={`المساعد الذكي — ${langLabel}`}
//           className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-[420px] z-50 rounded-[6px] overflow-hidden bg-background border border-border shadow-2xl flex flex-col max-h-[82dvh]"
//         >
//           {/* Header — Solid #323232 Charcoal + 3px #33afe1 bar */}
//           <div className="bg-[#323232] text-white px-4 py-3 border-b-[3px] border-[#33afe1] flex items-center justify-between gap-2 shrink-0">
//             <div className="flex items-center gap-2.5 min-w-0">
//               <Bot className="w-5 h-5 text-[#33afe1] shrink-0" />
//               <div className="min-w-0">
//                 <div className="font-bold text-sm truncate">مساعد CIC الذكي — {langLabel}</div>
//                 <div className="text-[11px] text-white/70 truncate">
//                   {customTitleAr || (lesson ? `الدرس: ${lesson.titleAr}` : "جاهز للإجابة على أي سؤال")}
//                 </div>
//               </div>
//             </div>
//             <div className="flex items-center gap-1 shrink-0">
//               {messages.length > 0 && (
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setMessages([]);
//                   }}
//                   title="مسح المحادثة"
//                   aria-label="مسح المحادثة"
//                   className="p-1.5 rounded-[3px] bg-white/10 hover:bg-[#33afe1] transition-colors cursor-pointer"
//                 >
//                   <Trash2 className="w-3.5 h-3.5" />
//                 </button>
//               )}
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setOpen(false);
//                 }}
//                 aria-label="إغلاق المساعد الذكي"
//                 className="p-1.5 rounded-[3px] bg-white/10 hover:bg-[#33afe1] transition-colors cursor-pointer"
//               >
//                 <X className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//
//           {/* Messages Body */}
//           <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-[260px] bg-[#f7f7f7] dark:bg-[#1e1e1e]">
//             {messages.length === 0 ? (
//               <div className="space-y-3 py-2">
//                 <div className="rounded-[4px] bg-white dark:bg-[#262626] border border-border border-s-[4px] border-s-[#33afe1] p-3 text-xs text-foreground/90 leading-relaxed flex items-start gap-2">
//                   <MessageSquare className="w-4 h-4 text-[#33afe1] shrink-0 mt-0.5" />
//                   <div>
//                     أهلاً بيك! أنا مرتبط مباشرة بـ{" "}
//                     <strong className="text-foreground">{customTitleAr || lesson?.titleAr || langLabel}</strong>{" "}
//                     {language === "physics"
//                       ? "وأقدر أشرحلك رسم وتوصيل الدايرة، الاشتقاق، ملء الجدول، الرسم البياني، وحساب النواتج النهائية."
//                       : "وأقدر أشرحلك أي سطر كود، أصلحلك خطأ، أو أعملك سؤال تدريب على نفس مستوى السكاشن."}
//                   </div>
//                 </div>
//                 <div className="space-y-1.5">
//                   <div className="text-[11px] font-bold text-muted-foreground">أسئلة سريعة:</div>
//                   {quickPrompts.map((qp, idx) => (
//                     <button
//                       key={idx}
//                       type="button"
//                       onClick={() => handleSend(qp)}
//                       className="w-full text-start px-3 py-2 rounded-[3px] border border-border bg-background hover:border-[#33afe1] hover:text-[#33afe1] text-xs font-semibold text-foreground transition-colors cursor-pointer flex items-center gap-2"
//                     >
//                       <Code2 className="w-3.5 h-3.5 text-[#33afe1] shrink-0" />
//                       <span>{qp}</span>
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             ) : (
//               messages.map((m, idx) => (
//                 <div
//                   key={idx}
//                   className={`flex ${m.role === "user" ? "justify-start" : "justify-end"}`}
//                 >
//                   <div
//                     className={`max-w-[92%] rounded-[4px] px-3.5 py-2.5 text-xs sm:text-[13px] ${
//                       m.role === "user"
//                         ? "bg-[#33afe1] text-white font-semibold"
//                         : "bg-background border border-border text-foreground/95 shadow-sm"
//                     }`}
//                   >
//                     {m.role === "user" ? (
//                       m.text
//                     ) : (
//                       <FormattedAiText content={m.text} className="text-xs sm:text-[13px] space-y-2" />
//                     )}
//                   </div>
//                 </div>
//               ))
//             )}
//
//             {loading && (
//               <div className="flex justify-end">
//                 <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] bg-background border border-border text-xs text-muted-foreground">
//                   <Loader2 className="w-3.5 h-3.5 animate-spin text-[#33afe1]" />
//                   <span>المساعد الذكي بيفكر...</span>
//                 </div>
//               </div>
//             )}
//           </div>
//
//           {/* Input Bar */}
//           <form
//             onSubmit={(e) => {
//               e.preventDefault();
//               handleSend();
//             }}
//             className="p-2.5 border-t border-border bg-background flex items-center gap-2 shrink-0"
//           >
//             <input
//               type="text"
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               placeholder={`اسأل عن ${customTitleAr || lesson?.titleAr || langLabel}...`}
//               disabled={loading}
//               className="flex-1 h-9 px-3 rounded-[3px] bg-secondary border border-border text-xs sm:text-sm focus:outline-none focus:border-[#33afe1]"
//             />
//             <Button
//               type="submit"
//               size="sm"
//               disabled={loading || !input.trim()}
//               className="h-9 px-3 rounded-[3px] shrink-0"
//               aria-label="إرسال"
//             >
//               <Send className="w-4 h-4" />
//             </Button>
//           </form>
//         </div>
//       )}
//     </>
//   );
// }
//