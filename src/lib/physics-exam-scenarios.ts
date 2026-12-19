/**
 * Shared BS 121 Practical Exam Scenario Generator & Numeric Tolerance Grader.
 * Generates realistic, randomized lab datasets for all 4 experiments
 * (Voltmeter Rv, Meter Bridge, Galvanometer Sensitivity, Ohm's Law)
 * used by both PhysicsExamPaperTrainer and PhysicsComprehensiveExam.
 */

import {
  type PhysicsExperimentId,
  analyzeVoltmeterExperiment,
  analyzeMeterBridgeExperiment,
  analyzeGalvanometerExperiment,
  analyzeOhmsLawExperiment,
} from "@/data/physics-lab-data";

export interface CircuitBlankDef {
  id: number;
  x: number;
  y: number;
  correctOption: string;
  labelHintAr: string;
  labelHintEn: string;
}

export interface ExamScenario {
  expId: PhysicsExperimentId;
  seed: number;
  circuitBlanks: CircuitBlankDef[];
  circuitChoices: string[];
  tableHeaders: string[];
  tableRows: Array<{
    given: string[];
    expected: number;
    expected2?: number;
  }>;
  missingColLabel: string;
  missingCol2Label?: string;
  axesChoices: string[];
  correctAxesIdx: number;
  finalPromptAr: string;
  finalPromptEn: string;
  expectedFinal: number;
  finalSecondaryPromptAr?: string;
  finalSecondaryPromptEn?: string;
  expectedSecondary?: number;
  unitChoices: string[];
  correctUnitIdx: number;
  graphConfig?: {
    title: string;
    xLabel: string;
    yLabel: string;
    xDisplayScale?: number;
    xUnitNote?: string;
    extendNegativeX?: boolean;
    points: Array<{ x: number; y: number }>;
    fit: ReturnType<typeof analyzeVoltmeterExperiment>["fit"];
    badge: string;
  };
  modelSummaryAr: string;
  modelSummaryEn: string;
}

const VOLTMETER_PRESETS = [
  { E: 3.0, Rv: 3000, Rs: [1000, 2000, 3000, 4000] },
  { E: 4.0, Rv: 2000, Rs: [1000, 2000, 3000, 4000] },
  { E: 5.0, Rv: 2500, Rs: [1000, 2500, 4000, 5000] },
  { E: 6.0, Rv: 3000, Rs: [1500, 3000, 4500, 6000] },
];

const METER_BRIDGE_PRESETS = [
  { X: 75, Ss: [100, 200, 300] },
  { X: 100, Ss: [100, 200, 300] },
  { X: 60, Ss: [60, 120, 180] },
  { X: 80, Ss: [80, 160, 240] },
];

const GALV_PRESETS = [
  { R: 10000, K: 2.0e-5, Vs: [1.0, 2.0, 3.0, 4.0] },
  { R: 20000, K: 1.5e-5, Vs: [3.0, 6.0, 9.0, 12.0] },
  { R: 40000, K: 2.5e-5, Vs: [4.0, 8.0, 12.0, 16.0] },
  { R: 10000, K: 1.0e-5, Vs: [0.5, 1.0, 1.5, 2.0] },
];

const OHM_PRESETS = [
  { R: 50, iMas: [20, 40, 60, 80] },
  { R: 60, iMas: [25, 50, 75, 100] },
  { R: 100, iMas: [10, 20, 30, 40] },
  { R: 80, iMas: [15, 30, 45, 60] },
];

