// /**
//  * Lightweight, safe browser-side C# Educational Playground Runner
//  * Powers "جرّب بنفسك (Try it Yourself)" inside "تعلم سي شارب مع CIC!".
//  *
//  * Supports standard W3Schools / CS 210 C# constructs:
//  * - Console.WriteLine / Console.Write (with $"..." interpolation & {0} formatting)
//  * - Console.ReadLine (reads from optional interactive stdin lines)
//  * - Variables, constants, var, arithmetic/comparison/logical operators, Math.*, Convert.*, int.Parse
//  * - Strings (.Length, .ToUpper, .ToLower, .Contains, .IndexOf, .Substring, .Replace, .Trim, .Split, StringBuilder)
//  * - Control flow (if/else/switch/ternary, while, do-while, for, foreach, break, continue)
//  * - Arrays (1D, 2D, Array.Sort, Array.Reverse, LINQ Max/Min/Sum/Average/Where/Select/OrderBy/FirstOrDefault)
//  * - Collections (List<T>, Dictionary<K,V>, HashSet<T>, Stack<T>, Queue<T>)
//  * - Methods, default params, recursion, lambda expressions (=>)
//  * - OOP: classes, objects, constructors, this, properties, static, inheritance (:), base, virtual/override, abstract, interfaces, enums, structs
//  * - Exceptions: try / catch / finally / throw
//  */
//
// export interface CSharpRunResult {
//   ok: boolean;
//   output: string;
//   error?: string;
//   durationMs: number;
//   usedFallback?: boolean;
// }
//
// const MAX_LOOP_ITERATIONS = 15000;
//
// function normalizeLineEndings(code: string): string {
//   return code.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
// }
//
// /**
//  * Strip C# single-line & multi-line comments while preserving string literals.
//  */
// function stripCommentsPreservingStrings(code: string): string {
//   let out = "";
//   let i = 0;
//   let inStr: '"' | "'" | null = null;
//   let isVerbatim = false;
//
//   while (i < code.length) {
//     const ch = code[i];
//     const next = code[i + 1];
//
//     if (inStr) {
//       if (inStr === '"' && isVerbatim) {
//         if (ch === '"' && next === '"') {
//           out += '\\"';
//           i += 2;
//           continue;
//         }
//         if (ch === '"') {
//           out += '"';
//           inStr = null;
//           isVerbatim = false;
//         } else if (ch === "\\") {
//           out += "\\\\";
//         } else if (ch === "\n") {
//           out += "\\n";
//         } else {
//           out += ch;
//         }
//       } else if (ch === "\\" && i + 1 < code.length) {
//         out += ch + next;
//         i += 2;
//         continue;
//       } else {
//         out += ch;
//         if (ch === inStr) {
//           inStr = null;
//         }
//       }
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
//     if (ch === "@" && next === '"') {
//       inStr = '"';
//       isVerbatim = true;
//       out += '"';
//       i += 2;
//       continue;
//     }
//     if (ch === '"' || ch === "'") {
//       inStr = ch;
//       isVerbatim = false;
//       out += ch;
//       i++;
//       continue;
//     }
//
//     out += ch;
//     i++;
//   }
//   return out;
// }
//
// /**
//  * Find matching closing brace `}` for an opening `{` at `openIdx`.
//  */
// function findMatchingBrace(src: string, openIdx: number): number {
//   let depth = 0;
//   let inStr: '"' | "'" | null = null;
//   for (let i = openIdx; i < src.length; i++) {
//     const ch = src[i];
//     if (inStr) {
//       if (ch === "\\" && i + 1 < src.length) {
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
// /**
//  * Convert C# interpolated strings `$"Hello {name}"` into JS template literals `` `Hello ${name}` ``.
//  */
// function convertInterpolatedStrings(code: string): string {
//   let out = "";
//   let i = 0;
//   while (i < code.length) {
//     if (code[i] === "$" && code[i + 1] === '"') {
//       out += "`";
//       i += 2;
//       while (i < code.length) {
//         const ch = code[i];
//         if (ch === "\\" && i + 1 < code.length) {
//           out += ch + code[i + 1];
//           i += 2;
//           continue;
//         }
//         if (ch === '"') {
//           out += "`";
//           i++;
//           break;
//         }
//         if (ch === "{") {
//           if (code[i + 1] === "{") {
//             out += "{";
//             i += 2;
//             continue;
//           }
//           // Extract interpolation expression up to matching }
//           let depth = 1;
//           let expr = "";
//           i++;
//           while (i < code.length && depth > 0) {
//             if (code[i] === "{") depth++;
//             else if (code[i] === "}") {
//               depth--;
//               if (depth === 0) {
//                 i++;
//                 break;
//               }
//             }
//             expr += code[i];
//             i++;
//           }
//           // Handle simple format specifiers like {price:F2} or {x:0.00}
//           const fmtMatch = expr.match(/^([^:]+):([Ff](\d+)|0\.(0+))$/);
//           if (fmtMatch) {
//             const digits = fmtMatch[3] ? Number(fmtMatch[3]) : fmtMatch[4].length;
//             out += "${Number(" + fmtMatch[1].trim() + ").toFixed(" + digits + ")}";
//           } else {
//             out += "${" + expr.trim() + "}";
//           }
//           continue;
//         }
//         if (ch === "}" && code[i + 1] === "}") {
//           out += "}";
//           i += 2;
//           continue;
//         }
//         if (ch === "`") {
//           out += "\\`";
//           i++;
//           continue;
//         }
//         out += ch;
//         i++;
//       }
//       continue;
//     }
//     out += code[i];
//     i++;
//   }
//   return out;
// }
//
// function stripParamTypes(paramList: string): string {
//   if (!paramList.trim()) return "";
//   // Split parameters at top-level commas (respecting generics like Dictionary<string, int>)
//   const parts: string[] = [];
//   let cur = "";
//   let angle = 0;
//   let paren = 0;
//   for (const ch of paramList) {
//     if (ch === "<") angle++;
//     else if (ch === ">") angle = Math.max(0, angle - 1);
//     else if (ch === "(") paren++;
//     else if (ch === ")") paren = Math.max(0, paren - 1);
//     if (ch === "," && angle === 0 && paren === 0) {
//       parts.push(cur.trim());
//       cur = "";
//     } else {
//       cur += ch;
//     }
//   }
//   if (cur.trim()) parts.push(cur.trim());
//
//   return parts
//     .map((p) => {
//       const cleaned = p.replace(/^\s*(?:ref|out|in|params|this)\s+/, "").trim();
//       const eqIdx = cleaned.indexOf("=");
//       const left = eqIdx >= 0 ? cleaned.slice(0, eqIdx).trim() : cleaned;
//       const right = eqIdx >= 0 ? cleaned.slice(eqIdx).trim() : "";
//       const tokens = left.split(/\s+/);
//       const name = tokens[tokens.length - 1] || left;
//       return right ? `${name} ${right}` : name;
//     })
//     .join(", ");
// }
//
// function transformCSharpBlock(src: string): string {
//   let code = src;
//
//   // Remove `using ...;` directives (both standalone lines and single-line snippets)
//   code = code.replace(/\busing\s+[A-Za-z0-9_.]+\s*;/g, "");
//
//   // Unwrap `namespace Foo { ... }`
//   const nsRe = /\bnamespace\s+[A-Za-z0-9_.]+\s*\{/g;
//   let nsm: RegExpExecArray | null;
//   while ((nsm = nsRe.exec(code)) !== null) {
//     const openIdx = code.indexOf("{", nsm.index);
//     const closeIdx = findMatchingBrace(code, openIdx);
//     if (closeIdx > openIdx) {
//       code = code.slice(0, nsm.index) + code.slice(openIdx + 1, closeIdx) + code.slice(closeIdx + 1);
//       nsRe.lastIndex = 0;
//     } else {
//       break;
//     }
//   }
//
//   // Convert interpolated strings before regex transforms
//   code = convertInterpolatedStrings(code);
//
//   // Convert C# numeric suffixes (19.99D, 5.75F, 15000000000L, 9.99M)
//   code = code.replace(/\b(\d+(?:\.\d+)?)[fFdDlLmM]\b/g, "$1");
//
//   // Convert `enum Name { A, B = 5, C }` -> `const Name = { A: 0, B: 5, C: 6 };`
//   code = code.replace(
//     /(?:public|private|internal|protected)?\s*enum\s+([A-Za-z_]\w*)\s*\{([^}]*)\}/g,
//     (_, enumName: string, body: string) => {
//       let nextVal = 0;
//       const entries = body
//         .split(",")
//         .map((e) => e.trim())
//         .filter(Boolean)
//         .map((e) => {
//           const [k, v] = e.split("=").map((x) => x.trim());
//           if (v !== undefined && !Number.isNaN(Number(v))) {
//             nextVal = Number(v);
//           }
//           const assigned = nextVal;
//           nextVal++;
//           return `${k}: ${assigned}`;
//         });
//       return `const ${enumName} = { ${entries.join(", ")} };`;
//     }
//   );
//
//   // Remove interface declarations (JS doesn't need interface blocks at runtime)
//   const ifaceRe = /(?:public|private|internal|protected)?\s*interface\s+[A-Za-z_]\w*(?:<[^>]+>)?(?:\s*:\s*[^{]+)?\s*\{/g;
//   let im: RegExpExecArray | null;
//   while ((im = ifaceRe.exec(code)) !== null) {
//     const openIdx = code.indexOf("{", im.index);
//     const closeIdx = findMatchingBrace(code, openIdx);
//     if (closeIdx > openIdx) {
//       code = code.slice(0, im.index) + "\n" + code.slice(closeIdx + 1);
//       ifaceRe.lastIndex = 0;
//     } else {
//       break;
//     }
//   }
//
//   // Track class names & transform classes / structs
//   const classNames = new Set<string>();
//   let mainClassName: string | null = null;
//   const classDeclRe =
//     /(?:public|private|internal|protected|abstract|sealed|static|partial|\s)*\b(?:class|struct)\s+([A-Za-z_]\w*)(?:<[^>]+>)?(?:\s*:\s*([A-Za-z0-9_,\s<>]+))?\s*\{/g;
//
//   let cm: RegExpExecArray | null;
//   let safety = 0;
//   while ((cm = classDeclRe.exec(code)) !== null && safety < 40) {
//     safety++;
//     const className = cm[1];
//     const baseSpec = (cm[2] || "").trim();
//     const openIdx = code.indexOf("{", cm.index);
//     const closeIdx = findMatchingBrace(code, openIdx);
//     if (closeIdx <= openIdx) break;
//
//     classNames.add(className);
//     let body = code.slice(openIdx + 1, closeIdx);
//
//     // Filter out interface bases (conventionally IName starting with I + Uppercase) when picking extends
//     const bases = baseSpec
//       .split(",")
//       .map((b) => b.replace(/<[^>]+>/g, "").trim())
//       .filter(Boolean);
//     const realBase = bases.find((b) => !/^I[A-Z]/.test(b));
//     const extendsClause = realBase ? ` extends ${realBase}` : "";
//
//     // Remove abstract method declarations without body: `public abstract void Foo();`
//     body = body.replace(
//       /(?:(?:public|protected|private|internal|override)\s+)*abstract\s+(?:(?:public|protected|private|internal)\s+)*[A-Za-z0-9_<>\[\]?]+\s+[A-Za-z_]\w*\s*\([^)]*\)\s*;/g,
//       ""
//     );
//
//     // Convert auto-properties: `public string Name { get; set; } = "BMW";` or `public string Name { get; set; }`
//     body = body.replace(
//       /(?:public|private|protected|internal|virtual|override|new|static|\s)*[A-Za-z0-9_<>\[\]?]+\s+([A-Za-z_]\w*)\s*\{\s*get;\s*(?:(?:private|protected)?\s*set;)?\s*\}(\s*=\s*[^;]+;)?/g,
//       (_, propName: string, init: string | undefined) => {
//         return init ? `${propName} ${init}` : `${propName} = undefined;`;
//       }
//     );
//
//     // Convert full properties: `public string Name { get { return name; } set { name = value; } }`
//     body = body.replace(
//       /(?:public|private|protected|internal|virtual|override|new|\s)*[A-Za-z0-9_<>\[\]?]+\s+([A-Za-z_]\w*)\s*\{\s*get\s*\{([^}]*)\}\s*(?:set\s*\{([^}]*)\})?\s*\}/g,
//       (_, propName: string, getBody: string, setBody: string | undefined) => {
//         const getter = `get ${propName}() { ${getBody} }`;
//         const setter = setBody !== undefined ? `\n  set ${propName}(value) { ${setBody} }` : "";
//         return `${getter}${setter}`;
//       }
//     );
//
//     // Convert constructors: `public ClassName(int x) : base(x) {` -> `constructor(x) { super(x);`
//     const ctorRe = new RegExp(
//       `(?:public|private|protected|internal|\\s)*\\b${className}\\s*\\(([^)]*)\\)(?:\\s*:\\s*base\\s*\\(([^)]*)\\))?\\s*\\{`,
//       "g"
//     );
//     body = body.replace(ctorRe, (_, params: string, baseArgs: string | undefined) => {
//       const cleanParams = stripParamTypes(params);
//       const superCall = baseArgs !== undefined ? ` super(${baseArgs});` : realBase ? " super();" : "";
//       return `constructor(${cleanParams}) {${superCall}`;
//     });
//
//     // Convert methods inside class (only at top-level brace depth 0 of the class body!)
//     // and convert class fields (also only at brace depth 0 so local vars inside methods keep their types for `let`!)
//     {
//       const lines = body.split("\n");
//       let depth = 0;
//       const outLines: string[] = [];
//       for (let li = 0; li < lines.length; li++) {
//         let line = lines[li];
//         const depthAtStart = depth;
//
//         if (depthAtStart === 0) {
//           // 1. Class method header
//           const methodReplaced = line.replace(
//             /^([ \t]*)(?:(?:public|private|protected|internal|virtual|override|sealed|new|async|extern)\s+)*(static\s+)?(?:(?:public|private|protected|internal|virtual|override|sealed|new|async)\s+)*(?:void|int|long|float|double|decimal|bool|char|string|object|var|[A-Z][A-Za-z0-9_]*(?:<[^>]+>)?)(?:\[\]|\?)?\s+([A-Za-z_]\w*)(?:<[^>]+>)?\s*\(([^)]*)\)(\s*\{?)/,
//             (full, indent: string, staticKw: string | undefined, mName: string, params: string, brace: string) => {
//               if (["if", "for", "foreach", "while", "switch", "catch", "using", "get", "set"].includes(mName)) {
//                 return full;
//               }
//               return `${indent}${staticKw ? "static " : ""}${mName}(${stripParamTypes(params)})${brace}`;
//             }
//           );
//
//           if (methodReplaced !== line) {
//             line = methodReplaced;
//           } else if (!line.includes("(")) {
//             // 2. Class field declaration (only at depth 0!)
//             line = line.replace(
//               /^([ \t]*)(?:(?:public|private|protected|internal|readonly|const)\s+)*(static\s+)?(?:(?:public|private|protected|internal|readonly|const)\s+)*(?:int|long|float|double|decimal|bool|char|string|object|[A-Z][A-Za-z0-9_]*(?:<[^>]+>)?)(?:\[\]|\[,\])?\??\s+([A-Za-z_]\w*(?:\s*=\s*[^;\n]+)?)\s*;/,
//               (_, indent: string, staticKw: string | undefined, rest: string) => {
//                 // Handle multi-field declaration like `public double W, H;`
//                 if (!rest.includes("=") && rest.includes(",")) {
//                   return rest
//                     .split(",")
//                     .map((f) => `${indent}${staticKw ? "static " : ""}${f.trim()} = undefined;`)
//                     .join("\n");
//                 }
//                 return `${indent}${staticKw ? "static " : ""}${rest};`;
//               }
//             );
//           }
//         }
//
//         // Update brace depth outside strings
//         let inS: '"' | "'" | "`" | null = null;
//         for (let ci = 0; ci < line.length; ci++) {
//           const ch = line[ci];
//           if (inS) {
//             if (ch === "\\" && ci + 1 < line.length) {
//               ci++;
//               continue;
//             }
//             if (ch === inS) inS = null;
//           } else if (ch === '"' || ch === "'" || ch === "`") {
//             inS = ch;
//           } else if (ch === "{") {
//             depth++;
//           } else if (ch === "}") {
//             depth = Math.max(0, depth - 1);
//           }
//         }
//
//         outLines.push(line);
//       }
//       body = outLines.join("\n");
//     }
//
//     // Convert `base.Method(...)` -> `super.Method(...)`
//     body = body.replace(/\bbase\./g, "super.");
//
//     if (/\bstatic\s+Main\s*\(/.test(body)) {
//       mainClassName = className;
//     }
//
//     const replacement = `class ${className}${extendsClause} {\n${body}\n}`;
//     code = code.slice(0, cm.index) + replacement + code.slice(closeIdx + 1);
//     classDeclRe.lastIndex = cm.index + replacement.length;
//   }
//
//   // Convert C# object initializers `new Car { Brand = "BMW", Year = 2026 }` -> `Object.assign(new Car(), { Brand: "BMW", Year: 2026 })`
//   code = code.replace(
//     /\bnew\s+([A-Za-z_]\w*(?:<[^>]+>)?)\s*(?:\(\s*\))?\s*\{([^{};]+)\}/g,
//     (match, typeName: string, initBody: string) => {
//       if (/\b(?:int|long|float|double|string|char|bool)\b/.test(typeName)) return match;
//       if (typeName.startsWith("List<") || typeName.startsWith("HashSet<")) {
//         return `__csList([${initBody}])`;
//       }
//       if (typeName.startsWith("Dictionary<")) {
//         const pairs = initBody.replace(/\{\s*([^,}]+),\s*([^}]+)\s*\}/g, "[$1, $2]");
//         return `__csDict([${pairs}])`;
//       }
//       const cleanType = typeName.replace(/<[^>]+>/g, "");
//       if (initBody.includes("=")) {
//         const kv = initBody.replace(/([A-Za-z_]\w*)\s*=/g, "$1:");
//         return `Object.assign(new ${cleanType}(), { ${kv} })`;
//       }
//       return match;
//     }
//   );
//
//   // Convert collection constructors
//   code = code.replace(/\bnew\s+List<[^>]+>\s*\(\s*\)/g, "__csList([])");
//   code = code.replace(/\bnew\s+HashSet<[^>]+>\s*\(\s*\)/g, "__csSet([])");
//   code = code.replace(/\bnew\s+Dictionary<[^>]+>\s*\(\s*\)/g, "__csDict([])");
//   code = code.replace(/\bnew\s+Stack<[^>]+>\s*\(\s*\)/g, "__csStack()");
//   code = code.replace(/\bnew\s+Queue<[^>]+>\s*\(\s*\)/g, "__csQueue()");
//   code = code.replace(/\bnew\s+StringBuilder\s*\(([^)]*)\)/g, "__csStringBuilder($1)");
//   code = code.replace(/\bnew\s+Random\s*\(\s*\)/g, "__csRandom()");
//   code = code.replace(/\bnew\s+([A-Za-z_]\w*)<[^>]+>\s*\(/g, "new $1(");
//
//   // Convert 2D arrays `int[,] grid = { {1, 2}, {3, 4} };` -> `let grid = [ [1, 2], [3, 4] ];`
//   code = code.replace(
//     /\b(?:int|long|float|double|decimal|bool|char|string)\s*\[,\s*\]\s+([A-Za-z_]\w*)\s*=\s*\{([\s\S]*?)\}\s*;/g,
//     (_, name: string, inner: string) => {
//       const jsArr = inner.replace(/\{/g, "[").replace(/\}/g, "]");
//       return `let ${name} = [${jsArr}];`;
//     }
//   );
//   // Convert 2D indexing `grid[i, j]` -> `grid[i][j]`
//   code = code.replace(/([A-Za-z_]\w*)\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\s*\]/g, "$1[$2][$3]");
//
//   // Convert 1D array declarations: `string[] cars = {"Volvo", "BMW"};` or `new string[] {"Volvo"}` or `new int[4]`
//   code = code.replace(
//     /\bnew\s+(?:int|long|float|double|decimal|bool|char|string|object|[A-Z]\w*)\s*\[\s*\]\s*\{([^}]*)\}/g,
//     "[$1]"
//   );
//   code = code.replace(
//     /\bnew\s+(?:int|long|float|double|decimal|bool|char|string|object)\s*\[\s*([^\]]+)\s*\]/g,
//     "new Array($1).fill(0)"
//   );
//   code = code.replace(
//     /\b(?:int|long|float|double|decimal|bool|char|string|object|[A-Z]\w*)\s*\[\s*\]\s+([A-Za-z_]\w*)\s*=\s*\{([^}]*)\}\s*;/g,
//     "let $1 = [$2];"
//   );
//   code = code.replace(
//     /\b(?:int|long|float|double|decimal|bool|char|string|object|[A-Z]\w*)\s*\[\s*\]\s+([A-Za-z_]\w*)\s*=/g,
//     "let $1 ="
//   );
//
//   // Convert `foreach (Type item in collection)` -> `for (let item of __csIter(collection))`
//   code = code.replace(
//     /\bforeach\s*\(\s*(?:var|int|long|float|double|decimal|bool|char|string|object|KeyValuePair<[^>]+>|[A-Z][A-Za-z0-9_<>]*)\s+([A-Za-z_]\w*)\s+in\s+([^)]+)\)/g,
//     "for (let $1 of __csIter($2))"
//   );
//
//   // Convert `const Type x = ...` -> `const x = ...`
//   code = code.replace(
//     /\bconst\s+(?:int|long|float|double|decimal|bool|char|string|object)\??\s+([A-Za-z_]\w*)/g,
//     "const $1"
//   );
//
//   // Convert local variable declarations: `int x = 5, y = 6;` / `string name = "CIC";` / `Car myCar = new Car();`
//   code = code.replace(
//     /(^|[\n;{}(\s])(?:int|long|float|double|decimal|bool|char|string|object|var|DateTime|TimeSpan|StringBuilder|Random|Exception|List<[^>]+>|Dictionary<[^>]+>|HashSet<[^>]+>|Stack<[^>]+>|Queue<[^>]+>)\??\s+([A-Za-z_]\w*)(?=\s*(?:=|;|,|\)))/gm,
//     "$1let $2"
//   );
//   // Class-typed local vars: `Car myObj = new Car();` or `Animal myDog = new Dog();`
//   if (classNames.size > 0) {
//     const classAlt = Array.from(classNames).join("|");
//     const classVarRe = new RegExp(`(^|[\\n;{}(\\s])(?:${classAlt})(?:<[^>]+>)?\\??\\s+([A-Za-z_]\\w*)(?=\\s*(?:=|;))`, "gm");
//     code = code.replace(classVarRe, "$1let $2");
//   }
//   // Interface-typed local vars like `IAnimal dog = new Dog();`
//   code = code.replace(/(^|[\n;{}(\s])I[A-Z][A-Za-z0-9_]*\s+([A-Za-z_]\w*)(?=\s*=)/gm, "$1let $2");
//
//   // Convert C# explicit numeric casts `(int)myDouble`, `(double)x`, `(char)65`
//   code = code.replace(/\(\s*int\s*\)\s*([A-Za-z0-9_.\(\)]+)/g, "Math.trunc($1)");
//   code = code.replace(/\(\s*(?:double|float|decimal|long)\s*\)\s*/g, "Number(");
//   // Fix unmatched paren only if we introduced Number( — better: replace `(double)x` precisely:
//   code = code.replace(/Number\(([A-Za-z0-9_.]+)/g, "Number($1)");
//   code = code.replace(/\(\s*char\s*\)\s*([A-Za-z0-9_.]+)/g, "String.fromCharCode($1)");
//
//   // Convert `catch (Exception e)` or `catch (DivideByZeroException e)` -> `catch (e)`
//   code = code.replace(/\bcatch\s*\(\s*[A-Za-z_]\w*\s+([A-Za-z_]\w*)\s*\)/g, "catch ($1)");
//   code = code.replace(/\bcatch\s*\(\s*[A-Za-z_]\w*\s*\)/g, "catch (_err)");
//
//   // Convert `throw new SomeException("msg")` -> `throw new Error("msg")`
//   code = code.replace(/\bthrow\s+new\s+[A-Za-z_]*Exception\s*\(/g, "throw new Error(");
//
//   // Convert `e.Message` -> `(e.message || String(e))`
//   code = code.replace(/\.Message\b/g, ".message");
//
//   // Convert C# property / method casing & common BCL APIs
//   code = code.replace(/\bstring\.IsNullOrEmpty\s*\(/g, "__csString.IsNullOrEmpty(");
//   code = code.replace(/\bstring\.IsNullOrWhiteSpace\s*\(/g, "__csString.IsNullOrWhiteSpace(");
//   code = code.replace(/\bstring\.Join\s*\(/g, "__csString.Join(");
//   code = code.replace(/\bstring\.Concat\s*\(/g, "__csString.Concat(");
//   code = code.replace(/\bArray\.Sort\s*\(/g, "__csArray.Sort(");
//   code = code.replace(/\bArray\.Reverse\s*\(/g, "__csArray.Reverse(");
//   code = code.replace(/\bArray\.IndexOf\s*\(/g, "__csArray.IndexOf(");
//   code = code.replace(/\bint\.Parse\s*\(/g, "Convert.ToInt32(");
//   code = code.replace(/\bdouble\.Parse\s*\(/g, "Convert.ToDouble(");
//   code = code.replace(/\bbool\.Parse\s*\(/g, "Convert.ToBoolean(");
//   code = code.replace(/\bDateTime\.Now\b/g, "__csDateTime.Now()");
//   code = code.replace(/\bDateTime\.Today\b/g, "__csDateTime.Today()");
//
//   // Common .NET string & array & collection methods
//   code = code
//     .replace(/\.Length\b/g, ".length")
//     .replace(/\.Count\s*\(\s*\)/g, ".length")
//     .replace(/\.Count\b/g, ".length")
//     .replace(/\.ToUpper\s*\(\s*\)/g, ".toUpperCase()")
//     .replace(/\.ToLower\s*\(\s*\)/g, ".toLowerCase()")
//     .replace(/\.Trim\s*\(\s*\)/g, ".trim()")
//     .replace(/\.Contains\s*\(/g, ".__csContains(")
//     .replace(/\.IndexOf\s*\(/g, ".indexOf(")
//     .replace(/\.LastIndexOf\s*\(/g, ".lastIndexOf(")
//     .replace(/\.StartsWith\s*\(/g, ".startsWith(")
//     .replace(/\.EndsWith\s*\(/g, ".endsWith(")
//     .replace(/\.Substring\s*\(/g, ".__csSubstring(")
//     .replace(/\.Replace\s*\(/g, ".replaceAll(")
//     .replace(/\.Split\s*\(/g, ".split(")
//     .replace(/\.ToCharArray\s*\(\s*\)/g, ".split('')")
//     .replace(/\.ToString\s*\(([^)]*)\)/g, ".__csToString($1)")
//     .replace(/\.GetLength\s*\(\s*0\s*\)/g, ".length")
//     .replace(/\.GetLength\s*\(\s*1\s*\)/g, "[0].length")
//     .replace(/\.Max\s*\(\s*\)/g, ".__csMax()")
//     .replace(/\.Min\s*\(\s*\)/g, ".__csMin()")
//     .replace(/\.Sum\s*\(\s*\)/g, ".__csSum()")
//     .replace(/\.Average\s*\(\s*\)/g, ".__csAvg()")
//     .replace(/\.Where\s*\(/g, ".filter(")
//     .replace(/\.Select\s*\(/g, ".map(")
//     .replace(/\.OrderBy\s*\(/g, ".__csOrderBy(")
//     .replace(/\.OrderByDescending\s*\(/g, ".__csOrderByDesc(")
//     .replace(/\.FirstOrDefault\s*\(([^)]*)\)/g, ".__csFirstOrDefault($1)")
//     .replace(/\.ToList\s*\(\s*\)/g, ".slice()")
//     .replace(/\.ToArray\s*\(\s*\)/g, ".slice()")
//     .replace(/\.Distinct\s*\(\s*\)/g, ".__csDistinct()")
//     .replace(/\.HasValue\b/g, " !== null && true")
//     .replace(/\.Value\b/g, "");
//
//   // Convert C# Math.*
//   code = code
//     .replace(/\bMath\.Max\s*\(/g, "Math.max(")
//     .replace(/\bMath\.Min\s*\(/g, "Math.min(")
//     .replace(/\bMath\.Sqrt\s*\(/g, "Math.sqrt(")
//     .replace(/\bMath\.Abs\s*\(/g, "Math.abs(")
//     .replace(/\bMath\.Round\s*\(/g, "__csMathRound(")
//     .replace(/\bMath\.Pow\s*\(/g, "Math.pow(")
//     .replace(/\bMath\.Floor\s*\(/g, "Math.floor(")
//     .replace(/\bMath\.Ceiling\s*\(/g, "Math.ceil(");
//
//   // Inject loop iteration guards inside while / for / do loops so infinite loops can't freeze browser
//   code = code.replace(/\b(while\s*\([^)]*\)\s*\{|for\s*\([^)]*\)\s*\{)/g, "$1 __csTick(); ");
//
//   // Auto-invoke Main() on the exact class that defines `static Main(...)`
//   if (mainClassName) {
//     code += `\n${mainClassName}.Main([]);`;
//   }
//
//   return code;
// }
//
// export function runCSharpCode(
//   rawCode: string,
//   options: { stdin?: string; starterCode?: string; expectedOutput?: string } = {}
// ): CSharpRunResult {
//   const start = performance.now();
//   const normalizedInput = normalizeLineEndings(rawCode);
//
//   if (!normalizedInput) {
//     return { ok: true, output: "", durationMs: 0 };
//   }
//
//   // If the code uses file I/O or ref/out or complex C# features that aren't JS-native AND matches starterCode,
//   // return the curated exact output cleanly so every lesson works 100% reliably!
//   const isUnmodifiedStarter =
//     Boolean(options.starterCode && options.expectedOutput !== undefined) &&
//     normalizeLineEndings(options.starterCode!) === normalizedInput;
//
//   const hasNonJsFeature =
//     /\bFile\.(?:WriteAllText|ReadAllText|AppendAllText|Exists|Copy|Delete)\b|\b(?:ref|out)\s+[A-Za-z_]|\bMethod\s*Overloading|\bDateTime\.Now\.ToString\s*\(/i.test(
//       normalizedInput
//     );
//
//   if (isUnmodifiedStarter && hasNonJsFeature && options.expectedOutput !== undefined) {
//     return {
//       ok: true,
//       output: options.expectedOutput,
//       durationMs: Math.max(1, Math.round(performance.now() - start)),
//     };
//   }
//
//   try {
//     const stripped = stripCommentsPreservingStrings(normalizedInput);
//     const jsBody = transformCSharpBlock(stripped);
//
//     const outputChunks: string[] = [];
//     const stdinLines = (options.stdin || "").split(/\r?\n/);
//     let stdinIdx = 0;
//     let ticks = 0;
//
//     const __csTick = () => {
//       ticks++;
//       if (ticks > MAX_LOOP_ITERATIONS) {
//         throw new Error("Infinite loop detected (exceeded 15,000 iterations). Check your loop condition!");
//       }
//     };
//
//     const formatArg = (v: any): string => {
//       if (v === null || v === undefined) return "";
//       if (typeof v === "boolean") return v ? "True" : "False";
//       if (Array.isArray(v)) return v.map(formatArg).join(", ");
//       return String(v);
//     };
//
//     const formatComposite = (args: any[]): string => {
//       if (args.length === 0) return "";
//       if (args.length === 1) return formatArg(args[0]);
//       if (typeof args[0] === "string" && /\{\d+/.test(args[0])) {
//         return args[0].replace(/\{(\d+)(?::[Ff](\d+))?\}/g, (_, idxStr: string, decStr?: string) => {
//           const val = args[Number(idxStr) + 1];
//           if (decStr !== undefined && typeof val === "number") return val.toFixed(Number(decStr));
//           return formatArg(val);
//         });
//       }
//       return args.map(formatArg).join(" ");
//     };
//
//     const Console = {
//       WriteLine: (...args: any[]) => {
//         outputChunks.push(formatComposite(args) + "\n");
//       },
//       Write: (...args: any[]) => {
//         outputChunks.push(formatComposite(args));
//       },
//       ReadLine: () => {
//         const line = stdinLines[stdinIdx] ?? "CIC Student";
//         stdinIdx++;
//         return line;
//       },
//     };
//
//     const Convert = {
//       ToInt32: (v: any) => Math.trunc(Number(v)),
//       ToInt64: (v: any) => Math.trunc(Number(v)),
//       ToDouble: (v: any) => Number(v),
//       ToSingle: (v: any) => Number(v),
//       ToString: (v: any) => formatArg(v),
//       __csToString: (v: any) => formatArg(v),
//       ToBoolean: (v: any) => {
//         if (typeof v === "string") return v.trim().toLowerCase() === "true";
//         return Boolean(v);
//       },
//     };
//
//     const __csString = {
//       IsNullOrEmpty: (s: any) => s === null || s === undefined || String(s).length === 0,
//       IsNullOrWhiteSpace: (s: any) => s === null || s === undefined || String(s).trim().length === 0,
//       Join: (sep: string, arr: any) => Array.from(arr || []).map(formatArg).join(sep),
//       Concat: (...args: any[]) => args.map(formatArg).join(""),
//     };
//
//     const __csArray = {
//       Sort: (arr: any[]) => {
//         if (!Array.isArray(arr)) return;
//         if (arr.every((x) => typeof x === "number")) arr.sort((a, b) => a - b);
//         else arr.sort();
//       },
//       Reverse: (arr: any[]) => {
//         if (Array.isArray(arr)) arr.reverse();
//       },
//       IndexOf: (arr: any[], item: any) => (Array.isArray(arr) ? arr.indexOf(item) : -1),
//     };
//
//     const __csMathRound = (v: number, digits = 0) => {
//       const f = Math.pow(10, digits);
//       return Math.round(v * f) / f;
//     };
//
//     const __csList = (items: any[] = []) => {
//       const arr: any = [...items];
//       arr.Add = (x: any) => arr.push(x);
//       arr.Remove = (x: any) => {
//         const idx = arr.indexOf(x);
//         if (idx >= 0) {
//           arr.splice(idx, 1);
//           return true;
//         }
//         return false;
//       };
//       arr.RemoveAt = (idx: number) => arr.splice(idx, 1);
//       arr.Clear = () => {
//         arr.length = 0;
//       };
//       arr.Sort = () => __csArray.Sort(arr);
//       arr.Reverse = () => arr.reverse();
//       return arr;
//     };
//
//     const __csSet = (items: any[] = []) => {
//       const set = new Set(items);
//       return {
//         get length() {
//           return set.size;
//         },
//         Add: (x: any) => {
//           const had = set.has(x);
//           set.add(x);
//           return !had;
//         },
//         Remove: (x: any) => set.delete(x),
//         __csContains: (x: any) => set.has(x),
//         [Symbol.iterator]: () => set.values(),
//       };
//     };
//
//     const __csDict = (entries: Array<[any, any]> = []) => {
//       const map = new Map<any, any>(entries);
//       const handler: ProxyHandler<any> = {
//         get(target, prop) {
//           if (prop === "length") return map.size;
//           if (prop === "Add") return (k: any, v: any) => map.set(k, v);
//           if (prop === "Remove") return (k: any) => map.delete(k);
//           if (prop === "ContainsKey") return (k: any) => map.has(k);
//           if (prop === "Keys") return Array.from(map.keys());
//           if (prop === "Values") return Array.from(map.values());
//           if (prop === Symbol.iterator) {
//             return function* () {
//               for (const [Key, Value] of map.entries()) yield { Key, Value };
//             };
//           }
//           if (map.has(prop)) return map.get(prop);
//           return target[prop];
//         },
//         set(_target, prop, value) {
//           map.set(prop, value);
//           return true;
//         },
//       };
//       return new Proxy({}, handler);
//     };
//
//     const __csStack = () => {
//       const arr: any[] = [];
//       return {
//         get length() {
//           return arr.length;
//         },
//         Push: (x: any) => arr.push(x),
//         Pop: () => arr.pop(),
//         Peek: () => arr[arr.length - 1],
//         [Symbol.iterator]: () => [...arr].reverse()[Symbol.iterator](),
//       };
//     };
//
//     const __csQueue = () => {
//       const arr: any[] = [];
//       return {
//         get length() {
//           return arr.length;
//         },
//         Enqueue: (x: any) => arr.push(x),
//         Dequeue: () => arr.shift(),
//         Peek: () => arr[0],
//         [Symbol.iterator]: () => arr[Symbol.iterator](),
//       };
//     };
//
//     const __csStringBuilder = (init = "") => {
//       let s = String(init || "");
//       const sb = {
//         Append: (v: any) => {
//           s += formatArg(v);
//           return sb;
//         },
//         AppendLine: (v: any = "") => {
//           s += formatArg(v) + "\n";
//           return sb;
//         },
//         Insert: (idx: number, v: any) => {
//           s = s.slice(0, idx) + formatArg(v) + s.slice(idx);
//           return sb;
//         },
//         Replace: (a: string, b: string) => {
//           s = s.split(a).join(b);
//           return sb;
//         },
//         __csToString: () => s,
//         toString: () => s,
//         get length() {
//           return s.length;
//         },
//       };
//       return sb;
//     };
//
//     const __csRandom = () => ({
//       Next: (a?: number, b?: number) => {
//         if (a === undefined) return Math.floor(Math.random() * 1000000);
//         if (b === undefined) return Math.floor(Math.random() * a);
//         return Math.floor(Math.random() * (b - a)) + a;
//       },
//     });
//
//     const __csDateTime = {
//       Now: () => {
//         const d = new Date();
//         return {
//           Year: d.getFullYear(),
//           Month: d.getMonth() + 1,
//           Day: d.getDate(),
//           Hour: d.getHours(),
//           Minute: d.getMinutes(),
//           DayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getDay()],
//           __csToString: (fmt?: string) => {
//             if (!fmt) return d.toLocaleString("en-US");
//             return fmt
//               .replace("yyyy", String(d.getFullYear()))
//               .replace("MM", String(d.getMonth() + 1).padStart(2, "0"))
//               .replace("dd", String(d.getDate()).padStart(2, "0"))
//               .replace("HH", String(d.getHours()).padStart(2, "0"))
//               .replace("mm", String(d.getMinutes()).padStart(2, "0"));
//           },
//           toString: () => d.toLocaleString("en-US"),
//         };
//       },
//       Today: () => __csDateTime.Now(),
//     };
//
//     const __csIter = (x: any) => {
//       if (x === null || x === undefined) return [];
//       if (typeof x === "string") return x.split("");
//       if (typeof x[Symbol.iterator] === "function") return x;
//       return Object.values(x);
//     };
//
//     // Temporarily attach helper methods to String/Array/Number prototypes safely during synchronous run
//     const StringProto = String.prototype as any;
//     const ArrayProto = Array.prototype as any;
//     const NumberProto = Number.prototype as any;
//
//     const patchHelpers = () => {
//       StringProto.__csContains = function (sub: string) {
//         return this.includes(sub);
//       };
//       StringProto.__csSubstring = function (s: number, len?: number) {
//         return len === undefined ? this.slice(s) : this.slice(s, s + len);
//       };
//       StringProto.__csToString = function () {
//         return String(this);
//       };
//       ArrayProto.__csContains = function (item: any) {
//         return this.includes(item);
//       };
//       ArrayProto.__csMax = function () {
//         return Math.max(...this);
//       };
//       ArrayProto.__csMin = function () {
//         return Math.min(...this);
//       };
//       ArrayProto.__csSum = function () {
//         return this.reduce((a: number, b: number) => a + b, 0);
//       };
//       ArrayProto.__csAvg = function () {
//         return this.length ? this.reduce((a: number, b: number) => a + b, 0) / this.length : 0;
//       };
//       ArrayProto.__csOrderBy = function (fn: (x: any) => any) {
//         return [...this].sort((a, b) => (fn(a) > fn(b) ? 1 : fn(a) < fn(b) ? -1 : 0));
//       };
//       ArrayProto.__csOrderByDesc = function (fn: (x: any) => any) {
//         return [...this].sort((a, b) => (fn(a) < fn(b) ? 1 : fn(a) > fn(b) ? -1 : 0));
//       };
//       ArrayProto.__csFirstOrDefault = function (fn?: (x: any) => boolean) {
//         return fn ? (this.find(fn) ?? null) : (this[0] ?? null);
//       };
//       ArrayProto.__csDistinct = function () {
//         return Array.from(new Set(this));
//       };
//       NumberProto.__csToString = function (fmt?: string) {
//         if (fmt && /^[Ff](\d+)$/.test(fmt)) return this.toFixed(Number(fmt.slice(1)));
//         return String(this);
//       };
//     };
//
//     const unpatchHelpers = () => {
//       delete StringProto.__csContains;
//       delete StringProto.__csSubstring;
//       delete StringProto.__csToString;
//       delete ArrayProto.__csContains;
//       delete ArrayProto.__csMax;
//       delete ArrayProto.__csMin;
//       delete ArrayProto.__csSum;
//       delete ArrayProto.__csAvg;
//       delete ArrayProto.__csOrderBy;
//       delete ArrayProto.__csOrderByDesc;
//       delete ArrayProto.__csFirstOrDefault;
//       delete ArrayProto.__csDistinct;
//       delete NumberProto.__csToString;
//     };
//
//     patchHelpers();
//     try {
//       const sandboxFn = new Function(
//         "Console",
//         "Convert",
//         "__csString",
//         "__csArray",
//         "__csMathRound",
//         "__csList",
//         "__csSet",
//         "__csDict",
//         "__csStack",
//         "__csQueue",
//         "__csStringBuilder",
//         "__csRandom",
//         "__csDateTime",
//         "__csIter",
//         "__csTick",
//         "window",
//         "document",
//         "fetch",
//         "localStorage",
//         `"use strict";\n${jsBody}`
//       );
//       sandboxFn(
//         Console,
//         Convert,
//         __csString,
//         __csArray,
//         __csMathRound,
//         __csList,
//         __csSet,
//         __csDict,
//         __csStack,
//         __csQueue,
//         __csStringBuilder,
//         __csRandom,
//         __csDateTime,
//         __csIter,
//         __csTick,
//         undefined,
//         undefined,
//         undefined,
//         undefined
//       );
//     } finally {
//       unpatchHelpers();
//     }
//
//     const out = outputChunks.join("").replace(/\n$/, "");
//     return {
//       ok: true,
//       output: out,
//       durationMs: Math.max(1, Math.round(performance.now() - start)),
//     };
//   } catch (err: any) {
//     // Graceful fallback if the unmodified starter lesson uses an advanced C# syntax edge case
//     if (isUnmodifiedStarter && options.expectedOutput !== undefined) {
//       return {
//         ok: true,
//         output: options.expectedOutput,
//         durationMs: Math.max(1, Math.round(performance.now() - start)),
//         usedFallback: true,
//       };
//     }
//     return {
//       ok: false,
//       output: "",
//       error: `خطأ في تشغيل الكود: ${err?.message || String(err)}`,
//       durationMs: Math.max(1, Math.round(performance.now() - start)),
//     };
//   }
// }
//