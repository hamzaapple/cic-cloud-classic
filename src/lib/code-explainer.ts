// /**
//  * Smart W3-Style Step-by-Step Code Explainer for CIC Cloud's 4 Coding Tracks
//  * (C# / WinForms File Processing, 8086 Assembly, and C).
//  *
//  * Groups multi-line code into 2–7 bite-sized logical steps with 1-based line ranges
//  * and clear English + natural Egyptian/Arabic explanations so students never face
//  * an unexplained wall of code.
//  */
//
// import type { CodeStepExplanation } from "@/data/csharp-w3-types";
//
// export type ExplainerLanguage = "csharp" | "c" | "assembly";
//
// interface ClassifiedLine {
//   lineNum: number;
//   bucket: string;
//   titleEn: string;
//   titleAr: string;
//   explainEn: string;
//   explainAr: string;
// }
//
// /** Format 1-based line numbers compactly: [8] -> "سطر 8", [8, 9, 10] -> "السطور 8–10" */
// export function formatLineRange(lines: number[], isAr: boolean): string {
//   if (!lines.length) return "";
//   const sorted = Array.from(new Set(lines)).sort((a, b) => a - b);
//   const ranges: string[] = [];
//   let start = sorted[0];
//   let prev = sorted[0];
//   for (let i = 1; i < sorted.length; i++) {
//     if (sorted[i] === prev + 1) {
//       prev = sorted[i];
//     } else {
//       ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
//       start = sorted[i];
//       prev = sorted[i];
//     }
//   }
//   ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
//   const joined = ranges.join(", ");
//   if (sorted.length === 1) {
//     return isAr ? `سطر ${joined}` : `Line ${joined}`;
//   }
//   return isAr ? `السطور ${joined}` : `Lines ${joined}`;
// }
//
// function classifyAsmLine(raw: string, lineNum: number, nextRaw: string): ClassifiedLine | null {
//   const noComment = raw.split(";")[0].trim();
//   if (!noComment) return null;
//   const lower = noComment.toLowerCase();
//
//   // DOS exit pattern: mov ah, 4ch followed by int 21h
//   if (
//     /^mov\s+ah\s*,\s*(?:4ch|0x4c|76)\b/.test(lower) ||
//     (/^int\s+21h\b/.test(lower) && /4ch|exit/i.test(raw)) ||
//     lower === "end" ||
//     /^end\s+\w+/.test(lower)
//   ) {
//     return {
//       lineNum,
//       bucket: "asm_exit",
//       titleEn: "Terminate Program Safely (DOS Exit)",
//       titleAr: "إنهاء البرنامج والعودة لنظام التشغيل",
//       explainEn: "Sets AH = 4Ch and calls INT 21h to cleanly exit the 8086 program back to DOS (END marks assembly end).",
//       explainAr: "يضع القيمة 4Ch في المسجّل AH ويستدعي المقاطعة INT 21h لإنهاء البرنامج بأمان (و END تنهي ملف الكود).",
//     };
//   }
//
//   if (/^\.(model|stack|data)\b/.test(lower) || /\b(db|dw|dd|dq|equ)\b/.test(lower)) {
//     return {
//       lineNum,
//       bucket: "asm_data",
//       titleEn: "Memory Model & Data Variables (.data)",
//       titleAr: "تحديد نموذج الذاكرة وتعريف المتغيرات (.data)",
//       explainEn: "Configures the 8086 memory model (.model small) and reserves variables/arrays in memory using DB (1 byte) or DW (2 bytes).",
//       explainAr: "يحدد نموذج الذاكرة ويحجز المتغيرات والمصفوفات في قسم .data باستخدام DB (بايت واحد) أو DW (كلمتان/2 بايت).",
//     };
//   }
//
//   if (
//     /^\.code\b/.test(lower) ||
//     /^mov\s+ax\s*,\s*@data\b/.test(lower) ||
//     /^mov\s+ds\s*,\s*ax\b/.test(lower)
//   ) {
//     return {
//       lineNum,
//       bucket: "asm_code_init",
//       titleEn: "Start Code & Initialize Data Segment (DS)",
//       titleAr: "بداية الكود وتهيئة مسجّل البيانات (DS)",
//       explainEn: "Loads @data into AX then moves AX into DS — required because 8086 cannot move an immediate segment address directly into DS.",
//       explainAr: "ينقل عنوان قسم البيانات @data إلى AX ثم إلى DS — لأن معالج 8086 لا يسمح بتحميل عنوان مباشر إلى DS.",
//     };
//   }
//
//   if (/^int\s+21h\b/.test(lower) || (/^mov\s+ah\s*,\s*(?:0?1h|0?2h|0?9h|1|2|9)\b/.test(lower) && /int\s+21h/i.test(nextRaw))) {
//     return {
//       lineNum,
//       bucket: "asm_io",
//       titleEn: "DOS Interrupt I/O (INT 21h)",
//       titleAr: "الإدخال أو الطباعة عبر مقاطعة DOS (INT 21h)",
//       explainEn: "Selects a DOS service in AH (01h read char, 02h print char in DL, 09h print '$' string at DX) and executes INT 21h.",
//       explainAr: "يحدد رقم الخدمة في AH (مثل 01h لقراءة حرف، 02h لطباعة حرف في DL، 09h لطباعة نص ينتهي بـ $) ثم ينفّذ INT 21h.",
//     };
//   }
//
//   if (/^(and|or|xor|not|test)\b/.test(lower)) {
//     return {
//       lineNum,
//       bucket: "asm_logic",
//       titleEn: "Bitwise Logic Operations (AND / OR / XOR / NOT)",
//       titleAr: "العمليات المنطقية على البتّات (AND / OR / XOR / NOT)",
//       explainEn: "Applies bit-by-bit logic between destination and source operands and updates CPU flags (ZF, SF, PF).",
//       explainAr: "ينفّذ العمليات المنطقية بتّاً ببتّ بين المعاملين ويحدّث أعلام المعالج (Flags) مثل ZF و SF.",
//     };
//   }
//
//   if (/^(shl|shr|sal|sar|rol|ror|rcl|rcr)\b/.test(lower)) {
//     return {
//       lineNum,
//       bucket: "asm_shift",
//       titleEn: "Shift & Rotate Bits (SHL / SHR / ROL / ROR)",
//       titleAr: "إزاحة وتدوير البتّات (SHL / SHR / ROL / ROR)",
//       explainEn: "Shifts or rotates register bits left/right (count in CL or 1); shifting left multiplies by 2 and shifting right divides by 2.",
//       explainAr: "يزيح أو يدوّر البتّات يميناً أو يساراً (عدد المرات في CL أو 1)؛ الإزاحة لليسار تضرب في 2 ولليمين تقسم على 2.",
//     };
//   }
//
//   if (/^(add|sub|inc|dec|mul|imul|div|idiv|neg)\b/.test(lower)) {
//     return {
//       lineNum,
//       bucket: "asm_arith",
//       titleEn: "Arithmetic Computation (ADD / SUB / MUL / DIV)",
//       titleAr: "تنفيذ العمليات الحسابية (ADD / SUB / MUL / DIV)",
//       explainEn: "Computes arithmetic directly in CPU registers (MUL uses AL/AX; DIV stores quotient in AL/AX and remainder in AH/DX).",
//       explainAr: "ينفّذ الحسابات داخل المسجّلات (الضرب MUL يستخدم AL/AX، والقسمة DIV تضع الناتج في AL/AX والباقي في AH/DX).",
//     };
//   }
//
//   if (/^[a-z_]\w*:$/.test(lower) || /^(cmp|jmp|je|jne|jz|jnz|jg|jge|jl|jle|ja|jae|jb|jbe|jc|jnc)\b/.test(lower)) {
//     return {
//       lineNum,
//       bucket: "asm_branch",
//       titleEn: "Compare & Conditional Jump (CMP / Label)",
//       titleAr: "المقارنة والتفرّع الشرطي (CMP والقفز)",
//       explainEn: "Compares two values by subtracting them internally to set Flags, then jumps to the target label if the condition matches.",
//       explainAr: "يقارن بين القيمتين لضبط الأعلام (Flags)، ثم يقفز إلى العنوان (Label) المناسب حسب نتيجة المقارنة.",
//     };
//   }
//
//   if (/^loop\w*\b/.test(lower)) {
//     return {
//       lineNum,
//       bucket: "asm_loop",
//       titleEn: "Repeat Loop with CX Counter (LOOP)",
//       titleAr: "تكرار الحلقة بالعداد CX (تعليمة LOOP)",
//       explainEn: "Automatically decrements CX by 1 and jumps back to the loop label as long as CX is not zero.",
//       explainAr: "ينقص العداد CX بمقدار 1 تلقائياً ويعود لبداية الحلقة طالما أن CX لا يساوي صفراً.",
//     };
//   }
//
//   if (/^(mov|xchg|lea|push|pop)\b/.test(lower)) {
//     return {
//       lineNum,
//       bucket: "asm_move",
//       titleEn: "Load / Move / Swap Registers (MOV / XCHG / LEA)",
//       titleAr: "تحميل ونقل البيانات بين المسجّلات والذاكرة",
//       explainEn: "Copies values or memory addresses into CPU registers (or exchanges two operands with XCHG) to prepare for computation.",
//       explainAr: "ينقل القيم أو عناوين الذاكرة إلى المسجّلات (أو يبدّل قيمتين بـ XCHG) تمهيداً لتنفيذ المطلوب.",
//     };
//   }
//
//   return null;
// }
//
// function classifyCLine(raw: string, lineNum: number): ClassifiedLine | null {
//   const t = raw.trim();
//   if (!t || t === "{" || t === "}" || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) {
//     return null;
//   }
//
//   if (/^#\s*(include|define)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "c_headers",
//       titleEn: "Include Standard Header / Macro",
//       titleAr: "تضمين المكتبة القياسية (#include)",
//       explainEn: "Includes standard library declarations (like stdio.h for printf/scanf or string.h/math.h) before compilation.",
//       explainAr: "يضمّن ملفات الرأس القياسية (مثل stdio.h لاستخدام printf و scanf) قبل ترجمة البرنامج.",
//     };
//   }
//
//   if (/^int\s+main\s*\(/.test(t)) {
//     return {
//       lineNum,
//       bucket: "c_main",
//       titleEn: "Program Entry Point: main()",
//       titleAr: "نقطة بداية تنفيذ البرنامج: main()",
//       explainEn: "Every C program begins executing inside main(); code inside its curly braces { } runs step by step.",
//       explainAr: "أي برنامج C يبدأ تنفيذه من الدالة main()، وكل الأوامر داخل الأقواس { } تتنفذ بالترتيب.",
//     };
//   }
//
//   if (/^return\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "c_return",
//       titleEn: "Return Value & Finish Function",
//       titleAr: "إرجاع القيمة وإنهاء الدالة (return)",
//       explainEn: "Sends the result back to the caller (return 0 in main tells the OS the program finished with no errors).",
//       explainAr: "يرجع القيمة الناتجة وينهي الدالة (و return 0 داخل main معناها إن البرنامج انتهى بنجاح بدون أخطاء).",
//     };
//   }
//
//   if (/\b(scanf|fgets|getchar)\s*\(/.test(t)) {
//     return {
//       lineNum,
//       bucket: "c_input",
//       titleEn: "Read User Input (scanf / fgets)",
//       titleAr: "قراءة مدخلات المستخدم (scanf / fgets)",
//       explainEn: "Reads typed input from the user and stores it into variables (remember '&' with scanf for numeric/char variables).",
//       explainAr: "يقرأ البيانات من المستخدم ويخزنها في المتغيرات (لاحظ استخدام & مع scanf لتمرير عنوان المتغير في الذاكرة).",
//     };
//   }
//
//   if (/\b(printf|puts|putchar)\s*\(/.test(t)) {
//     return {
//       lineNum,
//       bucket: "c_output",
//       titleEn: "Print Output to Screen (printf)",
//       titleAr: "طباعة النتيجة على الشاشة (printf)",
//       explainEn: "Displays formatted text and variable values using format specifiers (%d int, %f float, %c char, %s string).",
//       explainAr: "يطبع النص وقيم المتغيرات على الشاشة باستخدام محددات التنسيق (%d للصحيح، %f للعشري، %c للحرف، %s للنص).",
//     };
//   }
//
//   if (/^(for|while|do)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "c_loop",
//       titleEn: "Loop Structure (for / while)",
//       titleAr: "حلقة التكرار (for / while)",
//       explainEn: "Repeats the block of statements while the loop condition remains true.",
//       explainAr: "تكرر تنفيذ الأوامر بداخلها طالما شرط التكرار ما زال صحيحاً.",
//     };
//   }
//
//   if (/^(if|else|switch|case|default)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "c_branch",
//       titleEn: "Conditional Decision (if / else / switch)",
//       titleAr: "فحص الشرط واتخاذ القرار (if / else / switch)",
//       explainEn: "Checks the condition and executes the matching branch of code.",
//       explainAr: "يفحص الشرط المنطقي وينفّذ الفرع المطابق له فقط.",
//     };
//   }
//
//   if (/^(struct|typedef|enum)\b/.test(t) || /^(void|int|float|double|char|long)\s+[A-Za-z_]\w*\s*\([^;]*\)\s*\{?$/.test(t)) {
//     return {
//       lineNum,
//       bucket: "c_def",
//       titleEn: "Define Function / Custom Structure",
//       titleAr: "تعريف دالة أو هيكل بيانات (Function / struct)",
//       explainEn: "Declares a reusable function or grouped data structure that can be called from main().",
//       explainAr: "يعرّف دالة قابلة لإعادة الاستخدام أو هيكل بيانات (struct) يمكن استدعاؤه من داخل main().",
//     };
//   }
//
//   if (/^(const\s+)?(unsigned\s+|signed\s+|long\s+|short\s+)?(int|float|double|char|bool|_Bool|void)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "c_vars",
//       titleEn: "Declare & Initialize Variables / Arrays",
//       titleAr: "تعريف المتغيرات وتهيئة قيمها",
//       explainEn: "Allocates typed variables, arrays, or pointers in memory and assigns their initial values.",
//       explainAr: "يحجز متغيرات أو مصفوفات أو مؤشرات بنوع بيانات محدد ويضع فيها القيم الابتدائية.",
//     };
//   }
//
//   return {
//     lineNum,
//     bucket: "c_logic",
//     titleEn: "Update Variables & Compute Result",
//     titleAr: "تنفيذ العملية وتحديث المتغيرات",
//     explainEn: "Performs the assignment, calculation, or function call needed for the algorithm.",
//     explainAr: "ينفّذ الحساب أو التعديل أو استدعاء الدالة المطلوب في هذه الخطوة.",
//   };
// }
//
// function classifyCSharpLine(raw: string, lineNum: number): ClassifiedLine | null {
//   const t = raw.trim();
//   if (!t || t === "{" || t === "}" || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) {
//     return null;
//   }
//
//   // Boilerplate header: using / namespace / class Program / static void Main
//   if (
//     /^using\s+[A-Za-z0-9_.]+;/.test(t) ||
//     /^namespace\s+/.test(t) ||
//     /^(?:public\s+|internal\s+)?class\s+Program\b/.test(t) ||
//     /^static\s+void\s+Main\b/.test(t)
//   ) {
//     return {
//       lineNum,
//       bucket: "cs_setup",
//       titleEn: "Program Setup & Main() Entry",
//       titleAr: "تجهيز البرنامج ونقطة البداية Main()",
//       explainEn: "Imports required namespaces (System / System.IO) and defines the entry point where execution begins.",
//       explainAr: "يستورد المكتبات اللازمة (مثل System و System.IO) ويعرّف نقطة بداية تنفيذ البرنامج.",
//     };
//   }
//
//   // WinForms Event Handler & KeyDown Enter check
//   if (/^private\s+void\s+\w+_(?:Click|KeyDown|Load|CheckedChanged)\b/.test(t) || /e\.KeyCode\s*==\s*Keys\.Enter/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_event",
//       titleEn: "Handle User Event (Click / Enter Key)",
//       titleAr: "التقاط حدث المستخدم (ضغط الزر أو Enter)",
//       explainEn: "Runs automatically when the user clicks the button or presses Enter inside the TextBox.",
//       explainAr: "يعمل تلقائياً عند ضغط المستخدم على الزر أو ضغط مفتاح Enter داخل مربع النص.",
//     };
//   }
//
//   // OpenFileDialog
//   if (/\bOpenFileDialog\b|\bShowDialog\s*\(|\bDialogResult\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_ofd",
//       titleEn: "Open File Picker Dialog (OpenFileDialog)",
//       titleAr: "فتح نافذة اختيار الملف (OpenFileDialog)",
//       explainEn: "Shows the Windows file selector dialog and checks whether the user chose a file or pressed Cancel.",
//       explainAr: "يعرض نافذة اختيار الملف من الجهاز ويتأكد هل اختار المستخدم ملفاً أم ضغط إلغاء (Cancel).",
//     };
//   }
//
//   // System.IO.File static helpers
//   if (/\bFile\.(Exists|Copy|Move|Delete|GetCreationTime|GetLastWriteTime|GetLastAccessTime|Create)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_file_static",
//       titleEn: "Check or Manage File via File Class",
//       titleAr: "التحقق من الملف أو إدارته عبر كلاس File",
//       explainEn: "Uses static System.IO.File methods (Exists, Copy, Move, Delete, metadata timestamps) safely before/during file work.",
//       explainAr: "يستخدم دوال كلاس File الثابتة (مثل File.Exists للتأكد من وجود الملف، أو النسخ والنقل ومعرفة تواريخ الملف).",
//     };
//   }
//
//   // FileStream / StreamReader / StreamWriter creation
//   if (/\bnew\s+(FileStream|StreamReader|StreamWriter)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_stream_open",
//       titleEn: "Open FileStream & Wrap with Reader/Writer",
//       titleAr: "فتح الملف بـ FileStream وتغليفه بـ StreamReader/Writer",
//       explainEn: "Connects to the physical file with the chosen FileMode & FileAccess, then wraps it in a text StreamReader or StreamWriter.",
//       explainAr: "يفتح اتصالاً بالملف حسب الوضع FileMode والصلاحية FileAccess، ثم يغلّفه بـ StreamReader للقراءة أو StreamWriter للكتابة.",
//     };
//   }
//
//   // Seek / Position
//   if (/\.Seek\s*\(|\.Position\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_seek",
//       titleEn: "Move File Pointer (Seek / Byte Offset)",
//       titleAr: "تحريك مؤشر الملف بالبايت (Seek)",
//       explainEn: "Jumps the file read/write pointer directly to a specific byte offset (SeekOrigin.Begin / Current / End).",
//       explainAr: "ينقل مؤشر القراءة أو الكتابة مباشرة لموقع محدد بالبايت داخل الملف (من البداية أو الموقع الحالي أو النهاية).",
//     };
//   }
//
//   // Reading from stream
//   if (/\.(ReadToEnd|ReadLine|Read)\s*\(/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_read",
//       titleEn: "Read Text / Record from File",
//       titleAr: "قراءة المحتوى أو السجل من الملف",
//       explainEn: "Reads either the entire file at once (ReadToEnd) or one record/line at a time (ReadLine) until null (EOF).",
//       explainAr: "يقرأ محتوى الملف بالكامل دفعة واحدة (ReadToEnd) أو سطراً بسجل واحد في كل مرة (ReadLine) حتى نهاية الملف (null).",
//     };
//   }
//
//   // Writing / Flushing to stream
//   if (/\.(WriteLine|Write|Flush)\s*\(/.test(t) && !/Console\./.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_write",
//       titleEn: "Write Data & Flush Buffer to Disk",
//       titleAr: "الكتابة في الملف وتفريغ الـ Buffer (Write / Flush)",
//       explainEn: "Writes formatted text/record to the stream; Flush() pushes buffered data immediately to disk without closing the file.",
//       explainAr: "يكتب النص أو السجل في الملف، وأمر Flush() يضمن حفظ البيانات على القرص فوراً بدون إغلاق الملف.",
//     };
//   }
//
//   // Closing streams
//   if (/\.Close\s*\(/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_close",
//       titleEn: "Close Reader/Writer First, Then FileStream",
//       titleAr: "إغلاق القارئ/الكاتب أولاً ثم FileStream",
//       explainEn: "Always close the outer StreamReader/StreamWriter before closing the underlying FileStream to flush data and free OS locks.",
//       explainAr: "مهم جداً إغلاق الـ StreamReader أو StreamWriter أولاً قبل FileStream لحفظ البيانات وتحرير الملف من النظام.",
//     };
//   }
//
//   // Record formatting: Split, PadRight, Substring, LastIndexOf, StartsWith("*")
//   if (/\.(Split|PadRight|Substring|LastIndexOf|StartsWith|Trim|Length)\b/.test(t) && !/Console\.WriteLine/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_record_fmt",
//       titleEn: "Parse or Format Record Fields",
//       titleAr: "تقطيع أو تنسيق حقول السجل (Split / PadRight)",
//       explainEn: "Splits a delimited record into fields, checks for the '*' deletion marker, or pads keys/offsets to a fixed width.",
//       explainAr: "يقسّم السجل إلى حقول بالفاصل، أو يفحص علامة الحذف '*'، أو يضبط طول السجل ليكون ثابت العرض.",
//     };
//   }
//
//   // MessageBox
//   if (/\bMessageBox\.Show\s*\(/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_msgbox",
//       titleEn: "Show Modal Alert (MessageBox.Show)",
//       titleAr: "عرض رسالة تنبيه للمستخدم (MessageBox)",
//       explainEn: "Displays a popup notification to inform the user about success, validation, or missing files.",
//       explainAr: "يظهر نافذة تنبيه للمستخدم لإخباره بنجاح العملية أو وجود خطأ أو عدم وجود الملف.",
//     };
//   }
//
//   // UI Control updates: Focus / Clear / Enabled
//   if (/\.(Focus|Clear)\s*\(|\.(Enabled|Visible)\s*=/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_ui",
//       titleEn: "Update Form Controls (Clear / Focus / Enabled)",
//       titleAr: "تحديث أدوات الشاشة (تنظيف أو نقل المؤشر)",
//       explainEn: "Clears text boxes, shifts keyboard focus to the next input field, or enables/disables buttons.",
//       explainAr: "ينظف مربعات النص، أو ينقل مؤشر الكتابة للحقل التالي، أو يفعّل/يعطّل الأزرار على الشاشة.",
//     };
//   }
//
//   // Console input
//   if (/Console\.ReadLine\s*\(/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_input",
//       titleEn: "Read User Input (Console.ReadLine)",
//       titleAr: "قراءة إدخال المستخدم (Console.ReadLine)",
//       explainEn: "Reads a line of text typed by the user (and converts it with int.Parse / Convert when a number is needed).",
//       explainAr: "يقرأ سطراً نصياً من المستخدم (ويحوّله لرقم باستخدام int.Parse أو Convert عند الحاجة).",
//     };
//   }
//
//   // Console output
//   if (/Console\.(WriteLine|Write)\s*\(/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_output",
//       titleEn: "Print Output (Console.WriteLine)",
//       titleAr: "طباعة النتيجة (Console.WriteLine)",
//       explainEn: "Prints text and computed values to the output console so you can verify the result.",
//       explainAr: "يطبع النص والنتائج المحسوبة على شاشة المخرجات لتتأكد من سير الكود.",
//     };
//   }
//
//   // OOP class / constructor / interface / method definition
//   if (/^(public|private|protected|internal|abstract|sealed|static|virtual|override)\s+/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_oop_member",
//       titleEn: "Define Class, Method, or Member",
//       titleAr: "تعريف كلاس أو دالة أو خاصية (OOP)",
//       explainEn: "Declares a class, constructor, property, or method that encapsulates behavior and data.",
//       explainAr: "يعرّف كلاساً أو دالة بناء (Constructor) أو دالة/خاصية تنظّم البيانات والسلوك.",
//     };
//   }
//
//   // Loops
//   if (/^(for|foreach|while|do)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_loop",
//       titleEn: "Loop Over Records / Items (for / while)",
//       titleAr: "حلقة تكرار للمرور على السجلات أو العناصر",
//       explainEn: "Repeats the inner block across each item, index, or record until the stop condition is met.",
//       explainAr: "تكرر تنفيذ الأوامر بداخلها على كل عنصر أو سجل حتى يتحقق شرط التوقف.",
//     };
//   }
//
//   // Conditionals
//   if (/^(if|else|switch|case|default)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_branch",
//       titleEn: "Check Condition (if / else / switch)",
//       titleAr: "فحص الشرط واتخاذ القرار (if / else)",
//       explainEn: "Evaluates the condition and runs the matching code path (or handles the fallback else branch).",
//       explainAr: "يتحقق من الشرط وينفّذ المسار الصحيح (أو ينتقل للبديل داخل else لو لم يتحقق الشرط).",
//     };
//   }
//
//   // Exception handling
//   if (/^(try|catch|finally|throw)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_try",
//       titleEn: "Handle Runtime Errors (try / catch)",
//       titleAr: "معالجة الأخطاء بأمان (try / catch)",
//       explainEn: "Protects risky operations inside try and gracefully catches exceptions without crashing the app.",
//       explainAr: "يحمي العمليات الحساسة داخل try ويلتقط أي خطأ داخل catch بدون ما ينهار البرنامج.",
//     };
//   }
//
//   // Return
//   if (/^return\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_return",
//       titleEn: "Return Result from Method",
//       titleAr: "إرجاع النتيجة من الدالة (return)",
//       explainEn: "Exits the current method immediately and hands back the computed value.",
//       explainAr: "ينهي الدالة الحالية فوراً ويعيد القيمة الناتجة لمن استدعاها.",
//     };
//   }
//
//   // Variable / array declarations
//   if (/^(int|double|float|decimal|string|bool|char|long|var)\b/.test(t)) {
//     return {
//       lineNum,
//       bucket: "cs_vars",
//       titleEn: "Declare & Initialize Variables",
//       titleAr: "تعريف المتغيرات وتجهيز البيانات",
//       explainEn: "Creates typed variables or arrays and stores the initial values used in the next steps.",
//       explainAr: "ينشئ المتغيرات أو المصفوفات ويخزن فيها القيم الابتدائية التي سنستخدمها في الخطوات التالية.",
//     };
//   }
//
//   return {
//     lineNum,
//     bucket: "cs_logic",
//     titleEn: "Process & Update Values",
//     titleAr: "معالجة البيانات وتحديث القيم",
//     explainEn: "Executes the core update, assignment, or helper call for this step.",
//     explainAr: "ينفّذ التعديل أو العملية المطلوبة في هذه المرحلة من الكود.",
//   };
// }
//
// /**
//  * Generates clean, W3-style step-by-step explanations for any multi-line code snippet
//  * when explicit hand-authored `steps` are not provided.
//  */
// export function autoExplainCodeSteps(
//   code: string,
//   language: ExplainerLanguage
// ): CodeStepExplanation[] {
//   const lines = code.replace(/\r\n/g, "\n").split("\n");
//   if (lines.length > 1 && lines[lines.length - 1] === "") {
//     lines.pop();
//   }
//   if (lines.length < 3) return [];
//
//   const classified: ClassifiedLine[] = [];
//   for (let i = 0; i < lines.length; i++) {
//     const nextLine = lines[i + 1] || "";
//     const item =
//       language === "assembly"
//         ? classifyAsmLine(lines[i], i + 1, nextLine)
//         : language === "c"
//           ? classifyCLine(lines[i], i + 1)
//           : classifyCSharpLine(lines[i], i + 1);
//     if (item) classified.push(item);
//   }
//
//   if (classified.length === 0) return [];
//
//   // Merge consecutive lines sharing the same logical bucket
//   const merged: Array<CodeStepExplanation & { bucket: string }> = [];
//   for (const item of classified) {
//     const prev = merged[merged.length - 1];
//     if (prev && prev.bucket === item.bucket) {
//       prev.lines.push(item.lineNum);
//     } else {
//       merged.push({
//         bucket: item.bucket,
//         lines: [item.lineNum],
//         titleEn: item.titleEn,
//         titleAr: item.titleAr,
//         explainEn: item.explainEn,
//         explainAr: item.explainAr,
//       });
//     }
//   }
//
//   // If the snippet is very repetitive/long (>7 steps), keep the 7 most informative steps
//   // by merging adjacent identical or generic steps
//   while (merged.length > 7) {
//     // Prefer dropping/merging generic cs_logic / c_logic steps into neighbor first
//     const genericIdx = merged.findIndex(
//       (s, idx) => idx > 0 && (s.bucket === "cs_logic" || s.bucket === "c_logic")
//     );
//     if (genericIdx > 0) {
//       merged[genericIdx - 1].lines.push(...merged[genericIdx].lines);
//       merged.splice(genericIdx, 1);
//       continue;
//     }
//     // Otherwise merge the two smallest adjacent steps
//     let bestIdx = 1;
//     let bestLen = Infinity;
//     for (let i = 1; i < merged.length; i++) {
//       const combined = merged[i - 1].lines.length + merged[i].lines.length;
//       if (combined < bestLen) {
//         bestLen = combined;
//         bestIdx = i;
//       }
//     }
//     merged[bestIdx - 1].lines.push(...merged[bestIdx].lines);
//     merged.splice(bestIdx, 1);
//   }
//
//   return merged.map(({ lines: stepLines, titleEn, titleAr, explainEn, explainAr }) => ({
//     lines: stepLines,
//     titleEn,
//     titleAr,
//     explainEn,
//     explainAr,
//   }));
// }
//