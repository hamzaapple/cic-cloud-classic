// import type { PhysicsExperimentId } from "@/data/physics-lab-data";
//
// interface PhysicsCircuitDiagramProps {
//   experimentId: PhysicsExperimentId;
//   /** Optional live state readouts overlaid directly on the schematic */
//   liveValues?: {
//     v?: string;
//     i?: string;
//     r?: string;
//     e?: string;
//     l1?: number;
//     theta?: string;
//     balanced?: boolean;
//     keyClosed?: boolean;
//   };
//   isAr?: boolean;
// }
//
// /**
//  * Clean, exam-accurate SVG circuit schematic for each of the 4 BS 121 Physics Lab experiments.
//  * Matches Figure (1) in the official lab manual with clear labels (E, R, Rv dotted, V, A, G, X, S, L1, L2).
//  */
// export function PhysicsCircuitDiagram({
//   experimentId,
//   liveValues,
//   isAr = false,
// }: PhysicsCircuitDiagramProps) {
//   const keyClosed = liveValues?.keyClosed ?? true;
//
//   if (experimentId === "voltmeter-rv") {
//     return (
//       <svg
//         viewBox="0 0 460 225"
//         className="w-full h-auto rounded-xl bg-[#0d1117] border border-slate-700/80 p-2"
//         role="img"
//         aria-label="Voltmeter Internal Resistance Circuit Diagram"
//       >
//         {/* Top DC Source E */}
//         <line x1="60" y1="45" x2="205" y2="45" stroke="#34d399" strokeWidth="2.5" />
//         <line x1="205" y1="24" x2="205" y2="66" stroke="#fbbf24" strokeWidth="3.5" />
//         <line x1="220" y1="33" x2="220" y2="57" stroke="#fbbf24" strokeWidth="5.5" />
//         <text x="195" y="20" fill="#fbbf24" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           +
//         </text>
//         <text x="224" y="20" fill="#fbbf24" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           −
//         </text>
//         <text x="212" y="84" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           E {liveValues?.e ? `= ${liveValues.e}` : "(DC)"}
//         </text>
//         <line x1="220" y1="45" x2="310" y2="45" stroke="#34d399" strokeWidth="2.5" />
//
//         {/* Optional Plug Key K */}
//         <circle cx="310" cy="45" r="4" fill="#94a3b8" />
//         <circle cx="348" cy="45" r="4" fill="#94a3b8" />
//         <line
//           x1="312"
//           y1="45"
//           x2={keyClosed ? "346" : "342"}
//           y2={keyClosed ? "45" : "24"}
//           stroke={keyClosed ? "#10b981" : "#f43f5e"}
//           strokeWidth="2.8"
//         />
//         <text x="329" y="20" textAnchor="middle" fill={keyClosed ? "#6ee7b7" : "#fda4af"} fontSize="11" fontFamily="monospace">
//           K ({keyClosed ? "ON" : "OFF"})
//         </text>
//         <line x1="348" y1="45" x2="400" y2="45" stroke="#34d399" strokeWidth="2.5" />
//
//         {/* Vertical sides */}
//         <line x1="60" y1="45" x2="60" y2="155" stroke="#34d399" strokeWidth="2.5" />
//         <line x1="400" y1="45" x2="400" y2="155" stroke="#34d399" strokeWidth="2.5" />
//
//         {/* Resistance Box R (left bottom) */}
//         <line x1="60" y1="155" x2="105" y2="155" stroke="#34d399" strokeWidth="2.5" />
//         <polyline
//           points="105,155 113,143 123,167 133,143 143,167 153,143 163,167 171,155"
//           fill="none"
//           stroke="#38bdf8"
//           strokeWidth="2.6"
//         />
//         {/* Variable arrow across R */}
//         <line x1="115" y1="173" x2="162" y2="136" stroke="#38bdf8" strokeWidth="1.8" />
//         <polygon points="165,133 156,136 161,142" fill="#38bdf8" />
//         <text x="138" y="192" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           R {liveValues?.r ? `= ${liveValues.r}` : "(Box)"}
//         </text>
//
//         {/* Wire between R and Voltmeter */}
//         <line x1="171" y1="155" x2="262" y2="155" stroke="#34d399" strokeWidth="2.5" />
//
//         {/* Voltmeter Circle */}
//         <circle cx="290" cy="155" r="26" fill="#0f172a" stroke="#10b981" strokeWidth="2.8" />
//         <text x="290" y="159" textAnchor="middle" fill="#34d399" fontSize="17" fontWeight="bold" fontFamily="monospace">
//           V
//         </text>
//         {liveValues?.v && (
//           <text x="290" y="122" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="bold" fontFamily="monospace">
//             {liveValues.v}
//           </text>
//         )}
//         <line x1="316" y1="155" x2="400" y2="155" stroke="#34d399" strokeWidth="2.5" />
//
//         {/* Dotted Internal Resistance Rv under Voltmeter */}
//         <path
//           d="M 250 155 L 250 198 L 266 198"
//           fill="none"
//           stroke="#c084fc"
//           strokeWidth="2"
//           strokeDasharray="5,4"
//         />
//         <polyline
//           points="266,198 271,191 278,205 285,191 292,205 299,191 306,205 312,198"
//           fill="none"
//           stroke="#c084fc"
//           strokeWidth="2.2"
//         />
//         <path
//           d="M 312 198 L 330 198 L 330 155"
//           fill="none"
//           stroke="#c084fc"
//           strokeWidth="2"
//           strokeDasharray="5,4"
//         />
//         <text x="290" y="219" textAnchor="middle" fill="#d8b4fe" fontSize="11" fontWeight="bold" fontFamily="monospace">
//           Rv ({isAr ? "داخل الفولتميتر — خط متقطع" : "internal, dotted"})
//         </text>
//
//         {/* Current arrow */}
//         <text x="86" y="37" fill="#94a3b8" fontSize="11" fontFamily="monospace">
//           ← I →
//         </text>
//       </svg>
//     );
//   }
//
//   if (experimentId === "meter-bridge") {
//     const l1Pct = Math.max(8, Math.min(92, liveValues?.l1 ?? 48.5));
//     const jockeyX = 55 + (l1Pct / 100) * 350;
//     const isBalanced = liveValues?.balanced ?? false;
//
//     return (
//       <svg
//         viewBox="0 0 460 245"
//         className="w-full h-auto rounded-xl bg-[#0d1117] border border-slate-700/80 p-2"
//         role="img"
//         aria-label="Meter Bridge Wheatstone Circuit Diagram"
//       >
//         {/* Top Bridge Arms: X (left) & S (right) */}
//         <line x1="55" y1="45" x2="105" y2="45" stroke="#34d399" strokeWidth="2.5" />
//         {/* Unknown Resistor X */}
//         <polyline
//           points="105,45 113,34 123,56 133,34 143,56 153,34 163,56 171,45"
//           fill="none"
//           stroke="#f472b6"
//           strokeWidth="2.8"
//         />
//         <text x="138" y="24" textAnchor="middle" fill="#f9a8d4" fontSize="13" fontWeight="bold" fontFamily="monospace">
//           X ({isAr ? "مجهولة" : "Unknown"})
//         </text>
//
//         {/* Middle Node B */}
//         <line x1="171" y1="45" x2="290" y2="45" stroke="#34d399" strokeWidth="2.5" />
//         <circle cx="230" cy="45" r="4.5" fill="#fbbf24" />
//         <text x="230" y="33" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           B
//         </text>
//
//         {/* Known Resistance Box S */}
//         <polyline
//           points="290,45 298,34 308,56 318,34 328,56 338,34 348,56 356,45"
//           fill="none"
//           stroke="#38bdf8"
//           strokeWidth="2.8"
//         />
//         <line x1="300" y1="62" x2="346" y2="28" stroke="#38bdf8" strokeWidth="1.7" />
//         <polygon points="349,25 340,28 345,34" fill="#38bdf8" />
//         <text x="323" y="22" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           S {liveValues?.r ? `= ${liveValues.r}` : "(Box)"}
//         </text>
//         <line x1="356" y1="45" x2="405" y2="45" stroke="#34d399" strokeWidth="2.5" />
//
//         {/* Vertical rails down to A and C */}
//         <line x1="55" y1="45" x2="55" y2="205" stroke="#34d399" strokeWidth="2.5" />
//         <line x1="405" y1="45" x2="405" y2="205" stroke="#34d399" strokeWidth="2.5" />
//
//         {/* Galvanometer branch from B to sliding jockey D */}
//         <line x1="230" y1="45" x2="230" y2="78" stroke="#fbbf24" strokeWidth="2.2" />
//         <circle
//           cx="230"
//           cy="100"
//           r="21"
//           fill="#0f172a"
//           stroke={isBalanced ? "#10b981" : "#fbbf24"}
//           strokeWidth="2.8"
//         />
//         <text
//           x="230"
//           y="105"
//           textAnchor="middle"
//           fill={isBalanced ? "#34d399" : "#fde68a"}
//           fontSize="15"
//           fontWeight="bold"
//           fontFamily="monospace"
//         >
//           G
//         </text>
//         <path
//           d={`M 230 121 L 230 135 L ${jockeyX.toFixed(1)} 135 L ${jockeyX.toFixed(1)} 151`}
//           fill="none"
//           stroke={isBalanced ? "#10b981" : "#fbbf24"}
//           strokeWidth="2.2"
//         />
//         <polygon
//           points={`${jockeyX.toFixed(1)},157 ${(jockeyX - 5).toFixed(1)},147 ${(jockeyX + 5).toFixed(1)},147`}
//           fill={isBalanced ? "#10b981" : "#fbbf24"}
//         />
//
//         {/* 100 cm Metallic Wire AC */}
//         <line x1="55" y1="158" x2="405" y2="158" stroke="#e2e8f0" strokeWidth="4.5" strokeLinecap="round" />
//         <circle cx="55" cy="158" r="4.5" fill="#10b981" />
//         <circle cx="405" cy="158" r="4.5" fill="#10b981" />
//         <text x="42" y="162" fill="#e2e8f0" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           A
//         </text>
//         <text x="414" y="162" fill="#e2e8f0" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           C
//         </text>
//         <text
//           x={jockeyX}
//           y="177"
//           textAnchor="middle"
//           fill={isBalanced ? "#34d399" : "#fde68a"}
//           fontSize="11"
//           fontWeight="bold"
//           fontFamily="monospace"
//         >
//           D ({l1Pct.toFixed(1)}cm)
//         </text>
//
//         {/* L1 and L2 labels */}
//         <text
//           x={(55 + jockeyX) / 2}
//           y="150"
//           textAnchor="middle"
//           fill="#f9a8d4"
//           fontSize="11"
//           fontWeight="bold"
//           fontFamily="monospace"
//         >
//           L₁
//         </text>
//         <text
//           x={(jockeyX + 405) / 2}
//           y="150"
//           textAnchor="middle"
//           fill="#7dd3fc"
//           fontSize="11"
//           fontWeight="bold"
//           fontFamily="monospace"
//         >
//           L₂ = 100−L₁
//         </text>
//
//         {/* Bottom DC Source E */}
//         <line x1="55" y1="205" x2="215" y2="205" stroke="#34d399" strokeWidth="2.5" />
//         <line x1="215" y1="188" x2="215" y2="222" stroke="#fbbf24" strokeWidth="3.5" />
//         <line x1="229" y1="195" x2="229" y2="215" stroke="#fbbf24" strokeWidth="5.5" />
//         <text x="222" y="238" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           E (DC Source) • X = S · (L₁ / L₂)
//         </text>
//         <line x1="229" y1="205" x2="405" y2="205" stroke="#34d399" strokeWidth="2.5" />
//       </svg>
//     );
//   }
//
//   if (experimentId === "galvanometer-sensitivity") {
//     return (
//       <svg
//         viewBox="0 0 460 245"
//         className="w-full h-auto rounded-xl bg-[#0d1117] border border-slate-700/80 p-2"
//         role="img"
//         aria-label="Galvanometer Sensitivity Circuit Diagram"
//       >
//         {/* Top DC Source E */}
//         <line x1="65" y1="36" x2="215" y2="36" stroke="#34d399" strokeWidth="2.5" />
//         <line x1="215" y1="18" x2="215" y2="54" stroke="#fbbf24" strokeWidth="3.5" />
//         <line x1="230" y1="26" x2="230" y2="46" stroke="#fbbf24" strokeWidth="5.5" />
//         <text x="223" y="14" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="bold" fontFamily="monospace">
//           E {liveValues?.e ? `= ${liveValues.e}` : "(DC)"}
//         </text>
//         <line x1="230" y1="36" x2="395" y2="36" stroke="#34d399" strokeWidth="2.5" />
//         <line x1="65" y1="36" x2="65" y2="95" stroke="#34d399" strokeWidth="2.5" />
//         <line x1="395" y1="36" x2="395" y2="95" stroke="#34d399" strokeWidth="2.5" />
//
//         {/* Rheostat wired as 3-terminal Potential Divider */}
//         <line x1="65" y1="95" x2="115" y2="95" stroke="#34d399" strokeWidth="2.5" />
//         <polyline
//           points="115,95 125,83 139,107 153,83 167,107 181,83 195,107 209,83 223,107 237,83 251,107 265,83 279,107 293,83 307,107 321,83 335,107 345,95"
//           fill="none"
//           stroke="#38bdf8"
//           strokeWidth="2.6"
//         />
//         <line x1="345" y1="95" x2="395" y2="95" stroke="#34d399" strokeWidth="2.5" />
//         <text x="230" y="75" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="bold" fontFamily="monospace">
//           Rheostat ({isAr ? "مجزّئ جهد — 3 أطراف" : "Potential Divider — 3 terminals"})
//         </text>
//
//         {/* Left tap & sliding tap going down to [G + R] and V */}
//         <circle cx="85" cy="95" r="4" fill="#34d399" />
//         <line x1="85" y1="95" x2="85" y2="210" stroke="#34d399" strokeWidth="2.3" />
//         {/* Slider arrow */}
//         <polygon points="295,108 289,119 301,119" fill="#fbbf24" />
//         <line x1="295" y1="118" x2="295" y2="210" stroke="#fbbf24" strokeWidth="2.3" />
//
//         {/* Middle branch: Galvanometer G + Big Resistance R */}
//         <line x1="85" y1="152" x2="128" y2="152" stroke="#34d399" strokeWidth="2.3" />
//         <circle cx="150" cy="152" r="20" fill="#0f172a" stroke="#a855f7" strokeWidth="2.8" />
//         <text x="150" y="157" textAnchor="middle" fill="#d8b4fe" fontSize="15" fontWeight="bold" fontFamily="monospace">
//           G
//         </text>
//         <line x1="170" y1="152" x2="205" y2="152" stroke="#34d399" strokeWidth="2.3" />
//         <polyline
//           points="205,152 212,142 221,162 230,142 239,162 248,142 257,162 264,152"
//           fill="none"
//           stroke="#f472b6"
//           strokeWidth="2.6"
//         />
//         <text x="234" y="136" textAnchor="middle" fill="#f9a8d4" fontSize="11" fontWeight="bold" fontFamily="monospace">
//           Big R {liveValues?.r ? `= ${liveValues.r}` : "(R ≫ Rg)"}
//         </text>
//         <line x1="264" y1="152" x2="295" y2="152" stroke="#fbbf24" strokeWidth="2.3" />
//
//         {/* Bottom Parallel Voltmeter V */}
//         <line x1="85" y1="210" x2="170" y2="210" stroke="#34d399" strokeWidth="2.3" />
//         <circle cx="192" cy="210" r="20" fill="#0f172a" stroke="#10b981" strokeWidth="2.8" />
//         <text x="192" y="215" textAnchor="middle" fill="#34d399" fontSize="15" fontWeight="bold" fontFamily="monospace">
//           V
//         </text>
//         <line x1="212" y1="210" x2="295" y2="210" stroke="#fbbf24" strokeWidth="2.3" />
//
//         {/* Live values badge */}
//         {(liveValues?.v || liveValues?.theta) && (
//           <text x="385" y="178" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="bold" fontFamily="monospace">
//             {liveValues?.v} | {liveValues?.theta}
//           </text>
//         )}
//       </svg>
//     );
//   }
//
//   // Experiment 4: Verification of Ohm's Law
//   return (
//     <svg
//       viewBox="0 0 460 225"
//       className="w-full h-auto rounded-xl bg-[#0d1117] border border-slate-700/80 p-2"
//       role="img"
//       aria-label="Ohm's Law Verification Circuit Diagram"
//     >
//       {/* Top DC Source E */}
//       <line x1="55" y1="45" x2="195" y2="45" stroke="#34d399" strokeWidth="2.5" />
//       <line x1="195" y1="24" x2="195" y2="66" stroke="#fbbf24" strokeWidth="3.5" />
//       <line x1="210" y1="33" x2="210" y2="57" stroke="#fbbf24" strokeWidth="5.5" />
//       <text x="202" y="18" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="bold" fontFamily="monospace">
//         E {liveValues?.e ? `= ${liveValues.e}` : "(DC)"}
//       </text>
//       <line x1="210" y1="45" x2="310" y2="45" stroke="#34d399" strokeWidth="2.5" />
//
//       {/* Plug Key K */}
//       <circle cx="310" cy="45" r="4" fill="#94a3b8" />
//       <circle cx="348" cy="45" r="4" fill="#94a3b8" />
//       <line
//         x1="312"
//         y1="45"
//         x2={keyClosed ? "346" : "342"}
//         y2={keyClosed ? "45" : "24"}
//         stroke={keyClosed ? "#10b981" : "#f43f5e"}
//         strokeWidth="2.8"
//       />
//       <text x="329" y="20" textAnchor="middle" fill={keyClosed ? "#6ee7b7" : "#fda4af"} fontSize="11" fontFamily="monospace">
//         K ({keyClosed ? "ON" : "OFF"})
//       </text>
//       <line x1="348" y1="45" x2="405" y2="45" stroke="#34d399" strokeWidth="2.5" />
//
//       {/* Left & Right verticals */}
//       <line x1="55" y1="45" x2="55" y2="145" stroke="#34d399" strokeWidth="2.5" />
//       <line x1="405" y1="45" x2="405" y2="145" stroke="#34d399" strokeWidth="2.5" />
//
//       {/* Unknown Resistor R (left bottom) + Parallel Voltmeter V below */}
//       <line x1="55" y1="145" x2="90" y2="145" stroke="#34d399" strokeWidth="2.5" />
//       <polyline
//         points="90,145 98,134 108,156 118,134 128,156 138,134 148,156 156,145"
//         fill="none"
//         stroke="#f472b6"
//         strokeWidth="2.8"
//       />
//       <text x="123" y="126" textAnchor="middle" fill="#f9a8d4" fontSize="12" fontWeight="bold" fontFamily="monospace">
//         R {liveValues?.r ? `= ${liveValues.r}` : "(Unknown)"}
//       </text>
//
//       {/* Parallel Voltmeter across R */}
//       <circle cx="80" cy="145" r="3.5" fill="#10b981" />
//       <circle cx="166" cy="145" r="3.5" fill="#10b981" />
//       <path d="M 80 145 L 80 194 L 103 194" fill="none" stroke="#10b981" strokeWidth="2" />
//       <circle cx="123" cy="194" r="19" fill="#0f172a" stroke="#10b981" strokeWidth="2.6" />
//       <text x="123" y="199" textAnchor="middle" fill="#34d399" fontSize="14" fontWeight="bold" fontFamily="monospace">
//         V
//       </text>
//       <path d="M 142 194 L 166 194 L 166 145" fill="none" stroke="#10b981" strokeWidth="2" />
//       {liveValues?.v && (
//         <text x="123" y="222" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="bold" fontFamily="monospace">
//           {liveValues.v}
//         </text>
//       )}
//
//       {/* Rheostat (center-right) */}
//       <line x1="156" y1="145" x2="210" y2="145" stroke="#34d399" strokeWidth="2.5" />
//       <polyline
//         points="210,145 218,134 228,156 238,134 248,156 258,134 268,156 276,145"
//         fill="none"
//         stroke="#38bdf8"
//         strokeWidth="2.6"
//       />
//       <line x1="220" y1="162" x2="266" y2="128" stroke="#38bdf8" strokeWidth="1.8" />
//       <polygon points="269,125 260,128 265,134" fill="#38bdf8" />
//       <text x="243" y="180" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="bold" fontFamily="monospace">
//         Rheostat
//       </text>
//
//       {/* Series Ammeter A (far right) */}
//       <line x1="276" y1="145" x2="322" y2="145" stroke="#34d399" strokeWidth="2.5" />
//       <circle cx="345" cy="145" r="22" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.8" />
//       <text x="345" y="150" textAnchor="middle" fill="#fde68a" fontSize="16" fontWeight="bold" fontFamily="monospace">
//         A
//       </text>
//       {liveValues?.i && (
//         <text x="345" y="184" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="bold" fontFamily="monospace">
//           {liveValues.i}
//         </text>
//       )}
//       <line x1="367" y1="145" x2="405" y2="145" stroke="#34d399" strokeWidth="2.5" />
//     </svg>
//   );
// }
//