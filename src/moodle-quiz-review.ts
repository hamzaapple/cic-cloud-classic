// /**
//  * Moodle 4.x Quiz Review Parser & Publication-Quality PDF Generator
//  * Runs inside Cloudflare Workers (pure JS via pdf-lib, zero native deps).
//  *
//  * Capabilities:
//  * - Parses mod/quiz/view.php?id=<cmid> to detect finished attempts & available Review links
//  * - Parses mod/quiz/review.php?attempt=<id>&cmid=<cmid> (handles showall=1 + multi-page fallback)
//  * - Supports multichoice (radio & checkbox), truefalse, shortanswer, numerical, match, essay, gapselect/ddwtos
//  * - Extracts student answers, official correct answers (rightanswer), marks, grades, and feedback
//  * - Generates a clean, searchable, color-coded A4 PDF with an Answer Key summary table
//  * - Embeds question images (PNG/JPEG) fetched via Moodle session cookie when present
//  * - Also generates a UTF-8 text summary (for Arabic fallback or quick preview)
//  */
//
// import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
//
// export interface MoodleReviewFetcher {
//   fetch: (url: string, init?: RequestInit) => Promise<Response>;
// }
//
// export interface ParsedQuizAttemptSummary {
//   attemptId: string;
//   cmid: string;
//   reviewUrl: string;
//   state: string;
//   submittedText: string | null;
//   marksText: string | null;
//   gradeText: string | null;
//   numericGrade: number | null;
//   isBestRow: boolean;
// }
//
// export interface ParsedQuizViewInfo {
//   openedText: string | null;
//   closedText: string | null;
//   introText: string | null;
//   attempts: ParsedQuizAttemptSummary[];
//   bestReviewAttempt: ParsedQuizAttemptSummary | null;
//   hasFinishedAttempt: boolean;
//   reviewNotPermitted: boolean;
// }
//
// export interface ParsedQuizOption {
//   label: string; // e.g. "A.", "b.", ""
//   text: string;
//   isSelected: boolean;
//   isCorrect: boolean;
//   isIncorrect: boolean;
// }
//
// export type QuestionStatus =
//   | "correct"
//   | "incorrect"
//   | "partiallycorrect"
//   | "complete"
//   | "notanswered"
//   | "unknown";
//
// export interface ParsedQuizQuestion {
//   number: string;
//   qtype: string;
//   status: QuestionStatus;
//   stateText: string | null;
//   gradeText: string | null;
//   markEarned: number | null;
//   markMax: number | null;
//   questionText: string;
//   options: ParsedQuizOption[];
//   userAnswer: string | null; // shortanswer, numerical, match pairs, essay
//   rightAnswer: string | null;
//   specificFeedback: string | null;
//   generalFeedback: string | null;
//   imageUrls: string[];
// }
//
// export interface ParsedQuizReview {
//   attemptId: string | null;
//   cmid: string | null;
//   moodleCourseId: string | null;
//   quizTitle: string;
//   reviewUrl: string;
//   startedOn: string | null;
//   completedOn: string | null;
//   timeTaken: string | null;
//   state: string | null;
//   marks: string | null;
//   grade: string | null;
//   overallFeedback: string | null;
//   questions: ParsedQuizQuestion[];
//   hasGradedAnswers: boolean;
//   hasArabicText: boolean;
// }
//
// export interface FetchQuizReviewResult {
//   ok: boolean;
//   reason?: "not_permitted" | "session_expired" | "http_error" | "no_questions" | "invalid_url";
//   statusCode?: number;
//   review?: ParsedQuizReview;
//   message?: string;
// }
//
// // ============ HTML PARSING UTILITIES ============
//
// function decodeHtmlEntities(input: string): string {
//   return input
//     .replace(/&#(\d+);/g, (_, dec) => {
//       const code = Number(dec);
//       return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
//     })
//     .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
//       const code = parseInt(hex, 16);
//       return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
//     })
//     .replace(/&nbsp;/gi, " ")
//     .replace(/&amp;/gi, "&")
//     .replace(/&lt;/gi, "<")
//     .replace(/&gt;/gi, ">")
//     .replace(/&quot;/gi, '"')
//     .replace(/&#39;|&apos;/gi, "'")
//     .replace(/&ndash;/gi, "-")
//     .replace(/&mdash;/gi, "--")
//     .replace(/&hellip;/gi, "...")
//     .replace(/&lsquo;|&rsquo;/gi, "'")
//     .replace(/&ldquo;|&rdquo;/gi, '"')
//     .replace(/&times;/gi, "x")
//     .replace(/&divide;/gi, "/")
//     .replace(/&le;/gi, "<=")
//     .replace(/&ge;/gi, ">=")
//     .replace(/&ne;/gi, "!=")
//     .replace(/&rarr;/gi, "->")
//     .replace(/&larr;/gi, "<-");
// }
//
// function cleanHtmlText(html: string, preserveNewlines = false): string {
//   let s = html
//     .replace(/<span[^>]*class="[^"]*\b(?:accesshide|sr-only|visually-hidden)\b[^"]*"[^>]*>[\s\S]*?<\/span>/gi, "")
//     .replace(/<h[1-6][^>]*class="[^"]*\baccesshide\b[^"]*"[^>]*>[\s\S]*?<\/h[1-6]>/gi, "")
//     .replace(/<script[\s\S]*?<\/script>/gi, "")
//     .replace(/<style[\s\S]*?<\/style>/gi, "")
//     .replace(/<br\s*\/?>/gi, "\n")
//     .replace(/<\/(?:p|div|li|tr|h[1-6]|pre|blockquote)>/gi, "\n")
//     .replace(/<li\b[^>]*>/gi, "- ")
//     .replace(/<td\b[^>]*>/gi, " | ")
//     .replace(/<[^>]+>/g, " ");
//
//   s = decodeHtmlEntities(s);
//
//   if (preserveNewlines) {
//     return s
//       .split("\n")
//       .map((line) => line.replace(/[ \t\r]+/g, " ").trim())
//       .filter((line, idx, arr) => line.length > 0 || (idx > 0 && idx < arr.length - 1 && arr[idx - 1].length > 0))
//       .join("\n")
//       .replace(/\n{3,}/g, "\n\n")
//       .trim();
//   }
//   return s.replace(/\s+/g, " ").trim();
// }
//
// /**
//  * Balanced extraction of the inner HTML of the first <div> matching a CSS class token.
//  * Avoids truncation bugs when Moodle nests <div> inside qtext / answer / feedback blocks.
//  */
// function extractFirstDivByClass(html: string, classToken: string): { full: string; inner: string; attrs: string } | null {
//   const openRe = new RegExp(`<div\\b([^>]*\\bclass="[^"]*\\b${classToken}\\b[^"]*"[^>]*)>`, "i");
//   const m = openRe.exec(html);
//   if (!m) return null;
//   const startIdx = m.index;
//   const contentStart = startIdx + m[0].length;
//   const tagRe = /<\/?div\b[^>]*>/gi;
//   tagRe.lastIndex = contentStart;
//   let depth = 1;
//   let tm: RegExpExecArray | null;
//   while ((tm = tagRe.exec(html)) !== null) {
//     if (tm[0].startsWith("</")) {
//       depth--;
//       if (depth === 0) {
//         return {
//           full: html.slice(startIdx, tm.index + tm[0].length),
//           inner: html.slice(contentStart, tm.index),
//           attrs: m[1],
//         };
//       }
//     } else if (!tm[0].endsWith("/>")) {
//       depth++;
//     }
//   }
//   return {
//     full: html.slice(startIdx),
//     inner: html.slice(contentStart),
//     attrs: m[1],
//   };
// }
//
// /**
//  * Balanced extraction of ALL top-level <div> blocks whose class attribute matches a regex pattern.
//  */
// function extractAllDivsByClassPattern(
//   html: string,
//   classRegex: RegExp
// ): Array<{ full: string; inner: string; classAttr: string }> {
//   const results: Array<{ full: string; inner: string; classAttr: string }> = [];
//   const openRe = /<div\b([^>]*)>/gi;
//   let m: RegExpExecArray | null;
//   while ((m = openRe.exec(html)) !== null) {
//     const attrs = m[1];
//     const clsMatch = attrs.match(/\bclass="([^"]*)"/i);
//     if (!clsMatch || !classRegex.test(clsMatch[1])) continue;
//     const startIdx = m.index;
//     const contentStart = startIdx + m[0].length;
//     const tagRe = /<\/?div\b[^>]*>/gi;
//     tagRe.lastIndex = contentStart;
//     let depth = 1;
//     let endIdx = html.length;
//     let tm: RegExpExecArray | null;
//     while ((tm = tagRe.exec(html)) !== null) {
//       if (tm[0].startsWith("</")) {
//         depth--;
//         if (depth === 0) {
//           endIdx = tm.index;
//           openRe.lastIndex = tm.index + tm[0].length;
//           break;
//         }
//       } else if (!tm[0].endsWith("/>")) {
//         depth++;
//       }
//     }
//     results.push({
//       full: html.slice(startIdx, endIdx),
//       inner: html.slice(contentStart, endIdx),
//       classAttr: clsMatch[1],
//     });
//   }
//   return results;
// }
//
// function resolveAbsoluteUrl(href: string, baseUrl: string): string {
//   const decoded = decodeHtmlEntities(href).trim();
//   if (/^https?:\/\//i.test(decoded)) return decoded;
//   const cleanBase = baseUrl.replace(/\/+$/, "");
//   if (decoded.startsWith("/")) return `${cleanBase}${decoded}`;
//   return `${cleanBase}/${decoded}`;
// }
//
// export function parseReviewOrQuizUrl(
//   rawUrl: string,
//   baseUrl = "https://learn3.sha.edu.eg"
// ): { kind: "review"; attemptId: string; cmid: string | null; url: string } | { kind: "view"; cmid: string; url: string } | null {
//   try {
//     const trimmed = rawUrl.trim();
//     if (!trimmed) return null;
//     const u = new URL(trimmed.startsWith("http") ? trimmed : resolveAbsoluteUrl(trimmed, baseUrl));
//     if (u.pathname.includes("/mod/quiz/review.php")) {
//       const attemptId = u.searchParams.get("attempt");
//       const cmid = u.searchParams.get("cmid") || u.searchParams.get("id");
//       if (!attemptId || !/^\d+$/.test(attemptId)) return null;
//       return {
//         kind: "review",
//         attemptId,
//         cmid: cmid && /^\d+$/.test(cmid) ? cmid : null,
//         url: `${u.origin}${u.pathname}?attempt=${attemptId}${cmid ? `&cmid=${cmid}` : ""}`,
//       };
//     }
//     if (u.pathname.includes("/mod/quiz/view.php")) {
//       const cmid = u.searchParams.get("id");
//       if (!cmid || !/^\d+$/.test(cmid)) return null;
//       return {
//         kind: "view",
//         cmid,
//         url: `${u.origin}${u.pathname}?id=${cmid}`,
//       };
//     }
//     return null;
//   } catch {
//     return null;
//   }
// }
//
// // ============ QUIZ VIEW PAGE PARSER ============
//
// export function parseQuizViewPage(html: string, baseUrl: string, cmid: string): ParsedQuizViewInfo {
//   const closedMatch =
//     html.match(/(?:Closed|Closes):?\s*<\/strong>\s*([^<]+)/i) ||
//     html.match(/(?:Closed|Closes):?\s*([A-Za-z]+,?\s+\d{1,2}\s+[A-Za-z]+\s+\d{4},?\s+\d{1,2}:\d{2}\s*[AP]M)/i);
//   const closedText = closedMatch ? cleanHtmlText(closedMatch[1]) : null;
//
//   const openedMatch = html.match(/(?:Opened|Opens):?\s*<\/strong>\s*([^<]+)/i);
//   const openedText = openedMatch ? cleanHtmlText(openedMatch[1]) : null;
//
//   const introDiv = html.match(/<div[^>]*id="intro"[^>]*>([\s\S]*?)<\/div>/i);
//   const introText = introDiv ? cleanHtmlText(introDiv[1]).slice(0, 260) || null : null;
//
//   const attempts: ParsedQuizAttemptSummary[] = [];
//   const seenAttemptIds = new Set<string>();
//   let hasFinishedAttempt = false;
//   let reviewNotPermitted = false;
//
//   const tableMatch = html.match(/<table[^>]*class="[^"]*\bquizattemptsummary\b[^"]*"[^>]*>([\s\S]*?)<\/table>/i);
//   if (tableMatch) {
//     const tableHtml = tableMatch[1];
//     if (/\bnoreviewmessage\b/i.test(tableHtml) || /not permitted/i.test(tableHtml)) {
//       reviewNotPermitted = true;
//     }
//
//     // Parse header columns to identify Marks / Grade column indices if present
//     const headers: string[] = [];
//     const thRe = /<th\b[^>]*>([\s\S]*?)<\/th>/gi;
//     let thm: RegExpExecArray | null;
//     while ((thm = thRe.exec(tableHtml)) !== null) {
//       headers.push(cleanHtmlText(thm[1]).toLowerCase());
//     }
//
//     const tbodyMatch = tableHtml.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
//     const bodyHtml = tbodyMatch ? tbodyMatch[1] : tableHtml;
//     const trRe = /<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi;
//     let trm: RegExpExecArray | null;
//     while ((trm = trRe.exec(bodyHtml)) !== null) {
//       const trAttrs = trm[1];
//       const trInner = trm[2];
//       if (!/<td\b/i.test(trInner)) continue;
//
//       const isBestRow = /\bbestrow\b/i.test(trAttrs);
//       const cells: string[] = [];
//       const tdRe = /<td\b[^>]*>([\s\S]*?)<\/td>/gi;
//       let tdm: RegExpExecArray | null;
//       while ((tdm = tdRe.exec(trInner)) !== null) {
//         cells.push(tdm[1]);
//       }
//
//       const rowText = cleanHtmlText(trInner);
//       if (/\bfinished\b|منته|تم التسليم/i.test(rowText)) {
//         hasFinishedAttempt = true;
//       }
//
//       const revLinkMatch = trInner.match(/href="([^"]*mod\/quiz\/review\.php\?[^"]*)"/i);
//       if (!revLinkMatch) continue;
//
//       const reviewUrl = resolveAbsoluteUrl(revLinkMatch[1], baseUrl);
//       const parsedLink = parseReviewOrQuizUrl(reviewUrl, baseUrl);
//       const attemptId = parsedLink?.kind === "review" ? parsedLink.attemptId : "";
//       if (!attemptId || seenAttemptIds.has(attemptId)) continue;
//       seenAttemptIds.add(attemptId);
//
//       const submittedMatch = trInner.match(/<span[^>]*class="[^"]*\bstatedetails\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
//       const submittedText = submittedMatch ? cleanHtmlText(submittedMatch[1]) : null;
//
//       let marksText: string | null = null;
//       let gradeText: string | null = null;
//       for (let i = 0; i < cells.length; i++) {
//         const hdr = headers[i] || "";
//         const val = cleanHtmlText(cells[i]);
//         if (!val || val === "-") continue;
//         if (hdr.includes("mark")) marksText = val;
//         else if (hdr.includes("grade") || hdr.includes("درجة")) gradeText = val;
//       }
//
//       const numStr = (gradeText || marksText || "").match(/([\d.]+)/)?.[1];
//       const numericGrade = numStr ? Number(numStr) : null;
//
//       attempts.push({
//         attemptId,
//         cmid: parsedLink?.kind === "review" && parsedLink.cmid ? parsedLink.cmid : cmid,
//         reviewUrl: parsedLink?.kind === "review" ? parsedLink.url : reviewUrl,
//         state: /\bfinished\b/i.test(rowText) ? "Finished" : "Attempted",
//         submittedText,
//         marksText,
//         gradeText,
//         numericGrade: Number.isFinite(numericGrade) ? numericGrade : null,
//         isBestRow,
//       });
//     }
//   }
//
//   // Fallback scan anywhere on the page for review.php links
//   const fallbackRe = /href="([^"]*mod\/quiz\/review\.php\?[^"]*)"/gi;
//   let fm: RegExpExecArray | null;
//   while ((fm = fallbackRe.exec(html)) !== null) {
//     const abs = resolveAbsoluteUrl(fm[1], baseUrl);
//     const parsed = parseReviewOrQuizUrl(abs, baseUrl);
//     if (parsed?.kind === "review" && !seenAttemptIds.has(parsed.attemptId)) {
//       seenAttemptIds.add(parsed.attemptId);
//       hasFinishedAttempt = true;
//       attempts.push({
//         attemptId: parsed.attemptId,
//         cmid: parsed.cmid || cmid,
//         reviewUrl: parsed.url,
//         state: "Finished",
//         submittedText: null,
//         marksText: null,
//         gradeText: null,
//         numericGrade: null,
//         isBestRow: false,
//       });
//     }
//   }
//
//   let bestReviewAttempt: ParsedQuizAttemptSummary | null = null;
//   if (attempts.length > 0) {
//     bestReviewAttempt =
//       attempts.find((a) => a.isBestRow) ||
//       [...attempts].sort((a, b) => (b.numericGrade ?? -1) - (a.numericGrade ?? -1))[0] ||
//       attempts[attempts.length - 1];
//   }
//
//   if (attempts.length > 0) {
//     reviewNotPermitted = false;
//   }
//
//   return {
//     openedText,
//     closedText,
//     introText,
//     attempts,
//     bestReviewAttempt,
//     hasFinishedAttempt,
//     reviewNotPermitted,
//   };
// }
//
// // ============ QUIZ REVIEW HTML PARSER ============
//
// function extractQuestionImages(qHtml: string, baseUrl: string): string[] {
//   const urls: string[] = [];
//   const seen = new Set<string>();
//   const imgRe = /<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi;
//   let m: RegExpExecArray | null;
//   while ((m = imgRe.exec(qHtml)) !== null) {
//     const raw = decodeHtmlEntities(m[1]).trim();
//     if (!raw || raw.startsWith("data:")) continue;
//     // Skip Moodle UI icons (flags, checkmarks, warning icons)
//     if (/\/theme\/image\.php|\/pix\/|\/icon\b/i.test(raw)) continue;
//     if (!/pluginfile\.php|\.(?:png|jpe?g|gif|webp)(\?|$)/i.test(raw)) continue;
//     const abs = resolveAbsoluteUrl(raw, baseUrl);
//     if (!seen.has(abs)) {
//       seen.add(abs);
//       urls.push(abs);
//     }
//   }
//   return urls;
// }
//
// function parseSingleQuestionBlock(blockHtml: string, classAttr: string, fallbackIndex: number, baseUrl: string): ParsedQuizQuestion | null {
//   const classes = classAttr.toLowerCase().split(/\s+/).filter(Boolean);
//   const knownTypes = [
//     "multichoice",
//     "truefalse",
//     "shortanswer",
//     "numerical",
//     "match",
//     "essay",
//     "ddwtos",
//     "gapselect",
//     "multianswer",
//     "calculated",
//     "calculatedsimple",
//     "calculatedmulti",
//     "randomsamatch",
//     "description",
//   ];
//   const qtype = knownTypes.find((t) => classes.includes(t)) || "unknown";
//   if (qtype === "description") return null;
//
//   const qnoMatch = blockHtml.match(/<span[^>]*class="[^"]*\bqno\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
//   const number = qnoMatch ? cleanHtmlText(qnoMatch[1]) : String(fallbackIndex);
//
//   const stateDiv = extractFirstDivByClass(blockHtml, "state");
//   const stateText = stateDiv ? cleanHtmlText(stateDiv.inner) : null;
//
//   const gradeDiv = extractFirstDivByClass(blockHtml, "grade");
//   const gradeText = gradeDiv ? cleanHtmlText(gradeDiv.inner) : null;
//
//   let markEarned: number | null = null;
//   let markMax: number | null = null;
//   if (gradeText) {
//     const mm =
//       gradeText.match(/Mark\s+([\d.]+)\s+out\s+of\s+([\d.]+)/i) ||
//       gradeText.match(/([\d.]+)\s*(?:out\s+of|\/|من)\s*([\d.]+)/i);
//     if (mm && !/^marked\s+out\s+of/i.test(gradeText)) {
//       const e = Number(mm[1]);
//       const mx = Number(mm[2]);
//       if (Number.isFinite(e) && Number.isFinite(mx)) {
//         markEarned = e;
//         markMax = mx;
//       }
//     }
//   }
//
//   let status: QuestionStatus = "unknown";
//   if (classes.includes("incorrect")) status = "incorrect";
//   else if (classes.includes("partiallycorrect")) status = "partiallycorrect";
//   else if (classes.includes("correct")) status = "correct";
//   else if (markEarned !== null && markMax !== null && markMax > 0) {
//     if (markEarned >= markMax - 1e-6) status = "correct";
//     else if (markEarned <= 1e-6) status = "incorrect";
//     else status = "partiallycorrect";
//   } else if (classes.includes("notanswered") || classes.includes("gaveup")) status = "notanswered";
//   else if (classes.includes("complete") || classes.includes("answersaved")) status = "complete";
//
//   const qtextDiv = extractFirstDivByClass(blockHtml, "qtext");
//   const qtextHtml = qtextDiv ? qtextDiv.inner : "";
//   const imageUrls = extractQuestionImages(qtextHtml, baseUrl);
//   let questionText = cleanHtmlText(qtextHtml, true);
//
//   // For gapselect / multianswer where <select> or <input> is embedded inside qtext, extract selected values cleanly
//   if ((qtype === "gapselect" || qtype === "multianswer") && qtextHtml) {
//     const withSelections = qtextHtml
//       .replace(/<select\b[^>]*>([\s\S]*?)<\/select>/gi, (_, opts) => {
//         const sel = opts.match(/<option[^>]*\bselected\b[^>]*>([\s\S]*?)<\/option>/i);
//         return sel ? ` [${cleanHtmlText(sel[1])}] ` : " [___] ";
//       })
//       .replace(/<input\b[^>]*\bvalue="([^"]*)"[^>]*>/gi, (_, v) => ` [${decodeHtmlEntities(v)}] `);
//     questionText = cleanHtmlText(withSelections, true);
//   }
//
//   const ablockDiv = extractFirstDivByClass(blockHtml, "ablock");
//   const ablockHtml = ablockDiv ? ablockDiv.inner : "";
//   const options: ParsedQuizOption[] = [];
//   let userAnswer: string | null = null;
//
//   if (qtype === "multichoice" || qtype === "truefalse") {
//     const answerDiv = extractFirstDivByClass(ablockHtml, "answer") || { inner: ablockHtml };
//     const optDivs = extractAllDivsByClassPattern(answerDiv.inner, /\br[01]\b/i);
//
//     for (const od of optDivs) {
//       const inputMatch = od.inner.match(/<input\b[^>]*>/i);
//       const isSelected = Boolean(inputMatch && /\bchecked\b/i.test(inputMatch[0]));
//
//       const odCls = od.classAttr.toLowerCase();
//       const hasIncorrectFlag =
//         /\bincorrect\b/.test(odCls) ||
//         /\bfa-(?:remove|times)\b|\btext-danger\b|title="Incorrect"|alt="Incorrect"/i.test(od.inner);
//       const hasCorrectFlag =
//         (!hasIncorrectFlag && /\bcorrect\b/.test(odCls)) ||
//         /\bfa-check\b|\btext-success\b|title="Correct"|alt="Correct"/i.test(od.inner);
//
//       let label = "";
//       let optText = "";
//
//       const ansNumMatch = od.inner.match(/<span[^>]*class="[^"]*\banswernumber\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
//       if (ansNumMatch) {
//         label = cleanHtmlText(ansNumMatch[1]);
//       }
//
//       const dataLabelDiv = od.inner.match(/data-region="answer-label"[^>]*>([\s\S]*)$/i);
//       if (dataLabelDiv) {
//         const withoutNum = dataLabelDiv[1]
//           .replace(/<span[^>]*class="[^"]*\banswernumber\b[^"]*"[^>]*>[\s\S]*?<\/span>/i, "")
//           .replace(/<i\b[^>]*class="[^"]*\bfa-(?:check|remove|times)\b[^"]*"[^>]*>[\s\S]*?<\/i>/gi, "");
//         optText = cleanHtmlText(withoutNum);
//       } else {
//         const lblMatch = od.inner.match(/<label\b[^>]*>([\s\S]*?)<\/label>/i);
//         if (lblMatch) {
//           const withoutNum = lblMatch[1].replace(/<span[^>]*class="[^"]*\banswernumber\b[^"]*"[^>]*>[\s\S]*?<\/span>/i, "");
//           optText = cleanHtmlText(withoutNum);
//         } else {
//           optText = cleanHtmlText(od.inner);
//         }
//       }
//
//       if (!optText && !label) continue;
//       options.push({
//         label,
//         text: optText,
//         isSelected,
//         isCorrect: hasCorrectFlag,
//         isIncorrect: hasIncorrectFlag,
//       });
//     }
//   } else if (qtype === "shortanswer" || qtype === "numerical" || qtype.startsWith("calculated")) {
//     const valMatch = ablockHtml.match(/<input\b[^>]*\bvalue="([^"]*)"[^>]*>/i);
//     if (valMatch) {
//       const val = decodeHtmlEntities(valMatch[1]).trim();
//       if (val) userAnswer = val;
//     }
//   } else if (qtype === "match" || qtype === "randomsamatch") {
//     const pairs: string[] = [];
//     const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
//     let tm: RegExpExecArray | null;
//     while ((tm = trRe.exec(ablockHtml)) !== null) {
//       const row = tm[1];
//       const textTd = row.match(/<td[^>]*class="[^"]*\btext\b[^"]*"[^>]*>([\s\S]*?)<\/td>/i);
//       const selOpt = row.match(/<option[^>]*\bselected\b[^>]*>([\s\S]*?)<\/option>/i);
//       const left = textTd ? cleanHtmlText(textTd[1]) : "";
//       const right = selOpt ? cleanHtmlText(selOpt[1]) : "(No answer)";
//       if (left) pairs.push(`${left}  -->  ${right}`);
//     }
//     if (pairs.length > 0) userAnswer = pairs.join("\n");
//   } else if (qtype === "essay") {
//     const essayDiv = extractFirstDivByClass(ablockHtml, "qtype_essay_response");
//     if (essayDiv) {
//       userAnswer = cleanHtmlText(essayDiv.inner, true) || null;
//     } else {
//       const taMatch = ablockHtml.match(/<textarea\b[^>]*>([\s\S]*?)<\/textarea>/i);
//       if (taMatch) userAnswer = cleanHtmlText(taMatch[1], true) || null;
//     }
//   } else if (ablockHtml) {
//     const fallbackAns = cleanHtmlText(ablockHtml, true);
//     if (fallbackAns) userAnswer = fallbackAns;
//   }
//
//   // Extract official feedback / right answer
//   const rightDiv = extractFirstDivByClass(blockHtml, "rightanswer");
//   let rightAnswer: string | null = rightDiv ? cleanHtmlText(rightDiv.inner, true) : null;
//   if (rightAnswer) {
//     rightAnswer = rightAnswer
//       .replace(/^(?:The\s+correct\s+answers?\s+(?:is|are)\s*:?\s*)/i, "")
//       .replace(/^(?:الإجابة\s+الصحيحة\s+هي\s*:?\s*)/i, "")
//       .trim();
//   }
//
//   const specDiv = extractFirstDivByClass(blockHtml, "specificfeedback");
//   const specificFeedback = specDiv ? cleanHtmlText(specDiv.inner, true) || null : null;
//
//   const genDiv = extractFirstDivByClass(blockHtml, "generalfeedback");
//   const generalFeedback = genDiv ? cleanHtmlText(genDiv.inner, true) || null : null;
//
//   // Smart promotion of correct MCQ/TF option:
//   // 1) If question earned full marks / status === "correct", selected radio option IS verified correct!
//   const selectedOptions = options.filter((o) => o.isSelected);
//   if (status === "correct" && selectedOptions.length > 0 && !options.some((o) => o.isCorrect)) {
//     for (const o of selectedOptions) o.isCorrect = true;
//   }
//   // 2) If status === "incorrect" and selected option has no explicit incorrect flag, mark it incorrect.
//   if (status === "incorrect" && selectedOptions.length > 0 && !options.some((o) => o.isIncorrect)) {
//     for (const o of selectedOptions) o.isIncorrect = true;
//   }
//   // 3) If rightAnswer matches an option's text (or True/False), highlight that option as isCorrect!
//   if (rightAnswer && options.length > 0 && !options.some((o) => o.isCorrect)) {
//     const normRight = rightAnswer
//       .trim()
//       .replace(/[.。]+$/, "")
//       .trim()
//       .replace(/^['"`“”‘’]+|['"`“”‘’]+$/g, "")
//       .replace(/[.。]+$/, "")
//       .trim()
//       .toLowerCase();
//     for (const o of options) {
//       const normOpt = o.text.replace(/[.。]+$/, "").trim().toLowerCase();
//       if (normOpt && normOpt === normRight) {
//         o.isCorrect = true;
//       }
//     }
//   }
//
//   if (!questionText && options.length === 0 && !userAnswer && !rightAnswer) return null;
//
//   return {
//     number,
//     qtype,
//     status,
//     stateText,
//     gradeText,
//     markEarned,
//     markMax,
//     questionText: questionText || `Question ${number}`,
//     options,
//     userAnswer,
//     rightAnswer,
//     specificFeedback,
//     generalFeedback,
//     imageUrls,
//   };
// }
//
// export function parseQuizReviewHtml(
//   html: string,
//   reviewUrl: string,
//   baseUrl = "https://learn3.sha.edu.eg"
// ): { review: ParsedQuizReview; pageNumbers: number[] } {
//   const parsedUrl = parseReviewOrQuizUrl(reviewUrl, baseUrl);
//   const attemptId = parsedUrl?.kind === "review" ? parsedUrl.attemptId : null;
//   let cmid = parsedUrl?.kind === "review" ? parsedUrl.cmid : null;
//
//   // Detect course ID & cmid from Moodle body classes or breadcrumbs
//   let moodleCourseId: string | null = null;
//   const bodyTag = html.match(/<body\b[^>]*>/i)?.[0] || "";
//   const bodyCourse = bodyTag.match(/\bcourse-(\d+)\b/i);
//   if (bodyCourse) moodleCourseId = bodyCourse[1];
//   if (!cmid) {
//     const bodyCmid = bodyTag.match(/\bcmid-(\d+)\b/i);
//     if (bodyCmid) cmid = bodyCmid[1];
//   }
//   if (!moodleCourseId) {
//     const crumbCourse = html.match(/\/course\/view\.php\?id=(\d+)/i);
//     if (crumbCourse) moodleCourseId = crumbCourse[1];
//   }
//
//   // Extract Quiz Title
//   let quizTitle = "";
//   const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
//   if (h1Match) quizTitle = cleanHtmlText(h1Match[1]);
//   if (!quizTitle || /^attempt\s+review$/i.test(quizTitle)) {
//     const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
//     if (titleMatch) {
//       quizTitle = cleanHtmlText(titleMatch[1])
//         .replace(/:\s*Attempt\s+review.*$/i, "")
//         .replace(/\|\s*.*$/, "")
//         .trim();
//     }
//   }
//   quizTitle = quizTitle.replace(/:\s*Attempt\s+review.*$/i, "").trim() || `Quiz ${cmid || attemptId || ""}`.trim();
//
//   // Extract Review Summary Metadata table
//   let startedOn: string | null = null;
//   let completedOn: string | null = null;
//   let timeTaken: string | null = null;
//   let state: string | null = null;
//   let marks: string | null = null;
//   let grade: string | null = null;
//   let overallFeedback: string | null = null;
//
//   const summaryTable = html.match(/<table[^>]*class="[^"]*\bquizreviewsummary\b[^"]*"[^>]*>([\s\S]*?)<\/table>/i);
//   if (summaryTable) {
//     const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
//     let trm: RegExpExecArray | null;
//     while ((trm = trRe.exec(summaryTable[1])) !== null) {
//       const th = trm[1].match(/<th\b[^>]*>([\s\S]*?)<\/th>/i);
//       const td = trm[1].match(/<td\b[^>]*>([\s\S]*?)<\/td>/i);
//       if (!th || !td) continue;
//       const k = cleanHtmlText(th[1]).toLowerCase();
//       const v = cleanHtmlText(td[1]);
//       if (!v) continue;
//       if (k.includes("started")) startedOn = v;
//       else if (k.includes("completed")) completedOn = v;
//       else if (k.includes("time taken")) timeTaken = v;
//       else if (k.includes("state")) state = v;
//       else if (k.includes("mark")) marks = v;
//       else if (k.includes("grade")) grade = v;
//       else if (k.includes("feedback")) overallFeedback = v;
//     }
//   }
//
//   // Extract all <div id="question-..." class="que ..."> blocks accurately
//   const questions: ParsedQuizQuestion[] = [];
//   const qOpenRe = /<div\b([^>]*\bid="question-[^"]*"[^>]*)>/gi;
//   const starts: Array<{ index: number; classAttr: string }> = [];
//   let qm: RegExpExecArray | null;
//   while ((qm = qOpenRe.exec(html)) !== null) {
//     const cls = qm[1].match(/\bclass="([^"]*)"/i)?.[1] || "";
//     if (!/\bque\b/i.test(cls)) continue;
//     starts.push({ index: qm.index, classAttr: cls });
//   }
//
//   for (let i = 0; i < starts.length; i++) {
//     const start = starts[i].index;
//     const end = i + 1 < starts.length ? starts[i + 1].index : Math.min(html.length, start + 35000);
//     const block = html.slice(start, end);
//     const parsedQ = parseSingleQuestionBlock(block, starts[i].classAttr, i + 1, baseUrl);
//     if (parsedQ) questions.push(parsedQ);
//   }
//
//   // Detect any pagination links (page=1, page=2...) in case showall=1 wasn't honored
//   const pageSet = new Set<number>();
//   const pageRe = /review\.php\?[^"']*?(?:&amp;|&|\?)page=(\d+)/gi;
//   let pm: RegExpExecArray | null;
//   while ((pm = pageRe.exec(html)) !== null) {
//     const p = Number(pm[1]);
//     if (Number.isInteger(p) && p > 0) pageSet.add(p);
//   }
//
//   const hasGradedAnswers = Boolean(
//     marks ||
//       grade ||
//       questions.some(
//         (q) =>
//           q.status === "correct" ||
//           q.status === "incorrect" ||
//           q.status === "partiallycorrect" ||
//           Boolean(q.rightAnswer) ||
//           q.options.some((o) => o.isCorrect || o.isIncorrect)
//       )
//   );
//
//   const allTextSample = [
//     quizTitle,
//     ...questions.slice(0, 30).map((q) => `${q.questionText} ${q.rightAnswer || ""} ${q.options.map((o) => o.text).join(" ")}`),
//   ].join(" ");
//   const hasArabicText = /[\u0600-\u06FF]/.test(allTextSample);
//
//   return {
//     review: {
//       attemptId,
//       cmid,
//       moodleCourseId,
//       quizTitle,
//       reviewUrl,
//       startedOn,
//       completedOn,
//       timeTaken,
//       state,
//       marks,
//       grade,
//       overallFeedback,
//       questions,
//       hasGradedAnswers,
//       hasArabicText,
//     },
//     pageNumbers: Array.from(pageSet).sort((a, b) => a - b),
//   };
// }
//
// /**
//  * Fetch a full Moodle quiz review (using showall=1 with automatic pagination fallback).
//  */
// export async function fetchAndParseQuizReview(
//   fetcher: MoodleReviewFetcher,
//   reviewUrl: string,
//   baseUrl = "https://learn3.sha.edu.eg"
// ): Promise<FetchQuizReviewResult> {
//   const parsed = parseReviewOrQuizUrl(reviewUrl, baseUrl);
//   if (!parsed || parsed.kind !== "review") {
//     return { ok: false, reason: "invalid_url", message: "رابط ريفيو مودل غير صالح" };
//   }
//
//   const showAllUrl = `${parsed.url}&showall=1`;
//   const res = await fetcher.fetch(showAllUrl, { redirect: "follow" });
//   if (!res.ok) {
//     return { ok: false, reason: "http_error", statusCode: res.status, message: `HTTP ${res.status}` };
//   }
//
//   const finalUrl = res.url || showAllUrl;
//   const html = await res.text();
//
//   if (/login\/index\.php|auth\/oidc|login\.microsoftonline\.com/i.test(finalUrl) || (!/login\/logout\.php/i.test(html) && /id="login"/i.test(html))) {
//     return { ok: false, reason: "session_expired", message: "انتهت صلاحية جلسة مودل" };
//   }
//
//   // If Moodle redirected review.php -> view.php, review is currently "Not permitted"
//   if (finalUrl.includes("/mod/quiz/view.php") || !finalUrl.includes("/mod/quiz/review.php")) {
//     return {
//       ok: false,
//       reason: "not_permitted",
//       message: "مراجعة الكويز (Review) غير متاحة حالياً من مودل (Not permitted) — غالباً ستفتح تلقائياً فور إغلاق وقت الكويز.",
//     };
//   }
//
//   const { review, pageNumbers } = parseQuizReviewHtml(html, parsed.url, baseUrl);
//
//   // If showall=1 was ignored by Moodle and there are remaining pages (page=1..N), fetch them cleanly
//   if (pageNumbers.length > 0 && !/showall=0/i.test(html)) {
//     const seenNums = new Set(review.questions.map((q) => `${q.number}:${q.questionText.slice(0, 40)}`));
//     const maxExtraPages = Math.min(pageNumbers.length, 15);
//     for (let i = 0; i < maxExtraPages; i++) {
//       const p = pageNumbers[i];
//       try {
//         const pRes = await fetcher.fetch(`${parsed.url}&page=${p}`, { redirect: "follow" });
//         if (!pRes.ok) continue;
//         const pHtml = await pRes.text();
//         const extra = parseQuizReviewHtml(pHtml, parsed.url, baseUrl).review;
//         for (const q of extra.questions) {
//           const key = `${q.number}:${q.questionText.slice(0, 40)}`;
//           if (!seenNums.has(key)) {
//             seenNums.add(key);
//             review.questions.push(q);
//           }
//         }
//       } catch {
//         // Non-fatal: keep what we extracted
//       }
//     }
//     review.hasGradedAnswers =
//       review.hasGradedAnswers ||
//       review.questions.some(
//         (q) =>
//           q.status === "correct" ||
//           q.status === "incorrect" ||
//           q.status === "partiallycorrect" ||
//           Boolean(q.rightAnswer)
//       );
//   }
//
//   if (review.questions.length === 0) {
//     return {
//       ok: false,
//       reason: "no_questions",
//       message: "لم يتم العثور على أسئلة داخل صفحة المراجعة.",
//     };
//   }
//
//   return { ok: true, review };
// }
//
// // ============ TEXT SUMMARY BUILDER (UTF-8, ARABIC + ENGLISH SAFE) ============
//
// export function buildQuizReviewTextSummary(review: ParsedQuizReview, courseName?: string): string {
//   const lines: string[] = [];
//   lines.push(`📝 ${review.quizTitle}${courseName ? ` — ${courseName}` : ""}`);
//   const meta: string[] = [];
//   meta.push(`عدد الأسئلة: ${review.questions.length}`);
//   if (review.marks) meta.push(`Marks: ${review.marks}`);
//   if (review.grade) meta.push(`Grade: ${review.grade}`);
//   if (review.completedOn) meta.push(`Completed: ${review.completedOn}`);
//   lines.push(meta.join(" | "));
//   lines.push("────────────────────────────");
//
//   for (const q of review.questions) {
//     const badge =
//       q.status === "correct"
//         ? "✅"
//         : q.status === "incorrect"
//           ? "❌"
//           : q.status === "partiallycorrect"
//             ? "🟡"
//             : q.status === "notanswered"
//               ? "⚪"
//               : "🔹";
//     lines.push(`\n${badge} Q${q.number}${q.gradeText ? ` (${q.gradeText})` : ""}: ${q.questionText}`);
//     for (const opt of q.options) {
//       const marker = opt.isCorrect
//         ? "✔ [إجابة صحيحة] "
//         : opt.isSelected && opt.isIncorrect
//           ? "✘ [إجابة خاطئة] "
//           : opt.isSelected
//             ? "► [الإجابة المختارة] "
//             : "  ";
//       lines.push(`   ${marker}${opt.label ? opt.label + " " : ""}${opt.text}`);
//     }
//     if (q.userAnswer) {
//       lines.push(`   ► Answer: ${q.userAnswer}`);
//     }
//     if (q.rightAnswer) {
//       lines.push(`   ✅ Correct Answer: ${q.rightAnswer}`);
//     }
//     if (q.generalFeedback) {
//       lines.push(`   💡 Note: ${q.generalFeedback}`);
//     }
//   }
//
//   return lines.join("\n").trim();
// }
//
// // ============ PUBLICATION-QUALITY PDF GENERATOR (pdf-lib) ============
//
// /**
//  * Sanitize text for PDF standard WinAnsi fonts (Helvetica/HelveticaBold/Courier)
//  * so pdf-lib NEVER throws a WinAnsi encoding error on Unicode symbols.
//  */
// function toWinAnsiSafe(input: string): string {
//   const replaced = input
//     .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
//     .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
//     .replace(/[\u2013\u2014\u2212]/g, "-")
//     .replace(/\u2026/g, "...")
//     .replace(/\u2022|\u25CF|\u25AA/g, "*")
//     .replace(/\u2264/g, "<=")
//     .replace(/\u2265/g, ">=")
//     .replace(/\u2260/g, "!=")
//     .replace(/\u2248/g, "~=")
//     .replace(/\u2192|\u2794|\u27A1/g, "->")
//     .replace(/\u2190/g, "<-")
//     .replace(/\u2194/g, "<->")
//     .replace(/\u00D7/g, "x")
//     .replace(/\u00F7/g, "/")
//     .replace(/\u00B1/g, "+/-")
//     .replace(/\u00B2/g, "^2")
//     .replace(/\u00B3/g, "^3")
//     .replace(/\u221E/g, "inf")
//     .replace(/\u03C0/g, "pi")
//     .replace(/\u03A3/g, "Sum")
//     .replace(/\u03BC/g, "u")
//     .replace(/\u03C3/g, "sigma")
//     .replace(/\u2713|\u2714|\u2705/g, "[OK]")
//     .replace(/\u2717|\u2718|\u274C/g, "[X]")
//     .replace(/\u00A0|\u200B|\u200E|\u200F|\uFEFF/g, " ")
//     .replace(/\t/g, "    ");
//
//   // Keep printable ASCII + WinAnsi Latin-1 supplement (0x20..0x7E, 0xA0..0xFF, \n)
//   let out = "";
//   for (let i = 0; i < replaced.length; i++) {
//     const code = replaced.charCodeAt(i);
//     if (code === 10 || (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) {
//       out += replaced[i];
//     }
//   }
//   return out;
// }
//
// function wrapTextLines(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
//   const safe = toWinAnsiSafe(text);
//   const paragraphs = safe.split("\n");
//   const lines: string[] = [];
//
//   for (const para of paragraphs) {
//     const trimmed = para.trimEnd();
//     if (!trimmed) {
//       if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("");
//       continue;
//     }
//     const words = trimmed.split(/\s+/);
//     let current = "";
//     for (const word of words) {
//       if (!word) continue;
//       const candidate = current ? `${current} ${word}` : word;
//       if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
//         current = candidate;
//       } else {
//         if (current) lines.push(current);
//         // Handle single ultra-long token (e.g., long code/URL)
//         if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
//           let chunk = "";
//           for (const ch of word) {
//             if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
//               chunk += ch;
//             } else {
//               if (chunk) lines.push(chunk);
//               chunk = ch;
//             }
//           }
//           current = chunk;
//         } else {
//           current = word;
//         }
//       }
//     }
//     if (current) lines.push(current);
//   }
//   return lines;
// }
//
// function resolveQuickAnswerLabel(q: ParsedQuizQuestion): string {
//   const correctOpts = q.options.filter((o) => o.isCorrect);
//   if (correctOpts.length > 0) {
//     return correctOpts
//       .map((o) => (o.label ? o.label.replace(/\.$/, "").toUpperCase() : o.text.slice(0, 14)))
//       .join(", ");
//   }
//   if (q.rightAnswer) {
//     return toWinAnsiSafe(q.rightAnswer).slice(0, 18);
//   }
//   const selectedOpts = q.options.filter((o) => o.isSelected && !o.isIncorrect);
//   if (selectedOpts.length > 0) {
//     return selectedOpts
//       .map((o) => (o.label ? o.label.replace(/\.$/, "").toUpperCase() : o.text.slice(0, 14)))
//       .join(", ");
//   }
//   if (q.userAnswer) {
//     return toWinAnsiSafe(q.userAnswer.split("\n")[0]).slice(0, 16);
//   }
//   return "-";
// }
//
// export async function buildQuizReviewPdf(
//   review: ParsedQuizReview,
//   options: {
//     courseName?: string;
//     fetcher?: MoodleReviewFetcher;
//     maxImages?: number;
//   } = {}
// ): Promise<Uint8Array> {
//   const doc = await PDFDocument.create();
//   doc.setTitle(toWinAnsiSafe(`${review.quizTitle} - Model Answer`));
//   doc.setAuthor("CIC Cloud Auto-Sync");
//   doc.setSubject(toWinAnsiSafe(options.courseName || "Moodle Quiz Review"));
//
//   const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
//   const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
//
//   const PAGE_W = 595.28; // A4 portrait
//   const PAGE_H = 841.89;
//   const MARGIN_X = 40;
//   const MARGIN_TOP = 42;
//   const MARGIN_BOTTOM = 46;
//   const CONTENT_W = PAGE_W - MARGIN_X * 2;
//
//   const COLORS = {
//     primary: rgb(0.11, 0.25, 0.56),
//     primarySoft: rgb(0.93, 0.96, 1.0),
//     slate900: rgb(0.08, 0.11, 0.18),
//     slate700: rgb(0.24, 0.29, 0.38),
//     slate500: rgb(0.45, 0.5, 0.58),
//     border: rgb(0.84, 0.87, 0.92),
//     cardBg: rgb(0.985, 0.99, 1.0),
//     greenText: rgb(0.05, 0.43, 0.24),
//     greenBg: rgb(0.9, 0.98, 0.93),
//     greenBorder: rgb(0.55, 0.85, 0.68),
//     redText: rgb(0.68, 0.12, 0.16),
//     redBg: rgb(0.99, 0.92, 0.92),
//     redBorder: rgb(0.92, 0.62, 0.65),
//     blueText: rgb(0.08, 0.35, 0.68),
//     blueBg: rgb(0.92, 0.96, 1.0),
//     blueBorder: rgb(0.62, 0.8, 0.96),
//     amberText: rgb(0.62, 0.36, 0.04),
//     amberBg: rgb(1.0, 0.97, 0.89),
//     amberBorder: rgb(0.94, 0.78, 0.45),
//     white: rgb(1, 1, 1),
//   };
//
//   let page: PDFPage = doc.addPage([PAGE_W, PAGE_H]);
//   let y = PAGE_H - MARGIN_TOP;
//
//   const newPage = () => {
//     page = doc.addPage([PAGE_W, PAGE_H]);
//     y = PAGE_H - MARGIN_TOP;
//   };
//
//   const ensureSpace = (neededHeight: number) => {
//     if (y - neededHeight < MARGIN_BOTTOM) {
//       newPage();
//     }
//   };
//
//   // ---- PAGE 1 HEADER BANNER ----
//   const titleLines = wrapTextLines(review.quizTitle, fontBold, 16, CONTENT_W - 28);
//   const courseStr = options.courseName ? toWinAnsiSafe(options.courseName) : "";
//   const metaParts: string[] = [`Questions: ${review.questions.length}`];
//   if (review.marks) metaParts.push(`Marks: ${toWinAnsiSafe(review.marks)}`);
//   if (review.grade) metaParts.push(`Grade: ${toWinAnsiSafe(review.grade)}`);
//   if (review.completedOn) metaParts.push(`Date: ${toWinAnsiSafe(review.completedOn)}`);
//   const metaLines = wrapTextLines(metaParts.join("   |   "), fontRegular, 9, CONTENT_W - 28);
//
//   const bannerH = 26 + titleLines.length * 20 + (courseStr ? 16 : 0) + metaLines.length * 13 + 14;
//   page.drawRectangle({
//     x: MARGIN_X,
//     y: y - bannerH,
//     width: CONTENT_W,
//     height: bannerH,
//     color: COLORS.primary,
//   });
//
//   let by = y - 20;
//   page.drawText("CIC CLOUD  |  MOODLE QUIZ REVIEW & MODEL ANSWER", {
//     x: MARGIN_X + 14,
//     y: by,
//     size: 8.5,
//     font: fontBold,
//     color: rgb(0.75, 0.86, 1),
//   });
//   by -= 20;
//
//   for (const tl of titleLines) {
//     page.drawText(tl, {
//       x: MARGIN_X + 14,
//       y: by,
//       size: 16,
//       font: fontBold,
//       color: COLORS.white,
//     });
//     by -= 20;
//   }
//
//   if (courseStr) {
//     page.drawText(courseStr.slice(0, 95), {
//       x: MARGIN_X + 14,
//       y: by + 2,
//       size: 10,
//       font: fontRegular,
//       color: rgb(0.86, 0.92, 1),
//     });
//     by -= 16;
//   }
//
//   for (const ml of metaLines) {
//     page.drawText(ml, {
//       x: MARGIN_X + 14,
//       y: by,
//       size: 9,
//       font: fontRegular,
//       color: rgb(0.92, 0.96, 1),
//     });
//     by -= 13;
//   }
//
//   y -= bannerH + 10;
//
//   // Legend Strip
//   const legendText = review.hasGradedAnswers
//     ? "Legend:  [CORRECT] = Verified Correct Answer   |   [X] = Incorrect Selection   |   Green Box = Official Moodle Answer"
//     : "Legend:  [SELECTED] = Submitted Attempt Answer (Moodle review without public marks)";
//   page.drawRectangle({
//     x: MARGIN_X,
//     y: y - 22,
//     width: CONTENT_W,
//     height: 22,
//     color: COLORS.primarySoft,
//     borderColor: COLORS.border,
//     borderWidth: 0.6,
//   });
//   page.drawText(legendText, {
//     x: MARGIN_X + 10,
//     y: y - 14.5,
//     size: 8.2,
//     font: fontBold,
//     color: COLORS.primary,
//   });
//   y -= 34;
//
//   // Optional embedded image cache (capped so Worker memory & subrequests remain tiny)
//   let embeddedImages = 0;
//   const maxImages = options.maxImages ?? 12;
//
//   // ---- RENDER EACH QUESTION ----
//   for (let qi = 0; qi < review.questions.length; qi++) {
//     const q = review.questions[qi];
//     const qFontSize = 10.5;
//     const optFontSize = 9.6;
//
//     const qLines = wrapTextLines(q.questionText, fontBold, qFontSize, CONTENT_W - 24);
//
//     // Ensure at least header + question prompt fits together on current page
//     const headerPlusPromptH = 26 + Math.min(qLines.length, 6) * 14.5 + 24;
//     ensureSpace(headerPlusPromptH);
//
//     // Question Header Bar
//     const badgeInfo = (() => {
//       switch (q.status) {
//         case "correct":
//           return { label: "CORRECT", text: COLORS.greenText, bg: COLORS.greenBg, border: COLORS.greenBorder };
//         case "incorrect":
//           return { label: "INCORRECT", text: COLORS.redText, bg: COLORS.redBg, border: COLORS.redBorder };
//         case "partiallycorrect":
//           return { label: "PARTIAL", text: COLORS.amberText, bg: COLORS.amberBg, border: COLORS.amberBorder };
//         case "notanswered":
//           return { label: "UNANSWERED", text: COLORS.amberText, bg: COLORS.amberBg, border: COLORS.amberBorder };
//         case "complete":
//           return { label: "ANSWERED", text: COLORS.blueText, bg: COLORS.blueBg, border: COLORS.blueBorder };
//         default:
//           return { label: "QUESTION", text: COLORS.slate700, bg: COLORS.cardBg, border: COLORS.border };
//       }
//     })();
//
//     const barH = 22;
//     page.drawRectangle({
//       x: MARGIN_X,
//       y: y - barH,
//       width: CONTENT_W,
//       height: barH,
//       color: COLORS.cardBg,
//       borderColor: COLORS.border,
//       borderWidth: 0.7,
//     });
//
//     const qTitleLabel = `Question ${toWinAnsiSafe(q.number)}`;
//     page.drawText(qTitleLabel, {
//       x: MARGIN_X + 10,
//       y: y - 14.5,
//       size: 10,
//       font: fontBold,
//       color: COLORS.primary,
//     });
//
//     // Status pill
//     const pillW = fontBold.widthOfTextAtSize(badgeInfo.label, 7.5) + 12;
//     const pillX = MARGIN_X + 10 + fontBold.widthOfTextAtSize(qTitleLabel, 10) + 10;
//     page.drawRectangle({
//       x: pillX,
//       y: y - 17,
//       width: pillW,
//       height: 12.5,
//       color: badgeInfo.bg,
//       borderColor: badgeInfo.border,
//       borderWidth: 0.6,
//     });
//     page.drawText(badgeInfo.label, {
//       x: pillX + 6,
//       y: y - 13.5,
//       size: 7.5,
//       font: fontBold,
//       color: badgeInfo.text,
//     });
//
//     if (q.gradeText) {
//       const safeGrade = toWinAnsiSafe(q.gradeText);
//       const gw = fontRegular.widthOfTextAtSize(safeGrade, 8.2);
//       page.drawText(safeGrade, {
//         x: MARGIN_X + CONTENT_W - gw - 10,
//         y: y - 14,
//         size: 8.2,
//         font: fontRegular,
//         color: COLORS.slate500,
//       });
//     }
//
//     y -= barH + 10;
//
//     // Question Prompt Lines
//     for (const line of qLines) {
//       if (line === "") {
//         y -= 6;
//         continue;
//       }
//       ensureSpace(15);
//       page.drawText(line, {
//         x: MARGIN_X + 10,
//         y: y - 10,
//         size: qFontSize,
//         font: fontBold,
//         color: COLORS.slate900,
//       });
//       y -= 14.5;
//     }
//     y -= 4;
//
//     // Optional Embedded Question Images (PNG / JPEG)
//     if (options.fetcher && q.imageUrls.length > 0 && embeddedImages < maxImages) {
//       for (const imgUrl of q.imageUrls) {
//         if (embeddedImages >= maxImages) break;
//         try {
//           const iRes = await options.fetcher.fetch(imgUrl, { redirect: "follow" });
//           if (!iRes.ok) continue;
//           const ct = (iRes.headers.get("content-type") || "").toLowerCase();
//           const bytes = new Uint8Array(await iRes.arrayBuffer());
//           if (bytes.byteLength === 0 || bytes.byteLength > 2.5 * 1024 * 1024) continue;
//           let embedded: any = null;
//           if (ct.includes("png") || (bytes[0] === 0x89 && bytes[1] === 0x50)) {
//             embedded = await doc.embedPng(bytes);
//           } else if (ct.includes("jpeg") || ct.includes("jpg") || (bytes[0] === 0xff && bytes[1] === 0xd8)) {
//             embedded = await doc.embedJpg(bytes);
//           }
//           if (embedded) {
//             const maxW = CONTENT_W - 24;
//             const maxH = 210;
//             const scale = Math.min(maxW / embedded.width, maxH / embedded.height, 1);
//             const drawW = embedded.width * scale;
//             const drawH = embedded.height * scale;
//             ensureSpace(drawH + 12);
//             page.drawImage(embedded, {
//               x: MARGIN_X + 12,
//               y: y - drawH,
//               width: drawW,
//               height: drawH,
//             });
//             y -= drawH + 10;
//             embeddedImages++;
//           }
//         } catch {
//           // Skip unreadable image gracefully
//         }
//       }
//     }
//
//     // Answer Options (MCQ / True-False)
//     for (const opt of q.options) {
//       const prefix = opt.isCorrect
//         ? "[CORRECT] "
//         : opt.isSelected && opt.isIncorrect
//           ? "[X] "
//           : opt.isSelected
//             ? "[SELECTED] "
//             : "  ";
//       const labelPart = opt.label ? `${opt.label} ` : "";
//       const fullOpt = `${prefix}${labelPart}${opt.text}`;
//       const isHighlighted = opt.isCorrect || opt.isSelected;
//       const optFont = isHighlighted ? fontBold : fontRegular;
//       const optLines = wrapTextLines(fullOpt, optFont, optFontSize, CONTENT_W - 36);
//       const boxH = optLines.length * 13.5 + 8;
//
//       ensureSpace(boxH + 4);
//
//       if (opt.isCorrect) {
//         page.drawRectangle({
//           x: MARGIN_X + 10,
//           y: y - boxH,
//           width: CONTENT_W - 20,
//           height: boxH,
//           color: COLORS.greenBg,
//           borderColor: COLORS.greenBorder,
//           borderWidth: 0.8,
//         });
//       } else if (opt.isSelected && opt.isIncorrect) {
//         page.drawRectangle({
//           x: MARGIN_X + 10,
//           y: y - boxH,
//           width: CONTENT_W - 20,
//           height: boxH,
//           color: COLORS.redBg,
//           borderColor: COLORS.redBorder,
//           borderWidth: 0.8,
//         });
//       } else if (opt.isSelected) {
//         page.drawRectangle({
//           x: MARGIN_X + 10,
//           y: y - boxH,
//           width: CONTENT_W - 20,
//           height: boxH,
//           color: COLORS.blueBg,
//           borderColor: COLORS.blueBorder,
//           borderWidth: 0.7,
//         });
//       }
//
//       const txtColor = opt.isCorrect
//         ? COLORS.greenText
//         : opt.isSelected && opt.isIncorrect
//           ? COLORS.redText
//           : opt.isSelected
//             ? COLORS.blueText
//             : COLORS.slate700;
//
//       let oy = y - 12.5;
//       for (const ol of optLines) {
//         page.drawText(ol, {
//           x: MARGIN_X + 18,
//           y: oy,
//           size: optFontSize,
//           font: optFont,
//           color: txtColor,
//         });
//         oy -= 13.5;
//       }
//       y -= boxH + 3.5;
//     }
//
//     // Non-MCQ User Answer (Short Answer / Numerical / Matching / Essay)
//     if (q.userAnswer) {
//       const uaLines = wrapTextLines(`Submitted Answer: ${q.userAnswer}`, fontRegular, 9.5, CONTENT_W - 36);
//       const uaH = uaLines.length * 13.5 + 10;
//       ensureSpace(uaH + 4);
//       const uaBg = q.status === "correct" ? COLORS.greenBg : q.status === "incorrect" ? COLORS.redBg : COLORS.blueBg;
//       const uaBorder =
//         q.status === "correct" ? COLORS.greenBorder : q.status === "incorrect" ? COLORS.redBorder : COLORS.blueBorder;
//       const uaColor =
//         q.status === "correct" ? COLORS.greenText : q.status === "incorrect" ? COLORS.redText : COLORS.blueText;
//       page.drawRectangle({
//         x: MARGIN_X + 10,
//         y: y - uaH,
//         width: CONTENT_W - 20,
//         height: uaH,
//         color: uaBg,
//         borderColor: uaBorder,
//         borderWidth: 0.7,
//       });
//       let uy = y - 13;
//       for (const ul of uaLines) {
//         page.drawText(ul, { x: MARGIN_X + 18, y: uy, size: 9.5, font: fontBold, color: uaColor });
//         uy -= 13.5;
//       }
//       y -= uaH + 4;
//     }
//
//     // Official Moodle Right Answer Callout Box
//     if (q.rightAnswer) {
//       const raLines = wrapTextLines(`Correct Answer: ${q.rightAnswer}`, fontBold, 9.6, CONTENT_W - 36);
//       const raH = raLines.length * 13.5 + 10;
//       ensureSpace(raH + 4);
//       page.drawRectangle({
//         x: MARGIN_X + 10,
//         y: y - raH,
//         width: CONTENT_W - 20,
//         height: raH,
//         color: COLORS.greenBg,
//         borderColor: COLORS.greenBorder,
//         borderWidth: 1,
//       });
//       let ry = y - 13;
//       for (const rl of raLines) {
//         page.drawText(rl, { x: MARGIN_X + 18, y: ry, size: 9.6, font: fontBold, color: COLORS.greenText });
//         ry -= 13.5;
//       }
//       y -= raH + 4;
//     }
//
//     // Optional Explanation / General Feedback
//     if (q.generalFeedback) {
//       const gfLines = wrapTextLines(`Explanation: ${q.generalFeedback}`, fontRegular, 8.8, CONTENT_W - 36);
//       const gfH = gfLines.length * 12.5 + 8;
//       ensureSpace(gfH + 4);
//       page.drawRectangle({
//         x: MARGIN_X + 10,
//         y: y - gfH,
//         width: CONTENT_W - 20,
//         height: gfH,
//         color: COLORS.cardBg,
//         borderColor: COLORS.border,
//         borderWidth: 0.5,
//       });
//       let gy = y - 12;
//       for (const gl of gfLines) {
//         page.drawText(gl, { x: MARGIN_X + 18, y: gy, size: 8.8, font: fontRegular, color: COLORS.slate500 });
//         gy -= 12.5;
//       }
//       y -= gfH + 4;
//     }
//
//     y -= 10; // Gap between questions
//   }
//
//   // ---- QUICK ANSWER KEY SUMMARY TABLE ----
//   if (review.questions.length >= 3) {
//     ensureSpace(80);
//     y -= 6;
//     page.drawRectangle({
//       x: MARGIN_X,
//       y: y - 24,
//       width: CONTENT_W,
//       height: 24,
//       color: COLORS.primary,
//     });
//     page.drawText(
//       review.hasGradedAnswers ? "QUICK ANSWER KEY SUMMARY" : "QUICK SUBMITTED ANSWERS SUMMARY",
//       {
//         x: MARGIN_X + 12,
//         y: y - 16,
//         size: 10.5,
//         font: fontBold,
//         color: COLORS.white,
//       }
//     );
//     y -= 32;
//
//     const cols = 4;
//     const colW = CONTENT_W / cols;
//     const rowH = 17;
//     for (let i = 0; i < review.questions.length; i += cols) {
//       ensureSpace(rowH + 4);
//       const isAlt = Math.floor(i / cols) % 2 === 1;
//       if (isAlt) {
//         page.drawRectangle({
//           x: MARGIN_X,
//           y: y - rowH,
//           width: CONTENT_W,
//           height: rowH,
//           color: COLORS.cardBg,
//         });
//       }
//       for (let c = 0; c < cols; c++) {
//         const q = review.questions[i + c];
//         if (!q) break;
//         const ans = resolveQuickAnswerLabel(q);
//         const cellX = MARGIN_X + c * colW + 6;
//         const label = `Q${toWinAnsiSafe(q.number)}: `;
//         const lw = fontBold.widthOfTextAtSize(label, 8.8);
//         page.drawText(label, {
//           x: cellX,
//           y: y - 12,
//           size: 8.8,
//           font: fontBold,
//           color: COLORS.slate700,
//         });
//         page.drawText(ans.slice(0, 18), {
//           x: cellX + lw,
//           y: y - 12,
//           size: 8.8,
//           font: fontBold,
//           color:
//             q.status === "correct" || Boolean(q.rightAnswer)
//               ? COLORS.greenText
//               : q.status === "incorrect"
//                 ? COLORS.redText
//                 : COLORS.blueText,
//         });
//       }
//       y -= rowH;
//     }
//   }
//
//   // ---- PAGE FOOTERS ----
//   const pages = doc.getPages();
//   const totalPages = pages.length;
//   const footerTitle = toWinAnsiSafe(review.quizTitle).slice(0, 65);
//   for (let idx = 0; idx < totalPages; idx++) {
//     const p = pages[idx];
//     p.drawLine({
//       start: { x: MARGIN_X, y: 30 },
//       end: { x: PAGE_W - MARGIN_X, y: 30 },
//       thickness: 0.5,
//       color: COLORS.border,
//     });
//     p.drawText(`CIC Cloud  |  ${footerTitle}`, {
//       x: MARGIN_X,
//       y: 18,
//       size: 8,
//       font: fontRegular,
//       color: COLORS.slate500,
//     });
//     const pgLabel = `Page ${idx + 1} of ${totalPages}`;
//     const pgW = fontRegular.widthOfTextAtSize(pgLabel, 8);
//     p.drawText(pgLabel, {
//       x: PAGE_W - MARGIN_X - pgW,
//       y: 18,
//       size: 8,
//       font: fontRegular,
//       color: COLORS.slate500,
//     });
//   }
//
//   return doc.save();
// }
//