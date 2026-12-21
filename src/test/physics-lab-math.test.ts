// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import {
//   PHYSICS_EXPERIMENTS,
//   PHYSICS_LAB_QUIZ,
//   SAMPLE_VOLTMETER_ROWS,
//   SAMPLE_METER_BRIDGE_ROWS,
//   SAMPLE_GALVANOMETER_ROWS,
//   SAMPLE_GALVANOMETER_R,
//   SAMPLE_OHMS_LAW_ROWS,
//   analyzeVoltmeterExperiment,
//   analyzeMeterBridgeExperiment,
//   analyzeGalvanometerExperiment,
//   analyzeOhmsLawExperiment,
//   type PhysicsExperimentId,
// } from "../data/physics-lab-data";
// import {
//   CIRCUIT_PALETTE,
//   validateExperimentCircuit,
//   getModelCircuitPreset,
// } from "../lib/physics-circuit-validator";
// import { buildExamScenario, isCloseEnough } from "../lib/physics-exam-scenarios";
//
// describe("Year 1 Physics Practical (BS 121) Data & Bilingual Integrity", () => {
//   it("contains all 4 official experiments with complete bilingual content and PhET URLs", () => {
//     expect(PHYSICS_EXPERIMENTS.length).toBe(4);
//     expect(PHYSICS_EXPERIMENTS.map((e) => e.id)).toEqual([
//       "voltmeter-rv",
//       "meter-bridge",
//       "galvanometer-sensitivity",
//       "ohms-law",
//     ]);
//
//     for (const exp of PHYSICS_EXPERIMENTS) {
//       expect(exp.titleEn.length).toBeGreaterThan(5);
//       expect(exp.titleAr.length).toBeGreaterThan(5);
//       expect(exp.componentsEn.length).toBeGreaterThanOrEqual(4);
//       expect(exp.componentsAr.length).toBeGreaterThanOrEqual(4);
//       expect(exp.theorySteps.length).toBeGreaterThanOrEqual(3);
//       expect(exp.practicalStepsEn.length).toBeGreaterThanOrEqual(6);
//       expect(exp.practicalStepsAr.length).toBeGreaterThanOrEqual(6);
//       expect(exp.examTraps.length).toBeGreaterThanOrEqual(3);
//       expect(exp.vivaQuestions.length).toBeGreaterThanOrEqual(3);
//       expect(exp.phetSim.urlEn).toMatch(/^https:\/\/phet\.colorado\.edu\/sims\/html\//);
//       expect(exp.phetSim.urlAr).toMatch(/^https:\/\/phet\.colorado\.edu\/sims\/html\//);
//     }
//
//     // Meter Bridge specifically has NO graph
//     const mb = PHYSICS_EXPERIMENTS.find((e) => e.id === "meter-bridge")!;
//     expect(mb.graphSpec.hasGraph).toBe(false);
//   });
//
//   it("contains zero forbidden 'أكاديمية', 'شفوي', or W3Schools branding", () => {
//     const raw = JSON.stringify({ PHYSICS_EXPERIMENTS, PHYSICS_LAB_QUIZ });
//     expect(raw).not.toContain("أكاديمية");
//     expect(raw).not.toContain("شفوي");
//     expect(raw).not.toMatch(/w3schools/i);
//   });
//
//   it("provides a complete 20-question viva & practical quiz", () => {
//     expect(PHYSICS_LAB_QUIZ.length).toBe(20);
//     for (const q of PHYSICS_LAB_QUIZ) {
//       expect(q.options.length).toBe(4);
//       expect(q.correctIndex).toBeGreaterThanOrEqual(0);
//       expect(q.correctIndex).toBeLessThan(4);
//       expect(q.explanation.length).toBeGreaterThan(10);
//     }
//   });
// });
//
// describe("BS 121 Analytical Physics Math & Regression Engine", () => {
//   it("Exp 1 (Voltmeter Rv): recovers exact E and Rv from synthetic points and realistic Rv/E from graded lab data", () => {
//     // Exact synthetic test: E = 6V, Rv = 3000 Ohm
//     const exactRows = [1000, 2000, 3000, 4000, 5000].map((r) => ({
//       r,
//       v: (6 * 3000) / (r + 3000),
//     }));
//     const exact = analyzeVoltmeterExperiment(exactRows);
//     expect(exact.emfE).toBeCloseTo(6, 5);
//     expect(exact.rvOhm).toBeCloseTo(3000, 3);
//     expect(exact.oa).toBeCloseTo(1 / 6, 5);
//     expect(exact.fit?.rSquared).toBeCloseTo(1, 6);
//
//     // Real graded sheet (E ~ 3.4V, Rv ~ 2800-3100 Ohm)
//     const sample = analyzeVoltmeterExperiment(SAMPLE_VOLTMETER_ROWS);
//     expect(sample.emfE).toBeGreaterThan(2.8);
//     expect(sample.emfE).toBeLessThan(3.8);
//     expect(sample.rvOhm).toBeGreaterThan(2500);
//     expect(sample.rvOhm).toBeLessThan(3500);
//   });
//
//   it("Exp 2 (Meter Bridge): computes exact L2 = 100 - L1, X = S*(L1/L2), and graded X_av = 77.3 Ohm", () => {
//     // Exact synthetic test: X = 120 Ohm
//     const synth = [100, 200, 300].map((s) => ({ s, l1: (100 * 120) / (120 + s) }));
//     const resExact = analyzeMeterBridgeExperiment(synth);
//     expect(resExact.xAvg).toBeCloseTo(120, 1);
//
//     // Graded 10/10 lab sheet average = 77.30 Ohm
//     const resSample = analyzeMeterBridgeExperiment(SAMPLE_METER_BRIDGE_ROWS);
//     expect(resSample.rows.length).toBe(5);
//     expect(resSample.rows[0].l2).toBeCloseTo(51.5, 2);
//     expect(resSample.rows[0].x).toBeCloseTo(94.17, 1);
//     expect(resSample.xAvg).toBeCloseTo(77.3, 1);
//   });
//
//   it("Exp 3 (Galvanometer Sensitivity): computes exact K = 1/Slope in A/deg", () => {
//     // Exact synthetic test: K = 2e-5 A/deg, R = 10000 Ohm
//     const synth = [1, 2, 3, 4].map((v) => ({ v, theta: (v / 10000) / 2e-5 }));
//     const exact = analyzeGalvanometerExperiment(synth, 10000);
//     expect(exact.slopeDegPerA).toBeCloseTo(5e4, 1);
//     expect(exact.sensitivityK).toBeCloseTo(2e-5, 9);
//
//     // Graded 10/10 lab sheet: K ~ 1.65e-5 A/deg
//     const sample = analyzeGalvanometerExperiment(SAMPLE_GALVANOMETER_ROWS, SAMPLE_GALVANOMETER_R);
//     expect(sample.sensitivityK).toBeGreaterThan(1.5e-5);
//     expect(sample.sensitivityK).toBeLessThan(1.8e-5);
//   });
//
//   it("Exp 4 (Ohm's Law): converts mA -> A accurately and computes R = ΔV / ΔI", () => {
//     // Exact synthetic test: R = 100 Ohm
//     const synth = [10, 20, 30, 40].map((iMa) => ({ v: (iMa / 1000) * 100, iMa }));
//     const exact = analyzeOhmsLawExperiment(synth);
//     expect(exact.resistanceOhm).toBeCloseTo(100, 4);
//
//     // Graded 10/10 lab sheet: R ~ 55-57 Ohm
//     const sample = analyzeOhmsLawExperiment(SAMPLE_OHMS_LAW_ROWS);
//     expect(sample.resistanceOhm).toBeGreaterThan(53);
//     expect(sample.resistanceOhm).toBeLessThan(58);
//   });
// });
//
// describe("BS 121 Interactive Circuit Netlist Validator & Model Presets", () => {
//   const allExpIds: PhysicsExperimentId[] = [
//     "voltmeter-rv",
//     "meter-bridge",
//     "galvanometer-sensitivity",
//     "ohms-law",
//   ];
//
//   it("validates all 4 canonical model circuit presets to 100% valid", () => {
//     for (const id of allExpIds) {
//       const preset = getModelCircuitPreset(id);
//       const res = validateExperimentCircuit(id, preset.components, preset.wires);
//       expect(res.valid, `Preset for ${id} should be valid: ${res.hintEn}`).toBe(true);
//       expect(res.score).toBe(100);
//       expect(res.checks.every((c) => c.ok)).toBe(true);
//     }
//   });
//
//   it("rejects empty workbenches with valid=false and score=0", () => {
//     for (const id of allExpIds) {
//       const res = validateExperimentCircuit(id, [], []);
//       expect(res.valid).toBe(false);
//       expect(res.score).toBe(0);
//     }
//   });
//
//   it("detects Ohm's Law Ammeter-in-parallel short circuit mistake with explicit Arabic warning", () => {
//     const res = validateExperimentCircuit(
//       "ohms-law",
//       [
//         { id: "e", type: "dc_source", x: 200, y: 60 },
//         { id: "r", type: "resistor", x: 160, y: 200 },
//         { id: "rh", type: "rheostat", x: 340, y: 200 },
//         { id: "a", type: "ammeter", x: 160, y: 300 },
//         { id: "v", type: "voltmeter", x: 160, y: 350 },
//       ],
//       [
//         { id: "w1", fromCompId: "e", fromPin: "L", toCompId: "r", toPin: "L" },
//         { id: "w2", fromCompId: "r", fromPin: "R", toCompId: "rh", toPin: "L" },
//         { id: "w3", fromCompId: "rh", fromPin: "R", toCompId: "e", toPin: "R" },
//         // Ammeter wrongly wired in parallel across R!
//         { id: "w4", fromCompId: "a", fromPin: "L", toCompId: "r", toPin: "L" },
//         { id: "w5", fromCompId: "a", fromPin: "R", toCompId: "r", toPin: "R" },
//         // Voltmeter properly in parallel across R
//         { id: "w6", fromCompId: "v", fromPin: "L", toCompId: "r", toPin: "L" },
//         { id: "w7", fromCompId: "v", fromPin: "R", toCompId: "r", toPin: "R" },
//       ]
//     );
//     expect(res.valid).toBe(false);
//     expect(res.hintAr).toContain("التوازي");
//   });
//
//   it("accepts Ohm's Law Rheostat wired via wiper (L-W or R-W) in series", () => {
//     const preset = getModelCircuitPreset("ohms-law");
//     // Swap w3 from rheo:R -> rheo:W (student wired L and W)
//     const lwWires = preset.wires.map((w) =>
//       w.id === "w3" ? { ...w, toPin: "W" as const } : w
//     );
//     expect(validateExperimentCircuit("ohms-law", preset.components, lwWires).valid).toBe(true);
//
//     // Swap w4 from rheo:L -> rheo:W (student wired R and W)
//     const rwWires = preset.wires.map((w) =>
//       w.id === "w4" ? { ...w, fromPin: "W" as const } : w
//     );
//     expect(validateExperimentCircuit("ohms-law", preset.components, rwWires).valid).toBe(true);
//   });
//
//   it("fails Meter Bridge when Galvanometer-to-Jockey wire is missing", () => {
//     const preset = getModelCircuitPreset("meter-bridge");
//     const broken = preset.wires.filter((w) => w.id !== "w5");
//     const res = validateExperimentCircuit("meter-bridge", preset.components, broken);
//     expect(res.valid).toBe(false);
//     expect(res.score).toBeLessThan(100);
//   });
//
//   it("contains zero forbidden branding or 'شفوي' strings in palette and validation outputs", () => {
//     const allResults = allExpIds.flatMap((id) => {
//       const p = getModelCircuitPreset(id);
//       return [
//         validateExperimentCircuit(id, p.components, p.wires),
//         validateExperimentCircuit(id, [], []),
//       ];
//     });
//     const raw = JSON.stringify({ CIRCUIT_PALETTE, allResults });
//     expect(raw).not.toContain("أكاديمية");
//     expect(raw).not.toContain("شفوي");
//     expect(raw).not.toMatch(/w3schools/i);
//   });
//
//   it("generates valid randomized 2+1+7 practical exam scenarios across all 4 experiments & 4 seeds", () => {
//     for (const id of allExpIds) {
//       for (let seed = 0; seed < 4; seed++) {
//         const sc = buildExamScenario(id, seed);
//         expect(sc.expId).toBe(id);
//         expect(sc.scatteredSymbols.length).toBe(4);
//         expect(Number.isFinite(sc.directLaw.expectedValue)).toBe(true);
//         expect(sc.directLaw.unitChoices.length).toBe(4);
//         expect(sc.tableRows.length).toBeGreaterThanOrEqual(4);
//         expect(Number.isFinite(sc.expectedFinal)).toBe(true);
//         expect(isCloseEnough(String(sc.expectedFinal), sc.expectedFinal)).toBe(true);
//         expect(isCloseEnough(String(sc.expectedFinal * 1.03), sc.expectedFinal)).toBe(true);
//         expect(isCloseEnough("999999", sc.expectedFinal)).toBe(false);
//         if (id === "meter-bridge") {
//           expect(sc.hasGraph).toBe(false);
//           expect(sc.graphConfig).toBeUndefined();
//           expect(sc.tableRows[0].expected2).toBeDefined();
//         } else {
//           expect(sc.hasGraph).toBe(true);
//           expect(sc.expectedSlope).toBeDefined();
//           expect(sc.slopeUnitChoices?.length).toBe(4);
//           expect(sc.slopeLinePoints).toBeDefined();
//           expect(sc.graphConfig?.plotPointsDisplay.length).toBeGreaterThanOrEqual(5);
//         }
//         if (id === "voltmeter-rv") {
//           expect(sc.slopeUnitChoices?.[sc.correctSlopeUnitIdx ?? 0]).toBe("V⁻¹ · kΩ⁻¹");
//           expect(sc.altFinalValue).toBeGreaterThan(500);
//           expect(sc.graphConfig?.extendNegativeX).toBe(true);
//         }
//         const raw = JSON.stringify(sc);
//         expect(raw).not.toContain("شفوي");
//         expect(raw).not.toContain("أكاديمية");
//         expect(raw).not.toContain("عادل");
//       }
//     }
//   });
// });
//