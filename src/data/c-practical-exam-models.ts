/**
 * Comprehensive Self-Test Practical Exam Models for Year 1 Intro to CS (CS 101 — C Language).
 * 6 General Models ("اختبر نفسك — نماذج عملي شاملة") covering:
 *   Q1 (4 Marks): 2 Numbering System Conversions (Binary / Octal / Decimal / Hex) with Animated Step Visualizer
 *   Q2 Part A (2 Marks): Algorithm Design (Pseudocode / Flowchart interactive check + Animated Flowchart Stepper)
 *   Q2 Part B (4 Marks): C Implementation with Live Browser Compiler (`runCCode`) & Automated Test-Case Grading
 */

import type { CodeStepExplanation } from "./csharp-w3-types";

export type NumberBase = 2 | 8 | 10 | 16;

export interface ConversionQuestion {
  id: string;
  value: string;
  fromBase: NumberBase;
  toBase: NumberBase;
  answer: string;
}

export interface FlowchartNode {
  id: string;
  shape: "oval" | "parallelogram" | "rect" | "diamond";
  labelEn: string;
  labelAr: string;
  /** Optional branching labels if diamond */
  yesBranchText?: string;
  noBranchText?: string;
}

export interface AlgorithmTraceFrame {
  activeNodeId: string;
  activePseudoLine: number; // 1-based line in pseudocodeLines
  vars: Record<string, string>;
  noteEn: string;
  noteAr: string;
  outputSoFar?: string;
}

export interface CCodeTestCase {
  labelEn: string;
  labelAr: string;
  stdin: string;
  /** Expected pattern or substring matcher on program stdout */
  mustMatchRegex: string;
  /** Optional forbidden pattern (e.g., for Leap Year 2024 must NOT say "Not Leap") */
  mustNotMatchRegex?: string;
  expectedSummary: string;
}

export interface SampleIORun {
  input: string;
  output: string;
  noteEn?: string;
  noteAr?: string;
}

export interface CPracticalExamModel {
  id: string;
  number: number;
  titleAr: string;
  titleEn: string;
  shortTitleAr: string;
  shortTitleEn: string;
  badgeAr: string;
  badgeEn: string;
  algorithmArtifact: "pseudocode" | "flowchart" | "both";
  conversions: [ConversionQuestion, ConversionQuestion];
  taskPromptAr: string;
  taskPromptEn: string;
  taskBulletsAr: string[];
  taskBulletsEn: string[];
  sampleIO: string;
  /** Structured clickable Input -> Output examples shown clearly in Question 2 and the C editor */
  sampleRuns: SampleIORun[];
  /** Q2 Part A: Interactive Algorithm Logic Verification Question (2 marks) */
  algorithmCheckPromptAr: string;
  algorithmCheckPromptEn: string;
  algorithmCheckOptionsAr: string[];
  algorithmCheckOptionsEn: string[];
  algorithmCheckCorrectIdx: number;
  /** Full Pseudocode lines (1-based indexed for synchronized animation) */
  pseudocodeLines: string[];
  /** Flowchart nodes rendered as crisp standard shapes */
  flowchartNodes: FlowchartNode[];
  /** Live animated execution trace over a concrete sample input */
  traceInputLabelAr: string;
  traceInputLabelEn: string;
  traceFrames: AlgorithmTraceFrame[];
  /** Starter C skeleton inside the student's code editor */
  starterCode: string;
  defaultStdin: string;
  /** Auto-grading test cases executed via runCCode() */
  testCases: CCodeTestCase[];
  /** Clean reference C solution + line-by-line interactive explanations */
  modelSolutionCode: string;
  modelSolutionSteps: CodeStepExplanation[];
}

export function normalizeConversionAnswer(raw: string, toBase: NumberBase): string {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[\s_,()]/g, "")
    .replace(/^0X/, "")
    .replace(/^0B/, "");
  if (!cleaned) return "";
  if (toBase === 2 || toBase === 8 || toBase === 10 || toBase === 16) {
    const stripped = cleaned.replace(/^0+/, "");
    return stripped === "" ? "0" : stripped;
  }
  return cleaned;
}

export function isConversionCorrect(typed: string, expected: string, toBase: NumberBase): boolean {
  const normTyped = normalizeConversionAnswer(typed, toBase);
  const normExp = normalizeConversionAnswer(expected, toBase);
  return normTyped !== "" && normTyped === normExp;
}

export function evaluateTestCaseOutput(stdout: string, tc: CCodeTestCase): boolean {
  const mustOk = new RegExp(tc.mustMatchRegex, "i").test(stdout);
  if (!mustOk) return false;
  if (tc.mustNotMatchRegex && new RegExp(tc.mustNotMatchRegex, "i").test(stdout)) {
    return false;
  }
  return true;
}

