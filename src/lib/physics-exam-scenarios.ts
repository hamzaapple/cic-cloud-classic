// /**
//  * Shared BS 121 Practical Exam Scenario Generator & Numeric Tolerance Grader.
//  * Generates 4 authentic, randomized 10-mark practical self-test models ("اختبر نفسك")
//  * matching the exact 3-part practical structure:
//  *   Part 1 (2 Marks): Identify scattered electrical symbols + assemble/wire the circuit
//  *   Part 2 (1 Mark) : Direct physical law calculation from the 4 experiments
//  *   Part 3 (7 Marks): Complete observation table + interactive graph plotting + Slope & its unit + Final result & its unit
//  */
//
// import {
//   type PhysicsExperimentId,
//   analyzeVoltmeterExperiment,
//   analyzeMeterBridgeExperiment,
//   analyzeGalvanometerExperiment,
//   analyzeOhmsLawExperiment,
// } from "@/data/physics-lab-data";
// import type { CircuitCompType } from "@/lib/physics-circuit-validator";
//
// export interface CircuitBlankDef {
//   id: number;
//   x: number;
//   y: number;
//   correctOption: string;
//   labelHintAr: string;
//   labelHintEn: string;
// }
//
// export interface ScatteredSymbolQuestion {
//   id: string;
//   compType: CircuitCompType;
//   correctOption: string;
// }
//
// export interface DirectLawQuestion {
//   promptAr: string;
//   promptEn: string;
//   formulaHint: string;
//   expectedValue: number;
//   unitChoices: string[];
//   correctUnitIdx: number;
//   solutionStepsAr: string;
//   solutionStepsEn: string;
// }
//
// export interface ExamScenario {
//   expId: PhysicsExperimentId;
//   seed: number;
//   // Used by PhysicsExamPaperTrainer (quick blanks trainer)
//   circuitBlanks: CircuitBlankDef[];
//   circuitChoices: string[];
//   // Part 1A (Comprehensive Exam): Identify 4 scattered electrical symbols
//   scatteredSymbols: ScatteredSymbolQuestion[];
//   scatteredChoices: string[];
//   // Part 2 (Comprehensive Exam — 1 Mark): Direct Law Question
//   directLaw: DirectLawQuestion;
//   // Part 3 (Comprehensive Exam — 7 Marks): Observation Table + Graph + Slope + Final Result
//   tableHeaders: string[];
//   tableRows: Array<{
//     given: string[];
//     expected: number;
//     expected2?: number;
//     /** Raw (x, y) point on the graph in displayed axis units */
//     plotPoint?: { x: number; y: number };
//   }>;
//   missingColLabel: string;
//   missingCol2Label?: string;
//   axesChoices: string[];
//   correctAxesIdx: number;
//   /** True for Exp 1, 3, 4; false for Exp 2 (Meter Bridge has NO graph) */
//   hasGraph: boolean;
//   /** Expected slope in the displayed axis units (e.g. V⁻¹·kΩ⁻¹ for Exp 1, deg/(×10⁻⁴ A) or deg/A, V/A) */
//   slopePromptAr?: string;
//   slopePromptEn?: string;
//   expectedSlope?: number;
//   slopeUnitChoices?: string[];
//   correctSlopeUnitIdx?: number;
//   /** Two clean points ON the best-fit line for teaching ΔY/ΔX from the line (not raw noisy points) */
//   slopeLinePoints?: { x1: number; y1: number; x2: number; y2: number };
//   /** Final physical quantity prompt & expected value */
//   finalPromptAr: string;
//   finalPromptEn: string;
//   expectedFinal: number;
//   /** Optional alternate-unit value (e.g., Rv in Ω when displayed X is in kΩ!) */
//   altFinalValue?: number;
//   altFinalUnitIdx?: number;
//   finalSecondaryPromptAr?: string;
//   finalSecondaryPromptEn?: string;
//   expectedSecondary?: number;
//   unitChoices: string[];
//   correctUnitIdx: number;
//   graphConfig?: {
//     title: string;
//     xLabel: string;
//     yLabel: string;
//     xDisplayScale?: number;
//     xUnitNote?: string;
//     extendNegativeX?: boolean;
//     points: Array<{ x: number; y: number }>;
//     fit: ReturnType<typeof analyzeVoltmeterExperiment>["fit"];
//     badge: string;
//     /** Display-axis domain for interactive student click-to-plot paper */
//     plotXMin: number;
//     plotXMax: number;
//     plotYMin: number;
//     plotYMax: number;
//     plotPointsDisplay: Array<{ x: number; y: number }>;
//     /** Fit line in display units: y = displaySlope * x + displayIntercept */
//     displaySlope: number;
//     displayIntercept: number;
//   };
//   modelSummaryAr: string;
//   modelSummaryEn: string;
// }
//
// // Model 1 presets: R in kΩ (matching the exam's 1/V vs R(kΩ) with subtle realistic measurement scatter!)
// const VOLTMETER_PRESETS = [
//   {
//     E: 4.0,
//     RvKOhm: 2.0, // 2.0 kΩ = 2000 Ω
//     rows: [
//       { rK: 1, v: 2.67 },
//       { rK: 2, v: 2.00 },
//       { rK: 3, v: 1.60 },
//       { rK: 4, v: 1.33 },
//       { rK: 5, v: 1.18 }, // Slight realistic scatter on last point so student fits average line!
//     ],
//   },
//   {
//     E: 3.0,
//     RvKOhm: 3.0, // 3.0 kΩ = 3000 Ω
//     rows: [
//       { rK: 1, v: 2.25 },
//       { rK: 2, v: 1.80 },
//       { rK: 3, v: 1.50 },
//       { rK: 4, v: 1.29 },
//       { rK: 5, v: 1.16 },
//     ],
//   },
//   {
//     E: 5.0,
//     RvKOhm: 2.5, // 2.5 kΩ = 2500 Ω
//     rows: [
//       { rK: 1, v: 3.57 },
//       { rK: 2, v: 2.78 },
//       { rK: 3, v: 2.27 },
//       { rK: 4, v: 1.92 },
//       { rK: 5, v: 1.72 },
//     ],
//   },
//   {
//     E: 6.0,
//     RvKOhm: 3.0, // 3.0 kΩ = 3000 Ω
//     rows: [
//       { rK: 1, v: 4.50 },
//       { rK: 2, v: 3.60 },
//       { rK: 3, v: 3.00 },
//       { rK: 4, v: 2.57 },
//       { rK: 5, v: 2.30 },
//     ],
//   },
// ];
//
// const METER_BRIDGE_PRESETS = [
//   { X: 75, Ss: [50, 100, 150, 200] },
//   { X: 100, Ss: [50, 100, 200, 300] },
//   { X: 60, Ss: [40, 60, 120, 180] },
//   { X: 80, Ss: [40, 80, 160, 240] },
// ];
//
// const GALV_PRESETS = [
//   { R: 10000, K: 2.0e-5, Vs: [1.0, 2.0, 3.0, 4.0, 5.0] },
//   { R: 20000, K: 1.5e-5, Vs: [3.0, 6.0, 9.0, 12.0, 15.0] },
//   { R: 40000, K: 2.5e-5, Vs: [4.0, 8.0, 12.0, 16.0, 20.0] },
//   { R: 10000, K: 1.0e-5, Vs: [0.5, 1.0, 1.5, 2.0, 2.5] },
// ];
//
// const OHM_PRESETS = [
//   { R: 50, iMas: [20, 40, 60, 80, 100] },
//   { R: 60, iMas: [25, 50, 75, 100, 125] },
//   { R: 100, iMas: [10, 20, 30, 40, 50] },
//   { R: 80, iMas: [15, 30, 45, 60, 75] },
// ];
//
// const ALL_SYMBOL_CHOICES = [
//   "DC Power Supply (E — مصدر جهد مستمر)",
//   "Voltmeter (V — فولتميتر)",
//   "Ammeter (A — أميتر)",
//   "Galvanometer (G — جلفانوميتر)",
//   "Resistance Box (R/S — صندوق مقاومات)",
//   "Unknown Resistor (R/X — مقاومة مجهولة)",
//   "Rheostat (مقاومة متغيرة / مجزّئ جهد)",
//   "Internal Resistance (Rv — مقاومة داخلية متقطعة)",
//   "Meter Bridge Wire (سلك القنطرة 100 cm)",
// ];
//
// function computeDisplayFit(pts: Array<{ x: number; y: number }>) {
//   const n = pts.length;
//   let sx = 0, sy = 0, sxx = 0, sxy = 0;
//   for (const p of pts) {
//     sx += p.x;
//     sy += p.y;
//     sxx += p.x * p.x;
//     sxy += p.x * p.y;
//   }
//   const denom = n * sxx - sx * sx;
//   const m = denom !== 0 ? (n * sxy - sx * sy) / denom : 0;
//   const b = (sy - m * sx) / n;
//   return { m, b };
// }
//
// export function buildExamScenario(expId: PhysicsExperimentId, seed: number): ExamScenario {
//   if (expId === "voltmeter-rv") {
//     const p = VOLTMETER_PRESETS[Math.abs(seed) % VOLTMETER_PRESETS.length];
//     const analysis = analyzeVoltmeterExperiment(
//       p.rows.map((r) => ({ r: r.rK * 1000, v: r.v }))
//     );
//     const displayPts = p.rows.map((r) => ({ x: r.rK, y: Number((1 / r.v).toFixed(3)) }));
//     const { m: dispSlope, b: dispIntercept } = computeDisplayFit(displayPts);
//     const slopeKOhm = Number(dispSlope.toFixed(3)); // V⁻¹ · kΩ⁻¹
//     const rvKOhm = Number((dispIntercept / dispSlope).toFixed(2));
//     const rvOhm = Math.round(rvKOhm * 1000);
//     const eVal = Number((1 / dispIntercept).toFixed(2));
//
//     // Direct Law Q2 (1 Mark): Meter Bridge law X = S * (L1 / L2)
//     const mbS = [100, 120, 80, 150][Math.abs(seed) % 4];
//     const mbL1 = [40, 50, 60, 40][Math.abs(seed) % 4];
//     const mbL2 = 100 - mbL1;
//     const mbX = Number(((mbS * mbL1) / mbL2).toFixed(1));
//
//     const yMax = Math.ceil((Math.max(...displayPts.map((pt) => pt.y)) + 0.15) * 10) / 10;
//
//     return {
//       expId,
//       seed,
//       circuitBlanks: [
//         { id: 1, x: 212, y: 45, correctOption: "E (DC Source)", labelHintAr: "مصدر الجهد أعلى الدائرة", labelHintEn: "Top power source" },
//         { id: 2, x: 138, y: 155, correctOption: "R (Resistance Box)", labelHintAr: "المقاومة المتغيرة على اليسار", labelHintEn: "Variable resistor on left" },
//         { id: 3, x: 290, y: 155, correctOption: "V (Voltmeter)", labelHintAr: "جهاز القياس في الدائرة", labelHintEn: "Measuring instrument" },
//         { id: 4, x: 290, y: 202, correctOption: "Rv (مقاومة داخلية متقطعة)", labelHintAr: "المقاومة المرسومة بخط متقطع", labelHintEn: "Dotted internal resistance" },
//       ],
//       circuitChoices: [
//         "E (DC Source)",
//         "R (Resistance Box)",
//         "V (Voltmeter)",
//         "Rv (مقاومة داخلية متقطعة)",
//         "A (Ammeter)",
//         "G (Galvanometer)",
//       ],
//       scatteredSymbols: [
//         { id: "s1", compType: "dc_source", correctOption: ALL_SYMBOL_CHOICES[0] },
//         { id: "s2", compType: "resistance_box", correctOption: ALL_SYMBOL_CHOICES[4] },
//         { id: "s3", compType: "voltmeter", correctOption: ALL_SYMBOL_CHOICES[1] },
//         { id: "s4", compType: "rv_dotted", correctOption: ALL_SYMBOL_CHOICES[7] },
//       ],
//       scatteredChoices: ALL_SYMBOL_CHOICES,
//       directLaw: {
//         promptAr: `في تجربة القنطرة المترية، إذا كانت قيمة المقاومة المعلومة في صندوق المقاومات S = ${mbS} Ω، وحصل الاتزان عند طول L₁ = ${mbL1} cm (وبالتالي L₂ = ${mbL2} cm)، احسب قيمة المقاومة المجهولة X:`,
//         promptEn: `In a Meter Bridge experiment, if S = ${mbS} Ω and null balance occurs at L₁ = ${mbL1} cm (L₂ = ${mbL2} cm), calculate the unknown resistance X:`,
//         formulaHint: "X = (L₁ / L₂) × S",
//         expectedValue: mbX,
//         unitChoices: ["Ω (Ohm)", "Volt", "A / deg", "V⁻¹ · kΩ⁻¹"],
//         correctUnitIdx: 0,
//         solutionStepsAr: `نعوّض مباشرة في قانون القنطرة المترية: L₂ = 100 − ${mbL1} = ${mbL2} cm، إذن X = S × (L₁ / L₂) = ${mbS} × (${mbL1} / ${mbL2}) = ${mbX} Ω.`,
//         solutionStepsEn: `Substitute directly into Meter Bridge balance law: L₂ = 100 − ${mbL1} = ${mbL2} cm ⇒ X = ${mbS} × (${mbL1}/${mbL2}) = ${mbX} Ω.`,
//       },
//       tableHeaders: ["R (kΩ)", "V (Volt)", "1/V (V⁻¹) — أكمل"],
//       tableRows: p.rows.map((row) => ({
//         given: [`${row.rK}`, `${row.v.toFixed(2)}`],
//         expected: Number((1 / row.v).toFixed(3)),
//         plotPoint: { x: row.rK, y: Number((1 / row.v).toFixed(3)) },
//       })),
//       missingColLabel: "1/V (V⁻¹)",
//       axesChoices: [
//         "Y: 1/V (V⁻¹)  مقابل  X: R (kΩ)  مع مدّ الخط للناحية السالبة لمحور X",
//         "Y: V (Volt)  مقابل  X: I (A)",
//         "Y: θ (deg)  مقابل  X: I (×10⁻⁴ A)",
//         "لا يوجد رسم بياني في هذه التجربة",
//       ],
//       correctAxesIdx: 0,
//       hasGraph: true,
//       slopePromptAr: "احسب الميل Slope = Δ(1/V) / ΔR من نقطتين على الخط المستقيم نفسه (وليس من النقط الشاذة):",
//       slopePromptEn: "Calculate Slope = Δ(1/V) / ΔR using two points ON your best-fit line:",
//       expectedSlope: slopeKOhm,
//       slopeUnitChoices: ["V⁻¹ · kΩ⁻¹", "Ω (Ohm)", "A / deg", "Volt / kΩ"],
//       correctSlopeUnitIdx: 0,
//       slopeLinePoints: {
//         x1: 1,
//         y1: Number((dispSlope * 1 + dispIntercept).toFixed(3)),
//         x2: 4,
//         y2: Number((dispSlope * 4 + dispIntercept).toFixed(3)),
//       },
//       finalPromptAr: "من تقاطع الخط مع محور X السالب: استخرج المقاومة الداخلية Rv = |OB| (بـ kΩ أو Ω حسب اختيارك للوحدة):",
//       finalPromptEn: "From the negative X-intercept |OB|: find internal resistance Rv (in kΩ or Ω matching your unit):",
//       expectedFinal: rvKOhm,
//       altFinalValue: rvOhm,
//       altFinalUnitIdx: 1,
//       finalSecondaryPromptAr: "من التقاطع الصادي OA = 1/E: احسب القوة الدافعة E (بوحدة Volt):",
//       finalSecondaryPromptEn: "From Y-intercept OA = 1/E: calculate EMF E (in Volt):",
//       expectedSecondary: eVal,
//       unitChoices: ["kΩ (كيلو أوم)", "Ω (أوم)", "A / deg", "V⁻¹"],
//       correctUnitIdx: 0,
//       graphConfig: {
//         title: "Model Graph: 1/V (V⁻¹) vs R (kΩ) — Best-Fit Line + Negative X-Intercept |OB| = Rv",
//         xLabel: "R",
//         xUnitNote: "kΩ",
//         yLabel: "1/V (V⁻¹)",
//         xDisplayScale: 1000,
//         extendNegativeX: true,
//         points: analysis.points,
//         fit: analysis.fit,
//         badge: `Slope = ${slopeKOhm} V⁻¹·kΩ⁻¹ | Rv = ${rvKOhm} kΩ (${rvOhm} Ω) | E = ${eVal} V`,
//         plotXMin: -Math.ceil(rvKOhm + 1),
//         plotXMax: 6,
//         plotYMin: 0,
//         plotYMax: yMax,
//         plotPointsDisplay: displayPts,
//         displaySlope: dispSlope,
//         displayIntercept: dispIntercept,
//       },
//       modelSummaryAr: `نحسب \u200E1/V\u200E لكل صف، ننقّط القراءات ونضبط خطاً مستقيماً يتوسط كل النقط (حتى النقطة الأخيرة المتباعدة قليلاً!). نأخذ نقطتين من على الخط نفسه فيكون \u200ESlope = Δ(1/V)/ΔR ≈ ${slopeKOhm} V⁻¹·kΩ⁻¹\u200E. بمدّ الخط للناحية السالبة لمحور X نجد \u200E|OB| = Rv ≈ ${rvKOhm} kΩ (= ${rvOhm} Ω)\u200E، ومن التقاطع الصادي \u200EE = 1/OA ≈ ${eVal} V\u200E.`,
//       modelSummaryEn: `Compute 1/V per row, plot and draw the average best-fit line across all points. Pick 2 points ON the line: Slope ≈ ${slopeKOhm} V⁻¹·kΩ⁻¹. Extend to negative X-axis: |OB| = Rv ≈ ${rvKOhm} kΩ (${rvOhm} Ω), and E = 1/OA ≈ ${eVal} V.`,
//     };
//   }
//
//   if (expId === "meter-bridge") {
//     const p = METER_BRIDGE_PRESETS[Math.abs(seed) % METER_BRIDGE_PRESETS.length];
//     const rows = p.Ss.map((s) => {
//       const l1 = Number(((100 * p.X) / (p.X + s)).toFixed(1));
//       const l2 = Number((100 - l1).toFixed(1));
//       const x = Number(((s * l1) / l2).toFixed(2));
//       return { s, l1, l2, x };
//     });
//     const analysis = analyzeMeterBridgeExperiment(rows);
//     const xAvg = Number((analysis.xAvg ?? p.X).toFixed(2));
//
//     // Direct Law Q2 (1 Mark): Ohm's Law R = V / I
//     const ohmV = [4.5, 6.0, 3.0, 5.0][Math.abs(seed) % 4];
//     const ohmIMa = [75, 100, 60, 50][Math.abs(seed) % 4];
//     const ohmR = Number((ohmV / (ohmIMa / 1000)).toFixed(1));
//
//     return {
//       expId,
//       seed,
//       circuitBlanks: [
//         { id: 1, x: 138, y: 45, correctOption: "X (المقاومة المجهولة)", labelHintAr: "الفتحة اليسرى فوق L₁", labelHintEn: "Left gap above L₁" },
//         { id: 2, x: 323, y: 45, correctOption: "S (صندوق المقاومات)", labelHintAr: "الفتحة اليمنى فوق L₂", labelHintEn: "Right gap above L₂" },
//         { id: 3, x: 230, y: 100, correctOption: "G (جلفانوميتر الاتزان)", labelHintAr: "الجهاز المتصل بين B والزالق D", labelHintEn: "Null detector between B and jockey D" },
//         { id: 4, x: 230, y: 158, correctOption: "سلك القنطرة (L₁ + L₂ = 100 cm)", labelHintAr: "السلك المعدني المنتظم AC", labelHintEn: "100 cm uniform wire AC" },
//       ],
//       circuitChoices: [
//         "X (المقاومة المجهولة)",
//         "S (صندوق المقاومات)",
//         "G (جلفانوميتر الاتزان)",
//         "سلك القنطرة (L₁ + L₂ = 100 cm)",
//         "V (Voltmeter)",
//         "Rheostat (مجزّئ جهد)",
//       ],
//       scatteredSymbols: [
//         { id: "s1", compType: "resistor", correctOption: ALL_SYMBOL_CHOICES[5] },
//         { id: "s2", compType: "resistance_box", correctOption: ALL_SYMBOL_CHOICES[4] },
//         { id: "s3", compType: "galvanometer", correctOption: ALL_SYMBOL_CHOICES[3] },
//         { id: "s4", compType: "meter_wire", correctOption: ALL_SYMBOL_CHOICES[8] },
//       ],
//       scatteredChoices: ALL_SYMBOL_CHOICES,
//       directLaw: {
//         promptAr: `بتطبيق قانون أوم (V = I · R): إذا كان فرق الجهد بين طرفي مقاومة V = ${ohmV} V وشدة التيار المار بها I = ${ohmIMa} mA، احسب قيمة المقاومة R:`,
//         promptEn: `Using Ohm's Law (V = I · R): if voltage across a resistor is V = ${ohmV} V and current is I = ${ohmIMa} mA, calculate R:`,
//         formulaHint: "R = V / I  (حوّل mA × 10⁻³ إلى A!)",
//         expectedValue: ohmR,
//         unitChoices: ["Ω (Ohm)", "Volt", "A / deg", "mA"],
//         correctUnitIdx: 0,
//         solutionStepsAr: `أولاً نحوّل التيار إلى أمبير: I = ${ohmIMa} × 10⁻³ = ${(ohmIMa / 1000).toFixed(3)} A، ثم R = V / I = ${ohmV} / ${(ohmIMa / 1000).toFixed(3)} = ${ohmR} Ω.`,
//         solutionStepsEn: `Convert mA to A: I = ${(ohmIMa / 1000).toFixed(3)} A ⇒ R = ${ohmV} / ${(ohmIMa / 1000).toFixed(3)} = ${ohmR} Ω.`,
//       },
//       tableHeaders: ["S (Ω)", "L₁ (cm)", "L₂ = 100−L₁ — أكمل", "X = S·(L₁/L₂) — أكمل"],
//       tableRows: rows.map((r) => ({
//         given: [`${r.s}`, `${r.l1}`],
//         expected: r.l2,
//         expected2: r.x,
//       })),
//       missingColLabel: "L₂ (cm)",
//       missingCol2Label: "X (Ω)",
//       axesChoices: [
//         "لا يوجد رسم بياني في القنطرة المترية (نحسب المتوسط الحسابي X_av فقط!)",
//         "Y: 1/V  مقابل  X: R (kΩ)",
//         "Y: V  مقابل  X: I",
//         "Y: θ  مقابل  X: I",
//       ],
//       correctAxesIdx: 0,
//       hasGraph: false,
//       finalPromptAr: "احسب المتوسط الحسابي للمقاومة المجهولة X_av = ΣX / 4:",
//       finalPromptEn: "Calculate average unknown resistance X_av = ΣX / 4:",
//       expectedFinal: xAvg,
//       unitChoices: ["Ω (أوم)", "A / deg", "V⁻¹ · kΩ⁻¹", "cm"],
//       correctUnitIdx: 0,
//       modelSummaryAr: `لا يوجد رسم بياني في القنطرة المترية! نحسب L₂ = 100 − L₁ ثم X = S·(L₁/L₂) لكل صف، فيكون المتوسط X_av ≈ ${xAvg} Ω.`,
//       modelSummaryEn: `Meter Bridge has NO graph! Compute L₂ = 100 − L₁ and X = S·(L₁/L₂) for each row, giving average X_av ≈ ${xAvg} Ω.`,
//     };
//   }
//
//   if (expId === "galvanometer-sensitivity") {
//     const p = GALV_PRESETS[Math.abs(seed) % GALV_PRESETS.length];
//     const rows = p.Vs.map((v, idx) => {
//       const iAmp = v / p.R;
//       const jitter = idx === p.Vs.length - 1 ? 0.5 : 0; // Tiny realistic scatter on last point
//       const theta = Number((iAmp / p.K + jitter).toFixed(1));
//       return { v, i10_4: Number((iAmp * 1e4).toFixed(2)), theta };
//     });
//     const analysis = analyzeGalvanometerExperiment(
//       rows.map((r) => ({ v: r.v, theta: r.theta })),
//       p.R
//     );
//     const displayPts = rows.map((r) => ({ x: r.i10_4, y: r.theta }));
//     const { m: dispSlope, b: dispIntercept } = computeDisplayFit(displayPts);
//     const slopeDisp = Number(dispSlope.toFixed(2)); // deg per (10⁻⁴ A)
//     const expectedK10_5 = Number(((analysis.sensitivityK ?? p.K) * 1e5).toFixed(2));
//
//     // Direct Law Q2 (1 Mark): Voltmeter potential divider V = E * Rv / (R + Rv)
//     const dE = [4.0, 6.0, 3.0, 5.0][Math.abs(seed) % 4];
//     const dR = [2000, 3000, 1000, 2500][Math.abs(seed) % 4];
//     const dRv = [2000, 3000, 2000, 2500][Math.abs(seed) % 4];
//     const dV = Number(((dE * dRv) / (dR + dRv)).toFixed(2));
//
//     const maxX = Math.ceil(Math.max(...displayPts.map((pt) => pt.x)) + 1);
//     const maxY = Math.ceil((Math.max(...displayPts.map((pt) => pt.y)) + 4) / 5) * 5;
//
//     return {
//       expId,
//       seed,
//       circuitBlanks: [
//         { id: 1, x: 230, y: 95, correctOption: "Rheostat (مجزّئ جهد — 3 أطراف)", labelHintAr: "الريوستات المتصل بـ 3 أطراف", labelHintEn: "3-terminal rheostat" },
//         { id: 2, x: 150, y: 152, correctOption: "G (الجلفانوميتر)", labelHintAr: "الجهاز المراد تعيين حساسيته", labelHintEn: "Galvanometer" },
//         { id: 3, x: 235, y: 152, correctOption: `Big R = ${p.R / 1000} kΩ (مقاومة كبيرة)`, labelHintAr: "المقاومة المتصلة توالي مع G لحمايته", labelHintEn: "Large series protective resistor" },
//         { id: 4, x: 192, y: 210, correctOption: "V (فولتميتر على التوازي)", labelHintAr: "الجهاز المتصل توازي عبر [G + R]", labelHintEn: "Parallel voltmeter" },
//       ],
//       circuitChoices: [
//         "Rheostat (مجزّئ جهد — 3 أطراف)",
//         "G (الجلفانوميتر)",
//         `Big R = ${p.R / 1000} kΩ (مقاومة كبيرة)`,
//         "V (فولتميتر على التوازي)",
//         "A (أميتر)",
//         "سلك قنطرة 100 cm",
//       ],
//       scatteredSymbols: [
//         { id: "s1", compType: "rheostat", correctOption: ALL_SYMBOL_CHOICES[6] },
//         { id: "s2", compType: "galvanometer", correctOption: ALL_SYMBOL_CHOICES[3] },
//         { id: "s3", compType: "voltmeter", correctOption: ALL_SYMBOL_CHOICES[1] },
//         { id: "s4", compType: "dc_source", correctOption: ALL_SYMBOL_CHOICES[0] },
//       ],
//       scatteredChoices: ALL_SYMBOL_CHOICES,
//       directLaw: {
//         promptAr: `في دائرة تعيين المقاومة الداخلية للفولتميتر: إذا كان جهد المصدر E = ${dE} V، والمقاومة المتصلة توالي R = ${dR} Ω، والمقاومة الداخلية للفولتميتر Rv = ${dRv} Ω، احسب قراءة الفولتميتر V:`,
//         promptEn: `In the Voltmeter Rv circuit: given E = ${dE} V, series R = ${dR} Ω, and internal Rv = ${dRv} Ω, calculate the voltmeter reading V:`,
//         formulaHint: "V = E × Rv / (R + Rv)",
//         expectedValue: dV,
//         unitChoices: ["Volt (فولت)", "Ω (Ohm)", "A / deg", "V⁻¹"],
//         correctUnitIdx: 0,
//         solutionStepsAr: `نعوّض في قانون مجزّئ الجهد: V = ${dE} × ${dRv} / (${dR} + ${dRv}) = ${dV} Volt.`,
//         solutionStepsEn: `V = ${dE} × ${dRv} / (${dR} + ${dRv}) = ${dV} V.`,
//       },
//       tableHeaders: [`V (Volt) [R=${p.R} Ω]`, "θ (deg)", "I = V/R (×10⁻⁴ A) — أكمل"],
//       tableRows: rows.map((r) => ({
//         given: [`${r.v.toFixed(1)}`, `${r.theta}`],
//         expected: r.i10_4,
//         plotPoint: { x: r.i10_4, y: r.theta },
//       })),
//       missingColLabel: "I (×10⁻⁴ A)",
//       axesChoices: [
//         "Y: θ (deg)  مقابل  X: I (×10⁻⁴ A)  والميل = 1/K",
//         "Y: 1/V  مقابل  X: R (kΩ)",
//         "Y: V  مقابل  X: I  والميل = R",
//         "لا يوجد رسم بياني",
//       ],
//       correctAxesIdx: 0,
//       hasGraph: true,
//       slopePromptAr: "احسب الميل Slope = Δθ / ΔI (من نقطتين على الخط — حيث X بوحدة ×10⁻⁴ A):",
//       slopePromptEn: "Calculate Slope = Δθ / ΔI from 2 points ON the line (X in ×10⁻⁴ A):",
//       expectedSlope: slopeDisp,
//       slopeUnitChoices: ["deg / (×10⁻⁴ A)", "Ω (Ohm)", "V⁻¹ · kΩ⁻¹", "A / deg"],
//       correctSlopeUnitIdx: 0,
//       slopeLinePoints: {
//         x1: displayPts[0].x,
//         y1: Number((dispSlope * displayPts[0].x + dispIntercept).toFixed(1)),
//         x2: displayPts[displayPts.length - 1].x,
//         y2: Number((dispSlope * displayPts[displayPts.length - 1].x + dispIntercept).toFixed(1)),
//       },
//       finalPromptAr: "احسب حساسية الجلفانوميتر K = 1 / Slope (اكتب الرقم المضروب في ×10⁻⁵ A/deg):",
//       finalPromptEn: "Calculate sensitivity K = 1 / Slope (value ×10⁻⁵ A/deg):",
//       expectedFinal: expectedK10_5,
//       unitChoices: ["A / deg (أمبير/درجة)", "Ω (Ohm)", "Volt / Ampere", "V⁻¹ · kΩ⁻¹"],
//       correctUnitIdx: 0,
//       graphConfig: {
//         title: "Model Graph: Deflection θ (deg) vs Current I (×10⁻⁴ A)",
//         xLabel: "I",
//         xUnitNote: "×10⁻⁴ A",
//         yLabel: "θ (deg)",
//         xDisplayScale: 1e-4,
//         points: analysis.points,
//         fit: analysis.fit,
//         badge: `Slope = ${slopeDisp} deg/(10⁻⁴A) | K = ${expectedK10_5} × 10⁻⁵ A/deg`,
//         plotXMin: 0,
//         plotXMax: maxX,
//         plotYMin: 0,
//         plotYMax: maxY,
//         plotPointsDisplay: displayPts,
//         displaySlope: dispSlope,
//         displayIntercept: dispIntercept,
//       },
//       modelSummaryAr: `بنحسب I = V / ${p.R} لكل صف (بوحدة ×10⁻⁴ A)، ننقّط θ مقابل I ونرسم الخط المتوسط من الأصل. من نقطتين على الخط يكون Slope ≈ ${slopeDisp} deg/(10⁻⁴A)، ومنها الحساسية K = 1 / (Slope × 10⁴) ≈ ${expectedK10_5} × 10⁻⁵ A/deg.`,
//       modelSummaryEn: `Compute I = V / ${p.R} (in ×10⁻⁴ A), plot θ vs I, draw the average line through origin: Slope ≈ ${slopeDisp} deg/(10⁻⁴A) ⇒ K ≈ ${expectedK10_5} × 10⁻⁵ A/deg.`,
//     };
//   }
//
//   // Exp 4: Ohm's Law
//   const p = OHM_PRESETS[Math.abs(seed) % OHM_PRESETS.length];
//   const rows = p.iMas.map((iMa, idx) => {
//     const jitter = idx === p.iMas.length - 1 ? 0.15 : 0; // Realistic lab scatter
//     const v = Number(((iMa / 1000) * p.R + jitter).toFixed(2));
//     return { v, iMa, iA: Number((iMa / 1000).toFixed(3)) };
//   });
//   const analysis = analyzeOhmsLawExperiment(rows.map((r) => ({ v: r.v, iMa: r.iMa })));
//   const displayPts = rows.map((r) => ({ x: r.iA, y: r.v }));
//   const { m: dispSlope, b: dispIntercept } = computeDisplayFit(displayPts);
//   const rVal = Number(dispSlope.toFixed(1));
//
//   // Direct Law Q2 (1 Mark): Galvanometer sensitivity I = K * theta
//   const gTheta = [10, 20, 15, 25][Math.abs(seed) % 4];
//   const gI10_4 = [2.0, 3.0, 3.0, 5.0][Math.abs(seed) % 4];
//   const gK10_5 = Number(((gI10_4 * 10) / gTheta).toFixed(1));
//
//   const maxX = Number((Math.max(...displayPts.map((pt) => pt.x)) * 1.2).toFixed(2));
//   const maxY = Math.ceil(Math.max(...displayPts.map((pt) => pt.y)) + 1);
//
//   return {
//     expId,
//     seed,
//     circuitBlanks: [
//       { id: 1, x: 123, y: 145, correctOption: "R (المقاومة المجهولة)", labelHintAr: "المقاومة المراد تعيين قيمتها", labelHintEn: "Unknown resistor" },
//       { id: 2, x: 123, y: 194, correctOption: "V (فولتميتر على التوازي)", labelHintAr: "الجهاز الموصّل توازي مع R", labelHintEn: "Parallel voltmeter across R" },
//       { id: 3, x: 243, y: 145, correctOption: "Rheostat (مقاومة متغيرة)", labelHintAr: "أداة التحكم في شدة التيار", labelHintEn: "Variable resistor" },
//       { id: 4, x: 345, y: 145, correctOption: "A (أميتر على التوالي)", labelHintAr: "الجهاز الموصّل توالي لقياس I", labelHintEn: "Series ammeter" },
//     ],
//     circuitChoices: [
//       "R (المقاومة المجهولة)",
//       "V (فولتميتر على التوازي)",
//       "Rheostat (مقاومة متغيرة)",
//       "A (أميتر على التوالي)",
//       "G (جلفانوميتر)",
//       "Rv (مقاومة داخلية متقطعة)",
//     ],
//     scatteredSymbols: [
//       { id: "s1", compType: "ammeter", correctOption: ALL_SYMBOL_CHOICES[2] },
//       { id: "s2", compType: "voltmeter", correctOption: ALL_SYMBOL_CHOICES[1] },
//       { id: "s3", compType: "rheostat", correctOption: ALL_SYMBOL_CHOICES[6] },
//       { id: "s4", compType: "resistor", correctOption: ALL_SYMBOL_CHOICES[5] },
//     ],
//     scatteredChoices: ALL_SYMBOL_CHOICES,
//     directLaw: {
//       promptAr: `في تجربة حساسية الجلفانوميتر (I = K · θ): إذا مر تيار I = ${gI10_4} × 10⁻⁴ A فسبّب انحرافاً θ = ${gTheta} deg، احسب الحساسية K (اكتب الرقم المضروب في ×10⁻⁵ A/deg):`,
//       promptEn: `In Galvanometer Sensitivity (I = K · θ): if I = ${gI10_4} × 10⁻⁴ A gives deflection θ = ${gTheta} deg, calculate K (value ×10⁻⁵ A/deg):`,
//       formulaHint: "K = I / θ",
//       expectedValue: gK10_5,
//       unitChoices: ["A / deg (أمبير/درجة)", "Ω (Ohm)", "Volt", "V⁻¹ · kΩ⁻¹"],
//       correctUnitIdx: 0,
//       solutionStepsAr: `نعوّض مباشرة: K = (${gI10_4} × 10⁻⁴) / ${gTheta} = ${gK10_5} × 10⁻⁵ A/deg.`,
//       solutionStepsEn: `K = (${gI10_4} × 10⁻⁴) / ${gTheta} = ${gK10_5} × 10⁻⁵ A/deg.`,
//     },
//     tableHeaders: ["V (Volt)", "I (mA)", "I (Ampere = mA × 10⁻³) — أكمل"],
//     tableRows: rows.map((r) => ({
//       given: [`${r.v.toFixed(2)}`, `${r.iMa}`],
//       expected: r.iA,
//       plotPoint: { x: r.iA, y: r.v },
//     })),
//     missingColLabel: "I (A)",
//     axesChoices: [
//       "Y: V (Volt)  مقابل  X: I (Ampere)  والميل = R",
//       "Y: 1/V  مقابل  X: R (kΩ)",
//       "Y: θ  مقابل  X: I  والميل = 1/K",
//       "لا يوجد رسم بياني",
//     ],
//     correctAxesIdx: 0,
//     hasGraph: true,
//     slopePromptAr: "احسب الميل Slope = ΔV / ΔI من نقطتين على الخط المستقيم نفسه (انتبه لتحويل mA إلى A!):",
//     slopePromptEn: "Calculate Slope = ΔV / ΔI from 2 points ON the best-fit line (with I in A!):",
//     expectedSlope: rVal,
//     slopeUnitChoices: ["V / A (= Ω)", "A / V", "A / deg", "V⁻¹ · kΩ⁻¹"],
//     correctSlopeUnitIdx: 0,
//     slopeLinePoints: {
//       x1: displayPts[0].x,
//       y1: Number((dispSlope * displayPts[0].x + dispIntercept).toFixed(2)),
//       x2: displayPts[displayPts.length - 1].x,
//       y2: Number((dispSlope * displayPts[displayPts.length - 1].x + dispIntercept).toFixed(2)),
//     },
//     finalPromptAr: "استخرج قيمة المقاومة المجهولة R = Slope:",
//     finalPromptEn: "Extract unknown resistance R = Slope:",
//     expectedFinal: rVal,
//     unitChoices: ["Ω (أوم = V/A)", "A / V", "A / deg", "Volt⁻¹"],
//     correctUnitIdx: 0,
//     graphConfig: {
//       title: "Model Graph: Voltage V (Volt) vs Current I (Ampere)",
//       xLabel: "I",
//       xUnitNote: "A",
//       yLabel: "V (Volt)",
//       xDisplayScale: 1,
//       points: analysis.points,
//       fit: analysis.fit,
//       badge: `Slope = R = ${rVal.toFixed(1)} Ω`,
//       plotXMin: 0,
//       plotXMax: maxX,
//       plotYMin: 0,
//       plotYMax: maxY,
//       plotPointsDisplay: displayPts,
//       displaySlope: dispSlope,
//       displayIntercept: dispIntercept,
//     },
//     modelSummaryAr: `نحوّل التيار من mA إلى A (×10⁻³)، ثم ننقّط V مقابل I ونرسم خطاً متوسطاً يمر بالأصل. نختار نقطتين من على الخط نفسه فنحصل على Slope = ΔV / ΔI = R ≈ ${rVal.toFixed(1)} Ω (بوحدة V/A = Ω).`,
//     modelSummaryEn: `Convert mA to A (×10⁻³), plot V vs I, fit the straight line through the origin, and compute Slope = ΔV / ΔI = R ≈ ${rVal.toFixed(1)} Ω.`,
//   };
// }
//
// /** Numeric comparison with generous exam-rounding tolerance (6% or 0.05 for hand-plotted slopes/intercepts) */
// export function isCloseEnough(typed: string, expected: number, tolerancePct = 0.06): boolean {
//   const num = parseFloat(typed.replace(/,/g, ".").trim());
//   if (!Number.isFinite(num)) return false;
//   const tol = Math.max(0.05, Math.abs(expected) * tolerancePct);
//   return Math.abs(num - expected) <= tol;
// }
//