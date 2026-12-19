// @vitest-environment node
import { describe, it, expect } from "vitest";
import {
  PHYSICS_EXPERIMENTS,
  PHYSICS_LAB_QUIZ,
  SAMPLE_VOLTMETER_ROWS,
  SAMPLE_METER_BRIDGE_ROWS,
  SAMPLE_GALVANOMETER_ROWS,
  SAMPLE_GALVANOMETER_R,
  SAMPLE_OHMS_LAW_ROWS,
  analyzeVoltmeterExperiment,
  analyzeMeterBridgeExperiment,
  analyzeGalvanometerExperiment,
  analyzeOhmsLawExperiment,
} from "../data/physics-lab-data";

describe("Year 1 Physics Practical (BS 121) Data & Bilingual Integrity", () => {
  it("contains all 4 official experiments with complete bilingual content and PhET URLs", () => {
    expect(PHYSICS_EXPERIMENTS.length).toBe(4);
    expect(PHYSICS_EXPERIMENTS.map((e) => e.id)).toEqual([
      "voltmeter-rv",
      "meter-bridge",
      "galvanometer-sensitivity",
      "ohms-law",
    ]);

    for (const exp of PHYSICS_EXPERIMENTS) {
      expect(exp.titleEn.length).toBeGreaterThan(5);
      expect(exp.titleAr.length).toBeGreaterThan(5);
      expect(exp.componentsEn.length).toBeGreaterThanOrEqual(4);
      expect(exp.componentsAr.length).toBeGreaterThanOrEqual(4);
      expect(exp.theorySteps.length).toBeGreaterThanOrEqual(3);
      expect(exp.practicalStepsEn.length).toBeGreaterThanOrEqual(6);
      expect(exp.practicalStepsAr.length).toBeGreaterThanOrEqual(6);
      expect(exp.examTraps.length).toBeGreaterThanOrEqual(3);
      expect(exp.vivaQuestions.length).toBeGreaterThanOrEqual(3);
      expect(exp.phetSim.urlEn).toMatch(/^https:\/\/phet\.colorado\.edu\/sims\/html\//);
      expect(exp.phetSim.urlAr).toMatch(/^https:\/\/phet\.colorado\.edu\/sims\/html\//);
    }

    // Meter Bridge specifically has NO graph
    const mb = PHYSICS_EXPERIMENTS.find((e) => e.id === "meter-bridge")!;
    expect(mb.graphSpec.hasGraph).toBe(false);
  });

  it("contains zero forbidden 'أكاديمية', 'شفوي', or W3Schools branding", () => {
    const raw = JSON.stringify({ PHYSICS_EXPERIMENTS, PHYSICS_LAB_QUIZ });
    expect(raw).not.toContain("أكاديمية");
    expect(raw).not.toContain("شفوي");
    expect(raw).not.toMatch(/w3schools/i);
  });

  it("provides a complete 20-question viva & practical quiz", () => {
    expect(PHYSICS_LAB_QUIZ.length).toBe(20);
    for (const q of PHYSICS_LAB_QUIZ) {
      expect(q.options.length).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
      expect(q.explanation.length).toBeGreaterThan(10);
    }
  });
});

describe("BS 121 Analytical Physics Math & Regression Engine", () => {
  it("Exp 1 (Voltmeter Rv): recovers exact E and Rv from synthetic points and realistic Rv/E from graded lab data", () => {
    // Exact synthetic test: E = 6V, Rv = 3000 Ohm
    const exactRows = [1000, 2000, 3000, 4000, 5000].map((r) => ({
      r,
      v: (6 * 3000) / (r + 3000),
    }));
    const exact = analyzeVoltmeterExperiment(exactRows);
    expect(exact.emfE).toBeCloseTo(6, 5);
    expect(exact.rvOhm).toBeCloseTo(3000, 3);
    expect(exact.oa).toBeCloseTo(1 / 6, 5);
    expect(exact.fit?.rSquared).toBeCloseTo(1, 6);

    // Real graded sheet (E ~ 3.4V, Rv ~ 2800-3100 Ohm)
    const sample = analyzeVoltmeterExperiment(SAMPLE_VOLTMETER_ROWS);
    expect(sample.emfE).toBeGreaterThan(2.8);
    expect(sample.emfE).toBeLessThan(3.8);
    expect(sample.rvOhm).toBeGreaterThan(2500);
    expect(sample.rvOhm).toBeLessThan(3500);
  });

  it("Exp 2 (Meter Bridge): computes exact L2 = 100 - L1, X = S*(L1/L2), and graded X_av = 77.3 Ohm", () => {
    // Exact synthetic test: X = 120 Ohm
    const synth = [100, 200, 300].map((s) => ({ s, l1: (100 * 120) / (120 + s) }));
    const resExact = analyzeMeterBridgeExperiment(synth);
    expect(resExact.xAvg).toBeCloseTo(120, 1);

    // Graded 10/10 lab sheet average = 77.30 Ohm
    const resSample = analyzeMeterBridgeExperiment(SAMPLE_METER_BRIDGE_ROWS);
    expect(resSample.rows.length).toBe(5);
    expect(resSample.rows[0].l2).toBeCloseTo(51.5, 2);
    expect(resSample.rows[0].x).toBeCloseTo(94.17, 1);
    expect(resSample.xAvg).toBeCloseTo(77.3, 1);
  });

  it("Exp 3 (Galvanometer Sensitivity): computes exact K = 1/Slope in A/deg", () => {
    // Exact synthetic test: K = 2e-5 A/deg, R = 10000 Ohm
    const synth = [1, 2, 3, 4].map((v) => ({ v, theta: (v / 10000) / 2e-5 }));
    const exact = analyzeGalvanometerExperiment(synth, 10000);
    expect(exact.slopeDegPerA).toBeCloseTo(5e4, 1);
    expect(exact.sensitivityK).toBeCloseTo(2e-5, 9);

    // Graded 10/10 lab sheet: K ~ 1.65e-5 A/deg
    const sample = analyzeGalvanometerExperiment(SAMPLE_GALVANOMETER_ROWS, SAMPLE_GALVANOMETER_R);
    expect(sample.sensitivityK).toBeGreaterThan(1.5e-5);
    expect(sample.sensitivityK).toBeLessThan(1.8e-5);
  });

  it("Exp 4 (Ohm's Law): converts mA -> A accurately and computes R = ΔV / ΔI", () => {
    // Exact synthetic test: R = 100 Ohm
    const synth = [10, 20, 30, 40].map((iMa) => ({ v: (iMa / 1000) * 100, iMa }));
    const exact = analyzeOhmsLawExperiment(synth);
    expect(exact.resistanceOhm).toBeCloseTo(100, 4);

    // Graded 10/10 lab sheet: R ~ 55-57 Ohm
    const sample = analyzeOhmsLawExperiment(SAMPLE_OHMS_LAW_ROWS);
    expect(sample.resistanceOhm).toBeGreaterThan(53);
    expect(sample.resistanceOhm).toBeLessThan(58);
  });
});
