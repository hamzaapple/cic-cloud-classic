// /**
//  * Real Browser-Side Intel 8086 Assembly Emulator (MASM / TASM / EMU8086 syntax)
//  * Powers "جرّب بنفسك (Try it Yourself)" inside "تعلّم لغة التجميع (Assembly) مع CIC!" (CS 220).
//  *
//  * Emulates:
//  * - 16-bit & 8-bit registers: AX(AH/AL), BX(BH/BL), CX(CH/CL), DX(DH/DL), SI, DI, BP, SP, DS
//  * - Accurate CPU flags: ZF, CF, SF, OF, PF (exact unsigned vs signed 8/16-bit arithmetic!)
//  * - Byte-addressable Data Segment memory (.data): db, dw, dd, ?, N dup(...), hex/binary/decimal/strings
//  * - Direct & Indexed addressing: var, [bx], [si], [di], [bx][si], [bx+si], [var+si]
//  * - Instructions: MOV, XCHG, LEA, PUSH, POP, ADD, SUB, INC, DEC, NEG, MUL, IMUL, DIV, IDIV,
//  *   AND, OR, XOR, NOT, TEST, SHL, SAL, SHR, SAR, ROL, ROR, CMP, JMP, Jcc (unsigned & signed),
//  *   LOOP, LOOPE, LOOPNE, INT 21h (01h, 02h, 09h, 4Ch), NOP, HLT
//  */
//
// export interface AsmRunResult {
//   ok: boolean;
//   output: string;
//   error?: string;
//   durationMs: number;
//   /** Structured final CPU snapshot (handy for unit tests & UI inspection) */
//   registers?: Record<string, number>;
//   flags?: { ZF: number; CF: number; SF: number; OF: number; PF: number };
//   variables?: Record<string, number | number[]>;
// }
//
// const MAX_STEPS = 50000;
//
// interface DataVar {
//   name: string;
//   offset: number;
//   elemSize: 1 | 2 | 4;
//   count: number;
//   isString?: boolean;
// }
//
// interface ParsedInst {
//   lineNo: number;
//   op: string;
//   args: string[];
// }
//
// const REG16 = new Set(["ax", "bx", "cx", "dx", "si", "di", "bp", "sp", "ds", "es", "ss", "cs"]);
// const REG8 = new Set(["al", "ah", "bl", "bh", "cl", "ch", "dl", "dh"]);
//
// function hex(val: number, digits = 4): string {
//   const mask = digits === 2 ? 0xff : 0xffff;
//   return (val & mask).toString(16).toUpperCase().padStart(digits, "0") + "h";
// }
//
// function toSigned(val: number, bits: 8 | 16): number {
//   const mask = bits === 8 ? 0xff : 0xffff;
//   const signBit = bits === 8 ? 0x80 : 0x8000;
//   const v = val & mask;
//   return v & signBit ? v - (mask + 1) : v;
// }
//
// function parityEven(lowByte: number): number {
//   let b = lowByte & 0xff;
//   let ones = 0;
//   while (b) {
//     ones += b & 1;
//     b >>= 1;
//   }
//   return ones % 2 === 0 ? 1 : 0;
// }
//
// function parseAsmNumber(raw: string): number | null {
//   const s = raw.trim();
//   if (!s) return null;
//   if (s === "?") return 0;
//
//   // Single char literal 'A'
//   if (s.length === 3 && ((s[0] === "'" && s[2] === "'") || (s[0] === '"' && s[2] === '"'))) {
//     return s.charCodeAt(1);
//   }
//
//   let neg = false;
//   let body = s;
//   if (body.startsWith("-")) {
//     neg = true;
//     body = body.slice(1).trim();
//   } else if (body.startsWith("+")) {
//     body = body.slice(1).trim();
//   }
//
//   let val: number | null = null;
//   if (/^0x[0-9a-f]+$/i.test(body)) {
//     val = parseInt(body.slice(2), 16);
//   } else if (/^[0-9][0-9a-f]*h$/i.test(body)) {
//     val = parseInt(body.slice(0, -1), 16);
//   } else if (/^[01]+b$/i.test(body)) {
//     val = parseInt(body.slice(0, -1), 2);
//   } else if (/^[0-7]+[oq]$/i.test(body)) {
//     val = parseInt(body.slice(0, -1), 8);
//   } else if (/^\d+d?$/i.test(body)) {
//     val = parseInt(body.replace(/d$/i, ""), 10);
//   } else if (/^[0-9][0-9a-f]*$/i.test(body) && /[a-f]/i.test(body)) {
//     // Gracefully accept Section 3 bare hex like 23c5 / 24c5 / 25c5
//     val = parseInt(body, 16);
//   }
//
//   if (val === null || Number.isNaN(val)) return null;
//   return neg ? -val : val;
// }
//
// function splitOperands(str: string): string[] {
//   const out: string[] = [];
//   let cur = "";
//   let inQuote: "'" | '"' | null = null;
//   let parenDepth = 0;
//
//   for (let i = 0; i < str.length; i++) {
//     const ch = str[i];
//     if (inQuote) {
//       cur += ch;
//       if (ch === inQuote) inQuote = null;
//       continue;
//     }
//     if (ch === "'" || ch === '"') {
//       inQuote = ch;
//       cur += ch;
//       continue;
//     }
//     if (ch === "(") parenDepth++;
//     else if (ch === ")") parenDepth = Math.max(0, parenDepth - 1);
//     else if (ch === "," && parenDepth === 0) {
//       if (cur.trim()) out.push(cur.trim());
//       cur = "";
//       continue;
//     }
//     cur += ch;
//   }
//   if (cur.trim()) out.push(cur.trim());
//   return out;
// }
//
// function stripComment(line: string): string {
//   let inQuote: "'" | '"' | null = null;
//   for (let i = 0; i < line.length; i++) {
//     const ch = line[i];
//     if (inQuote) {
//       if (ch === inQuote) inQuote = null;
//       continue;
//     }
//     if (ch === "'" || ch === '"') {
//       inQuote = ch;
//       continue;
//     }
//     if (ch === ";") return line.slice(0, i);
//   }
//   return line;
// }
//
// function expandDataItems(rawExpr: string): Array<number | string> {
//   const tokens = splitOperands(rawExpr);
//   const values: Array<number | string> = [];
//
//   for (const tok of tokens) {
//     const dupMatch = tok.match(/^(\d+)\s+dup\s*\(([\s\S]+)\)$/i);
//     if (dupMatch) {
//       const repeat = Math.min(256, parseInt(dupMatch[1], 10));
//       const inner = expandDataItems(dupMatch[2]);
//       for (let r = 0; r < repeat; r++) {
//         values.push(...inner);
//       }
//       continue;
//     }
//     if (
//       (tok.startsWith('"') && tok.endsWith('"') && tok.length >= 2) ||
//       (tok.startsWith("'") && tok.endsWith("'") && tok.length >= 2)
//     ) {
//       const inner = tok.slice(1, -1);
//       if (inner.length === 1) {
//         values.push(inner.charCodeAt(0));
//       } else {
//         values.push(inner);
//       }
//       continue;
//     }
//     const num = parseAsmNumber(tok);
//     values.push(num !== null ? num : 0);
//   }
//
//   return values;
// }
//
// export function ensureRunnableAsm(rawCode: string): string {
//   const code = rawCode.trim();
//   if (!code) return "";
//   if (/\.(code|model)\b/i.test(code)) return code;
//   return `.model small\n.data\n.code\nstart:\n${code}\n  mov ah, 4ch\n  int 21h\nend start`;
// }
//
// export function runAsmCode(
//   sourceCode: string,
//   options?: { stdin?: string; starterCode?: string }
// ): AsmRunResult {
//   const startTime = typeof performance !== "undefined" ? performance.now() : Date.now();
//   const elapsed = () =>
//     Math.max(1, Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - startTime));
//
//   const code = ensureRunnableAsm(sourceCode);
//   if (!code) {
//     return { ok: false, output: "", error: "اكتب كود لغة التجميع (8086 Assembly) أولاً لتشغيله.", durationMs: elapsed() };
//   }
//
//   try {
//     // 1. Parse .data and .code sections
//     const memory = new Uint8Array(4096);
//     const vars = new Map<string, DataVar>();
//     const varOrder: DataVar[] = [];
//     let dataCursor = 0;
//
//     const labels = new Map<string, number>();
//     const instructions: ParsedInst[] = [];
//     let section: "none" | "data" | "code" = "code";
//     let entryLabel: string | null = null;
//
//     const lines = code.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
//
//     for (let li = 0; li < lines.length; li++) {
//       const rawLine = stripComment(lines[li]).trim();
//       if (!rawLine) continue;
//
//       const lower = rawLine.toLowerCase();
//       if (/^\.model\b|^\.stack\b|^\.386\b|^org\b|^assume\b|^title\b/i.test(lower)) continue;
//       if (/^\.data\b/i.test(lower)) {
//         section = "data";
//         continue;
//       }
//       if (/^\.code\b/i.test(lower)) {
//         section = "code";
//         continue;
//       }
//       if (/^end\b/i.test(lower)) {
//         const mEnd = rawLine.match(/^end\s+([a-z_@.$?][\w@.$?]*)/i);
//         if (mEnd) entryLabel = mEnd[1].toLowerCase();
//         break;
//       }
//
//       if (section === "data") {
//         // Variable declaration: name db/dw/dd values...
//         const dm = rawLine.match(/^([a-z_@.$?][\w@.$?]*)\s+(db|dw|dd)\s+([\s\S]+)$/i);
//         if (dm) {
//           const origName = dm[1];
//           const key = origName.toLowerCase();
//           const typeKw = dm[2].toLowerCase();
//           const elemSize: 1 | 2 | 4 = typeKw === "db" ? 1 : typeKw === "dw" ? 2 : 4;
//           const items = expandDataItems(dm[3]);
//           const varOffset = dataCursor;
//           let count = 0;
//           let isString = false;
//
//           for (const item of items) {
//             if (typeof item === "string") {
//               isString = true;
//               for (let ci = 0; ci < item.length; ci++) {
//                 memory[dataCursor++] = item.charCodeAt(ci) & 0xff;
//                 count++;
//               }
//             } else {
//               const v = item >>> 0;
//               if (elemSize === 1) {
//                 memory[dataCursor++] = v & 0xff;
//               } else if (elemSize === 2) {
//                 memory[dataCursor++] = v & 0xff;
//                 memory[dataCursor++] = (v >>> 8) & 0xff;
//               } else {
//                 memory[dataCursor++] = v & 0xff;
//                 memory[dataCursor++] = (v >>> 8) & 0xff;
//                 memory[dataCursor++] = (v >>> 16) & 0xff;
//                 memory[dataCursor++] = (v >>> 24) & 0xff;
//               }
//               count++;
//             }
//           }
//
//           const dv: DataVar = { name: origName, offset: varOffset, elemSize, count, isString };
//           vars.set(key, dv);
//           varOrder.push(dv);
//         }
//         continue;
//       }
//
//       // .code section — handle optional leading label(s) like "loop1: mov ax, [bx][si]"
//       let rest = rawLine;
//       while (true) {
//         const lm = rest.match(/^([a-z_@.$?][\w@.$?]*)\s*:\s*([\s\S]*)$/i);
//         if (!lm) break;
//         labels.set(lm[1].toLowerCase(), instructions.length);
//         rest = lm[2].trim();
//       }
//       if (!rest) continue;
//
//       // Ignore proc / endp directives cleanly
//       if (/^[a-z_]\w*\s+(proc|endp)\b/i.test(rest)) continue;
//
//       const spIdx = rest.search(/\s/);
//       const op = (spIdx === -1 ? rest : rest.slice(0, spIdx)).toLowerCase();
//       const argStr = spIdx === -1 ? "" : rest.slice(spIdx + 1).trim();
//       const args = argStr ? splitOperands(argStr) : [];
//       instructions.push({ lineNo: li + 1, op, args });
//     }
//
//     // 2. CPU State
//     const regs: Record<string, number> = {
//       ax: 0,
//       bx: 0,
//       cx: 0,
//       dx: 0,
//       si: 0,
//       di: 0,
//       bp: 0,
//       sp: 0xfffe,
//       ds: 0x0710,
//       es: 0x0710,
//       ss: 0x0720,
//       cs: 0x0700,
//     };
//     const flags = { ZF: 0, CF: 0, SF: 0, OF: 0, PF: 0 };
//     const stack: number[] = [];
//     const consoleChunks: string[] = [];
//     const stdinStr = options?.stdin ?? "";
//     let stdinCursor = 0;
//
//     const getReg = (r: string): number => {
//       const k = r.toLowerCase();
//       if (REG16.has(k)) return regs[k] & 0xffff;
//       if (k === "al") return regs.ax & 0xff;
//       if (k === "ah") return (regs.ax >> 8) & 0xff;
//       if (k === "bl") return regs.bx & 0xff;
//       if (k === "bh") return (regs.bx >> 8) & 0xff;
//       if (k === "cl") return regs.cx & 0xff;
//       if (k === "ch") return (regs.cx >> 8) & 0xff;
//       if (k === "dl") return regs.dx & 0xff;
//       if (k === "dh") return (regs.dx >> 8) & 0xff;
//       throw new Error(`Unknown register: ${r}`);
//     };
//
//     const setReg = (r: string, val: number) => {
//       const k = r.toLowerCase();
//       if (REG16.has(k)) {
//         regs[k] = val & 0xffff;
//         return;
//       }
//       if (k === "al") regs.ax = (regs.ax & 0xff00) | (val & 0xff);
//       else if (k === "ah") regs.ax = (regs.ax & 0x00ff) | ((val & 0xff) << 8);
//       else if (k === "bl") regs.bx = (regs.bx & 0xff00) | (val & 0xff);
//       else if (k === "bh") regs.bx = (regs.bx & 0x00ff) | ((val & 0xff) << 8);
//       else if (k === "cl") regs.cx = (regs.cx & 0xff00) | (val & 0xff);
//       else if (k === "ch") regs.cx = (regs.cx & 0x00ff) | ((val & 0xff) << 8);
//       else if (k === "dl") regs.dx = (regs.dx & 0xff00) | (val & 0xff);
//       else if (k === "dh") regs.dx = (regs.dx & 0x00ff) | ((val & 0xff) << 8);
//       else throw new Error(`Unknown register: ${r}`);
//     };
//
//     const readMem = (addr: number, bits: 8 | 16): number => {
//       const a = addr & 0x0fff;
//       if (bits === 8) return memory[a] & 0xff;
//       return (memory[a] & 0xff) | ((memory[(a + 1) & 0x0fff] & 0xff) << 8);
//     };
//
//     const writeMem = (addr: number, val: number, bits: 8 | 16) => {
//       const a = addr & 0x0fff;
//       memory[a] = val & 0xff;
//       if (bits === 16) {
//         memory[(a + 1) & 0x0fff] = (val >> 8) & 0xff;
//       }
//     };
//
//     interface ResolvedOp {
//       kind: "reg" | "mem" | "imm";
//       bits: 8 | 16 | null;
//       reg?: string;
//       addr?: number;
//       imm?: number;
//     }
//
//     const evalMemExpr = (expr: string): number => {
//       // Supports [bx][si], [bx+si+2], arr[si], [arr+si]
//       const cleaned = expr.replace(/\]\s*\[/g, "+").replace(/^\[|\]$/g, "");
//       // Also handle varName[si] -> varName+si
//       const normalized = cleaned.replace(/\[/g, "+").replace(/\]/g, "");
//       const parts = normalized.split(/(?=[+-])/).map((p) => p.trim()).filter(Boolean);
//       let total = 0;
//       for (const part of parts) {
//         let sign = 1;
//         let tok = part;
//         if (tok.startsWith("+")) tok = tok.slice(1).trim();
//         else if (tok.startsWith("-")) {
//           sign = -1;
//           tok = tok.slice(1).trim();
//         }
//         const tl = tok.toLowerCase();
//         if (REG16.has(tl)) {
//           total += sign * getReg(tl);
//         } else if (vars.has(tl)) {
//           total += sign * vars.get(tl)!.offset;
//         } else {
//           const n = parseAsmNumber(tok);
//           if (n === null) throw new Error(`Invalid memory addressing term: "${tok}"`);
//           total += sign * n;
//         }
//       }
//       return total & 0xffff;
//     };
//
//     const resolveOperand = (raw: string): ResolvedOp => {
//       let s = raw.trim();
//       let forcedBits: 8 | 16 | null = null;
//
//       const ptrMatch = s.match(/^(byte|word)\s+ptr\s+([\s\S]+)$/i);
//       if (ptrMatch) {
//         forcedBits = ptrMatch[1].toLowerCase() === "byte" ? 8 : 16;
//         s = ptrMatch[2].trim();
//       }
//
//       const lower = s.toLowerCase();
//       if (lower === "@data") {
//         return { kind: "imm", bits: 16, imm: 0x0710 };
//       }
//
//       const offMatch = s.match(/^offset\s+([a-z_@.$?][\w@.$?]*)$/i);
//       if (offMatch) {
//         const dv = vars.get(offMatch[1].toLowerCase());
//         if (!dv) throw new Error(`Unknown variable in OFFSET: "${offMatch[1]}"`);
//         return { kind: "imm", bits: 16, imm: dv.offset };
//       }
//
//       if (REG16.has(lower)) return { kind: "reg", bits: 16, reg: lower };
//       if (REG8.has(lower)) return { kind: "reg", bits: 8, reg: lower };
//
//       if (s.includes("[")) {
//         return { kind: "mem", bits: forcedBits, addr: evalMemExpr(s) };
//       }
//
//       if (vars.has(lower)) {
//         const dv = vars.get(lower)!;
//         const bits: 8 | 16 = forcedBits || (dv.elemSize === 1 ? 8 : 16);
//         return { kind: "mem", bits, addr: dv.offset };
//       }
//
//       const num = parseAsmNumber(s);
//       if (num !== null) {
//         return { kind: "imm", bits: forcedBits, imm: num };
//       }
//
//       throw new Error(`Unknown operand or variable: "${raw}"`);
//     };
//
//     const readOp = (op: ResolvedOp, bits: 8 | 16): number => {
//       const mask = bits === 8 ? 0xff : 0xffff;
//       if (op.kind === "reg") return getReg(op.reg!) & mask;
//       if (op.kind === "mem") return readMem(op.addr!, bits) & mask;
//       return (op.imm ?? 0) & mask;
//     };
//
//     const writeOp = (op: ResolvedOp, val: number, bits: 8 | 16) => {
//       if (op.kind === "reg") setReg(op.reg!, val);
//       else if (op.kind === "mem") writeMem(op.addr!, val, bits);
//       else throw new Error("Cannot write into an immediate constant");
//     };
//
//     const inferBits = (a: ResolvedOp, b?: ResolvedOp): 8 | 16 => {
//       if (a.bits) return a.bits;
//       if (b?.bits) return b.bits;
//       return 16;
//     };
//
//     const setLogicFlags = (res: number, bits: 8 | 16) => {
//       const mask = bits === 8 ? 0xff : 0xffff;
//       const signBit = bits === 8 ? 0x80 : 0x8000;
//       const v = res & mask;
//       flags.CF = 0;
//       flags.OF = 0;
//       flags.ZF = v === 0 ? 1 : 0;
//       flags.SF = v & signBit ? 1 : 0;
//       flags.PF = parityEven(v);
//     };
//
//     const setAddFlags = (a: number, b: number, bits: 8 | 16): number => {
//       const mask = bits === 8 ? 0xff : 0xffff;
//       const signBit = bits === 8 ? 0x80 : 0x8000;
//       const ua = a & mask;
//       const ub = b & mask;
//       const sum = ua + ub;
//       const r = sum & mask;
//       flags.CF = sum > mask ? 1 : 0;
//       flags.ZF = r === 0 ? 1 : 0;
//       flags.SF = r & signBit ? 1 : 0;
//       flags.OF = ((~(ua ^ ub) & (ua ^ r)) & signBit) !== 0 ? 1 : 0;
//       flags.PF = parityEven(r);
//       return r;
//     };
//
//     const setSubFlags = (a: number, b: number, bits: 8 | 16): number => {
//       const mask = bits === 8 ? 0xff : 0xffff;
//       const signBit = bits === 8 ? 0x80 : 0x8000;
//       const ua = a & mask;
//       const ub = b & mask;
//       const diff = (ua - ub) & mask;
//       flags.CF = ua < ub ? 1 : 0;
//       flags.ZF = diff === 0 ? 1 : 0;
//       flags.SF = diff & signBit ? 1 : 0;
//       flags.OF = (((ua ^ ub) & (ua ^ diff)) & signBit) !== 0 ? 1 : 0;
//       flags.PF = parityEven(diff);
//       return diff;
//     };
//
//     const jumpTo = (labelName: string, lineNo: number): number => {
//       const target = labels.get(labelName.trim().toLowerCase());
//       if (target === undefined) {
//         throw new Error(`Line ${lineNo}: Unknown jump label "${labelName}"`);
//       }
//       return target;
//     };
//
//     // 3. Execute instructions
//     let ip = entryLabel && labels.has(entryLabel) ? labels.get(entryLabel)! : 0;
//     let steps = 0;
//     let dosExitPrevAx: number | null = null;
//     let dosExitPreparedAtStep = -1;
//
//     while (ip >= 0 && ip < instructions.length) {
//       if (++steps > MAX_STEPS) {
//         return {
//           ok: false,
//           output: "",
//           error: "Infinite Loop Detected! تجاوز البرنامج الحد الأقصى للتنفيذ (تأكد من قيمة CX أو شرط القفز).",
//           durationMs: elapsed(),
//         };
//       }
//
//       const inst = instructions[ip];
//       const { op, args, lineNo } = inst;
//       ip++;
//
//       if (op === "nop") continue;
//       if (op === "hlt") break;
//
//       if (op === "int") {
//         const vec = parseAsmNumber(args[0] || "");
//         if (vec === 0x21) {
//           const ah = (regs.ax >> 8) & 0xff;
//           if (ah === 0x4c) {
//             // Preserve the program's computed AX if the immediately preceding instruction was the DOS exit boilerplate (mov ah, 4ch / mov ax, 4c00h)
//             if (dosExitPrevAx !== null && steps === dosExitPreparedAtStep + 1) {
//               regs.ax = dosExitPrevAx;
//             }
//             break; // Clean DOS exit
//           } else if (ah === 0x02) {
//             consoleChunks.push(String.fromCharCode(regs.dx & 0xff));
//           } else if (ah === 0x09) {
//             let ptr = regs.dx & 0x0fff;
//             let guard = 0;
//             while (guard++ < 512 && memory[ptr] !== 0x24 /* '$' */ && memory[ptr] !== 0) {
//               consoleChunks.push(String.fromCharCode(memory[ptr]));
//               ptr = (ptr + 1) & 0x0fff;
//             }
//           } else if (ah === 0x01) {
//             const ch = stdinCursor < stdinStr.length ? stdinStr.charCodeAt(stdinCursor++) : 0x0d;
//             setReg("al", ch);
//             if (ch !== 0x0d) consoleChunks.push(String.fromCharCode(ch));
//           }
//           continue;
//         }
//         throw new Error(`Line ${lineNo}: Unsupported interrupt INT ${args[0] || ""} (use INT 21h)`);
//       }
//
//       if (op === "mov") {
//         const dst = resolveOperand(args[0]);
//         const src = resolveOperand(args[1]);
//         const bits = inferBits(dst, src);
//         const val = readOp(src, bits);
//         if (
//           (dst.kind === "reg" && dst.reg === "ah" && (val & 0xff) === 0x4c) ||
//           (dst.kind === "reg" && dst.reg === "ax" && ((val >> 8) & 0xff) === 0x4c)
//         ) {
//           dosExitPrevAx = regs.ax;
//           dosExitPreparedAtStep = steps;
//         }
//         writeOp(dst, val, bits);
//         continue;
//       }
//
//       if (op === "xchg") {
//         const a = resolveOperand(args[0]);
//         const b = resolveOperand(args[1]);
//         const bits = inferBits(a, b);
//         const va = readOp(a, bits);
//         const vb = readOp(b, bits);
//         writeOp(a, vb, bits);
//         writeOp(b, va, bits);
//         continue;
//       }
//
//       if (op === "lea") {
//         const dst = resolveOperand(args[0]);
//         const srcRaw = args[1].trim();
//         let addr: number;
//         if (srcRaw.includes("[")) {
//           addr = evalMemExpr(srcRaw);
//         } else {
//           const dv = vars.get(srcRaw.toLowerCase());
//           if (!dv) throw new Error(`Line ${lineNo}: Unknown variable in LEA: "${srcRaw}"`);
//           addr = dv.offset;
//         }
//         writeOp(dst, addr, 16);
//         continue;
//       }
//
//       if (op === "push") {
//         const src = resolveOperand(args[0]);
//         stack.push(readOp(src, 16));
//         regs.sp = (regs.sp - 2) & 0xffff;
//         continue;
//       }
//
//       if (op === "pop") {
//         const dst = resolveOperand(args[0]);
//         const val = stack.length > 0 ? stack.pop()! : 0;
//         regs.sp = (regs.sp + 2) & 0xffff;
//         writeOp(dst, val, 16);
//         continue;
//       }
//
//       if (op === "add") {
//         const dst = resolveOperand(args[0]);
//         const src = resolveOperand(args[1]);
//         const bits = inferBits(dst, src);
//         const res = setAddFlags(readOp(dst, bits), readOp(src, bits), bits);
//         writeOp(dst, res, bits);
//         continue;
//       }
//
//       if (op === "sub") {
//         const dst = resolveOperand(args[0]);
//         const src = resolveOperand(args[1]);
//         const bits = inferBits(dst, src);
//         const res = setSubFlags(readOp(dst, bits), readOp(src, bits), bits);
//         writeOp(dst, res, bits);
//         continue;
//       }
//
//       if (op === "cmp") {
//         const dst = resolveOperand(args[0]);
//         const src = resolveOperand(args[1]);
//         const bits = inferBits(dst, src);
//         setSubFlags(readOp(dst, bits), readOp(src, bits), bits);
//         continue;
//       }
//
//       if (op === "inc") {
//         const dst = resolveOperand(args[0]);
//         const bits = inferBits(dst);
//         const prevCF = flags.CF;
//         const res = setAddFlags(readOp(dst, bits), 1, bits);
//         flags.CF = prevCF; // 8086 INC preserves CF
//         writeOp(dst, res, bits);
//         continue;
//       }
//
//       if (op === "dec") {
//         const dst = resolveOperand(args[0]);
//         const bits = inferBits(dst);
//         const prevCF = flags.CF;
//         const res = setSubFlags(readOp(dst, bits), 1, bits);
//         flags.CF = prevCF; // 8086 DEC preserves CF
//         writeOp(dst, res, bits);
//         continue;
//       }
//
//       if (op === "neg") {
//         const dst = resolveOperand(args[0]);
//         const bits = inferBits(dst);
//         const res = setSubFlags(0, readOp(dst, bits), bits);
//         writeOp(dst, res, bits);
//         continue;
//       }
//
//       if (op === "mul" || op === "imul") {
//         const src = resolveOperand(args[0]);
//         if (src.kind === "imm") {
//           throw new Error(`Line ${lineNo}: MUL/IMUL operand must be a register or memory variable, not an immediate number`);
//         }
//         const bits = inferBits(src);
//         if (bits === 8) {
//           const a = op === "imul" ? toSigned(getReg("al"), 8) : getReg("al");
//           const b = op === "imul" ? toSigned(readOp(src, 8), 8) : readOp(src, 8);
//           const prod = (a * b) & 0xffff;
//           regs.ax = prod;
//           const highZero = op === "imul" ? ((prod & 0xff80) === 0 || (prod & 0xff80) === 0xff80) : ((prod >> 8) & 0xff) === 0;
//           flags.CF = highZero ? 0 : 1;
//           flags.OF = flags.CF;
//         } else {
//           const a = op === "imul" ? toSigned(regs.ax, 16) : regs.ax;
//           const b = op === "imul" ? toSigned(readOp(src, 16), 16) : readOp(src, 16);
//           const prod = a * b;
//           regs.ax = prod & 0xffff;
//           regs.dx = (prod >>> 16) & 0xffff;
//           flags.CF = regs.dx === 0 ? 0 : 1;
//           flags.OF = flags.CF;
//         }
//         continue;
//       }
//
//       if (op === "div" || op === "idiv") {
//         const src = resolveOperand(args[0]);
//         if (src.kind === "imm") {
//           throw new Error(`Line ${lineNo}: DIV/IDIV operand must be a register or memory variable, not an immediate number`);
//         }
//         const bits = inferBits(src);
//         if (bits === 8) {
//           const divisor = op === "idiv" ? toSigned(readOp(src, 8), 8) : readOp(src, 8);
//           if (divisor === 0) throw new Error(`Line ${lineNo}: Division by zero!`);
//           const dividend = op === "idiv" ? toSigned(regs.ax, 16) : regs.ax;
//           const q = Math.trunc(dividend / divisor);
//           const r = dividend - q * divisor;
//           setReg("al", q);
//           setReg("ah", r);
//         } else {
//           const divisor = op === "idiv" ? toSigned(readOp(src, 16), 16) : readOp(src, 16);
//           if (divisor === 0) throw new Error(`Line ${lineNo}: Division by zero!`);
//           const unsigned32 = ((regs.dx & 0xffff) * 65536) + (regs.ax & 0xffff);
//           const dividend = op === "idiv" && (regs.dx & 0x8000) ? unsigned32 - 4294967296 : unsigned32;
//           const q = Math.trunc(dividend / divisor);
//           const r = dividend - q * divisor;
//           regs.ax = q & 0xffff;
//           regs.dx = r & 0xffff;
//         }
//         continue;
//       }
//
//       if (op === "and" || op === "or" || op === "xor" || op === "test") {
//         const dst = resolveOperand(args[0]);
//         const src = resolveOperand(args[1]);
//         const bits = inferBits(dst, src);
//         const a = readOp(dst, bits);
//         const b = readOp(src, bits);
//         const res = op === "or" ? a | b : op === "xor" ? a ^ b : a & b;
//         setLogicFlags(res, bits);
//         if (op !== "test") writeOp(dst, res, bits);
//         continue;
//       }
//
//       if (op === "not") {
//         const dst = resolveOperand(args[0]);
//         const bits = inferBits(dst);
//         const mask = bits === 8 ? 0xff : 0xffff;
//         writeOp(dst, (~readOp(dst, bits)) & mask, bits);
//         continue;
//       }
//
//       if (op === "shl" || op === "sal" || op === "shr" || op === "sar" || op === "rol" || op === "ror") {
//         const dst = resolveOperand(args[0]);
//         const cntOp = resolveOperand(args[1]);
//         const bits = inferBits(dst);
//         const mask = bits === 8 ? 0xff : 0xffff;
//         const msb = bits === 8 ? 0x80 : 0x8000;
//         const count = readOp(cntOp, 8) & 0x1f;
//         let v = readOp(dst, bits);
//
//         for (let k = 0; k < count; k++) {
//           if (op === "shl" || op === "sal") {
//             flags.CF = v & msb ? 1 : 0;
//             v = (v << 1) & mask;
//           } else if (op === "shr") {
//             flags.CF = v & 1;
//             v = v >>> 1;
//           } else if (op === "sar") {
//             flags.CF = v & 1;
//             const sign = v & msb;
//             v = (v >>> 1) | sign;
//           } else if (op === "rol") {
//             const top = v & msb ? 1 : 0;
//             flags.CF = top;
//             v = ((v << 1) | top) & mask;
//           } else if (op === "ror") {
//             const bot = v & 1;
//             flags.CF = bot;
//             v = (v >>> 1) | (bot ? msb : 0);
//           }
//         }
//         if (count > 0 && (op === "shl" || op === "sal" || op === "shr" || op === "sar")) {
//           flags.ZF = v === 0 ? 1 : 0;
//           flags.SF = v & msb ? 1 : 0;
//           flags.PF = parityEven(v);
//         }
//         writeOp(dst, v, bits);
//         continue;
//       }
//
//       // Jumps & Loops
//       if (op === "jmp") {
//         ip = jumpTo(args[0], lineNo);
//         continue;
//       }
//
//       if (op === "loop" || op === "loope" || op === "loopz" || op === "loopne" || op === "loopnz") {
//         regs.cx = (regs.cx - 1) & 0xffff;
//         const cond =
//           op === "loop"
//             ? regs.cx !== 0
//             : op === "loope" || op === "loopz"
//               ? regs.cx !== 0 && flags.ZF === 1
//               : regs.cx !== 0 && flags.ZF === 0;
//         if (cond) ip = jumpTo(args[0], lineNo);
//         continue;
//       }
//
//       const jumpConds: Record<string, boolean> = {
//         je: flags.ZF === 1,
//         jz: flags.ZF === 1,
//         jne: flags.ZF === 0,
//         jnz: flags.ZF === 0,
//         ja: flags.CF === 0 && flags.ZF === 0,
//         jnbe: flags.CF === 0 && flags.ZF === 0,
//         jae: flags.CF === 0,
//         jnb: flags.CF === 0,
//         jnc: flags.CF === 0,
//         jb: flags.CF === 1,
//         jnae: flags.CF === 1,
//         jc: flags.CF === 1,
//         jbe: flags.CF === 1 || flags.ZF === 1,
//         jna: flags.CF === 1 || flags.ZF === 1,
//         jg: flags.SF === flags.OF && flags.ZF === 0,
//         jnle: flags.SF === flags.OF && flags.ZF === 0,
//         jge: flags.SF === flags.OF,
//         jnl: flags.SF === flags.OF,
//         jl: flags.SF !== flags.OF,
//         jnge: flags.SF !== flags.OF,
//         jle: flags.SF !== flags.OF || flags.ZF === 1,
//         jng: flags.SF !== flags.OF || flags.ZF === 1,
//         jo: flags.OF === 1,
//         jno: flags.OF === 0,
//         js: flags.SF === 1,
//         jns: flags.SF === 0,
//         jp: flags.PF === 1,
//         jpe: flags.PF === 1,
//         jnp: flags.PF === 0,
//         jpo: flags.PF === 0,
//       };
//
//       if (op in jumpConds) {
//         if (jumpConds[op]) {
//           ip = jumpTo(args[0], lineNo);
//         }
//         continue;
//       }
//
//       throw new Error(`Line ${lineNo}: Unknown 8086 instruction "${op.toUpperCase()}"`);
//     }
//
//     // 4. Collect final variables snapshot
//     const varSnapshot: Record<string, number | number[]> = {};
//     const varLines: string[] = [];
//
//     for (const dv of varOrder) {
//       if (dv.isString) {
//         let s = "";
//         for (let i = 0; i < dv.count; i++) {
//           const ch = memory[dv.offset + i];
//           if (ch === 0x24) break;
//           s += String.fromCharCode(ch);
//         }
//         varLines.push(`  ${dv.name.padEnd(8)} = "${s}"`);
//         continue;
//       }
//       const bits: 8 | 16 = dv.elemSize === 1 ? 8 : 16;
//       if (dv.count === 1) {
//         const v = readMem(dv.offset, bits);
//         varSnapshot[dv.name.toLowerCase()] = v;
//         const signed = toSigned(v, bits);
//         const signedStr = signed < 0 ? ` / signed: ${signed}` : "";
//         varLines.push(`  ${dv.name.padEnd(8)} = ${hex(v, bits === 8 ? 2 : 4).padEnd(6)} (dec: ${v}${signedStr})`);
//       } else {
//         const arr: number[] = [];
//         for (let i = 0; i < dv.count; i++) {
//           arr.push(readMem(dv.offset + i * dv.elemSize, bits));
//         }
//         varSnapshot[dv.name.toLowerCase()] = arr;
//         varLines.push(`  ${dv.name.padEnd(8)} = [${arr.join(", ")}]`);
//       }
//     }
//
//     // 5. Build crisp 8086 CPU State Output
//     const outLines: string[] = [];
//     if (consoleChunks.length > 0) {
//       outLines.push("─── Console Output (INT 21h) ───");
//       outLines.push(consoleChunks.join(""));
//       outLines.push("");
//     }
//     outLines.push("─── 8086 Registers ───");
//     outLines.push(
//       `  AX = ${hex(regs.ax)} (AH=${hex((regs.ax >> 8) & 0xff, 2)}, AL=${hex(regs.ax & 0xff, 2)})  dec: ${regs.ax}`
//     );
//     outLines.push(
//       `  BX = ${hex(regs.bx)} (BH=${hex((regs.bx >> 8) & 0xff, 2)}, BL=${hex(regs.bx & 0xff, 2)})  dec: ${regs.bx}`
//     );
//     outLines.push(
//       `  CX = ${hex(regs.cx)} (CH=${hex((regs.cx >> 8) & 0xff, 2)}, CL=${hex(regs.cx & 0xff, 2)})  dec: ${regs.cx}`
//     );
//     outLines.push(
//       `  DX = ${hex(regs.dx)} (DH=${hex((regs.dx >> 8) & 0xff, 2)}, DL=${hex(regs.dx & 0xff, 2)})  dec: ${regs.dx}`
//     );
//     outLines.push(`  SI = ${hex(regs.si)}    DI = ${hex(regs.di)}    Steps: ${steps}`);
//     outLines.push("");
//     outLines.push("─── CPU Flags ───");
//     outLines.push(`  ZF=${flags.ZF}  CF=${flags.CF}  SF=${flags.SF}  OF=${flags.OF}  PF=${flags.PF}`);
//
//     if (varLines.length > 0) {
//       outLines.push("");
//       outLines.push("─── Data Segment (.data) ───");
//       outLines.push(...varLines);
//     }
//
//     return {
//       ok: true,
//       output: outLines.join("\n"),
//       durationMs: elapsed(),
//       registers: {
//         ax: regs.ax,
//         ah: (regs.ax >> 8) & 0xff,
//         al: regs.ax & 0xff,
//         bx: regs.bx,
//         bh: (regs.bx >> 8) & 0xff,
//         bl: regs.bx & 0xff,
//         cx: regs.cx,
//         ch: (regs.cx >> 8) & 0xff,
//         cl: regs.cx & 0xff,
//         dx: regs.dx,
//         dh: (regs.dx >> 8) & 0xff,
//         dl: regs.dx & 0xff,
//         si: regs.si,
//         di: regs.di,
//       },
//       flags: { ...flags },
//       variables: varSnapshot,
//     };
//   } catch (err: any) {
//     return {
//       ok: false,
//       output: "",
//       error: `8086 Assembler / Runtime Error: ${String(err?.message || err)}`,
//       durationMs: elapsed(),
//     };
//   }
// }
//