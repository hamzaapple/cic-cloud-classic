// import React from "react";
//
// const CONTROL_KEYWORDS = new Set([
//   "if",
//   "else",
//   "switch",
//   "case",
//   "default",
//   "break",
//   "continue",
//   "for",
//   "foreach",
//   "while",
//   "do",
//   "return",
//   "try",
//   "catch",
//   "finally",
//   "throw",
//   "using",
//   "namespace",
//   "new",
//   "in",
//   "sizeof",
//   "typeof",
//   "async",
//   "await",
//   "yield",
// ]);
//
// const TYPE_AND_MOD_KEYWORDS = new Set([
//   "void",
//   "int",
//   "long",
//   "short",
//   "unsigned",
//   "signed",
//   "float",
//   "double",
//   "decimal",
//   "char",
//   "string",
//   "bool",
//   "_Bool",
//   "const",
//   "static",
//   "readonly",
//   "var",
//   "object",
//   "class",
//   "struct",
//   "interface",
//   "enum",
//   "public",
//   "private",
//   "protected",
//   "internal",
//   "virtual",
//   "override",
//   "abstract",
//   "sealed",
//   "partial",
//   "ref",
//   "out",
//   "params",
//   "this",
//   "base",
//   "get",
//   "set",
//   "true",
//   "false",
//   "null",
//   "NULL",
// ]);
//
// const TOKEN_RE =
//   /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|^[ \t]*#[ \t]*(?:include|define|ifdef|ifndef|endif|pragma)\b[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b0[xX][0-9a-fA-F]+\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[fFlLuUmM]?\b|\b[A-Za-z_]\w*\b(?=\s*\()|\b[A-Za-z_]\w*\b)/gm;
//
// function renderStringLiteral(lit: string, keyPrefix: string): React.ReactNode {
//   // Highlight C printf format specifiers (%d, %.2f, %s) & escape sequences (\n, \t) inside string literals
//   const parts = lit.split(/(%(?:[-+ #0]*\d*(?:\.\d+)?(?:hh|h|ll|l|z|L)?[diuoxXfFeEgGcsp]|%)|\\[ntr\\"'\a0])/g);
//   if (parts.length === 1) {
//     return (
//       <span key={keyPrefix} className="text-amber-300">
//         {lit}
//       </span>
//     );
//   }
//   return (
//     <span key={keyPrefix} className="text-amber-300">
//       {parts.map((part, i) =>
//         i % 2 === 1 ? (
//           <span key={i} className="text-cyan-300 font-semibold">
//             {part}
//           </span>
//         ) : (
//           part
//         )
//       )}
//     </span>
//   );
// }
//
// function highlightLine(line: string, lineIdx: number): React.ReactNode[] {
//   if (!line) return [" "];
//   const nodes: React.ReactNode[] = [];
//   let lastIndex = 0;
//   TOKEN_RE.lastIndex = 0;
//   let match: RegExpExecArray | null;
//
//   while ((match = TOKEN_RE.exec(line)) !== null) {
//     const start = match.index;
//     const tok = match[0];
//     if (start > lastIndex) {
//       nodes.push(line.slice(lastIndex, start));
//     }
//
//     const k = `${lineIdx}-${start}`;
//     if (tok.startsWith("//") || tok.startsWith("/*")) {
//       nodes.push(
//         <span key={k} className="text-slate-400 italic">
//           {tok}
//         </span>
//       );
//     } else if (/^[ \t]*#/.test(tok)) {
//       nodes.push(
//         <span key={k} className="text-fuchsia-400">
//           {tok}
//         </span>
//       );
//     } else if (tok.startsWith('"') || tok.startsWith("'")) {
//       nodes.push(renderStringLiteral(tok, k));
//     } else if (/^\d/.test(tok)) {
//       nodes.push(
//         <span key={k} className="text-violet-300">
//           {tok}
//         </span>
//       );
//     } else if (CONTROL_KEYWORDS.has(tok)) {
//       nodes.push(
//         <span key={k} className="text-pink-400 font-semibold">
//           {tok}
//         </span>
//       );
//     } else if (TYPE_AND_MOD_KEYWORDS.has(tok)) {
//       nodes.push(
//         <span key={k} className="text-sky-400 font-semibold">
//           {tok}
//         </span>
//       );
//     } else if (line[start + tok.length] === "(" || /^\s*\(/.test(line.slice(start + tok.length))) {
//       nodes.push(
//         <span key={k} className="text-yellow-200">
//           {tok}
//         </span>
//       );
//     } else {
//       nodes.push(tok);
//     }
//
//     lastIndex = start + tok.length;
//   }
//
//   if (lastIndex < line.length) {
//     nodes.push(line.slice(lastIndex));
//   }
//   return nodes;
// }
//
// const ASM_INSTRUCTIONS = new Set([
//   "mov",
//   "xchg",
//   "lea",
//   "add",
//   "sub",
//   "inc",
//   "dec",
//   "mul",
//   "imul",
//   "div",
//   "idiv",
//   "and",
//   "or",
//   "xor",
//   "not",
//   "neg",
//   "shl",
//   "shr",
//   "sal",
//   "sar",
//   "rol",
//   "ror",
//   "rcl",
//   "rcr",
//   "cmp",
//   "test",
//   "jmp",
//   "je",
//   "jne",
//   "jz",
//   "jnz",
//   "ja",
//   "jae",
//   "jb",
//   "jbe",
//   "jg",
//   "jge",
//   "jl",
//   "jle",
//   "jc",
//   "jnc",
//   "jo",
//   "jno",
//   "js",
//   "jns",
//   "jp",
//   "jnp",
//   "loop",
//   "loope",
//   "loopne",
//   "loopz",
//   "loopnz",
//   "int",
//   "push",
//   "pop",
//   "call",
//   "ret",
//   "nop",
//   "hlt",
// ]);
//
// const ASM_REGISTERS = new Set([
//   "ax",
//   "ah",
//   "al",
//   "bx",
//   "bh",
//   "bl",
//   "cx",
//   "ch",
//   "cl",
//   "dx",
//   "dh",
//   "dl",
//   "si",
//   "di",
//   "bp",
//   "sp",
//   "ip",
//   "cs",
//   "ds",
//   "ss",
//   "es",
//   "flags",
// ]);
//
// const ASM_DIRECTIVES = new Set([
//   "small",
//   "medium",
//   "compact",
//   "large",
//   "tiny",
//   "db",
//   "dw",
//   "dd",
//   "dq",
//   "dup",
//   "equ",
//   "end",
//   "endp",
//   "proc",
//   "offset",
//   "byte",
//   "word",
//   "ptr",
//   "org",
//   "segment",
//   "ends",
//   "assume",
// ]);
//
// const ASM_TOKEN_RE =
//   /(;[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|(?:\.[A-Za-z_]\w*|@[A-Za-z_]\w*)|^[ \t]*[A-Za-z_]\w*:|\b[0-9][0-9a-fA-F]*[hHbBdDoO]\b|\b0[xX][0-9a-fA-F]+\b|\b\d+\b|\b[A-Za-z_]\w*\b)/gm;
//
// function highlightAsmLine(line: string, lineIdx: number): React.ReactNode[] {
//   if (!line) return [" "];
//   const nodes: React.ReactNode[] = [];
//   let lastIndex = 0;
//   ASM_TOKEN_RE.lastIndex = 0;
//   let match: RegExpExecArray | null;
//
//   while ((match = ASM_TOKEN_RE.exec(line)) !== null) {
//     const start = match.index;
//     const tok = match[0];
//     if (start > lastIndex) {
//       nodes.push(line.slice(lastIndex, start));
//     }
//
//     const k = `asm-${lineIdx}-${start}`;
//     const lower = tok.toLowerCase();
//
//     if (tok.startsWith(";")) {
//       nodes.push(
//         <span key={k} className="text-slate-400 italic">
//           {tok}
//         </span>
//       );
//     } else if (tok.startsWith('"') || tok.startsWith("'")) {
//       nodes.push(
//         <span key={k} className="text-amber-300">
//           {tok}
//         </span>
//       );
//     } else if (tok.startsWith(".") || tok.startsWith("@")) {
//       nodes.push(
//         <span key={k} className="text-fuchsia-400 font-semibold">
//           {tok}
//         </span>
//       );
//     } else if (tok.endsWith(":")) {
//       nodes.push(
//         <span key={k} className="text-yellow-200 font-semibold">
//           {tok}
//         </span>
//       );
//     } else if (/^\d/.test(tok)) {
//       nodes.push(
//         <span key={k} className="text-violet-300">
//           {tok}
//         </span>
//       );
//     } else if (ASM_INSTRUCTIONS.has(lower)) {
//       nodes.push(
//         <span key={k} className="text-pink-400 font-semibold">
//           {tok}
//         </span>
//       );
//     } else if (ASM_REGISTERS.has(lower)) {
//       nodes.push(
//         <span key={k} className="text-sky-400 font-semibold">
//           {tok}
//         </span>
//       );
//     } else if (ASM_DIRECTIVES.has(lower)) {
//       nodes.push(
//         <span key={k} className="text-fuchsia-300 font-semibold">
//           {tok}
//         </span>
//       );
//     } else {
//       nodes.push(tok);
//     }
//
//     lastIndex = start + tok.length;
//   }
//
//   if (lastIndex < line.length) {
//     nodes.push(line.slice(lastIndex));
//   }
//   return nodes;
// }
//
// function isLikelyAssembly(code: string): boolean {
//   return /(?:^\s*\.(?:model|data|code|stack)\b|\bint\s+21h\b|\b(?:mov|xchg|lea|shl|shr|rol|ror|cmp|jne|jmp)\s+(?:ax|bx|cx|dx|al|ah|bl|bh|cl|ch|dl|dh|si|di|ds)\b)/im.test(
//     code
//   );
// }
//
// interface HighlightedCodeBlockProps {
//   code: string;
//   language?: "csharp" | "c" | "assembly";
//   showLineNumbers?: boolean;
//   /** Optional 1-based line numbers currently highlighted (e.g. from hovered/selected step) */
//   highlightedLines?: Set<number>;
//   /** Optional map of 1-based line number -> step number badge (1, 2, 3...) shown in the gutter */
//   stepBadges?: Map<number, number>;
//   /** Optional callback when a student clicks a code line to inspect its step explanation */
//   onLineClick?: (lineNumber: number) => void;
//   className?: string;
// }
//
// /**
//  * Lightweight, zero-dependency syntax-highlighted code viewer for C, C#, and 8086 Assembly.
//  * Uses a clean VS Code / GitHub Dark palette with non-selectable line numbers,
//  * optional interactive step badges, and live line highlighting.
//  */
// export function HighlightedCodeBlock({
//   code,
//   language,
//   showLineNumbers = true,
//   highlightedLines,
//   stepBadges,
//   onLineClick,
//   className = "",
// }: HighlightedCodeBlockProps) {
//   const lines = code.replace(/\r\n/g, "\n").split("\n");
//   // Trim trailing empty line if present
//   if (lines.length > 1 && lines[lines.length - 1] === "") {
//     lines.pop();
//   }
//   const showGutter = showLineNumbers && lines.length >= 2;
//   const hasAnyStepBadges = Boolean(stepBadges && stepBadges.size > 0);
//   const useAsm = language === "assembly" || (!language && isLikelyAssembly(code));
//
//   return (
//     <pre
//       dir="ltr"
//       className={`rounded-xl bg-[#0d1117] text-[#e6edf3] py-3 px-2.5 sm:px-3.5 text-xs sm:text-[13px] font-mono overflow-x-auto leading-relaxed ${className}`}
//     >
//       <code className="block">
//         {lines.map((line, i) => {
//           const lineNum = i + 1;
//           const isHighlighted = Boolean(highlightedLines && highlightedLines.has(lineNum));
//           const stepNum = stepBadges?.get(lineNum);
//           return (
//             <div
//               key={i}
//               onClick={onLineClick ? () => onLineClick(lineNum) : undefined}
//               className={`flex items-center rounded-md px-1 -mx-1 transition-colors duration-150 ${
//                 onLineClick ? "cursor-pointer hover:bg-white/[0.04]" : ""
//               } ${
//                 isHighlighted
//                   ? "bg-emerald-500/20 ring-1 ring-inset ring-emerald-400/50"
//                   : ""
//               }`}
//             >
//               {hasAnyStepBadges && (
//                 <span
//                   aria-hidden="true"
//                   className="select-none w-5 me-1 shrink-0 flex items-center justify-center"
//                 >
//                   {stepNum !== undefined ? (
//                     <span
//                       className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold leading-none ${
//                         isHighlighted
//                           ? "bg-blue-600 text-white ring-2 ring-emerald-300/60"
//                           : "bg-emerald-500/25 text-sky-300 border border-emerald-500/40"
//                       }`}
//                     >
//                       {stepNum}
//                     </span>
//                   ) : null}
//                 </span>
//               )}
//               {showGutter && (
//                 <span
//                   aria-hidden="true"
//                   className={`select-none w-7 pe-3 text-right shrink-0 text-[11px] leading-relaxed ${
//                     isHighlighted ? "text-sky-300 font-bold" : "text-slate-600"
//                   }`}
//                 >
//                   {lineNum}
//                 </span>
//               )}
//               <span className="flex-1 whitespace-pre">
//                 {useAsm ? highlightAsmLine(line, i) : highlightLine(line, i)}
//               </span>
//             </div>
//           );
//         })}
//       </code>
//     </pre>
//   );
// }
//