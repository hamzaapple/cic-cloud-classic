// // Cloudflare Worker / Pages Function: Secret-Backed Multi-Provider AI Router
// // Maps to /api/gemini
// // All API keys live strictly in Cloudflare Worker Secrets (GROQ_API_KEY, GEMINI_API_KEYS, OPENROUTER_API_KEY, CEREBRAS_API_KEY).
// // Automatic, fast-failover rotation across live-verified models so the AI tutor never stalls.
//
// export interface GeminiEnv {
//   GEMINI_API_KEYS?: string;
//   GEMINI_API_KEY?: string;
//   GROQ_API_KEY?: string;
//   OPENROUTER_API_KEY?: string;
//   CEREBRAS_API_KEY?: string;
//   MISTRAL_API_KEY?: string;
//   GITHUB_TOKEN?: string;
// }
//
// const CORS_HEADERS: Record<string, string> = {
//   'Access-Control-Allow-Origin': '*',
//   'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
//   'Access-Control-Allow-Headers':
//     'Content-Type, Authorization, X-Requested-With, X-CSRF-Token, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version',
// };
//
// export const SYSTEM_TUTOR_PERSONA = `أنت مساعد مذاكرة جامعي شاطر وودود في منصة CIC Cloud تشرح وتلخّص وتحلّل المحاضرات والأكواد والتجارب العملية لطلاب علوم الحاسب والهندسة بالعامية المصرية البسيطة والمريحة.
//
// أسلوب الشرح المعتمد في المنصة:
// 1. اشرح بالعامية المصرية السهلة المريحة بالراحة خالص (كأنك زميله الشاطر أو المعيد القريب منه بتبسطله المعلومة من الصفر: يعني إيه الفكرة دي أصلاً، وكل سطر أو خطوة جت منين وليه كتبناها كده)، مع الحفاظ على الأكواد وتعليقاتها، المتغيرات، أسماء الدوال، القوانين، ووحدات القياس بالإنجليزية النقية 100%.
// 2. أجب مباشرة على سؤال الطالب الأخير بالضبط ولا تتشعب في أجزاء لم يسأل عنها.
// 3. التنظيم البصري:
//    - في البرمجة والخوارزميات (C / C# / Assembly / File Processing): اكتب الأكواد بالإنجليزية النقية داخل بلوكات \`\`\` ثم اشرح المنطق كل سطر منين وليه بالعامية السهلة.
//    - في المسائل الحسابية والفيزياء العملية: اعرض خطوات التعويض بوضوح باستخدام LaTeX ($...$ و $$...$$) مع إبراز الوحدة النهائية.
//    - في المواد النظرية: استخدم نقاطاً قصيرة منظمة وأمثلة واقعية سهلة التذكر قبل الامتحان.
// 4. التزم بلغة الإجابة المطلوبة (عربي عامي مريح، أو عربي + إنجليزي معاً، أو إنجليزي).
// 5. ممنوع ذكر W3Schools أو أسماء مزودي الذكاء الاصطناعي في الإجابة.
// 6. إذا طُلب مخرج بصيغة JSON، أرجع JSON صالحاً 100% ومطابقاً للبنية المطلوبة بدون أي نص خارج الـ JSON.`;
//
// // In-memory isolate cooldowns so rate-limited (429) or quota-exhausted (401/402) keys/models fail over in 0ms
// // and automatically re-enable once the cooldown window elapses (e.g. after quota/billing reset).
// const keyCooldownUntil = new Map<string, number>();
// const candidateCooldownUntil = new Map<string, number>();
//
// const KEY_AUTH_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes for 401/402
// const MODEL_RATE_COOLDOWN_MS = 60 * 1000; // 60 seconds for 429
//
// export function resetProviderCooldownsForTests() {
//   keyCooldownUntil.clear();
//   candidateCooldownUntil.clear();
// }
//
// function arrayBufferToBase64(buffer: ArrayBuffer): string {
//   const bytes = new Uint8Array(buffer);
//   let binary = '';
//   const chunkSize = 8192;
//   for (let i = 0; i < bytes.length; i += chunkSize) {
//     const chunk = bytes.subarray(i, i + chunkSize);
//     binary += String.fromCharCode.apply(null, chunk as unknown as number[]);
//   }
//   return btoa(binary);
// }
//
// /** Strips <think>...</think> reasoning tags if emitted inside message content by reasoning models */
// export function sanitizeAiReplyText(raw: string | undefined | null): string {
//   if (!raw) return '';
//   return String(raw)
//     .replace(/<think>[\s\S]*?<\/think>/gi, '')
//     .trim();
// }
//
// interface ProviderCandidate {
//   name: string;
//   providerGroup: 'groq' | 'gemini' | 'openrouter' | 'cerebras' | 'mistral' | 'github';
//   type: 'gemini_native' | 'openai_compatible';
//   url: string;
//   apiKey: string;
//   model: string;
//   extraHeaders?: Record<string, string>;
// }
//
// export async function onRequestOptions(_req?: any): Promise<Response> {
//   return new Response(null, {
//     status: 204,
//     headers: CORS_HEADERS,
//   });
// }
//
// export async function onRequestPost(context: { request: Request; env: GeminiEnv }): Promise<Response> {
//   const { request, env } = context;
//
//   try {
//     const body: any = await request.json().catch(() => ({}));
//     let { prompt } = body;
//     const {
//       pdfUrl,
//       pdfText,
//       listContent,
//       history,
//       maxOutputTokens = 8192,
//       systemInstruction,
//       jsonMode = false,
//       responseSchema = null,
//       mode = '',
//       skipPdfDownload = false,
//       temperature,
//     } = body;
//
//     if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
//       return new Response(JSON.stringify({ error: 'PROMPT_REQUIRED', message: 'Prompt text is required' }), {
//         status: 400,
//         headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
//       });
//     }
//
//     const activeSystemPrompt =
//       typeof systemInstruction === 'string' && systemInstruction.trim().length > 0
//         ? systemInstruction.trim()
//         : SYSTEM_TUTOR_PERSONA;
//
//     const effectiveTemperature =
//       typeof temperature === 'number' ? temperature : jsonMode ? 0.25 : 0.4;
//
//     // 1. Load ALL API keys strictly from Cloudflare Worker Secrets (zero hardcoded keys, zero browser-supplied keys)
//     const cleanKey = (k?: string | null): string => String(k || '').trim();
//     const allGeminiKeys = Array.from(
//       new Set(
//         `${env?.GEMINI_API_KEYS || ''},${env?.GEMINI_API_KEY || ''}`
//           .split(/[\n,]+/)
//           .map((k) => cleanKey(k))
//           .filter((k) => k.length > 15)
//       )
//     );
//     const groqKey = cleanKey(env?.GROQ_API_KEY);
//     const openRouterKey = cleanKey(env?.OPENROUTER_API_KEY);
//     const cerebrasKey = cleanKey(env?.CEREBRAS_API_KEY);
//     const mistralKey = cleanKey(env?.MISTRAL_API_KEY);
//     const githubToken = cleanKey(env?.GITHUB_TOKEN);
//
//     // 2. Download PDF inline if available, safe (SSRF protection), and needed
//     const hasRichPdfText = typeof pdfText === 'string' && pdfText.trim().length >= 200;
//     const shouldFetchPdf = Boolean(pdfUrl) && !skipPdfDownload;
//
//     let pdfInlineData: { mimeType: string; data: string } | null = null;
//     if (shouldFetchPdf && pdfUrl) {
//       try {
//         const parsedUrl = new URL(pdfUrl);
//         const host = parsedUrl.hostname.toLowerCase().replace(/^\[|\]$/g, '');
//
//         let isPrivate =
//           parsedUrl.protocol !== 'https:' ||
//           host === 'localhost' ||
//           host === '0.0.0.0' ||
//           host.endsWith('.local') ||
//           host.endsWith('.internal') ||
//           host.startsWith('127.') ||
//           host.startsWith('10.') ||
//           host.startsWith('192.168.') ||
//           host.startsWith('169.254.') ||
//           host === '::1' ||
//           host === '::';
//
//         if (!isPrivate) {
//           const match172 = host.match(/^172\.(\d+)\./);
//           if (match172) {
//             const octet = parseInt(match172[1], 10);
//             if (octet >= 16 && octet <= 31) isPrivate = true;
//           }
//         }
//
//         if (!isPrivate) {
//           const controller = new AbortController();
//           const timeoutId = setTimeout(() => controller.abort(), 20000);
//           const pdfRes = await fetch(pdfUrl, { signal: controller.signal });
//           clearTimeout(timeoutId);
//
//           if (pdfRes.ok) {
//             const arrayBuffer = await pdfRes.arrayBuffer();
//             if (arrayBuffer.byteLength < 25 * 1024 * 1024) {
//               const base64 = arrayBufferToBase64(arrayBuffer);
//               const contentType = (pdfRes.headers.get('content-type') || '').toLowerCase();
//               const isPdf = pdfUrl.toLowerCase().includes('.pdf') || contentType.includes('pdf') || !contentType.includes('image');
//               pdfInlineData = {
//                 mimeType: isPdf ? 'application/pdf' : contentType.includes('png') ? 'image/png' : 'image/jpeg',
//                 data: base64,
//               };
//
//               if (mode === 'full_explain' && !jsonMode) {
//                 try {
//                   const rawText = new TextDecoder('latin1').decode(new Uint8Array(arrayBuffer));
//                   const pageMatches = rawText.match(/\/Type\s*\/Page\b/g);
//                   const countMatches = [...rawText.matchAll(/\/Count\s+(\d+)/g)].map((m) => parseInt(m[1], 10));
//                   const maxCount = countMatches.length > 0 ? Math.max(...countMatches) : 0;
//                   const detectedPages = Math.max(pageMatches ? pageMatches.length : 0, maxCount);
//                   if (detectedPages > 0 && !prompt.includes(`[${detectedPages}]`)) {
//                     prompt = `تنبيه: ملف المحاضرة المرفق يحتوي على [${detectedPages}] سلايد/صفحة.\n\n${prompt}`;
//                   }
//                 } catch {
//                   // ignore PDF page count heuristic errors
//                 }
//               }
//             }
//           }
//         }
//       } catch {
//         // continue with text context if PDF fetch skipped
//       }
//     }
//
//     // 3. Build Live-Verified Automatic Multi-Provider Chain (Smartest models FIRST!)
//     // A. Groq Flagship (120B first for top-tier reasoning & Arabic intent, then fast 27B/20B backups)
//     const groqPrimary: ProviderCandidate[] = [];
//     const groqSecondary: ProviderCandidate[] = [];
//     if (groqKey) {
//       groqPrimary.push({
//         name: 'Groq_openai/gpt-oss-120b',
//         providerGroup: 'groq',
//         type: 'openai_compatible',
//         url: 'https://api.groq.com/openai/v1/chat/completions',
//         apiKey: groqKey,
//         model: 'openai/gpt-oss-120b',
//       });
//       ['qwen/qwen3.8-27b', 'openai/gpt-oss-20b', 'allam-2-7b'].forEach((model) => {
//         groqSecondary.push({
//           name: `Groq_${model}`,
//           providerGroup: 'groq',
//           type: 'openai_compatible',
//           url: 'https://api.groq.com/openai/v1/chat/completions',
//           apiKey: groqKey,
//           model,
//         });
//       });
//     }
//
//     // B. Gemini Multi-Key Rotation (800ms-2s, native PDF vision + sharp Arabic/Math/Intent)
//     const geminiCandidates: ProviderCandidate[] = [];
//     const geminiModels = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash'];
//     geminiModels.forEach((model) => {
//       allGeminiKeys.forEach((key, keyIdx) => {
//         geminiCandidates.push({
//           name: `Gemini_Key_${keyIdx + 1}_${model}`,
//           providerGroup: 'gemini',
//           type: 'gemini_native',
//           url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
//           apiKey: key,
//           model,
//         });
//       });
//     });
//
//     // C. OpenRouter Verified Free Active Models
//     const openRouterCandidates: ProviderCandidate[] = [];
//     if (openRouterKey) {
//       [
//         'z-ai/glm-5.3:free',
//         'nvidia/nemotron-3.5-super-vl:free',
//         'nvidia/nemotron-3.5-lightning:free',
//         'google/gemma-4-26b-a4b-it:free',
//         'google/gemma-4-31b-it:free',
//       ].forEach((model) => {
//         openRouterCandidates.push({
//           name: `OpenRouter_${model}`,
//           providerGroup: 'openrouter',
//           type: 'openai_compatible',
//           url: 'https://openrouter.ai/api/v1/chat/completions',
//           apiKey: openRouterKey,
//           model,
//           extraHeaders: {
//             'HTTP-Referer': 'https://cic-cloud.com',
//             'X-Title': 'CIC Cloud AI',
//           },
//         });
//       });
//     }
//
//     // D. Cerebras (fast-skipped in 0ms while cooled down on 402; auto-recovers once quota/billing resets!)
//     const cerebrasCandidates: ProviderCandidate[] = [];
//     if (cerebrasKey) {
//       ['qwen-3.8-27b', 'gpt-oss-120b'].forEach((model) => {
//         cerebrasCandidates.push({
//           name: `Cerebras_${model}`,
//           providerGroup: 'cerebras',
//           type: 'openai_compatible',
//           url: 'https://api.cerebras.ai/v1/chat/completions',
//           apiKey: cerebrasKey,
//           model,
//         });
//       });
//     }
//
//     // E. Optional Mistral & GitHub Models Backup
//     const extraCandidates: ProviderCandidate[] = [];
//     if (mistralKey) {
//       ['mistral-small-latest', 'open-mistral-nemo'].forEach((model) => {
//         extraCandidates.push({
//           name: `Mistral_${model}`,
//           providerGroup: 'mistral',
//           type: 'openai_compatible',
//           url: 'https://api.mistral.ai/v1/chat/completions',
//           apiKey: mistralKey,
//           model,
//         });
//       });
//     }
//     if (githubToken) {
//       ['gpt-4o-mini', 'Meta-Llama-3.1-70B-Instruct'].forEach((model) => {
//         extraCandidates.push({
//           name: `GitHub_${model}`,
//           providerGroup: 'github',
//           type: 'openai_compatible',
//           url: 'https://models.inference.ai.azure.com/chat/completions',
//           apiKey: githubToken,
//           model,
//         });
//       });
//     }
//
//     // Smart automatic ordering:
//     // - Inline PDF vision requests -> Gemini first, then Groq 120B -> Groq fast -> OpenRouter -> Cerebras
//     // - Text/code/exam/chat requests -> Groq 120B (1.5s) -> Gemini Flash-Lite (0.8s) -> Groq 27B/20B -> OpenRouter -> Cerebras
//     const candidates: ProviderCandidate[] =
//       pdfInlineData || (pdfUrl && !hasRichPdfText)
//         ? [...geminiCandidates, ...groqPrimary, ...groqSecondary, ...openRouterCandidates, ...cerebrasCandidates, ...extraCandidates]
//         : [...groqPrimary, ...geminiCandidates, ...groqSecondary, ...openRouterCandidates, ...cerebrasCandidates, ...extraCandidates];
//
//     if (candidates.length === 0) {
//       return new Response(
//         JSON.stringify({
//           error: 'NO_API_KEY',
//           message: 'خدمة المساعد الذكي غير مهيأة حالياً على الخادم.',
//         }),
//         { status: 503, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
//       );
//     }
//
//     // 4. Prepare Payloads — keep background reference context inside `system` so it NEVER hijacks the student's actual question!
//     const trimmedPdfText = typeof pdfText === 'string' && pdfText.trim() ? pdfText.trim().slice(0, 48000) : '';
//     const trimmedListContent = typeof listContent === 'string' && listContent.trim() ? listContent.trim().slice(0, 25000) : '';
//
//     const backgroundContextBlocks: string[] = [];
//     if (trimmedPdfText) backgroundContextBlocks.push(`النص المستخرج من ملف المحاضرة (PDF):\n${trimmedPdfText}`);
//     if (trimmedListContent) backgroundContextBlocks.push(`سياق مرجعي للمادة/الاختبار (استعن بالجزء المرتبط بسؤال الطالب فقط ولا تتطرق لباقي الأجزاء إلا لو سأل عنها):\n${trimmedListContent}`);
//
//     const systemWithContext =
//       backgroundContextBlocks.length > 0
//         ? `${activeSystemPrompt}\n\n====================\n${backgroundContextBlocks.join('\n\n---\n\n')}\n====================`
//         : activeSystemPrompt;
//
//     const nativeParts: any[] = [];
//     if (pdfInlineData) nativeParts.push({ inlineData: pdfInlineData });
//     nativeParts.push({ text: prompt });
//
//     let safeNativeContents: any[] = [];
//     if (history && history.length > 0) {
//       const merged: any[] = [];
//       for (const h of history) {
//         if (!h.parts || h.parts.length === 0) continue;
//         if (merged.length > 0 && merged[merged.length - 1].role === h.role) {
//           merged[merged.length - 1].parts[0].text += `\n${h.parts.map((p: any) => p.text).join('')}`;
//         } else {
//           merged.push({ role: h.role, parts: [{ text: h.parts.map((p: any) => p.text).join('') }] });
//         }
//       }
//       if (merged.length > 0 && merged[merged.length - 1].role === 'user') {
//         merged[merged.length - 1].parts.push(...nativeParts);
//         safeNativeContents = merged;
//       } else {
//         safeNativeContents = [...merged, { role: 'user', parts: nativeParts }];
//       }
//     } else {
//       safeNativeContents = [{ role: 'user', parts: nativeParts }];
//     }
//
//     const openAiMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
//       { role: 'system', content: systemWithContext },
//     ];
//     if (history && history.length > 0) {
//       for (const h of history) {
//         const text = (h.parts || []).map((p: any) => p.text || '').join('\n').trim();
//         if (text) openAiMessages.push({ role: h.role === 'model' ? 'assistant' : 'user', content: text });
//       }
//     }
//     openAiMessages.push({ role: 'user', content: prompt });
//
//     // 5. Resilient Failover Execution Loop
//     let lastError = '';
//     let exhaustedCount = 0;
//     const deadKeysThisReq = new Set<string>();
//     const now = Date.now();
//     const perCandidateTimeoutMs = pdfInlineData ? 45000 : 18000;
//
//     // Order active (non-cooled-down) candidates first, keeping cooled-down ones as a last-resort fallback
//     const activeCandidates = candidates.filter((c) => {
//       const kUntil = keyCooldownUntil.get(c.apiKey) || 0;
//       const mUntil = candidateCooldownUntil.get(c.name) || 0;
//       return kUntil <= now && mUntil <= now;
//     });
//     const fallbackCooledCandidates = candidates.filter((c) => !activeCandidates.includes(c));
//     const orderedCandidates = [...activeCandidates, ...fallbackCooledCandidates];
//
//     const fetchWithTimeout = async (url: string, init: RequestInit): Promise<Response> => {
//       const controller = new AbortController();
//       const tid = setTimeout(() => controller.abort(), perCandidateTimeoutMs);
//       try {
//         return await fetch(url, { ...init, signal: controller.signal });
//       } finally {
//         clearTimeout(tid);
//       }
//     };
//
//     for (const candidate of orderedCandidates) {
//       if (deadKeysThisReq.has(candidate.apiKey)) continue;
//       try {
//         if (candidate.type === 'gemini_native') {
//           const buildGeminiBody = (includeSchema: boolean) => {
//             const generationConfig: any = {
//               temperature: effectiveTemperature,
//               maxOutputTokens: typeof maxOutputTokens === 'number' ? maxOutputTokens : 8192,
//             };
//             if (jsonMode) {
//               generationConfig.responseMimeType = 'application/json';
//               if (includeSchema && responseSchema) {
//                 generationConfig.responseSchema = responseSchema;
//               }
//             }
//             return {
//               systemInstruction: { parts: [{ text: systemWithContext }] },
//               contents: safeNativeContents,
//               generationConfig,
//             };
//           };
//
//           let response = await fetchWithTimeout(candidate.url, {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(buildGeminiBody(true)),
//           });
//
//           if (response.status === 400 && jsonMode && responseSchema) {
//             response = await fetchWithTimeout(candidate.url, {
//               method: 'POST',
//               headers: { 'Content-Type': 'application/json' },
//               body: JSON.stringify(buildGeminiBody(false)),
//             });
//           }
//
//           if (response.status === 401 || response.status === 402) {
//             deadKeysThisReq.add(candidate.apiKey);
//             keyCooldownUntil.set(candidate.apiKey, Date.now() + KEY_AUTH_COOLDOWN_MS);
//             lastError = `AUTH_OR_BILLING_${response.status}`;
//             continue;
//           }
//
//           if (response.status === 429) {
//             exhaustedCount++;
//             candidateCooldownUntil.set(candidate.name, Date.now() + MODEL_RATE_COOLDOWN_MS);
//             lastError = 'RATE_LIMIT_EXCEEDED';
//             continue;
//           }
//
//           if (!response.ok) {
//             const errJson: any = await response.json().catch(() => ({}));
//             lastError = errJson?.error?.message || response.statusText;
//             continue;
//           }
//
//           const data: any = await response.json();
//           const rawText = (data?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || '').join('');
//           const text = sanitizeAiReplyText(rawText);
//           if (text) {
//             return new Response(JSON.stringify({ text }), {
//               status: 200,
//               headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
//             });
//           }
//         } else {
//           const headers: Record<string, string> = {
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${candidate.apiKey}`,
//             ...(candidate.extraHeaders || {}),
//           };
//
//           const safeMaxTokens = Math.max(512, Math.min(typeof maxOutputTokens === 'number' ? maxOutputTokens : 8192, 8192));
//           const buildOpenAiBody = (useJsonFormat: boolean) => {
//             const payload: any = {
//               model: candidate.model,
//               messages: openAiMessages,
//               temperature: effectiveTemperature,
//               max_tokens: safeMaxTokens,
//             };
//             if (useJsonFormat) {
//               payload.response_format = { type: 'json_object' };
//             }
//             return payload;
//           };
//
//           let response = await fetchWithTimeout(candidate.url, {
//             method: 'POST',
//             headers,
//             body: JSON.stringify(buildOpenAiBody(Boolean(jsonMode))),
//           });
//
//           if (response.status === 400 && jsonMode) {
//             response = await fetchWithTimeout(candidate.url, {
//               method: 'POST',
//               headers,
//               body: JSON.stringify(buildOpenAiBody(false)),
//             });
//           }
//
//           if (response.status === 401 || response.status === 402) {
//             deadKeysThisReq.add(candidate.apiKey);
//             keyCooldownUntil.set(candidate.apiKey, Date.now() + KEY_AUTH_COOLDOWN_MS);
//             lastError = `AUTH_OR_BILLING_${response.status}`;
//             continue;
//           }
//
//           if (response.status === 429) {
//             exhaustedCount++;
//             candidateCooldownUntil.set(candidate.name, Date.now() + MODEL_RATE_COOLDOWN_MS);
//             lastError = 'RATE_LIMIT_EXCEEDED';
//             continue;
//           }
//
//           if (!response.ok) {
//             const errJson: any = await response.json().catch(() => ({}));
//             lastError = errJson?.error?.message || errJson?.message || response.statusText;
//             continue;
//           }
//
//           const data: any = await response.json();
//           const text = sanitizeAiReplyText(data?.choices?.[0]?.message?.content);
//           if (text) {
//             return new Response(JSON.stringify({ text }), {
//               status: 200,
//               headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
//             });
//           }
//         }
//       } catch (callErr: any) {
//         lastError = callErr?.message || String(callErr);
//         continue;
//       }
//     }
//
//     if (exhaustedCount > 0) {
//       return new Response(
//         JSON.stringify({
//           error: 'RATE_LIMIT_EXCEEDED',
//           message: 'الضغط مرتفع لحظياً على المساعد الذكي، يرجى المحاولة مرة أخرى بعد لحظات.',
//         }),
//         { status: 429, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
//       );
//     }
//
//     return new Response(
//       JSON.stringify({
//         error: lastError || 'ALL_PROVIDERS_FAILED',
//         message: 'تعذر الحصول على رد من المساعد الذكي حالياً، يرجى المحاولة مرة أخرى.',
//       }),
//       { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
//     );
//   } catch (err: any) {
//     return new Response(JSON.stringify({ error: err?.message || 'Internal server error' }), {
//       status: 500,
//       headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
//     });
//   }
// }
//