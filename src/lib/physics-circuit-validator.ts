// /**
//  * Real Electrical Netlist & Topology Validator for Year 1 Physics Practical (BS 121).
//  * Uses Union-Find electrical node equivalence to verify student-built circuits
//  * (Series loops, Parallel Voltmeter, 3-Terminal Potential Divider, Wheatstone Meter Bridge)
//  * AND supplies clean canonical pre-wired presets for all 4 experiments.
//  */
//
// import type { PhysicsExperimentId } from "@/data/physics-lab-data";
//
// export type CircuitCompType =
//   | "dc_source"
//   | "voltmeter"
//   | "ammeter"
//   | "galvanometer"
//   | "resistance_box"
//   | "resistor"
//   | "big_resistor"
//   | "rheostat"
//   | "meter_wire"
//   | "plug_key"
//   | "rv_dotted";
//
// export type PinId = "L" | "R" | "W"; // Left, Right, Wiper/Jockey (middle 3rd terminal)
//
// export interface CompMeta {
//   type: CircuitCompType;
//   symbol: string;
//   labelEn: string;
//   labelAr: string;
//   pins: PinId[];
//   color: string;
// }
//
// export const CIRCUIT_PALETTE: CompMeta[] = [
//   { type: "dc_source", symbol: "E", labelEn: "DC Source (E)", labelAr: "مصدر جهد (E)", pins: ["L", "R"], color: "#fbbf24" },
//   { type: "voltmeter", symbol: "V", labelEn: "Voltmeter (V)", labelAr: "فولتميتر (V)", pins: ["L", "R"], color: "#10b981" },
//   { type: "ammeter", symbol: "A", labelEn: "Ammeter (A)", labelAr: "أميتر (A)", pins: ["L", "R"], color: "#f59e0b" },
//   { type: "galvanometer", symbol: "G", labelEn: "Galvanometer (G)", labelAr: "جلفانوميتر (G)", pins: ["L", "R"], color: "#a855f7" },
//   { type: "resistance_box", symbol: "R/S", labelEn: "Resistance Box (R / S)", labelAr: "صندوق مقاومات (R/S)", pins: ["L", "R"], color: "#38bdf8" },
//   { type: "resistor", symbol: "X/R", labelEn: "Unknown Resistor (R / X)", labelAr: "مقاومة مجهولة (R/X)", pins: ["L", "R"], color: "#f472b6" },
//   { type: "big_resistor", symbol: "Big R", labelEn: "Big Series Resistor (R)", labelAr: "مقاومة كبيرة (R)", pins: ["L", "R"], color: "#ec4899" },
//   { type: "rheostat", symbol: "Rheo", labelEn: "Rheostat (2 or 3 Pins)", labelAr: "ريوستات (طرفان أو 3)", pins: ["L", "R", "W"], color: "#06b6d4" },
//   { type: "meter_wire", symbol: "100cm", labelEn: "Meter Bridge Wire (AC + D)", labelAr: "سلك القنطرة 100cm + زالق", pins: ["L", "R", "W"], color: "#e2e8f0" },
//   { type: "plug_key", symbol: "K", labelEn: "Plug Key (Optional)", labelAr: "مفتاح توصيل (اختياري)", pins: ["L", "R"], color: "#94a3b8" },
//   { type: "rv_dotted", symbol: "Rv", labelEn: "Internal Rv (Dotted)", labelAr: "مقاومة داخلية Rv (متقطعة)", pins: ["L", "R"], color: "#c084fc" },
// ];
//
// export interface PlacedComponent {
//   id: string;
//   type: CircuitCompType;
//   x: number;
//   y: number;
// }
//
// export interface WireConnection {
//   id: string;
//   fromCompId: string;
//   fromPin: PinId;
//   toCompId: string;
//   toPin: PinId;
// }
//
// export interface ValidationCheck {
//   ok: boolean;
//   labelAr: string;
//   labelEn: string;
// }
//
// export interface CircuitValidationResult {
//   valid: boolean;
//   score: number;
//   checks: ValidationCheck[];
//   hintAr: string;
//   hintEn: string;
// }
//
// export function getPinOffset(type: CircuitCompType, pin: PinId): { dx: number; dy: number } {
//   if (type === "meter_wire") {
//     if (pin === "L") return { dx: -95, dy: 0 };
//     if (pin === "R") return { dx: 95, dy: 0 };
//     return { dx: 0, dy: -22 }; // Jockey D tap above wire
//   }
//   if (type === "rheostat") {
//     if (pin === "L") return { dx: -54, dy: 0 };
//     if (pin === "R") return { dx: 54, dy: 0 };
//     return { dx: 0, dy: 24 }; // Sliding wiper below rheostat
//   }
//   if (pin === "L") return { dx: -44, dy: 0 };
//   if (pin === "R") return { dx: 44, dy: 0 };
//   return { dx: 0, dy: 24 };
// }
//
// /** Build electrical equivalence classes (nets) using Union-Find across wires (plus closed Plug Keys). */
// function buildNets(components: PlacedComponent[], wires: WireConnection[]) {
//   const parent = new Map<string, string>();
//   const keyOf = (cid: string, pin: PinId) => `${cid}:${pin}`;
//
//   const find = (k: string): string => {
//     if (!parent.has(k)) parent.set(k, k);
//     let cur = k;
//     while (parent.get(cur) !== cur) {
//       cur = parent.get(cur)!;
//     }
//     parent.set(k, cur);
//     return cur;
//   };
//
//   const union = (a: string, b: string) => {
//     const ra = find(a);
//     const rb = find(b);
//     if (ra !== rb) parent.set(ra, rb);
//   };
//
//   // Initialize all component pins
//   for (const c of components) {
//     const meta = CIRCUIT_PALETTE.find((m) => m.type === c.type);
//     for (const p of meta?.pins || ["L", "R"]) {
//       find(keyOf(c.id, p));
//     }
//     // A closed Plug Key acts as a conducting bridge between its L and R terminals
//     if (c.type === "plug_key") {
//       union(keyOf(c.id, "L"), keyOf(c.id, "R"));
//     }
//   }
//
//   for (const w of wires) {
//     union(keyOf(w.fromCompId, w.fromPin), keyOf(w.toCompId, w.toPin));
//   }
//
//   const netOf = (cid: string, pin: PinId) => find(keyOf(cid, pin));
//   const pinPair = (cid: string): [string, string] => [netOf(cid, "L"), netOf(cid, "R")];
//
//   const isParallel = (cidA: string, cidB: string) => {
//     const [a1, a2] = pinPair(cidA);
//     const [b1, b2] = pinPair(cidB);
//     if (a1 === a2 || b1 === b2) return false; // Shorted component!
//     return (a1 === b1 && a2 === b2) || (a1 === b2 && a2 === b1);
//   };
//
//   const isShorted = (cid: string) => {
//     const [n1, n2] = pinPair(cid);
//     return n1 === n2;
//   };
//
//   /** Check whether a list of 2-pin components forms a single closed series loop (every component has distinct endpoints, and the cycle visits all of them). */
//   const formsSeriesLoop = (compIds: string[]): boolean => {
//     if (compIds.length < 2) return false;
//     const edges: Array<[string, string]> = [];
//     for (const cid of compIds) {
//       const [u, v] = pinPair(cid);
//       if (u === v) return false;
//       edges.push([u, v]);
//     }
//     // In a simple closed loop of N edges, every involved net has degree exactly 2 and all nets are connected
//     const deg = new Map<string, number>();
//     const adj = new Map<string, string[]>();
//     for (const [u, v] of edges) {
//       deg.set(u, (deg.get(u) || 0) + 1);
//       deg.set(v, (deg.get(v) || 0) + 1);
//       adj.set(u, [...(adj.get(u) || []), v]);
//       adj.set(v, [...(adj.get(v) || []), u]);
//     }
//     for (const d of deg.values()) {
//       if (d !== 2) return false;
//     }
//     // BFS connectivity across all nets in loop
//     const start = edges[0][0];
//     const seen = new Set<string>([start]);
//     const queue = [start];
//     while (queue.length) {
//       const cur = queue.shift()!;
//       for (const nxt of adj.get(cur) || []) {
//         if (!seen.has(nxt)) {
//           seen.add(nxt);
//           queue.push(nxt);
//         }
//       }
//     }
//     return seen.size === deg.size;
//   };
//
//   const hasWireOnPin = (cid: string, pin: PinId) =>
//     wires.some(
//       (w) =>
//         (w.fromCompId === cid && w.fromPin === pin) ||
//         (w.toCompId === cid && w.toPin === pin)
//     );
//
//   return { netOf, pinPair, isParallel, isShorted, formsSeriesLoop, hasWireOnPin };
// }
//
// /** Validate a student-constructed circuit against the exact physics requirements of any BS 121 experiment. */
// export function validateExperimentCircuit(
//   expId: PhysicsExperimentId,
//   components: PlacedComponent[],
//   wires: WireConnection[]
// ): CircuitValidationResult {
//   const byType = (t: CircuitCompType) => components.find((c) => c.type === t);
//   const nets = buildNets(components, wires);
//   const checks: ValidationCheck[] = [];
//
//   if (expId === "voltmeter-rv") {
//     const dc = byType("dc_source");
//     const rBox = byType("resistance_box") || byType("resistor");
//     const vm = byType("voltmeter");
//     const rv = byType("rv_dotted");
//
//     checks.push({
//       ok: Boolean(dc),
//       labelAr: "وجود مصدر الجهد الثابت (DC Source E)",
//       labelEn: "DC Voltage Source (E) placed",
//     });
//     checks.push({
//       ok: Boolean(rBox),
//       labelAr: "وجود صندوق المقاومات (Resistance Box R)",
//       labelEn: "Resistance Box (R) placed",
//     });
//     checks.push({
//       ok: Boolean(vm),
//       labelAr: "وجود جهاز الفولتميتر (Voltmeter V)",
//       labelEn: "Voltmeter (V) placed",
//     });
//
//     const seriesOk = Boolean(dc && rBox && vm && nets.formsSeriesLoop([dc.id, rBox.id, vm.id]));
//     checks.push({
//       ok: seriesOk,
//       labelAr: "توصيل E و R والفولتميتر V في دائرة توالي مغلقة واحدة",
//       labelEn: "E, R, and Voltmeter V wired in ONE closed series loop",
//     });
//
//     const rvOk = !rv || Boolean(vm && nets.isParallel(rv.id, vm.id));
//     if (rv) {
//       checks.push({
//         ok: rvOk,
//         labelAr: "تمثيل المقاومة الداخلية Rv (المتقطعة) على طرفي الفولتميتر",
//         labelEn: "Dotted Rv properly shown across Voltmeter terminals",
//       });
//     }
//
//     const passed = checks.filter((c) => c.ok).length;
//     const score = Math.round((passed / checks.length) * 100);
//     const valid = checks.every((c) => c.ok);
//     return {
//       valid,
//       score,
//       checks,
//       hintAr: valid
//         ? "توصيل ممتاز 10/10! E و R والفولتميتر V موصلين على التوالي صح!"
//         : !dc || !rBox || !vm
//           ? "اسحب/أضف المكوّنات الناقصة الأول: مصدر جهد E + صندوق مقاومات R + فولتميتر V."
//           : "وصّل الأسلاك بحيث يمر التيار في حلقة توالي واحدة مغلقة: E → R → V → E (اضغط على طرف ثم الطرف الآخر لتوصيل سلك).",
//       hintEn: valid
//         ? "Perfect 10/10 wiring! E, R, and Voltmeter V form a valid closed series loop!"
//         : "Place E, Resistance Box R, and Voltmeter V, then wire them into a single closed series loop (E → R → V → E).",
//     };
//   }
//
//   if (expId === "meter-bridge") {
//     const dc = byType("dc_source");
//     const xRes = byType("resistor");
//     const sBox = byType("resistance_box");
//     const wire100 = byType("meter_wire");
//     const galv = byType("galvanometer");
//
//     checks.push({ ok: Boolean(dc), labelAr: "وجود مصدر الجهد (E)", labelEn: "DC Source (E) placed" });
//     checks.push({ ok: Boolean(xRes), labelAr: "وجود المقاومة المجهولة (X)", labelEn: "Unknown Resistor (X) placed" });
//     checks.push({ ok: Boolean(sBox), labelAr: "وجود صندوق المقاومات (S)", labelEn: "Resistance Box (S) placed" });
//     checks.push({ ok: Boolean(wire100), labelAr: "وجود سلك القنطرة المترية 100 cm والزالق", labelEn: "100 cm Meter Bridge Wire + Jockey placed" });
//     checks.push({ ok: Boolean(galv), labelAr: "وجود الجلفانوميتر (G)", labelEn: "Galvanometer (G) placed" });
//
//     let bridgeTopOk = false;
//     let dcAcrossWireOk = false;
//     let galvBridgeOk = false;
//
//     if (dc && xRes && sBox && wire100 && galv) {
//       const [wA, wC] = nets.pinPair(wire100.id);
//       const wD = nets.netOf(wire100.id, "W");
//       const [x1, x2] = nets.pinPair(xRes.id);
//       const [s1, s2] = nets.pinPair(sBox.id);
//       const [g1, g2] = nets.pinPair(galv.id);
//
//       // Find shared middle node B between X and S
//       const xNets = [x1, x2];
//       const sNets = [s1, s2];
//       const sharedB = xNets.find((n) => sNets.includes(n));
//       const xOuter = sharedB ? (x1 === sharedB ? x2 : x1) : null;
//       const sOuter = sharedB ? (s1 === sharedB ? s2 : s1) : null;
//
//       bridgeTopOk = Boolean(
//         sharedB &&
//           xOuter &&
//           sOuter &&
//           wA !== wC &&
//           ((xOuter === wA && sOuter === wC) || (xOuter === wC && sOuter === wA))
//       );
//
//       dcAcrossWireOk = nets.isParallel(dc.id, wire100.id);
//
//       galvBridgeOk = Boolean(
//         sharedB &&
//           wD !== sharedB &&
//           ((g1 === sharedB && g2 === wD) || (g2 === sharedB && g1 === wD))
//       );
//     }
//
//     checks.push({
//       ok: bridgeTopOk,
//       labelAr: "توصيل X و S على التوالي بين طرفي السلك A و C (ويلتقيان في النقطة الوسطى B)",
//       labelEn: "X & S connected across wire ends A & C meeting at middle node B",
//     });
//     checks.push({
//       ok: dcAcrossWireOk,
//       labelAr: "توصيل مصدر الجهد E بين طرفي سلك القنطرة A و C",
//       labelEn: "DC Source E wired across wire ends A and C",
//     });
//     checks.push({
//       ok: galvBridgeOk,
//       labelAr: "توصيل الجلفانوميتر G بين النقطة الوسطى B وزالق القنطرة D",
//       labelEn: "Galvanometer G wired between middle node B and sliding jockey D",
//     });
//
//     const passed = checks.filter((c) => c.ok).length;
//     const score = Math.round((passed / checks.length) * 100);
//     const valid = checks.every((c) => c.ok);
//     return {
//       valid,
//       score,
//       checks,
//       hintAr: valid
//         ? "توصيل قنطرة مترية ممتاز 10/10! جاهز تحرك الزالق D وتجيب نقطة الاتزان!"
//         : !bridgeTopOk
//           ? "وصّل طرف X الأيسر بطرف السلك A، وطرف X الأيمن مع طرف S الأيسر (النقطة B)، وطرف S الأيمن بطرف السلك C."
//           : !dcAcrossWireOk
//             ? "وصّل طرفي مصدر الجهد E بطرفي سلك القنطرة A و C."
//             : "وصّل الجلفانوميتر G بين النقطة الوسطى B (بين X و S) والزالق العلوي D على السلك!",
//       hintEn: valid
//         ? "Perfect 10/10 Meter Bridge wiring! Ready to slide jockey D for null balance!"
//         : "Wire X and S between wire ends A & C (meeting at node B), wire E across A–C, and connect G between B and jockey D.",
//     };
//   }
//
//   if (expId === "galvanometer-sensitivity") {
//     const dc = byType("dc_source");
//     const rheo = byType("rheostat");
//     const galv = byType("galvanometer");
//     const bigR = byType("big_resistor") || byType("resistor") || byType("resistance_box");
//     const vm = byType("voltmeter");
//
//     checks.push({ ok: Boolean(dc), labelAr: "وجود مصدر الجهد (E)", labelEn: "DC Source (E) placed" });
//     checks.push({ ok: Boolean(rheo), labelAr: "وجود الريوستات (مجزّئ جهد — 3 أطراف)", labelEn: "Rheostat (3-pin Potential Divider) placed" });
//     checks.push({ ok: Boolean(galv), labelAr: "وجود الجلفانوميتر (G)", labelEn: "Galvanometer (G) placed" });
//     checks.push({ ok: Boolean(bigR), labelAr: "وجود المقاومة الكبيرة على التوالي (Big R)", labelEn: "Big protective series resistor (R) placed" });
//     checks.push({ ok: Boolean(vm), labelAr: "وجود الفولتميتر (V)", labelEn: "Voltmeter (V) placed" });
//
//     let dividerOk = false;
//     let branchSeriesOk = false;
//     let voltmeterParallelOk = false;
//
//     if (dc && rheo && galv && bigR && vm) {
//       // E must connect across the two fixed outer terminals L & R of the Rheostat
//       dividerOk = nets.isParallel(dc.id, rheo.id) && nets.hasWireOnPin(rheo.id, "W");
//
//       const rheoW = nets.netOf(rheo.id, "W");
//       const rheoL = nets.netOf(rheo.id, "L");
//       const rheoR = nets.netOf(rheo.id, "R");
//
//       const [g1, g2] = nets.pinPair(galv.id);
//       const [r1, r2] = nets.pinPair(bigR.id);
//       const sharedGR = [g1, g2].find((n) => n === r1 || n === r2);
//       const gOut = sharedGR ? (g1 === sharedGR ? g2 : g1) : null;
//       const rOut = sharedGR ? (r1 === sharedGR ? r2 : r1) : null;
//
//       // Series branch [G + Big R] connects between Wiper (W) and one outer end of Rheostat (L or R)
//       if (sharedGR && gOut && rOut && gOut !== rOut) {
//         const endsMatchLeft =
//           (gOut === rheoL && rOut === rheoW) || (gOut === rheoW && rOut === rheoL);
//         const endsMatchRight =
//           (gOut === rheoR && rOut === rheoW) || (gOut === rheoW && rOut === rheoR);
//         branchSeriesOk = endsMatchLeft || endsMatchRight;
//
//         // Voltmeter V must be in parallel across the same two branch ends (gOut & rOut)
//         const [v1, v2] = nets.pinPair(vm.id);
//         voltmeterParallelOk =
//           (v1 === gOut && v2 === rOut) || (v1 === rOut && v2 === gOut);
//       }
//     }
//
//     checks.push({
//       ok: dividerOk,
//       labelAr: "توصيل مصدر الجهد E على طرفي الريوستات الثابتين واستخدام الزالق الأوسط (مجزّئ جهد)",
//       labelEn: "DC Source E wired across Rheostat outer ends + Wiper used (Potential Divider)",
//     });
//     checks.push({
//       ok: branchSeriesOk,
//       labelAr: "توصيل الجلفانوميتر G والمقاومة الكبيرة R على التوالي بين أحد طرفي الريوستات والزالق",
//       labelEn: "Galvanometer G + Big R connected in series between one rheostat end and wiper",
//     });
//     checks.push({
//       ok: voltmeterParallelOk,
//       labelAr: "توصيل الفولتميتر V على التوازي عبر فرع [G + Big R]",
//       labelEn: "Voltmeter V wired in parallel across [G + Big R]",
//     });
//
//     const passed = checks.filter((c) => c.ok).length;
//     const score = Math.round((passed / checks.length) * 100);
//     const valid = checks.every((c) => c.ok);
//     return {
//       valid,
//       score,
//       checks,
//       hintAr: valid
//         ? "ممتاز 10/10! الريوستات متوصّل كمجزّئ جهد، و G مع المقاومة الكبيرة توالي، والفولتميتر توازي!"
//         : !dividerOk
//           ? "وصّل طرفي البطارية E على الطرفين الجانبيين للريوستات، واسحب سلك من الزالق السفلي (الأوسط) لعمل مجزّئ جهد."
//           : !branchSeriesOk
//             ? "وصّل الجلفانوميتر G والمقاومة الكبيرة R على التوالي بين الطرف الأيسر للريوستات والزالق الأوسط."
//             : "وصّل الفولتميتر V على التوازي عبر نفس طرفي الفرع [G + Big R]!",
//       hintEn: valid
//         ? "Perfect 10/10! Rheostat wired as Potential Divider, [G + Big R] in series, Voltmeter in parallel!"
//         : "Wire E across Rheostat's outer terminals, place [G + Big R] in series from one end to the wiper, and put V in parallel across [G + Big R].",
//     };
//   }
//
//   // Exp 4: Verification of Ohm's Law
//   const dc = byType("dc_source");
//   const amm = byType("ammeter");
//   const rheo = byType("rheostat") || byType("resistance_box");
//   const res = byType("resistor");
//   const vm = byType("voltmeter");
//
//   checks.push({ ok: Boolean(dc), labelAr: "وجود مصدر الجهد (E)", labelEn: "DC Source (E) placed" });
//   checks.push({ ok: Boolean(amm), labelAr: "وجود الأميتر (A — لقياس التيار)", labelEn: "Ammeter (A) placed" });
//   checks.push({ ok: Boolean(rheo), labelAr: "وجود الريوستات للتحكم في التيار", labelEn: "Rheostat placed" });
//   checks.push({ ok: Boolean(res), labelAr: "وجود المقاومة المجهولة (R)", labelEn: "Unknown Resistor (R) placed" });
//   checks.push({ ok: Boolean(vm), labelAr: "وجود الفولتميتر (V — لقياس الجهد)", labelEn: "Voltmeter (V) placed" });
//
//   let mainSeriesOk = false;
//   let vmParallelROk = false;
//   let ammParallelMistake = false;
//
//   if (dc && amm && rheo && res && vm) {
//     // Allow rheostat to use any valid 2-terminal combination: (L, R), (L, W), or (R, W) in series
//     const hasL = nets.hasWireOnPin(rheo.id, "L");
//     const hasR = nets.hasWireOnPin(rheo.id, "R");
//     const hasW = nets.hasWireOnPin(rheo.id, "W");
//
//     if (hasW && hasL && !hasR) {
//       const virtualWires: WireConnection[] = [
//         ...wires,
//         { id: "__virt_w_r", fromCompId: rheo.id, fromPin: "W", toCompId: rheo.id, toPin: "R" },
//       ];
//       mainSeriesOk = buildNets(components, virtualWires).formsSeriesLoop([dc.id, amm.id, rheo.id, res.id]);
//     } else if (hasW && hasR && !hasL) {
//       const virtualWires: WireConnection[] = [
//         ...wires,
//         { id: "__virt_w_l", fromCompId: rheo.id, fromPin: "W", toCompId: rheo.id, toPin: "L" },
//       ];
//       mainSeriesOk = buildNets(components, virtualWires).formsSeriesLoop([dc.id, amm.id, rheo.id, res.id]);
//     } else {
//       mainSeriesOk = nets.formsSeriesLoop([dc.id, amm.id, rheo.id, res.id]);
//     }
//
//     vmParallelROk = nets.isParallel(vm.id, res.id);
//     ammParallelMistake = nets.isParallel(amm.id, res.id) || nets.isParallel(amm.id, dc.id);
//   }
//
//   checks.push({
//     ok: mainSeriesOk,
//     labelAr: "توصيل E والأميتر A والريوستات والمقاومة R في حلقة توالي واحدة مغلقة",
//     labelEn: "E, Ammeter A, Rheostat, and Resistor R wired in ONE closed series loop",
//   });
//   checks.push({
//     ok: vmParallelROk,
//     labelAr: "توصيل الفولتميتر V على التوازي بين طرفي المقاومة R فقط",
//     labelEn: "Voltmeter V wired in PARALLEL across Resistor R",
//   });
//
//   const passed = checks.filter((c) => c.ok).length;
//   const score = Math.round((passed / checks.length) * 100);
//   const valid = checks.every((c) => c.ok);
//
//   return {
//     valid,
//     score,
//     checks,
//     hintAr: valid
//       ? "توصيل قانون أوم ممتاز 10/10! الأميتر توالي والفولتميتر توازي على R!"
//       : ammParallelMistake
//         ? "⚠️ خطأ شائع: أنت موصّل الأميتر على التوازي! الأميتر مقاومته صغيرة جداً ولازم يتوصّل على التوالي!"
//         : !mainSeriesOk
//           ? "وصّل E ← R ← الريوستات ← الأميتر A ← E في حلقة توالي واحدة مغلقة."
//           : "آخر خطوة: وصّل طرفي الفولتميتر V على التوازي مع طرفي المقاومة المجهولة R!",
//     hintEn: valid
//       ? "Perfect 10/10 Ohm's Law circuit! Ammeter in series, Voltmeter in parallel across R!"
//       : ammParallelMistake
//         ? "Warning: Ammeter is wired in parallel (short circuit)! Connect Ammeter in SERIES!"
//         : "Wire E, R, Rheostat, and Ammeter A in one closed series loop, then connect Voltmeter V in parallel across R.",
//   };
// }
//
// /** Canonical pre-wired circuits for all 4 experiments (for "Show Solution" & unit tests!) */
// export function getModelCircuitPreset(expId: PhysicsExperimentId): {
//   components: PlacedComponent[];
//   wires: WireConnection[];
// } {
//   if (expId === "voltmeter-rv") {
//     return {
//       components: [
//         { id: "c_dc", type: "dc_source", x: 240, y: 70 },
//         { id: "c_key", type: "plug_key", x: 400, y: 70 },
//         { id: "c_rbox", type: "resistance_box", x: 180, y: 220 },
//         { id: "c_vm", type: "voltmeter", x: 380, y: 220 },
//         { id: "c_rv", type: "rv_dotted", x: 380, y: 310 },
//       ],
//       wires: [
//         { id: "w1", fromCompId: "c_dc", fromPin: "R", toCompId: "c_key", toPin: "L" },
//         { id: "w2", fromCompId: "c_key", fromPin: "R", toCompId: "c_vm", toPin: "R" },
//         { id: "w3", fromCompId: "c_vm", fromPin: "L", toCompId: "c_rbox", toPin: "R" },
//         { id: "w4", fromCompId: "c_rbox", fromPin: "L", toCompId: "c_dc", toPin: "L" },
//         { id: "w5", fromCompId: "c_rv", fromPin: "L", toCompId: "c_vm", toPin: "L" },
//         { id: "w6", fromCompId: "c_rv", fromPin: "R", toCompId: "c_vm", toPin: "R" },
//       ],
//     };
//   }
//
//   if (expId === "meter-bridge") {
//     return {
//       components: [
//         { id: "c_x", type: "resistor", x: 190, y: 70 },
//         { id: "c_s", type: "resistance_box", x: 410, y: 70 },
//         { id: "c_g", type: "galvanometer", x: 300, y: 150 },
//         { id: "c_wire", type: "meter_wire", x: 300, y: 240 },
//         { id: "c_dc", type: "dc_source", x: 300, y: 330 },
//       ],
//       wires: [
//         { id: "w1", fromCompId: "c_x", fromPin: "R", toCompId: "c_s", toPin: "L" },
//         { id: "w2", fromCompId: "c_x", fromPin: "L", toCompId: "c_wire", toPin: "L" },
//         { id: "w3", fromCompId: "c_s", fromPin: "R", toCompId: "c_wire", toPin: "R" },
//         { id: "w4", fromCompId: "c_g", fromPin: "L", toCompId: "c_x", toPin: "R" },
//         { id: "w5", fromCompId: "c_g", fromPin: "R", toCompId: "c_wire", toPin: "W" },
//         { id: "w6", fromCompId: "c_dc", fromPin: "L", toCompId: "c_wire", toPin: "L" },
//         { id: "w7", fromCompId: "c_dc", fromPin: "R", toCompId: "c_wire", toPin: "R" },
//       ],
//     };
//   }
//
//   if (expId === "galvanometer-sensitivity") {
//     return {
//       components: [
//         { id: "c_dc", type: "dc_source", x: 300, y: 60 },
//         { id: "c_rheo", type: "rheostat", x: 300, y: 140 },
//         { id: "c_g", type: "galvanometer", x: 200, y: 235 },
//         { id: "c_bigr", type: "big_resistor", x: 360, y: 235 },
//         { id: "c_vm", type: "voltmeter", x: 280, y: 325 },
//       ],
//       wires: [
//         { id: "w1", fromCompId: "c_dc", fromPin: "L", toCompId: "c_rheo", toPin: "L" },
//         { id: "w2", fromCompId: "c_dc", fromPin: "R", toCompId: "c_rheo", toPin: "R" },
//         { id: "w3", fromCompId: "c_rheo", fromPin: "L", toCompId: "c_g", toPin: "L" },
//         { id: "w4", fromCompId: "c_g", fromPin: "R", toCompId: "c_bigr", toPin: "L" },
//         { id: "w5", fromCompId: "c_bigr", fromPin: "R", toCompId: "c_rheo", toPin: "W" },
//         { id: "w6", fromCompId: "c_vm", fromPin: "L", toCompId: "c_g", toPin: "L" },
//         { id: "w7", fromCompId: "c_vm", fromPin: "R", toCompId: "c_bigr", toPin: "R" },
//       ],
//     };
//   }
//
//   // Exp 4: Ohm's Law
//   return {
//     components: [
//       { id: "c_dc", type: "dc_source", x: 240, y: 65 },
//       { id: "c_key", type: "plug_key", x: 400, y: 65 },
//       { id: "c_r", type: "resistor", x: 150, y: 200 },
//       { id: "c_vm", type: "voltmeter", x: 150, y: 305 },
//       { id: "c_rheo", type: "rheostat", x: 310, y: 200 },
//       { id: "c_amm", type: "ammeter", x: 465, y: 200 },
//     ],
//     wires: [
//       { id: "w1", fromCompId: "c_dc", fromPin: "R", toCompId: "c_key", toPin: "L" },
//       { id: "w2", fromCompId: "c_key", fromPin: "R", toCompId: "c_amm", toPin: "R" },
//       { id: "w3", fromCompId: "c_amm", fromPin: "L", toCompId: "c_rheo", toPin: "R" },
//       { id: "w4", fromCompId: "c_rheo", fromPin: "L", toCompId: "c_r", toPin: "R" },
//       { id: "w5", fromCompId: "c_r", fromPin: "L", toCompId: "c_dc", toPin: "L" },
//       { id: "w6", fromCompId: "c_vm", fromPin: "L", toCompId: "c_r", toPin: "L" },
//       { id: "w7", fromCompId: "c_vm", fromPin: "R", toCompId: "c_r", toPin: "R" },
//     ],
//   };
// }
//