// import type { LinearFitResult } from "@/data/physics-lab-data";
//
// interface GraphPoint {
//   x: number;
//   y: number;
// }
//
// interface PhysicsGraphPlotterProps {
//   title: string;
//   xLabel: string;
//   yLabel: string;
//   points: GraphPoint[];
//   fit: LinearFitResult | null;
//   /** When true (Exp 1 Voltmeter Rv), extends X-axis into negative values to show OB = -Rv and OA = 1/E */
//   extendNegativeX?: boolean;
//   /** Optional scale divisor for nicer axis tick formatting (e.g., 1e-4 for Galvanometer I or 1e-3 for Ohm's Law mA) */
//   xDisplayScale?: number;
//   xUnitNote?: string;
//   oaLabel?: string;
//   obLabel?: string;
//   slopeBadge?: string;
// }
//
// function fmtTick(val: number): string {
//   if (Math.abs(val) < 1e-9) return "0";
//   const abs = Math.abs(val);
//   if (abs >= 1000) return `${Math.round(val)}`;
//   if (abs >= 10) return `${Number(val.toFixed(1))}`;
//   return `${Number(val.toFixed(2))}`;
// }
//
// /**
//  * Interactive SVG Millimeter Graph Paper Plotter tailored for CIC Physics Practical (BS 121).
//  * Plots recorded lab points, best-fit straight line, Δy/Δx slope triangle, and OA / OB intercepts.
//  */
// export function PhysicsGraphPlotter({
//   title,
//   xLabel,
//   yLabel,
//   points,
//   fit,
//   extendNegativeX = false,
//   xDisplayScale = 1,
//   xUnitNote,
//   oaLabel,
//   obLabel,
//   slopeBadge,
// }: PhysicsGraphPlotterProps) {
//   const W = 520;
//   const H = 320;
//   const padL = 56;
//   const padR = 26;
//   const padT = 30;
//   const padB = 46;
//   const plotW = W - padL - padR;
//   const plotH = H - padT - padB;
//
//   const scaledPts = points.map((p) => ({ x: p.x / xDisplayScale, y: p.y }));
//   const fitScaled = fit
//     ? {
//         slope: fit.slope * xDisplayScale,
//         intercept: fit.intercept,
//         xIntercept: fit.xIntercept !== null ? fit.xIntercept / xDisplayScale : null,
//       }
//     : null;
//
//   const xs = scaledPts.map((p) => p.x);
//   const ys = scaledPts.map((p) => p.y);
//
//   let xMax = xs.length ? Math.max(...xs) * 1.18 : 10;
//   if (xMax <= 0) xMax = 10;
//
//   let xMin = 0;
//   if (extendNegativeX) {
//     const negX = fitScaled?.xIntercept && fitScaled.xIntercept < 0 ? fitScaled.xIntercept * 1.2 : -xMax * 0.65;
//     xMin = Math.min(negX, -xMax * 0.45);
//   }
//
//   let yMax = ys.length ? Math.max(...ys) * 1.22 : 10;
//   if (fitScaled && fitScaled.intercept > yMax * 0.85) {
//     yMax = Math.max(yMax, fitScaled.intercept * 1.4);
//   }
//   if (yMax <= 0) yMax = 10;
//   const yMin = extendNegativeX ? -yMax * 0.14 : 0;
//
//   const mapX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
//   const mapY = (y: number) => padT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;
//
//   const originX = mapX(0);
//   const originY = mapY(0);
//
//   // Build clean axis ticks
//   const xTicks: number[] = [];
//   const xCount = 6;
//   for (let i = 0; i <= xCount; i++) {
//     xTicks.push(xMin + (i / xCount) * (xMax - xMin));
//   }
//   const yTicks: number[] = [];
//   const yCount = 5;
//   for (let i = 0; i <= yCount; i++) {
//     yTicks.push(yMin + (i / yCount) * (yMax - yMin));
//   }
//
//   // Best-fit line endpoints
//   let lineX1 = xMin;
//   let lineX2 = xMax * 0.96;
//   let lineY1 = 0;
//   let lineY2 = 0;
//   if (fitScaled) {
//     lineX1 = extendNegativeX && fitScaled.xIntercept !== null ? Math.max(xMin, fitScaled.xIntercept * 1.08) : 0;
//     lineY1 = fitScaled.slope * lineX1 + fitScaled.intercept;
//     lineY2 = fitScaled.slope * lineX2 + fitScaled.intercept;
//     if (lineY2 > yMax) {
//       lineY2 = yMax;
//       lineX2 = (yMax - fitScaled.intercept) / fitScaled.slope;
//     }
//   }
//
//   // Slope triangle between 25% and 70% of positive X range
//   const triX1 = xMax * 0.28;
//   const triX2 = xMax * 0.7;
//   const triY1 = fitScaled ? fitScaled.slope * triX1 + fitScaled.intercept : 0;
//   const triY2 = fitScaled ? fitScaled.slope * triX2 + fitScaled.intercept : 0;
//   const showTriangle = Boolean(fitScaled && scaledPts.length >= 2 && triY2 <= yMax);
//
//   return (
//     <div dir="ltr" className="rounded-2xl overflow-hidden border border-slate-700/80 bg-[#0d1117] shadow-inner text-left">
//       <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
//         <span className="font-bold text-slate-200">{title}</span>
//         {slopeBadge && (
//           <span
//             dir="ltr"
//             className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-mono text-[11px] font-bold"
//           >
//             {slopeBadge}
//           </span>
//         )}
//       </div>
//
//       <div className="p-2 sm:p-3">
//         <svg
//           dir="ltr"
//           viewBox={`0 0 ${W} ${H}`}
//           className="w-full h-auto select-none"
//           role="img"
//           aria-label={title}
//         >
//           {/* Graph Paper Subtle Millimeter Grid */}
//           <defs>
//             <pattern id="mmGridSmall" width="10" height="10" patternUnits="userSpaceOnUse">
//               <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#f97316" strokeOpacity="0.08" strokeWidth="0.7" />
//             </pattern>
//             <pattern id="mmGridLarge" width="50" height="50" patternUnits="userSpaceOnUse">
//               <rect width="50" height="50" fill="url(#mmGridSmall)" />
//               <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#f97316" strokeOpacity="0.18" strokeWidth="1" />
//             </pattern>
//           </defs>
//           <rect
//             x={padL}
//             y={padT}
//             width={plotW}
//             height={plotH}
//             fill="url(#mmGridLarge)"
//             stroke="#334155"
//             strokeWidth="1"
//           />
//
//           {/* Main Axes at x=0 and y=0 */}
//           <line x1={padL} y1={originY} x2={W - padR} y2={originY} stroke="#94a3b8" strokeWidth="1.8" />
//           <line x1={originX} y1={padT} x2={originX} y2={H - padB} stroke="#94a3b8" strokeWidth="1.8" />
//
//           {/* Axis Arrowheads */}
//           <polygon points={`${W - padR + 5},${originY} ${W - padR - 3},${originY - 4} ${W - padR - 3},${originY + 4}`} fill="#94a3b8" />
//           <polygon points={`${originX},${padT - 5} ${originX - 4},${padT + 3} ${originX + 4},${padT + 3}`} fill="#94a3b8" />
//
//           {/* X-Axis Ticks */}
//           {xTicks.map((t, idx) => {
//             const px = mapX(t);
//             return (
//               <g key={`xt-${idx}`}>
//                 <line x1={px} y1={originY - 3} x2={px} y2={originY + 3} stroke="#94a3b8" strokeWidth="1.2" />
//                 <text
//                   x={px}
//                   y={H - padB + 15}
//                   textAnchor="middle"
//                   fill="#94a3b8"
//                   fontSize="9.5"
//                   fontFamily="monospace"
//                 >
//                   {fmtTick(t)}
//                 </text>
//               </g>
//             );
//           })}
//
//           {/* Y-Axis Ticks */}
//           {yTicks.map((t, idx) => {
//             if (t < -1e-9 && !extendNegativeX) return null;
//             const py = mapY(t);
//             return (
//               <g key={`yt-${idx}`}>
//                 <line x1={originX - 3} y1={py} x2={originX + 3} y2={py} stroke="#94a3b8" strokeWidth="1.2" />
//                 <text
//                   x={padL - 8}
//                   y={py + 3}
//                   textAnchor="end"
//                   fill="#94a3b8"
//                   fontSize="9.5"
//                   fontFamily="monospace"
//                 >
//                   {fmtTick(t)}
//                 </text>
//               </g>
//             );
//           })}
//
//           {/* Axis Labels */}
//           <text x={W - padR} y={H - 8} textAnchor="end" fill="#e2e8f0" fontSize="11" fontWeight="bold" fontFamily="monospace">
//             {xLabel} {xUnitNote ? `(${xUnitNote})` : ""}
//           </text>
//           <text x={originX + 8} y={padT - 10} fill="#e2e8f0" fontSize="11" fontWeight="bold" fontFamily="monospace">
//             {yLabel}
//           </text>
//
//           {/* Slope Triangle (Δy / Δx) */}
//           {showTriangle && (
//             <g>
//               <line
//                 x1={mapX(triX1)}
//                 y1={mapY(triY1)}
//                 x2={mapX(triX2)}
//                 y2={mapY(triY1)}
//                 stroke="#38bdf8"
//                 strokeWidth="1.5"
//                 strokeDasharray="4,3"
//               />
//               <line
//                 x1={mapX(triX2)}
//                 y1={mapY(triY1)}
//                 x2={mapX(triX2)}
//                 y2={mapY(triY2)}
//                 stroke="#38bdf8"
//                 strokeWidth="1.5"
//                 strokeDasharray="4,3"
//               />
//               <text
//                 x={(mapX(triX1) + mapX(triX2)) / 2}
//                 y={mapY(triY1) + 13}
//                 textAnchor="middle"
//                 fill="#7dd3fc"
//                 fontSize="10"
//                 fontWeight="bold"
//                 fontFamily="monospace"
//               >
//                 Δx
//               </text>
//               <text
//                 x={mapX(triX2) + 6}
//                 y={(mapY(triY1) + mapY(triY2)) / 2 + 3}
//                 fill="#7dd3fc"
//                 fontSize="10"
//                 fontWeight="bold"
//                 fontFamily="monospace"
//               >
//                 Δy
//               </text>
//             </g>
//           )}
//
//           {/* Best-Fit Line */}
//           {fitScaled && (
//             <line
//               x1={mapX(lineX1)}
//               y1={mapY(lineY1)}
//               x2={mapX(lineX2)}
//               y2={mapY(lineY2)}
//               stroke="#60a5fa"
//               strokeWidth="2.5"
//             />
//           )}
//
//           {/* OA (Y-intercept) & OB (Negative X-intercept) highlights for Voltmeter Rv */}
//           {extendNegativeX && fitScaled && fitScaled.intercept > 0 && (
//             <g>
//               <circle cx={originX} cy={mapY(fitScaled.intercept)} r="5" fill="#fbbf24" stroke="#0d1117" strokeWidth="1.5" />
//               <text
//                 x={originX + 10}
//                 y={mapY(fitScaled.intercept) + 14}
//                 textAnchor="start"
//                 fill="#fde68a"
//                 fontSize="10"
//                 fontWeight="bold"
//                 fontFamily="monospace"
//               >
//                 {oaLabel || `A (1/E=${fitScaled.intercept.toFixed(2)})`}
//               </text>
//             </g>
//           )}
//
//           {extendNegativeX && fitScaled && fitScaled.xIntercept !== null && fitScaled.xIntercept < 0 && (
//             <g>
//               <line
//                 x1={mapX(fitScaled.xIntercept)}
//                 y1={originY}
//                 x2={originX}
//                 y2={originY}
//                 stroke="#c084fc"
//                 strokeWidth="3.5"
//               />
//               <circle cx={mapX(fitScaled.xIntercept)} cy={originY} r="5.5" fill="#c084fc" stroke="#0d1117" strokeWidth="1.5" />
//               <text
//                 x={Math.max(padL + 36, mapX(fitScaled.xIntercept))}
//                 y={originY - 12}
//                 textAnchor="middle"
//                 fill="#e9d5ff"
//                 fontSize="10"
//                 fontWeight="bold"
//                 fontFamily="monospace"
//               >
//                 {obLabel || `B (−Rv)`}
//               </text>
//             </g>
//           )}
//
//           {/* Recorded Data Points */}
//           {scaledPts.map((pt, idx) => (
//             <g key={`pt-${idx}`}>
//               <circle
//                 cx={mapX(pt.x)}
//                 cy={mapY(pt.y)}
//                 r="4.8"
//                 fill="#38bdf8"
//                 stroke="#0d1117"
//                 strokeWidth="1.8"
//               />
//               <title>{`(${fmtTick(pt.x)}, ${fmtTick(pt.y)})`}</title>
//             </g>
//           ))}
//
//           {/* Empty state overlay */}
//           {scaledPts.length < 2 && (
//             <text
//               x={W / 2}
//               y={H / 2}
//               textAnchor="middle"
//               fill="#94a3b8"
//               fontSize="12"
//               fontFamily="sans-serif"
//             >
//               {scaledPts.length === 0
//                 ? "Record 2+ readings (or load lab sample) to plot graph"
//                 : "Record 1 more reading to draw the straight line & slope"}
//             </text>
//           )}
//         </svg>
//       </div>
//     </div>
//   );
// }
//