export function buildExamScenario(expId: PhysicsExperimentId, seed: number): ExamScenario {
  if (expId === "voltmeter-rv") {
    const p = VOLTMETER_PRESETS[Math.abs(seed) % VOLTMETER_PRESETS.length];
    const rows = p.Rs.map((r) => {
      const v = Number(((p.E * p.Rv) / (r + p.Rv)).toFixed(2));
      return { r, v };
    });
    const analysis = analyzeVoltmeterExperiment(rows);
    const rvVal = Math.round(analysis.rvOhm ?? p.Rv);
    const eVal = Number((analysis.emfE ?? p.E).toFixed(2));
    return {
      expId,
      seed,
      circuitBlanks: [
        { id: 1, x: 212, y: 45, correctOption: "E (DC Source)", labelHintAr: "مصدر الجهد أعلى الدائرة", labelHintEn: "Top power source" },
        { id: 2, x: 138, y: 155, correctOption: "R (Resistance Box)", labelHintAr: "المقاومة المتغيرة على اليسار", labelHintEn: "Variable resistor on left" },
        { id: 3, x: 290, y: 155, correctOption: "V (Voltmeter)", labelHintAr: "جهاز القياس في الدائرة", labelHintEn: "Measuring instrument" },
        { id: 4, x: 290, y: 202, correctOption: "Rv (مقاومة داخلية متقطعة)", labelHintAr: "المقاومة المرسومة بخط متقطع", labelHintEn: "Dotted internal resistance" },
      ],
      circuitChoices: [
        "E (DC Source)",
        "R (Resistance Box)",
        "V (Voltmeter)",
        "Rv (مقاومة داخلية متقطعة)",
        "A (Ammeter)",
        "G (Galvanometer)",
      ],
      tableHeaders: ["R (Ω)", "V (Volt)", "1/V (Volt⁻¹) — أكمل"],
      tableRows: rows.map((row) => ({
        given: [`${row.r}`, `${row.v.toFixed(2)}`],
        expected: Number((1 / row.v).toFixed(3)),
      })),
      missingColLabel: "1/V (V⁻¹)",
      axesChoices: [
        "Y: 1/V (V⁻¹)  مقابل  X: R (Ω) مع مدّه للناحية السالبة",
        "Y: V (Volt)  مقابل  X: I (A)",
        "Y: θ (deg)  مقابل  X: I (A)",
        "لا يوجد رسم بياني في هذه التجربة",
      ],
      correctAxesIdx: 0,
      finalPromptAr: "احسب المقاومة الداخلية Rv = |OB| (بوحدة Ω):",
      finalPromptEn: "Calculate internal resistance Rv = |OB| (in Ω):",
      expectedFinal: rvVal,
      finalSecondaryPromptAr: "احسب القوة الدافعة E = 1/OA (بوحدة Volt):",
      finalSecondaryPromptEn: "Calculate EMF E = 1/OA (in Volt):",
      expectedSecondary: eVal,
      unitChoices: ["Ω (Ohm) & Volt", "A / deg", "cm", "Ampere / Volt"],
      correctUnitIdx: 0,
      graphConfig: {
        title: "Model Graph: 1/V (Volt⁻¹) vs R (Ω)",
        xLabel: "R",
        xUnitNote: "Ω",
        yLabel: "1/V (V⁻¹)",
        extendNegativeX: true,
        points: analysis.points,
        fit: analysis.fit,
        badge: `Rv = ${rvVal} Ω | E = ${eVal.toFixed(2)} V`,
      },
      modelSummaryAr: `من الرسم البياني لـ 1/V مقابل R: التقاطع الصادي OA = 1/E ≈ ${(analysis.oa ?? 1 / p.E).toFixed(3)} V⁻¹ ⇒ E ≈ ${eVal.toFixed(2)} V، والتقاطع السيني السالب |OB| = Rv ≈ ${rvVal} Ω.`,
      modelSummaryEn: `From 1/V vs R graph: Y-intercept OA = 1/E ≈ ${(analysis.oa ?? 1 / p.E).toFixed(3)} V⁻¹ ⇒ E ≈ ${eVal.toFixed(2)} V, and negative X-intercept |OB| = Rv ≈ ${rvVal} Ω.`,
    };
  }

  if (expId === "meter-bridge") {
    const p = METER_BRIDGE_PRESETS[Math.abs(seed) % METER_BRIDGE_PRESETS.length];
    const rows = p.Ss.map((s) => {
      const l1 = Number(((100 * p.X) / (p.X + s)).toFixed(1));
      const l2 = Number((100 - l1).toFixed(1));
      const x = Number(((s * l1) / l2).toFixed(2));
      return { s, l1, l2, x };
    });
    const analysis = analyzeMeterBridgeExperiment(rows);
    const xAvg = Number((analysis.xAvg ?? p.X).toFixed(2));
    return {
      expId,
      seed,
      circuitBlanks: [
        { id: 1, x: 138, y: 45, correctOption: "X (المقاومة المجهولة)", labelHintAr: "الفتحة اليسرى فوق L₁", labelHintEn: "Left gap above L₁" },
        { id: 2, x: 323, y: 45, correctOption: "S (صندوق المقاومات)", labelHintAr: "الفتحة اليمنى فوق L₂", labelHintEn: "Right gap above L₂" },
        { id: 3, x: 230, y: 100, correctOption: "G (جلفانوميتر الاتزان)", labelHintAr: "الجهاز المتصل بين B والزالق D", labelHintEn: "Null detector between B and jockey D" },
        { id: 4, x: 230, y: 158, correctOption: "سلك القنطرة (L₁ + L₂ = 100 cm)", labelHintAr: "السلك المعدني المنتظم AC", labelHintEn: "100 cm uniform wire AC" },
      ],
      circuitChoices: [
        "X (المقاومة المجهولة)",
        "S (صندوق المقاومات)",
        "G (جلفانوميتر الاتزان)",
        "سلك القنطرة (L₁ + L₂ = 100 cm)",
        "V (Voltmeter)",
        "Rheostat (مجزّئ جهد)",
      ],
      tableHeaders: ["S (Ω)", "L₁ (cm)", "L₂ = 100−L₁ — أكمل", "X = S·(L₁/L₂) — أكمل"],
      tableRows: rows.map((r) => ({
        given: [`${r.s}`, `${r.l1}`],
        expected: r.l2,
        expected2: r.x,
      })),
      missingColLabel: "L₂ (cm)",
      missingCol2Label: "X (Ω)",
      axesChoices: [
        "لا يوجد رسم بياني في القنطرة المترية (نحسب المتوسط X_av فقط!)",
        "Y: 1/V  مقابل  X: R",
        "Y: V  مقابل  X: I",
        "Y: θ  مقابل  X: I",
      ],
      correctAxesIdx: 0,
      finalPromptAr: "احسب المتوسط الحسابي X_av = (X₁ + X₂ + X₃) / 3 (بوحدة Ω):",
      finalPromptEn: "Calculate average unknown resistance X_av (in Ω):",
      expectedFinal: xAvg,
      unitChoices: ["Ω (Ohm)", "A / deg", "Volt⁻¹", "cm / Ω"],
      correctUnitIdx: 0,
      modelSummaryAr: `لا يوجد رسم بياني في القنطرة المترية! نحسب L₂ = 100 − L₁ ثم X = S·(L₁/L₂) لكل صف، فيكون المتوسط X_av ≈ ${xAvg} Ω.`,
      modelSummaryEn: `Meter Bridge has NO graph! Compute L₂ = 100 − L₁ and X = S·(L₁/L₂) for each row, giving average X_av ≈ ${xAvg} Ω.`,
    };
  }

  if (expId === "galvanometer-sensitivity") {
    const p = GALV_PRESETS[Math.abs(seed) % GALV_PRESETS.length];
    const rows = p.Vs.map((v) => {
      const iAmp = v / p.R;
      const theta = Number((iAmp / p.K).toFixed(1));
      return { v, i10_4: Number((iAmp * 1e4).toFixed(2)), theta };
    });
    const analysis = analyzeGalvanometerExperiment(
      rows.map((r) => ({ v: r.v, theta: r.theta })),
      p.R
    );
    const expectedK10_5 = Number(((analysis.sensitivityK ?? p.K) * 1e5).toFixed(2));
    return {
      expId,
      seed,
      circuitBlanks: [
        { id: 1, x: 230, y: 95, correctOption: "Rheostat (مجزّئ جهد — 3 أطراف)", labelHintAr: "الريوستات المتصل بـ 3 أطراف", labelHintEn: "3-terminal rheostat" },
        { id: 2, x: 150, y: 152, correctOption: "G (الجلفانوميتر)", labelHintAr: "الجهاز المراد تعيين حساسيته", labelHintEn: "Galvanometer" },
        { id: 3, x: 235, y: 152, correctOption: `Big R = ${p.R / 1000} kΩ (مقاومة كبيرة)`, labelHintAr: "المقاومة المتصلة توالي مع G لحمايته", labelHintEn: "Large series protective resistor" },
        { id: 4, x: 192, y: 210, correctOption: "V (فولتميتر على التوازي)", labelHintAr: "الجهاز المتصل توازي عبر [G + R]", labelHintEn: "Parallel voltmeter" },
      ],
      circuitChoices: [
        "Rheostat (مجزّئ جهد — 3 أطراف)",
        "G (الجلفانوميتر)",
        `Big R = ${p.R / 1000} kΩ (مقاومة كبيرة)`,
        "V (فولتميتر على التوازي)",
        "A (أميتر)",
        "سلك قنطرة 100 cm",
      ],
      tableHeaders: [`V (Volt) [R=${p.R} Ω]`, "θ (deg)", "I = V/R (×10⁻⁴ A) — أكمل"],
      tableRows: rows.map((r) => ({
        given: [`${r.v.toFixed(1)}`, `${r.theta}`],
        expected: r.i10_4,
      })),
      missingColLabel: "I (×10⁻⁴ A)",
      axesChoices: [
        "Y: θ (deg)  مقابل  X: I (×10⁻⁴ A)  والميل = 1/K",
        "Y: 1/V  مقابل  X: R",
        "Y: V  مقابل  X: I  والميل = R",
        "لا يوجد رسم بياني",
      ],
      correctAxesIdx: 0,
      finalPromptAr: "احسب حساسية الجلفانوميتر K = 1 / Slope (اكتب الرقم المضروب في ×10⁻⁵ A/deg):",
      finalPromptEn: "Calculate sensitivity K = 1 / Slope (value ×10⁻⁵ A/deg):",
      expectedFinal: expectedK10_5,
      unitChoices: ["A / deg (أمبير/درجة)", "Ω (Ohm)", "Volt / Ampere", "Volt⁻¹"],
      correctUnitIdx: 0,
      graphConfig: {
        title: "Model Graph: Deflection θ (deg) vs Current I (×10⁻⁴ A)",
        xLabel: "I",
        xUnitNote: "×10⁻⁴ A",
        yLabel: "θ (deg)",
        xDisplayScale: 1e-4,
        points: analysis.points,
        fit: analysis.fit,
        badge: `K = ${expectedK10_5} × 10⁻⁵ A/deg`,
      },
      modelSummaryAr: `بنحسب I = V / ${p.R} لكل صف، ونرسم θ (رأسي) مقابل I (أفقي) فيكون الميل = Δθ/ΔI = 1/K، ومنها K = 1/Slope ≈ ${expectedK10_5} × 10⁻⁵ A/deg.`,
      modelSummaryEn: `Compute I = V / ${p.R} per row, plot θ (Y) vs I (X), Slope = Δθ/ΔI = 1/K ⇒ K = 1/Slope ≈ ${expectedK10_5} × 10⁻⁵ A/deg.`,
    };
  }

  // Exp 4: Ohm's Law
  const p = OHM_PRESETS[Math.abs(seed) % OHM_PRESETS.length];
  const rows = p.iMas.map((iMa) => {
    const v = Number(((iMa / 1000) * p.R).toFixed(2));
    return { v, iMa };
  });
  const analysis = analyzeOhmsLawExperiment(rows);
  const rVal = Number((analysis.resistanceOhm ?? p.R).toFixed(1));
  return {
    expId,
    seed,
    circuitBlanks: [
      { id: 1, x: 123, y: 145, correctOption: "R (المقاومة المجهولة)", labelHintAr: "المقاومة المراد تعيين قيمتها", labelHintEn: "Unknown resistor" },
      { id: 2, x: 123, y: 194, correctOption: "V (فولتميتر على التوازي)", labelHintAr: "الجهاز الموصّل توازي مع R", labelHintEn: "Parallel voltmeter across R" },
      { id: 3, x: 243, y: 145, correctOption: "Rheostat (مقاومة متغيرة)", labelHintAr: "أداة التحكم في شدة التيار", labelHintEn: "Variable resistor" },
      { id: 4, x: 345, y: 145, correctOption: "A (أميتر على التوالي)", labelHintAr: "الجهاز الموصّل توالي لقياس I", labelHintEn: "Series ammeter" },
    ],
    circuitChoices: [
      "R (المقاومة المجهولة)",
      "V (فولتميتر على التوازي)",
      "Rheostat (مقاومة متغيرة)",
      "A (أميتر على التوالي)",
      "G (جلفانوميتر)",
      "Rv (مقاومة داخلية متقطعة)",
    ],
    tableHeaders: ["V (Volt)", "I (mA)", "I (Ampere = mA × 10⁻³) — أكمل"],
    tableRows: rows.map((r) => ({
      given: [`${r.v.toFixed(2)}`, `${r.iMa}`],
      expected: Number((r.iMa / 1000).toFixed(3)),
    })),
    missingColLabel: "I (A)",
    axesChoices: [
      "Y: V (Volt)  مقابل  X: I (Ampere)  والميل = R",
      "Y: 1/V  مقابل  X: R",
      "Y: θ  مقابل  X: I  والميل = 1/K",
      "لا يوجد رسم بياني",
    ],
    correctAxesIdx: 0,
    finalPromptAr: "احسب المقاومة R = Slope = ΔV / ΔI (بوحدة Ω — انتبه لتحويل mA!):",
    finalPromptEn: "Calculate R = Slope = ΔV / ΔI (in Ω — convert mA to A!):",
    expectedFinal: rVal,
    unitChoices: ["Ω = Volt / Ampere", "Ampere / Volt", "A / deg", "Volt⁻¹"],
    correctUnitIdx: 0,
    graphConfig: {
      title: "Model Graph: V (Volt) vs I (mA = ×10⁻³ A)",
      xLabel: "I",
      xUnitNote: "mA = ×10⁻³ A",
      yLabel: "V (Volt)",
      xDisplayScale: 1e-3,
      points: analysis.points,
      fit: analysis.fit,
      badge: `Slope = R = ${rVal.toFixed(1)} Ω`,
    },
    modelSummaryAr: `بعد تحويل التيار من mA إلى A (بالضرب في 10⁻³)، نرسم V (رأسي) مقابل I (أفقي) فيظهر خط مستقيم من الأصل يثبت قانون أوم وميله R = ΔV / ΔI = ${rVal.toFixed(1)} Ω.`,
    modelSummaryEn: `Convert mA to A (×10⁻³), plot V (Y) vs I (X): a straight line through the origin verifies Ohm's Law with Slope = R = ${rVal.toFixed(1)} Ω.`,
  };
}

/** Numeric comparison with generous exam-rounding tolerance (4% or 0.04) */
export function isCloseEnough(typed: string, expected: number): boolean {
  const num = parseFloat(typed.replace(/,/g, ".").trim());
  if (!Number.isFinite(num)) return false;
  const tol = Math.max(0.04, Math.abs(expected) * 0.04);
  return Math.abs(num - expected) <= tol;
}
