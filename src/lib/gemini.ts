// // Unified AI Study Client — routes strictly through the Cloudflare Worker `/api/gemini`
// // where all provider secrets (Groq, Gemini, OpenRouter, Cerebras) and automatic failover are managed securely.
//
// export interface QuizQuestion {
//   question: string;
//   options: string[];
//   correctIndex: number;
//   explanation: string;
// }
//
// export interface AiExplanationResult {
//   summary?: string;
//   explanation?: string;
//   quiz?: QuizQuestion[];
//   rawText?: string;
//   providerUsed?: string;
// }
//
// export interface AiProvidersConfig {
//   geminiKeys: string[];
//   groqKey: string;
//   openRouterKey: string;
//   cerebrasKey: string;
//   mistralKey: string;
//   githubToken: string;
//   preferredProvider?: "auto" | "gemini" | "groq" | "openrouter" | "cerebras" | "mistral";
// }
//
// export interface CallAiOptions {
//   prompt: string;
//   pdfUrl?: string | null;
//   pdfText?: string | null;
//   listContent?: string | null;
//   history?: { role: "user" | "model"; parts: { text: string }[] }[];
//   maxOutputTokens?: number;
//   systemInstruction?: string | null;
//   jsonMode?: boolean;
//   responseSchema?: Record<string, any> | null;
//   mode?: string;
//   skipPdfDownload?: boolean;
//   temperature?: number;
// }
//
// export interface AiCallMetaResult {
//   text: string;
//   provider?: string;
//   model?: string;
// }
//
// // All API keys live strictly in Cloudflare Worker Secrets — zero secrets in client bundle!
// export const DEFAULT_GEMINI_KEYS: string[] = [];
// export const DEFAULT_GEMINI_KEY = "";
// export const DEFAULT_GROQ_KEY = "";
// export const DEFAULT_OPENROUTER_KEY = "";
// export const DEFAULT_CEREBRAS_KEY = "";
//
// export const parseKeysList = (raw: string | null | undefined): string[] => {
//   if (!raw) return [];
//   return raw
//     .split(/[\n,]+/)
//     .map((k) => k.trim())
//     .filter((k) => k.length > 10);
// };
//
// export const getAiProvidersConfig = (): AiProvidersConfig => ({
//   geminiKeys: [],
//   groqKey: "",
//   openRouterKey: "",
//   cerebrasKey: "",
//   mistralKey: "",
//   githubToken: "",
//   preferredProvider: "auto",
// });
//
// export const saveAiProvidersConfig = (_newConfig: Partial<AiProvidersConfig>) => {
//   // No-op: AI provider keys are managed strictly via Cloudflare Worker Secrets.
// };
//
// export const getGeminiApiKey = (): string => "";
// export const setGeminiApiKey = (_key: string) => {};
//
// // Always ready: backend `/api/gemini` holds all active provider secrets & automatic failover.
// export const hasGeminiApiKey = (): boolean => true;
// export const hasAnyAiApiKey = (): boolean => true;
//
// export const SYSTEM_TUTOR_PERSONA = `أنت مساعد مذاكرة جامعي ذكي وودود في منصة CIC Cloud تشرح وتلخّص وتحلّل المحاضرات والأكواد والتجارب العملية لطلاب علوم الحاسب والهندسة.
//
// أسلوب الشرح المعتمد في المنصة:
// 1. اشرح بالعربية الواضحة السلسة (بالفهم والمعنى بدون ترجمة حرفية مملة أو حشو)، مع الحفاظ على الأكواد، المتغيرات، أسماء الدوال، القوانين، ووحدات القياس بالإنجليزية بشكل مرتب وواضح.
// 2. التزم بالمحتوى المرفق (نص المحاضرة، الدرس، النموذج العملي، كود الطالب، أو قراءات التجربة) واربط إجابتك به مباشرة بدون اختراع أرقام أو تفاصيل غير موجودة.
// 3. التنظيم البصري:
//    - في البرمجة والخوارزميات (C / C# / Assembly / File Processing): اكتب الأكواد بالإنجليزية فقط داخل بلوكات \`\`\` ثم اشرح المنطق سطر بسطر واذكر الحالات الحدية (Edge Cases) أو خطأ الطالب وتصحيحه بدقة.
//    - في المسائل الحسابية والفيزياء العملية: اعرض خطوات التعويض بوضوح باستخدام LaTeX ($...$ و $$...$$) مع إبراز الوحدة النهائية.
//    - في المواد النظرية: استخدم نقاطاً قصيرة منظمة وأمثلة عملية سهلة التذكر قبل الامتحان.
// 4. التزم بلغة الإجابة المطلوبة (عربي، أو عربي + إنجليزي معاً، أو إنجليزي).
// 5. ممنوع ذكر W3Schools أو أسماء مزودي الذكاء الاصطناعي في الإجابة.
// 6. إذا طُلب مخرج بصيغة JSON، أرجع JSON صالحاً 100% ومطابقاً للبنية المطلوبة بدون أي نص خارج الـ JSON.`;
//
// // Caching helper (v4 with structured study modes & clean adaptive prompts)
// const CACHE_PREFIX = "ai_cache_v4_";
//
// export const getCachedAiContent = (
//   materialId: string,
//   type: string,
//   fallbackKey?: string | null
// ): string | null => {
//   try {
//     const val = localStorage.getItem(`${CACHE_PREFIX}${materialId}_${type}`);
//     if (val) return val;
//     if (fallbackKey && fallbackKey !== materialId) {
//       return localStorage.getItem(`${CACHE_PREFIX}${fallbackKey}_${type}`);
//     }
//     return null;
//   } catch {
//     return null;
//   }
// };
//
// export const setCachedAiContent = (
//   materialId: string,
//   type: string,
//   content: string,
//   fallbackKey?: string | null
// ) => {
//   try {
//     localStorage.setItem(`${CACHE_PREFIX}${materialId}_${type}`, content);
//     if (fallbackKey && fallbackKey !== materialId) {
//       localStorage.setItem(`${CACHE_PREFIX}${fallbackKey}_${type}`, content);
//     }
//   } catch (e) {
//     console.warn("Failed to save AI cache to localStorage (quota exceeded?):", e);
//   }
// };
//
// export const clearAiCacheForMaterial = (
//   materialId: string,
//   fallbackKey?: string | null
// ) => {
//   try {
//     const allTypes = [
//       "full_explain",
//       "summary",
//       "explain",
//       "quiz",
//       "flashcards",
//       "glossary",
//       "formula",
//       "plan",
//       "ask",
//       "chat",
//     ];
//     const langs = ["", "_ar", "_mix", "_en"];
//     allTypes.forEach((t) => {
//       langs.forEach((l) => {
//         localStorage.removeItem(`${CACHE_PREFIX}${materialId}_${t}${l}`);
//         if (fallbackKey && fallbackKey !== materialId) {
//           localStorage.removeItem(`${CACHE_PREFIX}${fallbackKey}_${t}${l}`);
//         }
//       });
//     });
//   } catch {}
// };
//
// export const testAiProvider = async (
//   _providerType: "gemini" | "groq" | "openrouter" | "cerebras" | "mistral",
//   _key: string,
//   _model?: string
// ): Promise<{ success: boolean; message: string; durationMs: number }> => {
//   const start = Date.now();
//   try {
//     const res = await callGeminiApiWithMeta({
//       prompt: "أجب بكلمة 'شغال' فقط.",
//       maxOutputTokens: 64,
//       skipPdfDownload: true,
//     });
//     return {
//       success: Boolean(res.text),
//       message: "المساعد الذكي متصل ويعمل بالتبديل التلقائي الآمن.",
//       durationMs: Date.now() - start,
//     };
//   } catch (err: any) {
//     return {
//       success: false,
//       message: err?.message || "تعذر الاتصال بالمساعد الذكي حالياً.",
//       durationMs: Date.now() - start,
//     };
//   }
// };
//
// // Main AI invocation strictly via Cloudflare Worker `/api/gemini` with automatic retry on transient failure
// export const callGeminiApiWithMeta = async ({
//   prompt,
//   pdfUrl,
//   pdfText,
//   listContent,
//   history,
//   maxOutputTokens = 8192,
//   systemInstruction,
//   jsonMode = false,
//   responseSchema = null,
//   mode = "",
//   skipPdfDownload = false,
//   temperature,
// }: CallAiOptions): Promise<AiCallMetaResult> => {
//   const activeSystemPrompt =
//     typeof systemInstruction === "string" && systemInstruction.trim().length > 0
//       ? systemInstruction.trim()
//       : SYSTEM_TUTOR_PERSONA;
//
//   const effectiveTemperature =
//     typeof temperature === "number" ? temperature : jsonMode ? 0.25 : 0.4;
//
//   const hasRichPdfText = typeof pdfText === "string" && pdfText.trim().length >= 200;
//   const resolvedSkipPdfDownload = skipPdfDownload || (hasRichPdfText && mode !== "full_explain");
//
//   const payload = JSON.stringify({
//     prompt,
//     pdfUrl,
//     pdfText,
//     listContent,
//     history,
//     maxOutputTokens,
//     systemInstruction: activeSystemPrompt,
//     jsonMode,
//     responseSchema,
//     mode,
//     skipPdfDownload: resolvedSkipPdfDownload,
//     temperature: effectiveTemperature,
//   });
//
//   let lastError: Error | null = null;
//   for (let attempt = 0; attempt < 2; attempt++) {
//     try {
//       const proxyRes = await fetch("/api/gemini", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: payload,
//       });
//
//       if (proxyRes.ok) {
//         const data = await proxyRes.json();
//         if (data?.text) {
//           return {
//             text: String(data.text).trim(),
//           };
//         }
//       }
//
//       const errJson = await proxyRes.json().catch(() => ({}));
//       if (proxyRes.status === 429) {
//         lastError = new Error("RATE_LIMIT_EXCEEDED");
//       } else {
//         lastError = new Error(errJson?.message || errJson?.error || `HTTP_${proxyRes.status}`);
//       }
//     } catch (err: any) {
//       lastError = err instanceof Error ? err : new Error(String(err));
//     }
//
//     if (attempt === 0) {
//       await new Promise((r) => setTimeout(r, 700));
//     }
//   }
//
//   throw lastError || new Error("تعذر الحصول على رد من المساعد الذكي حالياً.");
// };
//
// export const callGeminiApi = async (options: CallAiOptions): Promise<string> => {
//   const res = await callGeminiApiWithMeta(options);
//   return res.text;
// };
//
// export const callAiApi = callGeminiApi;
//
// export const parseQuizFromMarkdown = (text: string): QuizQuestion[] => {
//   try {
//     const cleaned = text.trim();
//     const jsonMatch =
//       cleaned.match(/```json\s*([\s\S]*?)\s*```/i) ||
//       cleaned.match(/(\{[\s\S]*"questions"[\s\S]*\})/) ||
//       cleaned.match(/(\[\s*\{[\s\S]*\}\s*\])/);
//
//     const rawCandidate = jsonMatch ? jsonMatch[1] || jsonMatch[0] : cleaned;
//     const parsed = JSON.parse(rawCandidate);
//
//     const list = Array.isArray(parsed)
//       ? parsed
//       : Array.isArray(parsed?.questions)
//         ? parsed.questions
//         : [];
//
//     return list
//       .map((q: any) => {
//         const options = Array.isArray(q.options) ? q.options.map((o: any) => String(o)) : [];
//         const rawIdx =
//           typeof q.answer === "number"
//             ? q.answer
//             : typeof q.correctIndex === "number"
//               ? q.correctIndex
//               : 0;
//         const clampedIdx =
//           options.length > 0 ? Math.max(0, Math.min(options.length - 1, rawIdx)) : 0;
//
//         return {
//           question: String(q.q || q.question || "").trim(),
//           options,
//           correctIndex: clampedIdx,
//           explanation: String(q.explanation || q.reason || "").trim(),
//         };
//       })
//       .filter((q: QuizQuestion) => q.question.length > 0 && q.options.length >= 2);
//   } catch (e) {
//     console.warn("Could not parse JSON quiz directly, fallback parsing:", e);
//   }
//   return [];
// };
//
// export const getExternalModelUrls = (params: {
//   title: string;
//   courseName?: string;
//   pdfUrl?: string | null;
// }) => {
//   const { title, courseName, pdfUrl } = params;
//   const courseStr = courseName ? ` في مقرر ${courseName}` : "";
//   const fileRef = pdfUrl ? `\nرابط ملف المحاضرة: ${pdfUrl}` : "";
//
//   const studyPrompt = `أرجو مساعدتي في مذاكرة المحاضرة بعنوان "${title}"${courseStr} شرحاً منظماً وواضحاً بالعربية مع الحفاظ على المصطلحات الإنجليزية كما هي.${fileRef}
//
// المطلوب بدقة:
// 1. شرح المحاضرة سلايد بسلايد / قسم بقسم بوضوح وبدون حشو.
// 2. تبسيط المفاهيم الصعبة مع مثال عملي أو تشبيه يقرب الفكرة.
// 3. لو فيه قوانين أو معادلات اكتبها بصيغة LaTeX واضحة مع شرح كل رمز، ولو فيه أكواد اشرح منطقها وناتج تنفيذها.
// 4. ملخص لأهم النقاط وفخاخ الامتحان المتوقعة، ثم 5 أسئلة اختيار من متعدد للتدريب مع تعليل الإجابة.`;
//
//   const encodedPrompt = encodeURIComponent(studyPrompt);
//
//   return [
//     {
//       id: "notebooklm",
//       name: "Google NotebookLM",
//       description: "المساعد المخصص للطلاب لدراسة وتلخيص ملفات الـ PDF مجاناً من جوجل",
//       icon: "notebook",
//       color: "from-blue-600 to-indigo-700",
//       url: "https://notebooklm.google.com/",
//       prompt: studyPrompt,
//     },
//     {
//       id: "gemini",
//       name: "Google Gemini Web",
//       description: "النموذج الذكي الرسمي من جوجل مع دعم عميق للغة العربية",
//       icon: "gemini",
//       color: "from-blue-500 to-cyan-500",
//       url: `https://gemini.google.com/app`,
//       prompt: studyPrompt,
//     },
//     {
//       id: "chatgpt",
//       name: "ChatGPT",
//       description: "أشهر نماذج الذكاء الاصطناعي للشرح التفاعلي والإجابة عن الأسئلة",
//       icon: "chatgpt",
//       color: "from-slate-600 to-slate-800",
//       url: `https://chatgpt.com/?q=${encodedPrompt}`,
//       prompt: studyPrompt,
//     },
//     {
//       id: "deepseek",
//       name: "DeepSeek",
//       description: "نموذج قوي ومجاني ومشهور بالدقة في المواد العلمية والبرمجة",
//       icon: "deepseek",
//       color: "from-sky-500 to-blue-700",
//       url: `https://chat.deepseek.com/`,
//       prompt: studyPrompt,
//     },
//     {
//       id: "claude",
//       name: "Claude AI",
//       description: "ممتاز جداً في الكتابة الأكاديمية والتحليل المفصل والتلخيص الدقيق",
//       icon: "claude",
//       color: "from-amber-600 to-orange-700",
//       url: "https://claude.ai/new",
//       prompt: studyPrompt,
//     },
//   ];
// };
//