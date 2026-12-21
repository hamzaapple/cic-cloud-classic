// /**
//  * Lightweight, safe browser-side C Educational Playground Runner
//  * Powers "جرّب بنفسك (Try it Yourself)" inside "تعلّم لغة C مع CIC!" (CS 101).
//  *
//  * Supports Year 1 Intro to Computer Science (Sections 5 - 11) C constructs:
//  * - #include <stdio.h>, <stdlib.h>, <stdbool.h>, <math.h>, <string.h>, <ctype.h>, #define constants
//  * - printf() with %d, %i, %u, %ld, %lld, %zu, %lu, %f, %.Nf, %lf, %e, %g, %c, %s, %x, %o, %%, width/padding flags
//  * - Escape sequences (\n, \t, \\, \", \', \a)
//  * - scanf() with &var, multiple specifiers, " %c", %s, %d, %f, %lf + fgets()
//  * - Data types: int, long, short, unsigned, float, double, char, char str[], bool, const
//  * - sizeof(type / variable)
//  * - C-style type casts: (float), (double), (int), (char)
//  * - Operators: arithmetic (+ - * / %), unary (++ --), assignment (+= -= *= /= %=),
//  *   comparison (== != > < >= <= returning 1/0), logical (&& || !), ternary (? :), comma (,)
//  * - Control flow: if / else if / else, switch / case / default / break (with fall-through)
//  * - Loops: for, while, do...while, nested loops, break, continue (with infinite-loop protection)
//  * - Helper functions & math/string utilities
//  */
//
// export interface CRunResult {
//   ok: boolean;
//   output: string;
//   error?: string;
//   durationMs: number;
// }
//
// const MAX_LOOP_ITERATIONS = 50000;
//
// function stripCommentsPreservingStrings(code: string): string {
//   let out = "";
//   let i = 0;
//   let inStr: '"' | "'" | null = null;
//
//   while (i < code.length) {
//     const ch = code[i];
//     const next = code[i + 1];
//
//     if (inStr) {
//       out += ch;
//       if (ch === "\\" && i + 1 < code.length) {
//         out += next;
//         i += 2;
//         continue;
//       }
//       if (ch === inStr) inStr = null;
//       i++;
//       continue;
//     }
//
//     if (ch === "/" && next === "/") {
//       while (i < code.length && code[i] !== "\n") i++;
//       continue;
//     }
//     if (ch === "/" && next === "*") {
//       i += 2;
//       while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) i++;
//       i += 2;
//       continue;
//     }
//
//     if (ch === '"' || ch === "'") {
//       inStr = ch;
//     }
//     out += ch;
//     i++;
//   }
//   return out;
// }
//
// /** Unescape a C string literal body if needed (already handled by JS string literals). */
// function formatCPrintf(fmt: string, args: unknown[]): string {
//   let argIdx = 0;
//   let out = "";
//   let i = 0;
//
//   while (i < fmt.length) {
//     if (fmt[i] !== "%") {
//       out += fmt[i++];
//       continue;
//     }
//     if (fmt[i + 1] === "%") {
//       out += "%";
//       i += 2;
//       continue;
//     }
//
//     // Parse full C format specifier: %[flags][width][.precision][length]specifier
//     const sub = fmt.slice(i);
//     const m = sub.match(/^%([-+ #0]*)(\d+)?(?:\.(\d+))?(hh|h|ll|l|z|L)?([diuoxXfFeEgGcsp])/);
//     if (!m) {
//       out += fmt[i++];
//       continue;
//     }
//
//     const [full, flags, widthStr, precStr, _len, spec] = m;
//     i += full.length;
//     const rawVal = argIdx < args.length ? args[argIdx++] : 0;
//
//     let formatted = "";
//     const toNum = (v: unknown): number => {
//       if (typeof v === "boolean") return v ? 1 : 0;
//       if (typeof v === "string" && v.length === 1 && Number.isNaN(Number(v))) return v.charCodeAt(0);
//       const n = Number(v);
//       return Number.isNaN(n) ? 0 : n;
//     };
//
//     if (spec === "d" || spec === "i") {
//       const n = Math.trunc(toNum(rawVal));
//       formatted = (flags.includes("+") && n >= 0 ? "+" : "") + String(n);
//     } else if (spec === "u") {
//       const n = Math.trunc(toNum(rawVal));
//       formatted = String(n < 0 ? n >>> 0 : n);
//     } else if (spec === "x" || spec === "X") {
//       const n = Math.trunc(toNum(rawVal)) >>> 0;
//       formatted = spec === "X" ? n.toString(16).toUpperCase() : n.toString(16);
//     } else if (spec === "o") {
//       const n = Math.trunc(toNum(rawVal)) >>> 0;
//       formatted = n.toString(8);
//     } else if (spec === "f" || spec === "F") {
//       const prec = precStr !== undefined ? parseInt(precStr, 10) : 6;
//       const n = toNum(rawVal);
//       formatted = (flags.includes("+") && n >= 0 ? "+" : "") + n.toFixed(prec);
//     } else if (spec === "e" || spec === "E") {
//       const prec = precStr !== undefined ? parseInt(precStr, 10) : 6;
//       const s = toNum(rawVal).toExponential(prec);
//       formatted = spec === "E" ? s.toUpperCase() : s;
//     } else if (spec === "g" || spec === "G") {
//       const prec = precStr !== undefined ? Math.max(1, parseInt(precStr, 10)) : 6;
//       const s = Number(toNum(rawVal).toPrecision(prec)).toString();
//       formatted = spec === "G" ? s.toUpperCase() : s;
//     } else if (spec === "c") {
//       if (typeof rawVal === "number") {
//         formatted = String.fromCharCode(rawVal);
//       } else {
//         formatted = String(rawVal ?? "").charAt(0);
//       }
//     } else if (spec === "s") {
//       formatted = String(rawVal ?? "");
//       if (precStr !== undefined) {
//         formatted = formatted.slice(0, parseInt(precStr, 10));
//       }
//     } else if (spec === "p") {
//       formatted = `0x${(Math.abs(Math.trunc(toNum(rawVal))) || 0x7fffe010).toString(16)}`;
//     }
//
//     if (widthStr) {
//       const width = parseInt(widthStr, 10);
//       if (formatted.length < width) {
//         const padChar = flags.includes("0") && !flags.includes("-") ? "0" : " ";
//         if (flags.includes("-")) {
//           formatted = formatted.padEnd(width, " ");
//         } else {
//           formatted = formatted.padStart(width, padChar);
//         }
//       }
//     }
//
//     out += formatted;
//   }
//
//   // Strip terminal bell (\x07 / \a) cleanly
//   return out.replace(/\x07/g, "");
// }
//
// function splitTopLevelArgs(argStr: string): string[] {
//   const parts: string[] = [];
//   let cur = "";
//   let depth = 0;
//   let inStr: '"' | "'" | null = null;
//
//   for (let i = 0; i < argStr.length; i++) {
//     const ch = argStr[i];
//     if (inStr) {
//       cur += ch;
//       if (ch === "\\" && i + 1 < argStr.length) {
//         cur += argStr[++i];
//         continue;
//       }
//       if (ch === inStr) inStr = null;
//       continue;
//     }
//     if (ch === '"' || ch === "'") {
//       inStr = ch;
//       cur += ch;
//       continue;
//     }
//     if (ch === "(" || ch === "[" || ch === "{") depth++;
//     else if (ch === ")" || ch === "]" || ch === "}") depth--;
//     else if (ch === "," && depth === 0) {
//       parts.push(cur.trim());
//       cur = "";
//       continue;
//     }
//     cur += ch;
//   }
//   if (cur.trim()) parts.push(cur.trim());
//   return parts;
// }
//
// /** Find the closing parenthesis matching the '(' at openIdx (respecting strings). */
// function findMatchingParen(code: string, openIdx: number): number {
//   let depth = 0;
//   let inStr: '"' | "'" | null = null;
//   for (let i = openIdx; i < code.length; i++) {
//     const ch = code[i];
//     if (inStr) {
//       if (ch === "\\" && i + 1 < code.length) {
//         i++;
//         continue;
//       }
//       if (ch === inStr) inStr = null;
//       continue;
//     }
//     if (ch === '"' || ch === "'") {
//       inStr = ch;
//       continue;
//     }
//     if (ch === "(") depth++;
//     else if (ch === ")") {
//       depth--;
//       if (depth === 0) return i;
//     }
//   }
//   return -1;
// }
//
// function findMatchingBrace(code: string, openIdx: number): number {
//   let depth = 0;
//   let inStr: '"' | "'" | null = null;
//   for (let i = openIdx; i < code.length; i++) {
//     const ch = code[i];
//     if (inStr) {
//       if (ch === "\\" && i + 1 < code.length) {
//         i++;
//         continue;
//       }
//       if (ch === inStr) inStr = null;
//       continue;
//     }
//     if (ch === '"' || ch === "'") {
//       inStr = ch;
//       continue;
//     }
//     if (ch === "{") depth++;
//     else if (ch === "}") {
//       depth--;
//       if (depth === 0) return i;
//     }
//   }
//   return -1;
// }
//
// function getCTypeSize(typeStr: string): number {
//   const t = typeStr.replace(/\b(const|unsigned|signed)\b/g, "").replace(/\s+/g, " ").trim();
//   if (t === "char" || t === "bool" || t === "_Bool") return 1;
//   if (t === "short" || t === "short int") return 2;
//   if (t === "int" || t === "float") return 4;
//   if (t === "double" || t === "long" || t === "long int" || t === "long long" || t === "long long int") return 8;
//   if (t === "long double") return 16;
//   return 4;
// }
//
// /** Replace segments outside string/char literals with a transform function. */
// function transformOutsideStrings(code: string, fn: (segment: string) => string): string {
//   let out = "";
//   let buf = "";
//   let i = 0;
//   let inStr: '"' | "'" | null = null;
//
//   while (i < code.length) {
//     const ch = code[i];
//     if (inStr) {
//       out += ch;
//       if (ch === "\\" && i + 1 < code.length) {
//         out += code[++i];
//       } else if (ch === inStr) {
//         inStr = null;
//       }
//       i++;
//       continue;
//     }
//     if (ch === '"' || ch === "'") {
//       if (buf) {
//         out += fn(buf);
//         buf = "";
//       }
//       inStr = ch;
//       out += ch;
//       i++;
//       continue;
//     }
//     buf += ch;
//     i++;
//   }
//   if (buf) out += fn(buf);
//   return out;
// }
//
// /** Transpile a C source program (Year 1 CS 101 scope) into safe executable JavaScript. */
// function transpileCToJs(rawSource: string): string {
//   let code = stripCommentsPreservingStrings(rawSource.replace(/\r\n/g, "\n").replace(/\r/g, "\n"));
//
//   // Collect #define constants before stripping preprocessor lines
//   const defines: Array<{ name: string; val: string }> = [];
//   code = code.replace(/^[ \t]*#[ \t]*define[ \t]+([A-Za-z_]\w*)[ \t]+(.+)$/gm, (_m, name, val) => {
//     defines.push({ name, val: val.trim() });
//     return "";
//   });
//
//   // Strip #include and other preprocessor directives
//   code = code.replace(/^[ \t]*#[^\n]*$/gm, "");
//
//   // Substitute #define macros
//   if (defines.length > 0) {
//     code = transformOutsideStrings(code, (seg) => {
//       let s = seg;
//       for (const d of defines) {
//         s = s.replace(new RegExp(`\\b${d.name}\\b`, "g"), `(${d.val})`);
//       }
//       return s;
//     });
//   }
//
//   // Track declared variable types for sizeof(var), sizeof(arr[0]), string mutation, and integer-division hints
//   const varSizes: Record<string, number> = {};
//   const varElemSizes: Record<string, number> = {};
//   const intVars = new Set<string>();
//   const strVars = new Set<string>();
//
//   // 1. Rewrite scanf(...) calls into assignments using __scanf_read(...)
//   // Handles: scanf("%d %f", &a, &b); scanf("%s", name); scanf(" %c", &ch);
//   let scanIdx = 0;
//   while (true) {
//     const m = code.slice(scanIdx).match(/\bscanf\s*\(/);
//     if (!m || m.index === undefined) break;
//     const callStart = scanIdx + m.index;
//     const openParen = code.indexOf("(", callStart);
//     const closeParen = findMatchingParen(code, openParen);
//     if (closeParen < 0) break;
//
//     const argsStr = code.slice(openParen + 1, closeParen);
//     const args = splitTopLevelArgs(argsStr);
//     if (args.length >= 2) {
//       const fmtExpr = args[0];
//       const targets = args.slice(1).map((t) => t.replace(/^&\s*/, "").trim());
//       const stmts = targets.map((target, idx) => `${target} = __scanf_slot(${fmtExpr}, ${idx})`).join(", ");
//       const replacement = `(${stmts}, ${targets.length})`;
//       code = code.slice(0, callStart) + replacement + code.slice(closeParen + 1);
//       scanIdx = callStart + replacement.length;
//     } else {
//       scanIdx = closeParen + 1;
//     }
//   }
//
//   // Rewrite fgets(buf, sizeof(buf), stdin) -> (buf = __fgets_line())
//   code = code.replace(/\bfgets\s*\(\s*([A-Za-z_]\w*)\s*,[^)]+\)/g, "($1 = __fgets_line())");
//
//   // 2. Convert C function definitions (e.g. int main() { ... } or int add(int a, int b) { ... })
//   const C_TYPE_PATTERN = "(?:(?:const|static|unsigned|signed|long|short)\\s+)*(?:void|int|float|double|char|bool|_Bool|long|short)(?:\\s*\\*)?";
//   const fnDefRe = new RegExp(`(^|[\\n;{}])([ \\t]*)(${C_TYPE_PATTERN})\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*\\{`, "g");
//   code = code.replace(fnDefRe, (_m, lead, indent, _retType, fnName, params) => {
//     const cleanParams = params.trim() === "" || params.trim() === "void"
//       ? ""
//       : params
//           .split(",")
//           .map((p: string) => {
//             const cleaned = p.trim().replace(/\[\s*\d*\s*\]/g, "");
//             const parts = cleaned.split(/\s+/);
//             return parts[parts.length - 1].replace(/^\*+/, "");
//           })
//           .filter(Boolean)
//           .join(", ");
//     return `${lead}${indent}function ${fnName}(${cleanParams}) {`;
//   });
//
//   // Remove forward function prototypes (e.g., "int myFunc(int x);")
//   const fnProtoRe = new RegExp(`^[ \\t]*(${C_TYPE_PATTERN})\\s+[A-Za-z_]\\w*\\s*\\([^;{}]*\\)\\s*;`, "gm");
//   code = code.replace(fnProtoRe, "");
//
//   // 3. Protect strings while transforming casts, sizeof, and C variable declarations
//   const strTokens: string[] = [];
//   let tokenized = code.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (lit) => {
//     const id = `__CSTR_${strTokens.length}__`;
//     strTokens.push(lit);
//     return id;
//   });
//
//   // Transform sizeof(type) before declarations disappear
//   tokenized = tokenized.replace(
//     /\bsizeof\s*\(\s*((?:(?:unsigned|signed|long|short|const)\s+)*(?:int|float|double|char|bool|_Bool|long|short))\s*\)/g,
//     (_m, t) => String(getCTypeSize(t))
//   );
//
//   // Transform C-style type casts: (float)x, (double)(a+b), (int)x
//   tokenized = tokenized.replace(/\(\s*(?:float|double)\s*\)\s*(\([^)]+\)|[A-Za-z_]\w*|\d+(?:\.\d+)?)/g, "Number($1)");
//   tokenized = tokenized.replace(/\(\s*(?:int|long|short|unsigned\s+int)\s*\)\s*(\([^)]+\)|[A-Za-z_]\w*|\d+(?:\.\d+)?)/g, "Math.trunc(Number($1))");
//   tokenized = tokenized.replace(/\(\s*char\s*\)\s*(\([^)]+\)|[A-Za-z_]\w*|\d+)/g, "__toChar($1)");
//
//   // Strip C numeric float/long suffixes like 3.14f, 100L, 5.0F, 12UL
//   tokenized = tokenized.replace(/\b(\d+\.\d+)[fFlL]\b/g, "$1");
//   tokenized = tokenized.replace(/\b(\d+)[uUlL]+\b/g, "$1");
//
//   // Transform C variable declarations using a balanced scanner so initializers with (...) or {...} work cleanly
//   const declHeadRe =
//     /(^|[\n;{}(])([ \t]*)((?:const\s+)?(?:(?:unsigned|signed|long|short)\s+)*(?:int|float|double|char|bool|_Bool|long|short))\s+/g;
//   {
//     let outDecl = "";
//     let cursor = 0;
//     while (cursor < tokenized.length) {
//       declHeadRe.lastIndex = cursor;
//       const m = declHeadRe.exec(tokenized);
//       if (!m) {
//         outDecl += tokenized.slice(cursor);
//         break;
//       }
//       const matchStart = m.index;
//       const lead = m[1];
//       const indent = m[2];
//       const rawType = m[3];
//       const declBodyStart = matchStart + m[0].length;
//
//       // Scan forward to matching top-level ';' (tracking (), {}, [])
//       let pDepth = 0;
//       let bDepth = 0;
//       let kDepth = 0;
//       let seenEq = false;
//       let semiIdx = -1;
//       let aborted = false;
//
//       for (let i = declBodyStart; i < tokenized.length; i++) {
//         const ch = tokenized[i];
//         if (ch === "(") pDepth++;
//         else if (ch === ")") {
//           if (pDepth === 0) {
//             aborted = true;
//             break;
//           }
//           pDepth--;
//         } else if (ch === "{") {
//           if (bDepth === 0 && !seenEq) {
//             aborted = true;
//             break;
//           }
//           bDepth++;
//         } else if (ch === "}") {
//           if (bDepth === 0) {
//             aborted = true;
//             break;
//           }
//           bDepth--;
//         } else if (ch === "[") kDepth++;
//         else if (ch === "]") kDepth = Math.max(0, kDepth - 1);
//         else if (ch === "=" && pDepth === 0 && bDepth === 0 && kDepth === 0) {
//           seenEq = true;
//         } else if (ch === ";" && pDepth === 0 && bDepth === 0 && kDepth === 0) {
//           semiIdx = i;
//           break;
//         }
//       }
//
//       if (aborted || semiIdx < 0) {
//         outDecl += tokenized.slice(cursor, declBodyStart);
//         cursor = declBodyStart;
//         continue;
//       }
//
//       const declList = tokenized.slice(declBodyStart, semiIdx);
//       const isConst = /\bconst\b/.test(rawType);
//       const isChar = /\bchar\b/.test(rawType);
//       const isIntLike = /\b(int|long|short|bool|_Bool)\b/.test(rawType) && !/\b(float|double)\b/.test(rawType);
//       const baseSize = getCTypeSize(rawType);
//
//       const declarators = splitTopLevelArgs(declList);
//       const jsParts: string[] = [];
//       let validDecl = declarators.length > 0;
//
//       for (const d of declarators) {
//         const arrMatch = d.match(/^([A-Za-z_]\w*)\s*\[\s*(\d*)\s*\](?:\s*=\s*([\s\S]+))?$/);
//         if (arrMatch) {
//           const [, varName, sizeStr, initVal] = arrMatch;
//           const arrLen = sizeStr ? parseInt(sizeStr, 10) : 0;
//           varElemSizes[varName] = baseSize;
//           if (isChar) {
//             strVars.add(varName);
//             if (initVal) {
//               if (initVal.trim().startsWith("{")) {
//                 const chars = initVal
//                   .trim()
//                   .slice(1, -1)
//                   .split(",")
//                   .map((c) => c.trim())
//                   .filter((c) => c !== "'\\0'" && c !== "0" && c !== "");
//                 jsParts.push(`${varName} = [${chars.join(",")}].join("")`);
//               } else {
//                 jsParts.push(`${varName} = ${initVal.trim()}`);
//               }
//               if (arrLen > 0) {
//                 varSizes[varName] = arrLen;
//               } else {
//                 const mLit = initVal.trim().match(/^__CSTR_(\d+)__$/);
//                 if (mLit) {
//                   const rawLit = strTokens[Number(mLit[1])] || '""';
//                   varSizes[varName] = Math.max(1, rawLit.length - 2 + 1);
//                 } else {
//                   varSizes[varName] = 16;
//                 }
//               }
//             } else {
//               varSizes[varName] = arrLen || 50;
//               jsParts.push(`${varName} = ""`);
//             }
//           } else {
//             if (initVal && initVal.trim().startsWith("{")) {
//               const elems = initVal.trim().slice(1, -1);
//               const count = elems.trim() ? splitTopLevelArgs(elems).length : arrLen;
//               varSizes[varName] = (arrLen || count) * baseSize;
//               jsParts.push(`${varName} = [${elems}]`);
//             } else {
//               varSizes[varName] = (arrLen || 1) * baseSize;
//               jsParts.push(`${varName} = new Array(${arrLen || 0}).fill(0)`);
//             }
//           }
//           continue;
//         }
//
//         // Scalar variable: x = expr  OR  x
//         const eqIdx = d.indexOf("=");
//         if (eqIdx >= 0) {
//           const varName = d.slice(0, eqIdx).replace(/^\*+/, "").trim();
//           if (!/^[A-Za-z_]\w*$/.test(varName)) {
//             validDecl = false;
//             break;
//           }
//           let initVal = d.slice(eqIdx + 1).trim();
//           varSizes[varName] = baseSize;
//           if (isIntLike) {
//             intVars.add(varName);
//             if (/\//.test(initVal) && !/Number\(|\.\d/.test(initVal)) {
//               initVal = `Math.trunc(${initVal})`;
//             }
//           }
//           jsParts.push(`${varName} = ${initVal}`);
//         } else {
//           const varName = d.replace(/^\*+/, "").trim();
//           if (!/^[A-Za-z_]\w*$/.test(varName)) {
//             validDecl = false;
//             break;
//           }
//           varSizes[varName] = baseSize;
//           if (isIntLike) intVars.add(varName);
//           jsParts.push(`${varName} = ${isChar ? '""' : "0"}`);
//         }
//       }
//
//       if (!validDecl) {
//         outDecl += tokenized.slice(cursor, declBodyStart);
//         cursor = declBodyStart;
//         continue;
//       }
//
//       const kw = isConst ? "const" : "let";
//       outDecl += tokenized.slice(cursor, matchStart) + `${lead}${indent}${kw} ${jsParts.join(", ")};`;
//       cursor = semiIdx + 1;
//     }
//     tokenized = outDecl;
//   }
//
//   // Transform sizeof(arr[idx]) and sizeof(varName) using tracked sizes
//   tokenized = tokenized.replace(/\bsizeof\s*\(\s*([A-Za-z_]\w*)\s*\[[^\]]+\]\s*\)/g, (_m, v) => {
//     if (v in varElemSizes) return String(varElemSizes[v]);
//     return "4";
//   });
//   tokenized = tokenized.replace(/\bsizeof\s*\(\s*([A-Za-z_]\w*)\s*\)/g, (_m, v) => {
//     if (v in varSizes) return String(varSizes[v]);
//     return `__sizeof(${v})`;
//   });
//
//   // Support C mutable char[] character assignment: greetings[0] = 'J';
//   if (strVars.size > 0) {
//     const strVarGroup = Array.from(strVars).join("|");
//     tokenized = tokenized.replace(
//       new RegExp(`\\b(${strVarGroup})\\s*\\[([^\\]]+)\\]\\s*=(?!=)\\s*([^;\\n,)]+)`, "g"),
//       "$1 = __setCharAt($1, $2, $3)"
//     );
//   }
//
//   // Handle integer division inside assignments to known int variables (e.g. x = a / b;)
//   if (intVars.size > 0) {
//     const intVarGroup = Array.from(intVars).join("|");
//     tokenized = tokenized.replace(
//       new RegExp(`\\b(${intVarGroup})\\s*=\\s*([^;\\n]+?)(?=;)`, "g"),
//       (full, v, rhs) => {
//         if (rhs.includes("/") && !rhs.includes("Number(") && !/\d+\.\d+/.test(rhs)) {
//           return `${v} = Math.trunc(${rhs})`;
//         }
//         return full;
//       }
//     );
//   }
//
//   // Inject infinite-loop guard into for / while / do loops
//   tokenized = tokenized.replace(/\b(for|while)\s*\(/g, (m) => m);
//   // Instrument loop bodies safely using brace walker
//   const loopRe = /\b(for|while)\s*\(/g;
//   let lPos = 0;
//   let guarded = "";
//   while (lPos < tokenized.length) {
//     loopRe.lastIndex = lPos;
//     const lm = loopRe.exec(tokenized);
//     if (!lm) {
//       guarded += tokenized.slice(lPos);
//       break;
//     }
//     // Check if this `while (` belongs to a `do { ... } while (...);`
//     const before = tokenized.slice(Math.max(0, lm.index - 20), lm.index).trimEnd();
//     if (lm[1] === "while" && before.endsWith("}")) {
//       guarded += tokenized.slice(lPos, lm.index + lm[0].length);
//       lPos = lm.index + lm[0].length;
//       continue;
//     }
//     const openP = tokenized.indexOf("(", lm.index);
//     const closeP = findMatchingParen(tokenized, openP);
//     if (closeP < 0) {
//       guarded += tokenized.slice(lPos);
//       break;
//     }
//     // Check next non-whitespace char after `)`
//     let afterP = closeP + 1;
//     while (afterP < tokenized.length && /\s/.test(tokenized[afterP])) afterP++;
//     if (tokenized[afterP] === "{") {
//       guarded += tokenized.slice(lPos, afterP + 1) + " if (++__iters > " + MAX_LOOP_ITERATIONS + ") throw new Error('INFINITE_LOOP'); ";
//       lPos = afterP + 1;
//     } else {
//       guarded += tokenized.slice(lPos, closeP + 1);
//       lPos = closeP + 1;
//     }
//   }
//   // Guard do { ... } loops too
//   guarded = guarded.replace(/\bdo\s*\{/g, `do { if (++__iters > ${MAX_LOOP_ITERATIONS}) throw new Error('INFINITE_LOOP'); `);
//
//   // Restore string & char literals
//   const finalJs = guarded.replace(/__CSTR_(\d+)__/g, (_m, idx) => {
//     const lit = strTokens[Number(idx)];
//     // Note: in C, char literals like 'A' work cleanly as 1-char JS strings for switch/printf("%c")/comparison!
//     return lit;
//   });
//
//   return finalJs;
// }
//
// /**
//  * Wraps a short C snippet into a complete runnable main() if it lacks one.
//  */
// export function ensureRunnableC(rawCode: string): string {
//   const code = rawCode.trim();
//   if (!code) return "";
//   if (/\bmain\s*\(/.test(code)) {
//     return /#include\s*<stdio\.h>/.test(code) ? code : `#include <stdio.h>\n\n${code}`;
//   }
//   const needsBool = /\b(bool|true|false)\b/.test(code);
//   const needsMath = /\b(sqrt|pow|ceil|floor|fabs)\s*\(/.test(code);
//   const needsString = /\b(strlen|strcmp|strcpy|strcat)\s*\(/.test(code);
//   const headers = [
//     "#include <stdio.h>",
//     ...(needsBool ? ["#include <stdbool.h>"] : []),
//     ...(needsMath ? ["#include <math.h>"] : []),
//     ...(needsString ? ["#include <string.h>"] : []),
//   ];
//   const indented = code
//     .split("\n")
//     .map((line) => `  ${line}`)
//     .join("\n");
//   return `${headers.join("\n")}\n\nint main() {\n${indented}\n  return 0;\n}`;
// }
//
// /**
//  * Execute a C program safely in the browser and return captured stdout.
//  */
// export function runCCode(
//   sourceCode: string,
//   options?: { stdin?: string; starterCode?: string }
// ): CRunResult {
//   const start = typeof performance !== "undefined" ? performance.now() : Date.now();
//   const elapsed = () =>
//     Math.max(1, Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - start));
//
//   const code = ensureRunnableC(sourceCode);
//   if (!code) {
//     return { ok: false, output: "", error: "اكتب كود لغة C أولاً لتشغيله.", durationMs: elapsed() };
//   }
//
//   // Basic brace balance check for friendly error reporting
//   const stripped = stripCommentsPreservingStrings(code);
//   const openBraces = (stripped.match(/\{/g) || []).length;
//   const closeBraces = (stripped.match(/\}/g) || []).length;
//   if (openBraces !== closeBraces) {
//     return {
//       ok: false,
//       output: "",
//       error: `Syntax Error: عدد أقواس { (${openBraces}) لا يساوي عدد أقواس } (${closeBraces}) — تأكد من إغلاق كل البلوكات.`,
//       durationMs: elapsed(),
//     };
//   }
//
//   try {
//     const jsBody = transpileCToJs(code);
//     const outChunks: string[] = [];
//
//     // Prepare interactive stdin token stream + line queue for scanf() & fgets()
//     const rawStdin = (options?.stdin ?? "").replace(/\r\n/g, "\n");
//     const stdinTokens = rawStdin.trim() ? rawStdin.trim().split(/\s+/) : [];
//     const stdinLines = rawStdin ? rawStdin.split("\n") : [];
//     let tokenCursor = 0;
//     let lineCursor = 0;
//
//     const printf = (fmt: unknown, ...args: unknown[]) => {
//       outChunks.push(formatCPrintf(String(fmt ?? ""), args));
//     };
//     const puts = (s: unknown) => {
//       outChunks.push(String(s ?? "") + "\n");
//     };
//     const putchar = (c: unknown) => {
//       outChunks.push(typeof c === "number" ? String.fromCharCode(c) : String(c ?? "").charAt(0));
//     };
//
//     const __scanf_slot = (fmt: string, slotIdx: number): unknown => {
//       const specs = [...String(fmt).matchAll(/%[-+ #0]*\d*(?:\.\d+)?(?:hh|h|ll|l|z|L)?([diuoxXfFeEgGcsp])/g)].map((m) => m[1]);
//       const spec = specs[slotIdx] || "s";
//       const raw = tokenCursor < stdinTokens.length ? stdinTokens[tokenCursor++] : "";
//       if (spec === "d" || spec === "i" || spec === "u") {
//         const n = parseInt(raw, 10);
//         return Number.isNaN(n) ? 0 : n;
//       }
//       if (spec === "f" || spec === "F" || spec === "e" || spec === "E" || spec === "g" || spec === "G") {
//         const n = parseFloat(raw);
//         return Number.isNaN(n) ? 0 : n;
//       }
//       if (spec === "c") {
//         return raw ? raw.charAt(0) : "";
//       }
//       return raw;
//     };
//
//     const __fgets_line = (): string => {
//       if (lineCursor < stdinLines.length) return stdinLines[lineCursor++];
//       return "";
//     };
//
//     const __toChar = (v: unknown): string =>
//       typeof v === "number" ? String.fromCharCode(v) : String(v ?? "").charAt(0);
//
//     const __setCharAt = (s: unknown, idx: number, ch: unknown): string => {
//       const str = String(s ?? "");
//       const i = Math.trunc(Number(idx));
//       if (i < 0 || i >= str.length) return str;
//       const c = typeof ch === "number" ? String.fromCharCode(ch) : String(ch ?? "").charAt(0);
//       return str.slice(0, i) + c + str.slice(i + 1);
//     };
//
//     const __sizeof = (v: unknown): number => {
//       if (typeof v === "string") return v.length + 1;
//       if (typeof v === "boolean") return 1;
//       if (Array.isArray(v)) return v.length * 4;
//       return 4;
//     };
//
//     // Standard C library math & string helpers
//     const sqrt = Math.sqrt;
//     const pow = Math.pow;
//     const ceil = Math.ceil;
//     const floor = Math.floor;
//     const fabs = Math.abs;
//     const abs = (x: number) => Math.abs(Math.trunc(x));
//     const rand = () => Math.floor(Math.random() * 32767);
//     const srand = () => {};
//     const time = () => Math.floor(Date.now() / 1000);
//     const strlen = (s: unknown) => String(s ?? "").length;
//     const strcmp = (a: unknown, b: unknown) => {
//       const sa = String(a ?? "");
//       const sb = String(b ?? "");
//       return sa === sb ? 0 : sa < sb ? -1 : 1;
//     };
//     const toupper = (c: unknown) => String(c ?? "").toUpperCase().charAt(0);
//     const tolower = (c: unknown) => String(c ?? "").toLowerCase().charAt(0);
//
//     const runnerSrc = `
//       "use strict";
//       let __iters = 0;
//       const NULL = null;
//       ${jsBody}
//       if (typeof main === "function") {
//         main();
//       }
//     `;
//
//     const fn = new Function(
//       "printf",
//       "puts",
//       "putchar",
//       "__scanf_slot",
//       "__fgets_line",
//       "__toChar",
//       "__setCharAt",
//       "__sizeof",
//       "sqrt",
//       "pow",
//       "ceil",
//       "floor",
//       "fabs",
//       "abs",
//       "rand",
//       "srand",
//       "time",
//       "strlen",
//       "strcmp",
//       "toupper",
//       "tolower",
//       runnerSrc
//     );
//
//     fn(
//       printf,
//       puts,
//       putchar,
//       __scanf_slot,
//       __fgets_line,
//       __toChar,
//       __setCharAt,
//       __sizeof,
//       sqrt,
//       pow,
//       ceil,
//       floor,
//       fabs,
//       abs,
//       rand,
//       srand,
//       time,
//       strlen,
//       strcmp,
//       toupper,
//       tolower
//     );
//
//     return {
//       ok: true,
//       output: outChunks.join(""),
//       durationMs: elapsed(),
//     };
//   } catch (err: any) {
//     const msg = String(err?.message || err || "Unknown error");
//     if (msg.includes("INFINITE_LOOP")) {
//       return {
//         ok: false,
//         output: "",
//         error: "Infinite Loop Detected! يبدو أن الحلقة التكرارية لا تتوقف (تأكد من تحديث العداد مثل i++ أو صحة الشرط).",
//         durationMs: elapsed(),
//       };
//     }
//     return {
//       ok: false,
//       output: "",
//       error: `Compile / Runtime Error: ${msg}`,
//       durationMs: elapsed(),
//     };
//   }
// }
//
// /** Provide helpful realistic default stdin values whenever a C demo calls scanf() or fgets(). */
// export function suggestDefaultCStdin(code: string): string {
//   if (!/\b(scanf|fgets)\s*\(/.test(code)) return "";
//   if (/celsius|fahrenheit/i.test(code)) return "25";
//   if (/traffic|color|R, Y, or G|case 'R'/i.test(code)) return "Y";
//   if (/case '\+'|operator/i.test(code)) return "12 + 8";
//   if (/m1.*m2.*m3.*m4|grade/i.test(code)) return "85 90 78 92";
//   if (/i <= 10.*scanf|sum.*10/i.test(code)) return "10 20 30 40 50 5 15 25 35 45";
//   if (/rows|triangle|\* /i.test(code)) return "5";
//   if (/fact|factorial/i.test(code)) return "5";
//   if (/multiplication|i <= 12/i.test(code)) return "7";
//   if (/name.*age.*city/i.test(code)) return "Ahmed 19 Cairo";
//   if (/length.*width|base.*height/i.test(code)) return "10 5";
//   if (/x.*y.*z|largest/i.test(code)) return "15 42 28";
//   if (/num1.*num2/i.test(code)) return "6 9";
//   if (/%s/.test(code) && /%d/.test(code)) return "CIC 20";
//   if (/%s/.test(code)) return "CIC_Student";
//   if (/%c/.test(code)) return "A";
//   if (/%f|%lf/.test(code)) return "10.5 4.2";
//   return "10 5";
// }
//