export const C_PRACTICAL_EXAM_MODELS: CPracticalExamModel[] = [
  // ===================== MODEL 1: FACTORIAL =====================
  {
    id: "model-factorial",
    number: 1,
    titleAr: "نموذج (1): حساب المضروب (Factorial n!) وتحويل الأنظمة",
    titleEn: "Model (1): Factorial (n!) & Numbering System Conversions",
    shortTitleAr: "حساب المضروب (n!)",
    shortTitleEn: "Factorial (n!)",
    badgeAr: "Pseudocode + Loop",
    badgeEn: "Pseudocode + Loop",
    algorithmArtifact: "pseudocode",
    conversions: [
      { id: "m1_c1", value: "1100111", fromBase: 2, toBase: 10, answer: "103" },
      { id: "m1_c2", value: "130", fromBase: 10, toBase: 16, answer: "82" },
    ],
    taskPromptAr: "اكتب خوارزمية (Pseudocode) ثم برنامجاً بلغة C يستقبل عدداً صحيحاً موجباً n من المستخدم ويحسب ويطبع مضروب العدد (n!).",
    taskPromptEn: "Write the Pseudocode algorithm and implement a C program that reads an integer n from the user and computes its factorial (n!).",
    taskBulletsAr: [
      "استقبل الرقم الصحيح n من المستخدم باستخدام scanf.",
      "ابدأ متغير الناتج fact = 1 واستخدم حلقة تكرار (for أو while) للضرب من 1 حتى n.",
      "اطبع الناتج النهائي على الشاشة (مثال: عند إدخال 4 يكون الناتج 24).",
    ],
    taskBulletsEn: [
      "Read an integer n from the user with scanf.",
      "Initialize fact = 1 and use a loop (for / while) multiplying i from 1 to n.",
      "Print the final factorial (Example: Input 4 → Output 24).",
    ],
    sampleIO: "Input: 4  →  Output: 24",
    sampleRuns: [
      { input: "4", output: "Factorial = 24", noteEn: "4! = 1 × 2 × 3 × 4 = 24", noteAr: "مضروب 4 = 1×2×3×4 = 24" },
      { input: "5", output: "Factorial = 120", noteEn: "5! = 1 × 2 × 3 × 4 × 5 = 120", noteAr: "مضروب 5 = 120" },
      { input: "0", output: "Factorial = 1", noteEn: "Base case: 0! = 1", noteAr: "حالة خاصة: مضروب الصفر 0! = 1" },
    ],
    algorithmCheckPromptAr: "لماذا نبدأ متغير المضروب بـ fact = 1 وليس fact = 0 قبل بداية الحلقة؟",
    algorithmCheckPromptEn: "Why MUST we initialize fact = 1 instead of fact = 0 before starting the loop?",
    algorithmCheckOptionsAr: [
      "لأن 1 هو المحايد الضربي؛ لو بدأنا بـ 0 فحاصل ضرب أي رقم في 0 سيظل 0 دائماً!",
      "لأن لغة C تمنع تخزين الرقم 0 في المتغيرات من نوع int أو long.",
      "لأن المضروب يبدأ دائماً بالجمع وليس بالضرب.",
      "لأن الحلقة for لا تعمل إذا كانت قيمة fact تساوي 0.",
    ],
    algorithmCheckOptionsEn: [
      "1 is the multiplicative identity; starting at 0 makes every product stay 0 forever!",
      "C forbids storing 0 inside int or long variables.",
      "Factorial uses addition instead of multiplication.",
      "A for loop cannot run if fact equals 0.",
    ],
    algorithmCheckCorrectIdx: 0,
    pseudocodeLines: [
      "1. START",
      "2. READ n",
      "3. SET fact = 1, i = 1",
      "4. WHILE i <= n DO",
      "5.     fact = fact * i",
      "6.     i = i + 1",
      "7. END WHILE",
      "8. PRINT fact",
      "9. END",
    ],
    flowchartNodes: [
      { id: "start", shape: "oval", labelEn: "START", labelAr: "البداية (START)" },
      { id: "read", shape: "parallelogram", labelEn: "READ n", labelAr: "اقرأ n" },
      { id: "init", shape: "rect", labelEn: "fact = 1, i = 1", labelAr: "fact = 1, i = 1" },
      { id: "cond", shape: "diamond", labelEn: "i <= n ?", labelAr: "هل i <= n ؟", yesBranchText: "Yes", noBranchText: "No" },
      { id: "body", shape: "rect", labelEn: "fact = fact * i ; i = i + 1", labelAr: "fact = fact * i ; i++" },
      { id: "print", shape: "parallelogram", labelEn: "PRINT fact", labelAr: "اطبع fact" },
      { id: "end", shape: "oval", labelEn: "END", labelAr: "النهاية (END)" },
    ],
    traceInputLabelAr: "تتبّع حي بالمدخل: n = 4",
    traceInputLabelEn: "Live Trace with Input: n = 4",
    traceFrames: [
      { activeNodeId: "start", activePseudoLine: 1, vars: {}, noteEn: "Program starts executing.", noteAr: "بداية تنفيذ الخوارزمية." },
      { activeNodeId: "read", activePseudoLine: 2, vars: { n: "4" }, noteEn: "User enters n = 4.", noteAr: "المستخدم يُدخل n = 4." },
      { activeNodeId: "init", activePseudoLine: 3, vars: { n: "4", fact: "1", i: "1" }, noteEn: "Initialize fact = 1 and counter i = 1.", noteAr: "تهيئة fact = 1 والعداد i = 1." },
      { activeNodeId: "cond", activePseudoLine: 4, vars: { n: "4", fact: "1", i: "1" }, noteEn: "Check 1 <= 4 → TRUE! Enter loop.", noteAr: "فحص الشرط 1 <= 4 ← صحيح! ندخل الحلقة." },
      { activeNodeId: "body", activePseudoLine: 5, vars: { n: "4", fact: "1 × 1 = 1", i: "2" }, noteEn: "Pass 1: fact = 1 * 1 = 1, then i becomes 2.", noteAr: "لفة 1: fact = 1 × 1 = 1 ثم يزيد i إلى 2." },
      { activeNodeId: "body", activePseudoLine: 5, vars: { n: "4", fact: "1 × 2 = 2", i: "3" }, noteEn: "Pass 2: fact = 1 * 2 = 2, then i becomes 3.", noteAr: "لفة 2: fact = 1 × 2 = 2 ثم يزيد i إلى 3." },
      { activeNodeId: "body", activePseudoLine: 5, vars: { n: "4", fact: "2 × 3 = 6", i: "4" }, noteEn: "Pass 3: fact = 2 * 3 = 6, then i becomes 4.", noteAr: "لفة 3: fact = 2 × 3 = 6 ثم يزيد i إلى 4." },
      { activeNodeId: "body", activePseudoLine: 5, vars: { n: "4", fact: "6 × 4 = 24", i: "5" }, noteEn: "Pass 4: fact = 6 * 4 = 24, then i becomes 5.", noteAr: "لفة 4: fact = 6 × 4 = 24 ثم يزيد i إلى 5." },
      { activeNodeId: "cond", activePseudoLine: 4, vars: { n: "4", fact: "24", i: "5" }, noteEn: "Check 5 <= 4 → FALSE! Exit loop.", noteAr: "فحص الشرط 5 <= 4 ← خطأ! نخرج من الحلقة." },
      { activeNodeId: "print", activePseudoLine: 8, vars: { n: "4", fact: "24" }, noteEn: "Print final result: 24.", noteAr: "طباعة النتيجة النهائية: 24.", outputSoFar: "Factorial = 24" },
      { activeNodeId: "end", activePseudoLine: 9, vars: { n: "4", fact: "24" }, noteEn: "Algorithm terminates cleanly!", noteAr: "نهاية البرنامج بنجاح!", outputSoFar: "Factorial = 24" },
    ],
    starterCode: `#include <stdio.h>

int main() {
    int n;
    long fact = 1;
    scanf("%d", &n);

    // Write a loop (for / while) to calculate n! here
    

    printf("Factorial = %ld\\n", fact);
    return 0;
}`,
    defaultStdin: "4",
    testCases: [
      { labelEn: "n = 4 → 24", labelAr: "اختبار n = 4 (الناتج 24)", stdin: "4", mustMatchRegex: "\\b24\\b", expectedSummary: "24" },
      { labelEn: "n = 5 → 120", labelAr: "اختبار n = 5 (الناتج 120)", stdin: "5", mustMatchRegex: "\\b120\\b", expectedSummary: "120" },
      { labelEn: "n = 0 → 1", labelAr: "اختبار n = 0 (الناتج 1)", stdin: "0", mustMatchRegex: "\\b1\\b", expectedSummary: "1" },
    ],
    modelSolutionCode: `#include <stdio.h>

int main() {
    int n;
    long fact = 1;
    scanf("%d", &n);

    for (int i = 1; i <= n; i++) {
        fact = fact * i;
    }

    printf("Factorial = %ld\\n", fact);
    return 0;
}`,
    modelSolutionSteps: [
      { lines: [1, 3], titleEn: "Include stdio.h & Start main()", titleAr: "تضمين stdio.h وبداية main()", explainEn: "Includes standard I/O for scanf and printf.", explainAr: "يضمّن مكتبة الإدخال والإخراج القياسية لاستخدام scanf و printf." },
      { lines: [4, 5, 6], titleEn: "Declare n, Initialize fact = 1 & Read Input", titleAr: "تعريف n وتهيئة fact = 1 وقراءة المدخل", explainEn: "Uses long fact = 1 (multiplicative identity) and reads integer n with scanf.", explainAr: "نهيّئ fact = 1 (المحايد الضربي) ونقرأ العدد n من المستخدم بـ scanf." },
      { lines: [8, 9, 10], titleEn: "Multiply i = 1..n Inside for Loop", titleAr: "ضرب الأعداد من 1 إلى n داخل حلقة for", explainEn: "Repeats fact = fact * i for each i from 1 to n (for n = 0 the loop runs 0 times, keeping fact = 1!).", explainAr: "تكرر ضرب fact في i من 1 حتى n (ولو n = 0 لا تعمل الحلقة فيظل الناتج 1 وهو الصحيح لـ 0!)." },
      { lines: [12, 13], titleEn: "Print Result (%ld) & Return 0", titleAr: "طباعة الناتج وإنهاء البرنامج", explainEn: "Prints the final factorial using %ld for long integer and exits with 0.", explainAr: "يطبع المضروب النهائي باستخدام %ld للنوع long ثم ينهي البرنامج بـ return 0." },
    ],
  },

  // ===================== MODEL 2: SIMPLE CALCULATOR (SWITCH) =====================
  {
    id: "model-calculator",
    number: 2,
    titleAr: "نموذج (2): الآلة الحاسبة البسيطة بـ switch وتحويل الأنظمة",
    titleEn: "Model (2): Simple Calculator (switch) & Number Conversions",
    shortTitleAr: "الآلة الحاسبة (switch)",
    shortTitleEn: "Calculator (switch)",
    badgeAr: "Pseudocode + switch",
    badgeEn: "Pseudocode + switch",
    algorithmArtifact: "pseudocode",
    conversions: [
      { id: "m2_c1", value: "101010", fromBase: 2, toBase: 8, answer: "52" },
      { id: "m2_c2", value: "46F", fromBase: 16, toBase: 10, answer: "1135" },
    ],
    taskPromptAr: "صمّم برنامج آلة حاسبة بسيطة تتيح للمستخدم الجمع (+) والطرح (-) والضرب (*) والقسمة (/) لرقمين باستخدام جملة switch.",
    taskPromptEn: "Create a simple calculator program that takes two numbers and an operator (+, -, *, /) from the user and computes the result using a switch statement.",
    taskBulletsAr: [
      "استقبل رقمين عشريين (double أو float) من المستخدم.",
      "استقبل رمز العملية الحسابية (+ أو - أو * أو /) في متغير char.",
      "نفّذ العملية المختارة باستخدام switch مع التحقق من القسمة على صفر ووضع break بعد كل case.",
    ],
    taskBulletsEn: [
      "Take 2 numbers from the user.",
      "Take the operator (+, -, *, /) from the user (use \" %c\" in scanf!).",
      "Perform the selected operation using switch (with divide-by-zero check & break).",
    ],
    sampleIO: "Input: 10 5 +  →  Output: Result = 15.00",
    sampleRuns: [
      { input: "10 5 +", output: "Result = 15.00", noteEn: "Addition (+)", noteAr: "جمع (+)" },
      { input: "12 4 *", output: "Result = 48.00", noteEn: "Multiplication (*)", noteAr: "ضرب (*)" },
      { input: "20 4 /", output: "Result = 5.00", noteEn: "Division (/)", noteAr: "قسمة (/)" },
      { input: "10 0 /", output: "Error: Cannot divide by zero", noteEn: "Divide by zero guard", noteAr: "حماية القسمة على صفر" },
    ],
    algorithmCheckPromptAr: "لماذا نكتب مسافة قبل %c في scanf(\" %c\", &op) عند قراءة حرف العملية بعد قراءة أرقام؟",
    algorithmCheckPromptEn: "Why do we write a leading space in scanf(\" %c\", &op) when reading the operator after numbers?",
    algorithmCheckOptionsAr: [
      "لتجاهل المسافات أو حرف السطر الجديد (\\n) المتبقي في الـ Buffer بعد قراءة الأرقام.",
      "لأن لغة C لا تقبل %c بدون مسافة قبلها أبداً.",
      "لتحويل الحرف تلقائياً إلى رقم صحيح int.",
      "لتنفيذ جملة switch بدون الحاجة لأمر break.",
    ],
    algorithmCheckOptionsEn: [
      "To skip leftover whitespace or newline (\\n) sitting in the input buffer!",
      "C syntax forbids %c without a space.",
      "To automatically cast the character into an integer.",
      "To allow switch to run without break statements.",
    ],
    algorithmCheckCorrectIdx: 0,
    pseudocodeLines: [
      "1. START",
      "2. READ num1, num2, op",
      "3. SWITCH (op)",
      "4.   CASE '+': PRINT num1 + num2",
      "5.   CASE '-': PRINT num1 - num2",
      "6.   CASE '*': PRINT num1 * num2",
      "7.   CASE '/': IF num2 != 0 PRINT num1 / num2 ELSE PRINT 'Error'",
      "8.   DEFAULT:  PRINT 'Invalid operator'",
      "9. END",
    ],
    flowchartNodes: [
      { id: "start", shape: "oval", labelEn: "START", labelAr: "البداية (START)" },
      { id: "read", shape: "parallelogram", labelEn: "READ num1, num2, op", labelAr: "اقرأ num1, num2, op" },
      { id: "sw", shape: "diamond", labelEn: "SWITCH (op)", labelAr: "ما نوع العملية op ؟", yesBranchText: "+ / - / * / /", noBranchText: "default" },
      { id: "calc", shape: "rect", labelEn: "Compute selected op", labelAr: "تنفيذ العملية المختارة" },
      { id: "print", shape: "parallelogram", labelEn: "PRINT result", labelAr: "اطبع النتيجة" },
      { id: "end", shape: "oval", labelEn: "END", labelAr: "النهاية (END)" },
    ],
    traceInputLabelAr: "تتبّع حي بالمدخل: num1 = 10, num2 = 5, op = '+'",
    traceInputLabelEn: "Live Trace with Input: 10, 5, '+'",
    traceFrames: [
      { activeNodeId: "start", activePseudoLine: 1, vars: {}, noteEn: "Start calculator algorithm.", noteAr: "بداية برنامج الآلة الحاسبة." },
      { activeNodeId: "read", activePseudoLine: 2, vars: { num1: "10", num2: "5", op: "'+'" }, noteEn: "Read num1 = 10, num2 = 5, and operator '+'.", noteAr: "قراءة الرقمين 10 و 5 ورمز العملية '+'." },
      { activeNodeId: "sw", activePseudoLine: 3, vars: { num1: "10", num2: "5", op: "'+'" }, noteEn: "Evaluate switch(op) → matches CASE '+'.", noteAr: "فحص switch(op) ← يطابق الحالة case '+'." },
      { activeNodeId: "calc", activePseudoLine: 4, vars: { num1: "10", num2: "5", op: "'+'", result: "15.00" }, noteEn: "Compute 10 + 5 = 15.00 and break out of switch.", noteAr: "حساب 10 + 5 = 15.00 ثم الخروج بأمر break." },
      { activeNodeId: "print", activePseudoLine: 4, vars: { result: "15.00" }, noteEn: "Display Result = 15.00.", noteAr: "عرض النتيجة: Result = 15.00.", outputSoFar: "Result = 15.00" },
      { activeNodeId: "end", activePseudoLine: 9, vars: { result: "15.00" }, noteEn: "Program ends.", noteAr: "نهاية البرنامج.", outputSoFar: "Result = 15.00" },
    ],
    starterCode: `#include <stdio.h>

int main() {
    double a, b;
    char op;
    scanf("%lf %lf %c", &a, &b, &op);

    // Use switch(op) to handle '+', '-', '*', '/' and divide-by-zero check
    

    return 0;
}`,
    defaultStdin: "10 5 +",
    testCases: [
      { labelEn: "10 + 5 → 15", labelAr: "اختبار الجمع: 10 5 + (الناتج 15)", stdin: "10 5 +", mustMatchRegex: "\\b15(?:\\.0+)?\\b", expectedSummary: "15" },
      { labelEn: "12 * 4 → 48", labelAr: "اختبار الضرب: 12 4 * (الناتج 48)", stdin: "12 4 *", mustMatchRegex: "\\b48(?:\\.0+)?\\b", expectedSummary: "48" },
      { labelEn: "20 / 4 → 5", labelAr: "اختبار القسمة: 20 4 / (الناتج 5)", stdin: "20 4 /", mustMatchRegex: "\\b5(?:\\.0+)?\\b", expectedSummary: "5" },
    ],
    modelSolutionCode: `#include <stdio.h>

int main() {
    double a, b;
    char op;
    scanf("%lf %lf %c", &a, &b, &op);

    switch (op) {
        case '+':
            printf("Result = %.2f\\n", a + b);
            break;
        case '-':
            printf("Result = %.2f\\n", a - b);
            break;
        case '*':
            printf("Result = %.2f\\n", a * b);
            break;
        case '/':
            if (b != 0)
                printf("Result = %.2f\\n", a / b);
            else
                printf("Error: Cannot divide by zero\\n");
            break;
        default:
            printf("Invalid operator\\n");
    }
    return 0;
}`,
    modelSolutionSteps: [
      { lines: [4, 5, 6], titleEn: "Read Two Numbers & Operator Char", titleAr: "قراءة الرقمين وحرف العملية الحسابية", explainEn: "Reads a, b as double (%lf) and op as char (space before %c skips whitespace).", explainAr: "يقرأ الرقمين a و b كـ double وحرف العملية op (المسافة قبل %c تتخطى المسافات والأسطر)." },
      { lines: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17], titleEn: "Handle +, -, * Cases with break", titleAr: "تنفيذ حالات الجمع والطرح والضرب مع break", explainEn: "Matches op against '+', '-', '*' and uses break to prevent falling into the next case.", explainAr: "ينفّذ العملية المطابقة ويضع break بعد كل حالة لمنع استمرار التنفيذ للحالة التالية." },
      { lines: [18, 19, 20, 21, 22, 23], titleEn: "Division Case with Zero Check", titleAr: "حالة القسمة مع حماية القسمة على صفر", explainEn: "Checks if (b != 0) before dividing to avoid division-by-zero errors.", explainAr: "يتأكد أن المقام b لا يساوي صفراً قبل القسمة، وإلا يطبع رسالة خطأ واضحة." },
      { lines: [24, 25], titleEn: "Default Branch for Invalid Operators", titleAr: "الحالة الافتراضية default لأي رمز خاطئ", explainEn: "Catches any unrecognized character gracefully.", explainAr: "تلتقط أي رمز عملية غير معروف وتنبه المستخدم." },
    ],
  },

  // ===================== MODEL 3: SUM OF EVEN NUMBERS 1..N (LOOP) =====================
  {
    id: "model-sum-even",
    number: 3,
    titleAr: "نموذج (3): جمع الأرقام الزوجية من 1 إلى N باللوب وتحويل الأنظمة",
    titleEn: "Model (3): Sum of Even Numbers 1..N (Loop) & Conversions",
    shortTitleAr: "جمع الأرقام الزوجية (Loop)",
    shortTitleEn: "Sum Even 1..N (Loop)",
    badgeAr: "Pseudocode + Loop",
    badgeEn: "Pseudocode + Loop",
    algorithmArtifact: "pseudocode",
    conversions: [
      { id: "m3_c1", value: "624", fromBase: 8, toBase: 2, answer: "110010100" },
      { id: "m3_c2", value: "A9", fromBase: 16, toBase: 10, answer: "169" },
    ],
    taskPromptAr: "اكتب خوارزمية (Pseudocode) ثم برنامجاً بلغة C يحسب مجموع جميع الأرقام الزوجية من 1 إلى N باستخدام حلقة تكرار (Loop)، حيث يُدخل المستخدم العدد الموجب N.",
    taskPromptEn: "Write the Pseudocode and implement a C program that calculates the sum of all even numbers from 1 to N using a loop (take positive integer N from the user).",
    taskBulletsAr: [
      "استقبل العدد الصحيح الموجب N من المستخدم.",
      "استخدم حلقة for (من 1 إلى N بشرط i % 2 == 0، أو من 2 إلى N بخطوة i += 2).",
      "اطبع المجموع النهائي (مثال: عند N = 10 يكون المجموع 2+4+6+8+10 = 30).",
    ],
    taskBulletsEn: [
      "Read positive integer N from the user.",
      "Use a loop to sum all even numbers (either checking i % 2 == 0 or stepping i += 2).",
      "Display the final sum (Example: N = 10 → 2+4+6+8+10 = 30).",
    ],
    sampleIO: "Input: 10  →  Output: Sum = 30",
    sampleRuns: [
      { input: "10", output: "Sum = 30", noteEn: "2 + 4 + 6 + 8 + 10 = 30", noteAr: "مجموع الزوجي من 1 إلى 10 = 30" },
      { input: "6", output: "Sum = 12", noteEn: "2 + 4 + 6 = 12", noteAr: "2 + 4 + 6 = 12" },
      { input: "7", output: "Sum = 12", noteEn: "7 is odd → skipped (2 + 4 + 6 = 12)", noteAr: "7 فردي يُتخطى ← المجموع 12" },
    ],
    algorithmCheckPromptAr: "ما الشرط الصحيح لاختبار أن العدد i زوجي (Even) داخل حلقة التكرار؟",
    algorithmCheckPromptEn: "Which condition correctly checks whether integer i is EVEN inside a loop?",
    algorithmCheckOptionsAr: [
      "i % 2 == 0  (باقي القسمة على 2 يساوي صفراً)",
      "i / 2 == 0  (ناتج القسمة على 2 يساوي صفراً)",
      "i % 2 == 1  (باقي القسمة على 2 يساوي 1)",
      "i * 2 == 0  (حاصل الضرب في 2 يساوي صفراً)",
    ],
    algorithmCheckOptionsEn: [
      "i % 2 == 0 (remainder when divided by 2 equals zero)",
      "i / 2 == 0 (quotient equals zero)",
      "i % 2 == 1 (remainder equals 1)",
      "i * 2 == 0",
    ],
    algorithmCheckCorrectIdx: 0,
    pseudocodeLines: [
      "1. START",
      "2. READ N",
      "3. SET sum = 0, i = 1",
      "4. WHILE i <= N DO",
      "5.     IF i MOD 2 == 0 THEN",
      "6.         sum = sum + i",
      "7.     i = i + 1",
      "8. END WHILE",
      "9. PRINT sum",
      "10. END",
    ],
    flowchartNodes: [
      { id: "start", shape: "oval", labelEn: "START", labelAr: "البداية (START)" },
      { id: "read", shape: "parallelogram", labelEn: "READ N", labelAr: "اقرأ N" },
      { id: "init", shape: "rect", labelEn: "sum = 0, i = 1", labelAr: "sum = 0, i = 1" },
      { id: "loop", shape: "diamond", labelEn: "i <= N ?", labelAr: "هل i <= N ؟", yesBranchText: "Yes", noBranchText: "No" },
      { id: "even", shape: "diamond", labelEn: "i % 2 == 0 ?", labelAr: "هل i زوجي؟", yesBranchText: "Yes", noBranchText: "Skip" },
      { id: "add", shape: "rect", labelEn: "sum = sum + i", labelAr: "sum = sum + i" },
      { id: "print", shape: "parallelogram", labelEn: "PRINT sum", labelAr: "اطبع sum" },
      { id: "end", shape: "oval", labelEn: "END", labelAr: "النهاية (END)" },
    ],
    traceInputLabelAr: "تتبّع حي بالمدخل: N = 6",
    traceInputLabelEn: "Live Trace with Input: N = 6",
    traceFrames: [
      { activeNodeId: "start", activePseudoLine: 1, vars: {}, noteEn: "Begin algorithm.", noteAr: "بداية الخوارزمية." },
      { activeNodeId: "read", activePseudoLine: 2, vars: { N: "6" }, noteEn: "User enters N = 6.", noteAr: "المستخدم يُدخل N = 6." },
      { activeNodeId: "init", activePseudoLine: 3, vars: { N: "6", sum: "0", i: "1" }, noteEn: "Initialize sum = 0 and counter i = 1.", noteAr: "تهيئة المجموع sum = 0 والعداد i = 1." },
      { activeNodeId: "even", activePseudoLine: 5, vars: { N: "6", sum: "0", i: "1" }, noteEn: "i = 1: 1 % 2 != 0 (odd) → skip!", noteAr: "i = 1 عدد فردي ← نتخطاه!" },
      { activeNodeId: "add", activePseudoLine: 6, vars: { N: "6", sum: "0 + 2 = 2", i: "2" }, noteEn: "i = 2 (even!) → sum becomes 2.", noteAr: "i = 2 عدد زوجي! ← يصبح sum = 2." },
      { activeNodeId: "even", activePseudoLine: 5, vars: { N: "6", sum: "2", i: "3" }, noteEn: "i = 3 (odd) → skip!", noteAr: "i = 3 عدد فردي ← نتخطاه!" },
      { activeNodeId: "add", activePseudoLine: 6, vars: { N: "6", sum: "2 + 4 = 6", i: "4" }, noteEn: "i = 4 (even!) → sum becomes 6.", noteAr: "i = 4 عدد زوجي! ← يصبح sum = 6." },
      { activeNodeId: "even", activePseudoLine: 5, vars: { N: "6", sum: "6", i: "5" }, noteEn: "i = 5 (odd) → skip!", noteAr: "i = 5 عدد فردي ← نتخطاه!" },
      { activeNodeId: "add", activePseudoLine: 6, vars: { N: "6", sum: "6 + 6 = 12", i: "6" }, noteEn: "i = 6 (even!) → sum becomes 12.", noteAr: "i = 6 عدد زوجي! ← يصبح sum = 12." },
      { activeNodeId: "loop", activePseudoLine: 4, vars: { N: "6", sum: "12", i: "7" }, noteEn: "i = 7 <= 6 is FALSE → exit loop.", noteAr: "i = 7 أكبر من N ← نخرج من الحلقة." },
      { activeNodeId: "print", activePseudoLine: 9, vars: { sum: "12" }, noteEn: "Print final even sum: 12.", noteAr: "طباعة مجموع الأعداد الزوجية: 12.", outputSoFar: "Sum of even numbers = 12" },
      { activeNodeId: "end", activePseudoLine: 10, vars: { sum: "12" }, noteEn: "Done!", noteAr: "نهاية البرنامج!", outputSoFar: "Sum of even numbers = 12" },
    ],
    starterCode: `#include <stdio.h>

int main() {
    int n, sum = 0;
    scanf("%d", &n);

    // Write a loop to sum all even numbers from 1 to n (use i % 2 == 0)
    

    printf("Sum = %d\\n", sum);
    return 0;
}`,
    defaultStdin: "10",
    testCases: [
      { labelEn: "N = 10 → 30", labelAr: "اختبار N = 10 (المجموع 30)", stdin: "10", mustMatchRegex: "\\b30\\b", expectedSummary: "30" },
      { labelEn: "N = 6 → 12", labelAr: "اختبار N = 6 (المجموع 12)", stdin: "6", mustMatchRegex: "\\b12\\b", expectedSummary: "12" },
      { labelEn: "N = 7 → 12", labelAr: "اختبار N = 7 (المجموع 12)", stdin: "7", mustMatchRegex: "\\b12\\b", expectedSummary: "12" },
    ],
    modelSolutionCode: `#include <stdio.h>

int main() {
    int n, sum = 0;
    scanf("%d", &n);

    for (int i = 1; i <= n; i++) {
        if (i % 2 == 0) {
            sum += i;
        }
    }

    printf("Sum = %d\\n", sum);
    return 0;
}`,
    modelSolutionSteps: [
      { lines: [4, 5], titleEn: "Declare n, Initialize sum = 0 & Read N", titleAr: "تعريف n وتصفير المجموع sum = 0 وقراءة N", explainEn: "Always initialize sum = 0 before accumulating so there is no garbage value.", explainAr: "مهم جداً نبدأ بـ sum = 0 قبل الجمع عشان ميحتفظش بقيمة عشوائية من الذاكرة." },
      { lines: [7, 8, 9, 10, 11], titleEn: "Loop 1..N & Add Only Even Numbers (i % 2 == 0)", titleAr: "حلقة من 1 إلى N وجمع الأرقام الزوجية فقط", explainEn: "Checks i % 2 == 0 on every iteration and adds even numbers to sum (alternatively: for (int i = 2; i <= n; i += 2)).", explainAr: "يفحص كل رقم بـ i % 2 == 0 ويجمعه على sum لو كان زوجياً (ويمكن أيضاً البدء من i = 2 والزيادة بـ i += 2)." },
      { lines: [13, 14], titleEn: "Display Total Sum & Exit", titleAr: "طباعة المجموع النهائي وإنهاء البرنامج", explainEn: "Prints the accumulated sum of even numbers from 1 to N.", explainAr: "يطبع إجمالي مجموع الأعداد الزوجية من 1 حتى N." },
    ],
  },

  // ===================== MODEL 4: RECTANGLE AREA (L != W) + FLOWCHART =====================
  {
    id: "model-rectangle-area",
    number: 4,
    titleAr: "نموذج (4): مساحة المستطيل (A = L * W بشرط L != W) + Flowchart",
    titleEn: "Model (4): Rectangle Area (L != W) with Flowchart & Conversions",
    shortTitleAr: "مساحة المستطيل (Flowchart)",
    shortTitleEn: "Rectangle Area (Flowchart)",
    badgeAr: "Flowchart + if/else",
    badgeEn: "Flowchart + if/else",
    algorithmArtifact: "flowchart",
    conversions: [
      { id: "m4_c1", value: "11011", fromBase: 2, toBase: 16, answer: "1B" },
      { id: "m4_c2", value: "325", fromBase: 8, toBase: 2, answer: "11010101" },
    ],
    taskPromptAr: "ارسم خريطة التدفق (Flowchart) ثم اكتب برنامجاً بلغة C يحسب ويطبع مساحة المستطيل بالقانون A = L * W، مع شرط مهم: لا يجوز أن يتساوى الطول والعرض (L != W).",
    taskPromptEn: "Design the Flowchart and implement a C program that prints the area of a rectangle using A = L * W. Note: Length & Width cannot be equal to each other.",
    taskBulletsAr: [
      "استقبل الطول L والعرض W من المستخدم.",
      "افحص الشرط: لو L == W اطبع رسالة تنبيه (مثل Error: Length and Width cannot be equal).",
      "لو غير متساويين (L != W) احسب A = L * W واطبع المساحة.",
    ],
    taskBulletsEn: [
      "Read Length (L) and Width (W) from the user.",
      "Check if L == W → print an error message (Length & Width cannot be equal!).",
      "Otherwise compute A = L * W and print the area.",
    ],
    sampleIO: "Input: 8 5 → Area = 40.00 | Input: 6 6 → Error: L & W cannot be equal",
    sampleRuns: [
      { input: "8 5", output: "Area = 40.00", noteEn: "Valid rectangle (8 != 5)", noteAr: "مستطيل صحيح (8 != 5)" },
      { input: "6 6", output: "Error: Length and Width cannot be equal!", noteEn: "Equal sides rejected", noteAr: "رفض التساوي (L == W)" },
    ],
    algorithmCheckPromptAr: "في خريطة التدفق (Flowchart)، ما الشكل الهندسي القياسي الصحيح الذي نضع بداخله الشرط (L == W)؟",
    algorithmCheckPromptEn: "In a standard Flowchart, which geometric shape is used for the decision condition (L == W)?",
    algorithmCheckOptionsAr: [
      "المعيّن (Diamond / Rhombus) — ويخرج منه فرعان Yes و No",
      "الشكل البيضاوي (Oval) — الخاص بالبداية والنهاية فقط",
      "متوازي الأضلاع (Parallelogram) — الخاص بالإدخال والإخراج",
      "المستطيل (Rectangle) — الخاص بالعمليات الحسابية مثل A = L * W",
    ],
    algorithmCheckOptionsEn: [
      "Diamond (Decision Rhombus) — with Yes / No branches",
      "Oval (Start / End Terminator)",
      "Parallelogram (Input / Output)",
      "Rectangle (Processing / Calculation)",
    ],
    algorithmCheckCorrectIdx: 0,
    pseudocodeLines: [
      "1. START",
      "2. READ L, W",
      "3. IF L == W THEN",
      "4.     PRINT 'Error: Length and Width cannot be equal'",
      "5. ELSE",
      "6.     A = L * W",
      "7.     PRINT A",
      "8. END IF",
      "9. END",
    ],
    flowchartNodes: [
      { id: "start", shape: "oval", labelEn: "START", labelAr: "البداية (START)" },
      { id: "read", shape: "parallelogram", labelEn: "READ L, W", labelAr: "اقرأ L, W" },
      { id: "cond", shape: "diamond", labelEn: "L == W ?", labelAr: "هل L == W ؟", yesBranchText: "Yes (Error)", noBranchText: "No (Valid)" },
      { id: "err", shape: "parallelogram", labelEn: "PRINT 'Cannot be equal'", labelAr: "اطبع خطأ: لا يمكن التساوي" },
      { id: "calc", shape: "rect", labelEn: "A = L * W", labelAr: "A = L * W" },
      { id: "print", shape: "parallelogram", labelEn: "PRINT A", labelAr: "اطبع المساحة A" },
      { id: "end", shape: "oval", labelEn: "END", labelAr: "النهاية (END)" },
    ],
    traceInputLabelAr: "تتبّع حي بالمدخل: L = 8, W = 5",
    traceInputLabelEn: "Live Trace with Input: L = 8, W = 5",
    traceFrames: [
      { activeNodeId: "start", activePseudoLine: 1, vars: {}, noteEn: "Start Flowchart.", noteAr: "بداية خريطة التدفق." },
      { activeNodeId: "read", activePseudoLine: 2, vars: { L: "8", W: "5" }, noteEn: "Input L = 8 and W = 5.", noteAr: "إدخال الطول L = 8 والعرض W = 5." },
      { activeNodeId: "cond", activePseudoLine: 3, vars: { L: "8", W: "5" }, noteEn: "Decision Diamond: Is 8 == 5? NO! Follow the valid branch.", noteAr: "معيّن الشرط: هل 8 == 5؟ لا! نسير في فرع المستطيل الصحيح." },
      { activeNodeId: "calc", activePseudoLine: 6, vars: { L: "8", W: "5", A: "40" }, noteEn: "Process Box: Calculate A = 8 * 5 = 40.", noteAr: "مستطيل العملية: نحسب A = 8 × 5 = 40." },
      { activeNodeId: "print", activePseudoLine: 7, vars: { L: "8", W: "5", A: "40" }, noteEn: "Output Parallelogram: Print Area = 40.00.", noteAr: "متوازي الإخراج: طباعة Area = 40.00.", outputSoFar: "Area = 40.00" },
      { activeNodeId: "end", activePseudoLine: 9, vars: { A: "40" }, noteEn: "End Flowchart! (If L=6, W=6 it would take the Yes branch and print Error).", noteAr: "نهاية الخريطة! (ولو كان L=6, W=6 كان سيأخذ فرع Yes ويطبع رسالة خطأ).", outputSoFar: "Area = 40.00" },
    ],
    starterCode: `#include <stdio.h>

int main() {
    float L, W, A;
    scanf("%f %f", &L, &W);

    // First check if (L == W) -> print error; else compute A = L * W and print Area
    

    return 0;
}`,
    defaultStdin: "8 5",
    testCases: [
      { labelEn: "L=8, W=5 → Area = 40", labelAr: "اختبار مستطيل (8 و 5 ← المساحة 40)", stdin: "8 5", mustMatchRegex: "\\b40(?:\\.0+)?\\b", expectedSummary: "40" },
      { labelEn: "L=6, W=6 → Error (equal)", labelAr: "اختبار التساوي (6 و 6 ← رسالة خطأ)", stdin: "6 6", mustMatchRegex: "(error|equal|square|invalid|cannot|لا يمكن|متساو|خطأ)", mustNotMatchRegex: "\\b36\\b", expectedSummary: "Error message" },
    ],
    modelSolutionCode: `#include <stdio.h>

int main() {
    float L, W, A;
    scanf("%f %f", &L, &W);

    if (L == W) {
        printf("Error: Length and Width cannot be equal!\\n");
    } else {
        A = L * W;
        printf("Area = %.2f\\n", A);
    }
    return 0;
}`,
    modelSolutionSteps: [
      { lines: [4, 5], titleEn: "Declare & Read Length L and Width W", titleAr: "تعريف وقراءة الطول L والعرض W", explainEn: "Uses float so both whole and decimal dimensions work smoothly.", explainAr: "نستخدم float حتى يدعم البرنامج الأبعاد الصحيحة والعشرية معاً." },
      { lines: [7, 8], titleEn: "Guard Condition: Reject Equal Sides (L == W)", titleAr: "شرط المنع: رفض تساوي الطول والعرض", explainEn: "If L == W, prints a clear error message and skips computing area.", explainAr: "لو L == W يطبع رسالة خطأ واضحة ولا يحسب مساحة مستطيل." },
      { lines: [9, 10, 11], titleEn: "Calculate A = L * W & Print Area", titleAr: "حساب وطباعة المساحة A = L * W", explainEn: "When L != W, computes A = L * W and formats it to 2 decimal places.", explainAr: "في حالة عدم التساوي يحسب المساحة A = L * W ويطبعها بدقة رقمين عشريين." },
    ],
  },

  // ===================== MODEL 5: LEAP YEAR =====================
  {
    id: "model-leap-year",
    number: 5,
    titleAr: "نموذج (5): فحص السنة الكبيسة (Leap Year) + Flowchart",
    titleEn: "Model (5): Leap Year Checker (Flowchart + Logical Operators)",
    shortTitleAr: "السنة الكبيسة (Leap Year)",
    shortTitleEn: "Leap Year Check",
    badgeAr: "Flowchart + && / ||",
    badgeEn: "Flowchart + && / ||",
    algorithmArtifact: "both",
    conversions: [
      { id: "m5_c1", value: "111010", fromBase: 2, toBase: 10, answer: "58" },
      { id: "m5_c2", value: "255", fromBase: 10, toBase: 16, answer: "FF" },
    ],
    taskPromptAr: "اكتب الخوارزمية (Flowchart / Pseudocode) ثم برنامجاً بلغة C يستقبل سنة من المستخدم ويتحقق هل هي سنة كبيسة (Leap Year) أم لا: تكون كبيسة إذا كانت تقبل القسمة على 4 ولا تقبل القسمة على 100، أو إذا كانت تقبل القسمة على 400.",
    taskPromptEn: "Design the Flowchart/Pseudocode and write a C program that reads a year and checks if it is a Leap Year: divisible by 4 AND not divisible by 100, OR divisible by 400.",
    taskBulletsAr: [
      "استقبل رقم السنة year من المستخدم.",
      "اختبر الشرط المركب: (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0).",
      "اطبع \"Leap Year\" إذا تحقق الشرط، أو \"Not a Leap Year\" إذا لم يتحقق (انتبه لسنة 1900 ليست كبيسة، وسنة 2000 كبيسة!).",
    ],
    taskBulletsEn: [
      "Read integer year from the user.",
      "Evaluate (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0).",
      "Print \"Leap Year\" or \"Not a Leap Year\" (Watch out: 1900 is NOT leap, 2000 IS leap!).",
    ],
    sampleIO: "2024 → Leap Year | 1900 → Not a Leap Year | 2000 → Leap Year",
    sampleRuns: [
      { input: "2024", output: "2024 is a Leap Year", noteEn: "Divisible by 4 and not by 100", noteAr: "تقبل على 4 ولا تقبل على 100" },
      { input: "1900", output: "1900 is Not a Leap Year", noteEn: "Century trap: divisible by 100 but not 400", noteAr: "فخ المائة: تقبل على 100 لا على 400" },
      { input: "2000", output: "2000 is a Leap Year", noteEn: "Divisible by 400 → Leap Year!", noteAr: "تقبل على 400 ← سنة كبيسة!" },
    ],
    algorithmCheckPromptAr: "لماذا سنة 1900 ليست سنة كبيسة رغم أنها تقبل القسمة على 4؟",
    algorithmCheckPromptEn: "Why is the year 1900 NOT a Leap Year even though 1900 is divisible by 4?",
    algorithmCheckOptionsAr: [
      "لأنها تقبل القسمة على 100 (فالشق الأول يفشل) ولا تقبل القسمة على 400 (فالشق الثاني يفشل أيضاً).",
      "لأنها أقل من عام 2000.",
      "لأن عامل باقي القسمة % لا يعمل مع الأرقام المئوية.",
      "لأن 1900 تقبل القسمة على 400.",
    ],
    algorithmCheckOptionsEn: [
      "It is divisible by 100 (fails the first condition) AND not divisible by 400 (fails the second condition).",
      "Because it is earlier than year 2000.",
      "The % operator does not work on century years.",
      "Because 1900 is divisible by 400.",
    ],
    algorithmCheckCorrectIdx: 0,
    pseudocodeLines: [
      "1. START",
      "2. READ year",
      "3. IF (year % 4 == 0 AND year % 100 != 0) OR (year % 400 == 0) THEN",
      "4.     PRINT 'Leap Year'",
      "5. ELSE",
      "6.     PRINT 'Not a Leap Year'",
      "7. END IF",
      "8. END",
    ],
    flowchartNodes: [
      { id: "start", shape: "oval", labelEn: "START", labelAr: "البداية (START)" },
      { id: "read", shape: "parallelogram", labelEn: "READ year", labelAr: "اقرأ year" },
      { id: "cond", shape: "diamond", labelEn: "(y%4==0 && y%100!=0) || (y%400==0) ?", labelAr: "شرط السنة الكبيسة؟", yesBranchText: "True", noBranchText: "False" },
      { id: "yes", shape: "parallelogram", labelEn: "PRINT 'Leap Year'", labelAr: "اطبع Leap Year" },
      { id: "no", shape: "parallelogram", labelEn: "PRINT 'Not a Leap Year'", labelAr: "اطبع Not a Leap Year" },
      { id: "end", shape: "oval", labelEn: "END", labelAr: "النهاية (END)" },
    ],
    traceInputLabelAr: "تتبّع حي بالمدخل: year = 2024",
    traceInputLabelEn: "Live Trace with Input: year = 2024",
    traceFrames: [
      { activeNodeId: "start", activePseudoLine: 1, vars: {}, noteEn: "Start Leap Year check.", noteAr: "بداية فحص السنة الكبيسة." },
      { activeNodeId: "read", activePseudoLine: 2, vars: { year: "2024" }, noteEn: "User enters year = 2024.", noteAr: "إدخال السنة year = 2024." },
      { activeNodeId: "cond", activePseudoLine: 3, vars: { year: "2024", "y%4": "0 ✓", "y%100": "24 != 0 ✓" }, noteEn: "2024 % 4 == 0 is TRUE AND 2024 % 100 != 0 is TRUE → Overall TRUE!", noteAr: "2024 تقبل القسمة على 4 ولا تقبل على 100 ← الشرط متحقق (TRUE)!" },
      { activeNodeId: "yes", activePseudoLine: 4, vars: { year: "2024", result: "Leap Year" }, noteEn: "Follow True branch → Print 'Leap Year'.", noteAr: "نسير في فرع True ← نطبع 'Leap Year'.", outputSoFar: "2024 is a Leap Year" },
      { activeNodeId: "end", activePseudoLine: 8, vars: { result: "Leap Year" }, noteEn: "Done! Try 1900 (False) and 2000 (True via %400) in the editor!", noteAr: "انتهى! جرّب 1900 (ليست كبيسة) و 2000 (كبيسة بسبب %400) في المحرر!", outputSoFar: "2024 is a Leap Year" },
    ],
    starterCode: `#include <stdio.h>

int main() {
    int year;
    scanf("%d", &year);

    // Check ((year % 4 == 0 && year % 100 != 0) || (year % 400 == 0))
    

    return 0;
}`,
    defaultStdin: "2024",
    testCases: [
      { labelEn: "2024 → Leap Year", labelAr: "اختبار 2024 (سنة كبيسة)", stdin: "2024", mustMatchRegex: "(leap|كبيسة)", mustNotMatchRegex: "(not|ليست|غير)", expectedSummary: "Leap Year" },
      { labelEn: "1900 → Not a Leap Year", labelAr: "اختبار 1900 (فخ المائة — ليست كبيسة!)", stdin: "1900", mustMatchRegex: "(not|ليست|غير)", expectedSummary: "Not a Leap Year" },
      { labelEn: "2000 → Leap Year (%400)", labelAr: "اختبار 2000 (تقبل على 400 — كبيسة!)", stdin: "2000", mustMatchRegex: "(leap|كبيسة)", mustNotMatchRegex: "(not|ليست|غير)", expectedSummary: "Leap Year" },
    ],
    modelSolutionCode: `#include <stdio.h>

int main() {
    int year;
    scanf("%d", &year);

    if ((year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)) {
        printf("%d is a Leap Year\\n", year);
    } else {
        printf("%d is Not a Leap Year\\n", year);
    }
    return 0;
}`,
    modelSolutionSteps: [
      { lines: [4, 5], titleEn: "Read Integer year", titleAr: "قراءة رقم السنة من المستخدم", explainEn: "Stores the input year inside int year via scanf.", explainAr: "يقرأ السنة المدخلة ويخزنها في المتغير year." },
      { lines: [7, 8], titleEn: "Compound Leap Year Condition (&& and ||)", titleAr: "الشرط المنطقي المركّب للسنة الكبيسة", explainEn: "Checks (divisible by 4 AND not by 100) OR (divisible by 400) — accurately handles 1900 and 2000!", explainAr: "يفحص (القسمة على 4 وعدم القسمة على 100) أو (القسمة على 400) — وبكده يضبط فخ 1900 و 2000 بدقة!" },
      { lines: [9, 10], titleEn: "Else Branch for Common Years", titleAr: "فرع else للسنوات العادية", explainEn: "Prints 'Not a Leap Year' whenever neither condition holds.", explainAr: "يطبع أن السنة غير كبيسة إذا لم يتحقق أي من الشرطين." },
    ],
  },

  // ===================== MODEL 6: ATM CASH WITHDRAWAL =====================
  {
    id: "model-atm-withdraw",
    number: 6,
    titleAr: "نموذج (6): سحب رصيد من الصراف الآلي (ATM) + Flowchart",
    titleEn: "Model (6): ATM Cash Withdrawal (Validation & Balance Update)",
    shortTitleAr: "سحب رصيد ATM",
    shortTitleEn: "ATM Withdrawal",
    badgeAr: "Flowchart + if/else if",
    badgeEn: "Flowchart + if/else if",
    algorithmArtifact: "both",
    conversions: [
      { id: "m6_c1", value: "74", fromBase: 8, toBase: 10, answer: "60" },
      { id: "m6_c2", value: "2F", fromBase: 16, toBase: 2, answer: "101111" },
    ],
    taskPromptAr: "اكتب الخوارزمية (Flowchart / Pseudocode) ثم برنامجاً بلغة C لمحاكاة سحب نقدي من ماكينة صراف آلي (ATM): يستقبل الرصيد الحالي والمبلغ المطلوب سحبه، ويتأكد أن المبلغ موجب ولا يتجاوز الرصيد، ثم يخصمه ويطبع الرصيد المتبقي.",
    taskPromptEn: "Design the Flowchart/Pseudocode and write a C program simulating an ATM cash withdrawal: read balance and withdrawal amount, validate amount > 0 and amount <= balance, deduct it, and display the remaining balance.",
    taskBulletsAr: [
      "استقبل الرصيد الحالي balance والمبلغ المطلوب سحبه amount.",
      "إذا كان المبلغ <= 0 اطبع رسالة خطأ (Invalid amount).",
      "إذا كان المبلغ > الرصيد اطبع رسالة (Insufficient balance) بدون خصم.",
      "وإلا اخصم المبلغ (balance -= amount) واطبع الرصيد المتبقي.",
    ],
    taskBulletsEn: [
      "Read current balance and withdrawal amount.",
      "If amount <= 0, print Invalid amount.",
      "Else if amount > balance, print Insufficient balance without deducting.",
      "Else subtract amount from balance and display the new remaining balance.",
    ],
    sampleIO: "Input: 1000 350 → Remaining Balance = 650.00 | Input: 1000 1500 → Insufficient balance",
    sampleRuns: [
      { input: "1000 350", output: "Withdrawal successful! Remaining Balance = 650.00", noteEn: "Valid withdrawal (350 <= 1000)", noteAr: "سحب ناجح والرصيد المتبقي 650" },
      { input: "1000 1500", output: "Insufficient balance", noteEn: "Amount exceeds balance", noteAr: "المبلغ أكبر من الرصيد" },
      { input: "1000 -50", output: "Invalid withdrawal amount", noteEn: "Negative / zero amount rejected", noteAr: "رفض المبلغ السالب أو الصفر" },
    ],
    algorithmCheckPromptAr: "ما الترتيب المنطقي الصحيح لفحص عملية السحب في ماكينة ATM قبل خصم المبلغ؟",
    algorithmCheckPromptEn: "What is the correct validation order before deducting the withdrawal amount in an ATM?",
    algorithmCheckOptionsAr: [
      "نفحص أولاً (amount <= 0) ثم نفحص (amount > balance)، وإلا نخصم المبلغ ونطبع الرصيد المتبقي.",
      "نخصم المبلغ أولاً من الرصيد ثم نفحص هل الرصيد أصبح سالباً أم لا.",
      "نضيف المبلغ إلى الرصيد بدلاً من خصمه.",
      "لا نحتاج لأي شروط if لأن المستخدم يُدخل مبالغ صحيحة دائماً.",
    ],
    algorithmCheckOptionsEn: [
      "Check (amount <= 0) first, then check (amount > balance), else deduct & print remaining balance.",
      "Deduct the money first, then check if balance went negative.",
      "Add amount to balance instead of subtracting.",
      "No if checks are needed.",
    ],
    algorithmCheckCorrectIdx: 0,
    pseudocodeLines: [
      "1. START",
      "2. READ balance, amount",
      "3. IF amount <= 0 THEN",
      "4.     PRINT 'Invalid amount'",
      "5. ELSE IF amount > balance THEN",
      "6.     PRINT 'Insufficient balance'",
      "7. ELSE",
      "8.     balance = balance - amount",
      "9.     PRINT 'Remaining Balance = ', balance",
      "10. END",
    ],
    flowchartNodes: [
      { id: "start", shape: "oval", labelEn: "START", labelAr: "البداية (START)" },
      { id: "read", shape: "parallelogram", labelEn: "READ balance, amount", labelAr: "اقرأ balance, amount" },
      { id: "pos", shape: "diamond", labelEn: "amount <= 0 ?", labelAr: "هل amount <= 0 ؟", yesBranchText: "Invalid", noBranchText: "No" },
      { id: "suf", shape: "diamond", labelEn: "amount > balance ?", labelAr: "هل amount > balance ؟", yesBranchText: "Insufficient", noBranchText: "OK" },
      { id: "deduct", shape: "rect", labelEn: "balance = balance - amount", labelAr: "balance = balance - amount" },
      { id: "print", shape: "parallelogram", labelEn: "PRINT Remaining balance", labelAr: "اطبع الرصيد المتبقي" },
      { id: "end", shape: "oval", labelEn: "END", labelAr: "النهاية (END)" },
    ],
    traceInputLabelAr: "تتبّع حي بالمدخل: balance = 1000, amount = 350",
    traceInputLabelEn: "Live Trace with Input: balance = 1000, amount = 350",
    traceFrames: [
      { activeNodeId: "start", activePseudoLine: 1, vars: {}, noteEn: "Start ATM transaction.", noteAr: "بداية عملية السحب من الـ ATM." },
      { activeNodeId: "read", activePseudoLine: 2, vars: { balance: "1000", amount: "350" }, noteEn: "Read balance = 1000 and withdrawal amount = 350.", noteAr: "قراءة الرصيد 1000 والمبلغ المطلوب سحبه 350." },
      { activeNodeId: "pos", activePseudoLine: 3, vars: { balance: "1000", amount: "350" }, noteEn: "Check 350 <= 0? FALSE → Amount is positive, continue!", noteAr: "فحص 350 <= 0؟ خطأ ← المبلغ موجب وسليم، نكمل!" },
      { activeNodeId: "suf", activePseudoLine: 5, vars: { balance: "1000", amount: "350" }, noteEn: "Check 350 > 1000? FALSE → Balance is sufficient!", noteAr: "فحص 350 > 1000؟ خطأ ← الرصيد يكفي للسحب!" },
      { activeNodeId: "deduct", activePseudoLine: 8, vars: { balance: "1000 - 350 = 650", amount: "350" }, noteEn: "Deduct 350 → new balance = 650.", noteAr: "خصم 350 ← يصبح الرصيد الجديد 650." },
      { activeNodeId: "print", activePseudoLine: 9, vars: { balance: "650" }, noteEn: "Dispense cash & print Remaining Balance = 650.00.", noteAr: "صرف المبلغ وطباعة الرصيد المتبقي: 650.00.", outputSoFar: "Remaining Balance = 650.00" },
      { activeNodeId: "end", activePseudoLine: 10, vars: { balance: "650" }, noteEn: "Transaction completed safely!", noteAr: "تمت عملية السحب بنجاح!", outputSoFar: "Remaining Balance = 650.00" },
    ],
    starterCode: `#include <stdio.h>

int main() {
    float balance, amount;
    scanf("%f %f", &balance, &amount);

    // Validate amount > 0 and amount <= balance, then deduct and print remaining balance
    

    return 0;
}`,
    defaultStdin: "1000 350",
    testCases: [
      { labelEn: "1000 withdraw 350 → 650", labelAr: "سحب ناجح: 1000 سحب 350 (المتبقي 650)", stdin: "1000 350", mustMatchRegex: "\\b650(?:\\.0+)?\\b", expectedSummary: "650" },
      { labelEn: "1000 withdraw 1500 → Insufficient", labelAr: "رصيد غير كافٍ: 1000 سحب 1500", stdin: "1000 1500", mustMatchRegex: "(insufficient|not enough|error|exceed|لا يكفي|غير كاف|خطأ)", mustNotMatchRegex: "-500", expectedSummary: "Insufficient balance" },
    ],
    modelSolutionCode: `#include <stdio.h>

int main() {
    float balance, amount;
    scanf("%f %f", &balance, &amount);

    if (amount <= 0) {
        printf("Invalid withdrawal amount\\n");
    } else if (amount > balance) {
        printf("Insufficient balance\\n");
    } else {
        balance = balance - amount;
        printf("Withdrawal successful! Remaining Balance = %.2f\\n", balance);
    }
    return 0;
}`,
    modelSolutionSteps: [
      { lines: [4, 5], titleEn: "Read Current Balance & Withdrawal Amount", titleAr: "قراءة الرصيد الحالي والمبلغ المطلوب سحبه", explainEn: "Reads both floating-point amounts from user input.", explainAr: "يقرأ الرصيد والمبلغ المراد سحبه من المستخدم." },
      { lines: [7, 8], titleEn: "Check 1: Reject Zero or Negative Amounts", titleAr: "فحص 1: رفض المبالغ الصفرية أو السالبة", explainEn: "Prevents invalid withdrawals like 0 or -200.", explainAr: "يمنع إدخال مبالغ سالبة أو صفرية." },
      { lines: [9, 10], titleEn: "Check 2: Prevent Overdraft (amount > balance)", titleAr: "فحص 2: منع السحب الأكبر من الرصيد", explainEn: "Protects the account from going negative by showing Insufficient balance.", explainAr: "يتحقق أن المبلغ لا يتجاوز الرصيد، وإلا يطبع «الرصيد غير كافٍ»." },
      { lines: [11, 12, 13], titleEn: "Deduct Amount & Display Remaining Balance", titleAr: "خصم المبلغ وطباعة الرصيد المتبقي", explainEn: "Updates balance = balance - amount and prints the new balance cleanly.", explainAr: "يخصم المبلغ من الرصيد ويطبع الرصيد المتبقي بدقة رقمين عشريين." },
    ],
  },
];
