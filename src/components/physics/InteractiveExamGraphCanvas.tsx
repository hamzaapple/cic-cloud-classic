// import { useState, useRef, useMemo, useEffect, useCallback } from "react";
// import {
//   Crosshair,
//   Ruler,
//   RotateCcw,
//   Sparkles,
//   CheckCircle2,
//   PenTool,
//   Minus,
//   Undo2,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { playClickSfx } from "@/hooks/use-sfx";
// import type { ExamScenario } from "@/lib/physics-exam-scenarios";
//
// interface InteractiveExamGraphCanvasProps {
//   scenario: ExamScenario;
//   isAr: boolean;
//   submitted: boolean;
//   resetToken: number;
//   onPlotProgressChange?: (scoreRatio: number, plottedCount: number, hasLine: boolean) => void;
// }
//
// interface SketchStroke {
//   kind: "pen" | "line";
//   color: string;
//   pts: Array<{ x: number; y: number }>;
// }
//
// const W = 640;
// const H = 370;
// const PAD_L = 62;
// const PAD_R = 28;
// const PAD_T = 26;
// const PAD_B = 50;
// const PLOT_W = W - PAD_L - PAD_R;
// const PLOT_H = H - PAD_T - PAD_B;
//
// const INK_COLORS = [
//   { hex: "#38bdf8", name: "Sky Blue" },
//   { hex: "#f59e0b", name: "Amber" },
//   { hex: "#f8fafc", name: "White" },
//   { hex: "#c084fc", name: "Violet" },
// ];
//
// /**
//  * Dual-Mode Interactive Millimeter Graph Paper for BS 121 Physics Practical:
//  *  Mode 1 (Plot + Ruler): Click grid to plot (X, Y) table points + drag 2-handle straight-edge ruler
//  *                         with live ΔY/ΔX & negative X-intercept |OB| readout.
//  *  Mode 2 (Draw on Paper): Freehand Pen & Straight-Line Ruler drawing directly on the labeled millimeter grid!
//  *  After submission: overlays the mathematically exact best-fit line, ΔY/ΔX slope triangle, and intercepts.
//  */
// export function InteractiveExamGraphCanvas({
//   scenario,
//   isAr,
//   submitted,
//   resetToken,
//   onPlotProgressChange,
// }: InteractiveExamGraphCanvasProps) {
//   const cfg = scenario.graphConfig;
//   const svgRef = useRef<SVGSVGElement | null>(null);
//
//   // Mode: plot (click dots + adjustable best-fit ruler) OR draw (freehand pen / straight ruler line)
//   const [canvasMode, setCanvasMode] = useState<"plot" | "draw">("plot");
//   const [drawTool, setDrawTool] = useState<"pen" | "line">("pen");
//   const [inkColor, setInkColor] = useState<string>("#38bdf8");
//   const [strokes, setStrokes] = useState<SketchStroke[]>([]);
//   const [activeStroke, setActiveStroke] = useState<SketchStroke | null>(null);
//
//   const [plottedPts, setPlottedPts] = useState<Array<{ x: number; y: number }>>([]);
//   const [lineEnabled, setLineEnabled] = useState<boolean>(false);
//   const [lineP1, setLineP1] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
//   const [lineP2, setLineP2] = useState<{ x: number; y: number }>({ x: 1, y: 1 });
//   const [draggingHandle, setDraggingHandle] = useState<1 | 2 | null>(null);
//   const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(null);
//
//   const xMin = cfg?.plotXMin ?? 0;
//   const xMax = cfg?.plotXMax ?? 6;
//   const yMin = cfg?.plotYMin ?? 0;
//   const yMax = cfg?.plotYMax ?? 1;
//
//   // Reset when scenario or resetToken changes
//   useEffect(() => {
//     setPlottedPts([]);
//     setLineEnabled(false);
//     setLineP1({ x: xMin < 0 ? 0.5 : xMax * 0.15, y: yMax * 0.2 });
//     setLineP2({ x: xMax * 0.85, y: yMax * 0.82 });
//     setDraggingHandle(null);
//     setStrokes([]);
//     setActiveStroke(null);
//   }, [scenario.expId, scenario.seed, resetToken, xMin, xMax, yMax]);
//
//   const toSvgX = useCallback(
//     (x: number) => PAD_L + ((x - xMin) / Math.max(xMax - xMin, 1e-6)) * PLOT_W,
//     [xMin, xMax]
//   );
//   const toSvgY = useCallback(
//     (y: number) => PAD_T + PLOT_H - ((y - yMin) / Math.max(yMax - yMin, 1e-6)) * PLOT_H,
//     [yMin, yMax]
//   );
//   const fromSvgX = useCallback(
//     (sx: number) => xMin + ((sx - PAD_L) / PLOT_W) * (xMax - xMin),
//     [xMin, xMax]
//   );
//   const fromSvgY = useCallback(
//     (sy: number) => yMin + ((PAD_T + PLOT_H - sy) / PLOT_H) * (yMax - yMin),
//     [yMin, yMax]
//   );
//
//   const clientToSvg = useCallback((clientX: number, clientY: number) => {
//     const svg = svgRef.current;
//     if (!svg) return { sx: PAD_L, sy: PAD_T };
//     const ctm = svg.getScreenCTM();
//     if (ctm) {
//       const pt = svg.createSVGPoint();
//       pt.x = clientX;
//       pt.y = clientY;
//       const t = pt.matrixTransform(ctm.inverse());
//       return { sx: t.x, sy: t.y };
//     }
//     const r = svg.getBoundingClientRect();
//     return {
//       sx: ((clientX - r.left) / Math.max(r.width, 1)) * W,
//       sy: ((clientY - r.top) / Math.max(r.height, 1)) * H,
//     };
//   }, []);
//
//   // Compute student's graph grade ratio (0..1): supports BOTH plotted points/ruler AND hand-drawn graph!
//   const plotAccuracy = useMemo(() => {
//     if (!cfg) return 0;
//     const expected = cfg.plotPointsDisplay;
//     const tolX = (xMax - xMin) * 0.085;
//     const tolY = (yMax - yMin) * 0.095;
//     let matched = 0;
//     for (const ep of expected) {
//       if (plottedPts.some((sp) => Math.abs(sp.x - ep.x) <= tolX && Math.abs(sp.y - ep.y) <= tolY)) {
//         matched++;
//       }
//     }
//     const ptsRatio = expected.length > 0 ? matched / expected.length : 0;
//     const interactiveRatio = Math.min(1, ptsRatio * 0.7 + (lineEnabled ? 0.3 : 0));
//     const hasDrawnLine = strokes.some((s) => s.kind === "line") || strokes.length >= 3;
//     const sketchRatio = strokes.length === 0 ? 0 : Math.min(1, strokes.length * 0.25 + (hasDrawnLine ? 0.35 : 0));
//     return Math.max(interactiveRatio, sketchRatio);
//   }, [cfg, plottedPts, lineEnabled, strokes, xMin, xMax, yMin, yMax]);
//
//   useEffect(() => {
//     onPlotProgressChange?.(plotAccuracy, plottedPts.length + strokes.length, lineEnabled || strokes.length >= 2);
//   }, [plotAccuracy, plottedPts.length, lineEnabled, strokes.length, onPlotProgressChange]);
//
//   if (!cfg) return null;
//
//   const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
//     if (submitted || canvasMode !== "plot" || draggingHandle !== null) return;
//     const { sx, sy } = clientToSvg(e.clientX, e.clientY);
//     if (sx < PAD_L || sx > W - PAD_R || sy < PAD_T || sy > H - PAD_B) return;
//
//     const x = Number(fromSvgX(sx).toFixed(3));
//     const y = Number(fromSvgY(sy).toFixed(3));
//
//     const nearIdx = plottedPts.findIndex(
//       (pt) => Math.hypot(toSvgX(pt.x) - sx, toSvgY(pt.y) - sy) < 12
//     );
//     playClickSfx();
//     if (nearIdx >= 0) {
//       setPlottedPts((prev) => prev.filter((_, i) => i !== nearIdx));
//     } else {
//       setPlottedPts((prev) => [...prev.slice(-11), { x, y }]);
//     }
//   };
//
//   const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
//     if (submitted || canvasMode !== "draw") return;
//     const { sx, sy } = clientToSvg(e.clientX, e.clientY);
//     if (sx < PAD_L || sx > W - PAD_R || sy < PAD_T || sy > H - PAD_B) return;
//     try {
//       e.currentTarget.setPointerCapture(e.pointerId);
//     } catch {}
//     setActiveStroke({
//       kind: drawTool,
//       color: inkColor,
//       pts: [
//         { x: sx, y: sy },
//         { x: sx, y: sy },
//       ],
//     });
//   };
//
//   const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
//     const { sx, sy } = clientToSvg(e.clientX, e.clientY);
//     const clampedSx = Math.max(PAD_L, Math.min(W - PAD_R, sx));
//     const clampedSy = Math.max(PAD_T, Math.min(H - PAD_B, sy));
//     const gx = Number(fromSvgX(clampedSx).toFixed(2));
//     const gy = Number(fromSvgY(clampedSy).toFixed(2));
//     setHoverCoord({ x: gx, y: gy });
//
//     if (canvasMode === "draw" && activeStroke) {
//       if (activeStroke.kind === "line") {
//         setActiveStroke((prev) =>
//           prev ? { ...prev, pts: [prev.pts[0], { x: clampedSx, y: clampedSy }] } : null
//         );
//       } else {
//         setActiveStroke((prev) =>
//           prev ? { ...prev, pts: [...prev.pts, { x: clampedSx, y: clampedSy }] } : null
//         );
//       }
//       return;
//     }
//
//     if (draggingHandle === 1) {
//       setLineP1({ x: gx, y: gy });
//     } else if (draggingHandle === 2) {
//       setLineP2({ x: gx, y: gy });
//     }
//   };
//
//   const handleSvgPointerUp = () => {
//     setDraggingHandle(null);
//     if (activeStroke) {
//       const start = activeStroke.pts[0];
//       const end = activeStroke.pts[activeStroke.pts.length - 1];
//       if (activeStroke.pts.length >= 2 && (Math.hypot(end.x - start.x, end.y - start.y) > 2 || activeStroke.kind === "pen")) {
//         setStrokes((prev) => [...prev, activeStroke]);
//       }
//       setActiveStroke(null);
//     }
//   };
//
//   const handleEnableBestFitRuler = () => {
//     playClickSfx();
//     setCanvasMode("plot");
//     setLineEnabled(true);
//     if (plottedPts.length >= 2) {
//       const n = plottedPts.length;
//       let sx = 0, sy = 0, sxx = 0, sxy = 0;
//       for (const p of plottedPts) {
//         sx += p.x;
//         sy += p.y;
//         sxx += p.x * p.x;
//         sxy += p.x * p.y;
//       }
//       const denom = n * sxx - sx * sx;
//       if (Math.abs(denom) > 1e-6) {
//         const m = (n * sxy - sx * sy) / denom;
//         const b = (sy - m * sx) / n;
//         const xs = plottedPts.map((p) => p.x);
//         const xA = Math.min(...xs);
//         const xB = Math.max(...xs);
//         setLineP1({ x: Number(xA.toFixed(2)), y: Number((m * xA + b).toFixed(3)) });
//         setLineP2({ x: Number(xB.toFixed(2)), y: Number((m * xB + b).toFixed(3)) });
//         return;
//       }
//     }
//     setLineP1({ x: Number((xMax * 0.2).toFixed(2)), y: Number((yMax * 0.25).toFixed(2)) });
//     setLineP2({ x: Number((xMax * 0.8).toFixed(2)), y: Number((yMax * 0.78).toFixed(2)) });
//   };
//
//   const handleQuickPlotExpected = () => {
//     playClickSfx();
//     setCanvasMode("plot");
//     setPlottedPts(cfg.plotPointsDisplay.map((p) => ({ ...p })));
//   };
//
//   const studentLineGeom = useMemo(() => {
//     const dx = lineP2.x - lineP1.x;
//     if (Math.abs(dx) < 1e-4) return null;
//     const m = (lineP2.y - lineP1.y) / dx;
//     const b = lineP1.y - m * lineP1.x;
//     const xStart = cfg.extendNegativeX && m > 0 ? Math.max(xMin, -b / m) : xMin;
//     const xEnd = xMax;
//     const yStart = m * xStart + b;
//     const yEnd = m * xEnd + b;
//     return {
//       m,
//       b,
//       xIntercept: m !== 0 ? -b / m : null,
//       xStart,
//       yStart,
//       xEnd,
//       yEnd,
//     };
//   }, [lineP1, lineP2, cfg.extendNegativeX, xMin, xMax]);
//
//   const modelLineGeom = useMemo(() => {
//     const m = cfg.displaySlope;
//     const b = cfg.displayIntercept;
//     const xStart = cfg.extendNegativeX && m > 0 ? Math.max(xMin, -b / m) : xMin;
//     const xEnd = xMax;
//     return {
//       xStart,
//       yStart: m * xStart + b,
//       xEnd,
//       yEnd: m * xEnd + b,
//       xIntercept: m !== 0 ? -b / m : null,
//     };
//   }, [cfg, xMin, xMax]);
//
//   const xTicks = useMemo(() => {
//     const count = 6;
//     const step = (xMax - xMin) / count;
//     return Array.from({ length: count + 1 }, (_, i) => Number((xMin + i * step).toFixed(2)));
//   }, [xMin, xMax]);
//
//   const yTicks = useMemo(() => {
//     const count = 5;
//     const step = (yMax - yMin) / count;
//     return Array.from({ length: count + 1 }, (_, i) => Number((yMin + i * step).toFixed(2)));
//   }, [yMin, yMax]);
//
//   const zeroXSvg = toSvgX(0);
//   const zeroYSvg = toSvgY(0);
//
//   return (
//     <div className="rounded-2xl border border-border/70 bg-secondary/30 p-3.5 sm:p-4 space-y-3">
//       {/* Header + Mode Switcher */}
//       <div className="flex flex-wrap items-center justify-between gap-2">
//         <div className="space-y-0.5">
//           <div className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
//             <Crosshair className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//             {isAr
//               ? "ورق الرسم البياني المليمتري التفاعلي (تنقيط وتوصيل أو رسم حر بالقلم والمسطرة)"
//               : "Interactive Millimeter Graph Paper (Plot Points or Freehand Pen & Ruler)"}
//           </div>
//           <p className="text-[11px] text-muted-foreground">
//             {canvasMode === "draw"
//               ? isAr
//                 ? "وضع الرسم الحر: ارسم النقط بالقلم أو اسحب مسطرة الخط المستقيم لتوصيل النقط ومدّ الخط لمحور X السالب تماماً كالورقة!"
//                 : "Draw mode: sketch points with the pen or drag the straight-line ruler across the millimeter grid!"
//               : isAr
//                 ? "اضغط على الشبكة لوضع كل نقطة من الجدول (اضغط على أي نقطة لحذفها) • أو بدّل لـ «رسم حر بالقلم والمسطرة» لترسم بيدك!"
//                 : "Click grid to plot points (click dot to delete), fit the ruler, or switch to Draw mode to sketch by hand!"}
//           </p>
//         </div>
//
//         {/* Mode Tabs: Plot+Ruler vs Freehand Draw */}
//         {!submitted && (
//           <div className="inline-flex rounded-xl bg-background/85 p-1 border border-border/70 gap-1">
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setCanvasMode("plot");
//               }}
//               className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
//                 canvasMode === "plot"
//                   ? "bg-blue-600 text-white shadow-sm"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               <Crosshair className="w-3 h-3" />
//               {isAr ? "تنقيط + مسطرة" : "Plot + Fit"}
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setCanvasMode("draw");
//               }}
//               className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
//                 canvasMode === "draw"
//                   ? "bg-amber-600 text-white shadow-sm"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               <PenTool className="w-3 h-3" />
//               {isAr ? "ارسم بيدك (قلم ومسطرة)" : "Draw (Pen & Ruler)"}
//             </button>
//           </div>
//         )}
//       </div>
//
//       {/* Mode-Specific Action Toolbar */}
//       {!submitted && (
//         <div className="flex flex-wrap items-center justify-between gap-2">
//           {canvasMode === "plot" ? (
//             <div className="flex flex-wrap items-center gap-1.5">
//               <Button
//                 type="button"
//                 size="sm"
//                 variant="outline"
//                 onClick={handleQuickPlotExpected}
//                 className="h-7 text-[11px] gap-1 border-sky-500/40 text-sky-700 dark:text-sky-300"
//               >
//                 <Sparkles className="w-3 h-3" />
//                 {isAr ? "تنقيط نقاط الجدول" : "Auto-Plot Table"}
//               </Button>
//               <Button
//                 type="button"
//                 size="sm"
//                 onClick={handleEnableBestFitRuler}
//                 className="h-7 text-[11px] gap-1 bg-blue-600 hover:bg-blue-700 text-white"
//               >
//                 <Ruler className="w-3 h-3" />
//                 {lineEnabled
//                   ? isAr
//                     ? "إعادة ضبط الخط المتوسط"
//                     : "Re-Fit Best Line"
//                   : isAr
//                     ? "ارسم الخط المستقيم المتوسط"
//                     : "Draw Best-Fit Line"}
//               </Button>
//               <Button
//                 type="button"
//                 size="sm"
//                 variant="outline"
//                 disabled={plottedPts.length === 0 && !lineEnabled && strokes.length === 0}
//                 onClick={() => {
//                   playClickSfx();
//                   setPlottedPts([]);
//                   setLineEnabled(false);
//                   setStrokes([]);
//                 }}
//                 className="h-7 text-[11px] gap-1 text-rose-600 dark:text-rose-400"
//               >
//                 <RotateCcw className="w-3 h-3" />
//                 {isAr ? "مسح الكل" : "Clear All"}
//               </Button>
//             </div>
//           ) : (
//             <div className="flex flex-wrap items-center justify-between gap-2 w-full">
//               <div className="flex flex-wrap items-center gap-1.5">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setDrawTool("pen");
//                   }}
//                   className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
//                     drawTool === "pen"
//                       ? "bg-blue-600 text-white border-blue-600"
//                       : "bg-background text-muted-foreground border-border"
//                   }`}
//                 >
//                   <PenTool className="w-3 h-3" />
//                   {isAr ? "قلم حر (تنقيط وكتابة)" : "Freehand Pen"}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setDrawTool("line");
//                   }}
//                   className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
//                     drawTool === "line"
//                       ? "bg-amber-600 text-white border-amber-600"
//                       : "bg-background text-muted-foreground border-border"
//                   }`}
//                 >
//                   <Minus className="w-3 h-3 -rotate-45" />
//                   {isAr ? "مسطرة خط مستقيم" : "Straight Ruler Line"}
//                 </button>
//                 <div className="flex items-center gap-1 ms-1">
//                   {INK_COLORS.map((c) => (
//                     <button
//                       key={c.hex}
//                       type="button"
//                       title={c.name}
//                       onClick={() => setInkColor(c.hex)}
//                       className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform ${
//                         inkColor === c.hex ? "scale-110 border-blue-500 ring-2 ring-blue-500/40" : "border-slate-500"
//                       }`}
//                       style={{ backgroundColor: c.hex }}
//                     />
//                   ))}
//                 </div>
//               </div>
//               <div className="flex items-center gap-1.5">
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="outline"
//                   disabled={strokes.length === 0}
//                   onClick={() => {
//                     playClickSfx();
//                     setStrokes((prev) => prev.slice(0, -1));
//                   }}
//                   className="h-7 px-2 text-[11px] gap-1"
//                 >
//                   <Undo2 className="w-3 h-3" />
//                   {isAr ? "تراجع" : "Undo"}
//                 </Button>
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="outline"
//                   disabled={strokes.length === 0}
//                   onClick={() => {
//                     playClickSfx();
//                     setStrokes([]);
//                   }}
//                   className="h-7 px-2 text-[11px] gap-1 text-rose-600 dark:text-rose-400"
//                 >
//                   <RotateCcw className="w-3 h-3" />
//                   {isAr ? "مسح الرسم" : "Clear Sketch"}
//                 </Button>
//               </div>
//             </div>
//           )}
//         </div>
//       )}
//
//       {/* Live Coordinates & Line Readout Strip */}
//       <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono px-3 py-1.5 rounded-xl bg-background/80 border border-border/60" dir="ltr">
//         <span className="text-muted-foreground">
//           {hoverCoord
//             ? `Cursor: ${cfg.xLabel} = ${hoverCoord.x}, ${cfg.yLabel.split(" ")[0]} = ${hoverCoord.y}`
//             : `Points plotted: ${plottedPts.length}/${cfg.plotPointsDisplay.length}${strokes.length ? ` • Drawn strokes: ${strokes.length}` : ""}`}
//         </span>
//         {lineEnabled && studentLineGeom && (
//           <span className="text-blue-600 dark:text-blue-400 font-bold">
//             On Your Line: P₁({lineP1.x}, {lineP1.y}) → P₂({lineP2.x}, {lineP2.y}) | ΔY/ΔX ≈ {studentLineGeom.m.toFixed(3)}
//             {cfg.extendNegativeX && studentLineGeom.xIntercept !== null
//               ? ` | |OB| ≈ ${Math.abs(studentLineGeom.xIntercept).toFixed(2)} ${cfg.xUnitNote || ""}`
//               : ""}
//           </span>
//         )}
//       </div>
//
//       {/* Millimeter Graph Paper SVG */}
//       <div dir="ltr" className="rounded-xl overflow-hidden border-2 border-slate-700/80 bg-[#0d1117] text-left">
//         <svg
//           ref={svgRef}
//           dir="ltr"
//           viewBox={`0 0 ${W} ${H}`}
//           className="w-full h-auto block select-none touch-none cursor-crosshair"
//           onClick={handleSvgClick}
//           onPointerDown={handleSvgPointerDown}
//           onPointerMove={handleSvgPointerMove}
//           onPointerUp={handleSvgPointerUp}
//           onPointerCancel={handleSvgPointerUp}
//         >
//           <defs>
//             <pattern id="exam-mm-minor" width="12" height="12" patternUnits="userSpaceOnUse">
//               <path d="M 12 0 L 0 0 0 12" fill="none" stroke="#1e293b" strokeWidth="0.7" />
//             </pattern>
//             <pattern id="exam-mm-major" width="60" height="60" patternUnits="userSpaceOnUse">
//               <rect width="60" height="60" fill="url(#exam-mm-minor)" />
//               <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#334155" strokeWidth="1.1" />
//             </pattern>
//           </defs>
//
//           {/* Millimeter Grid */}
//           <rect x={PAD_L} y={PAD_T} width={PLOT_W} height={PLOT_H} fill="url(#exam-mm-major)" />
//
//           {/* Main Axes (X=0 & Y=0) */}
//           <line
//             x1={PAD_L}
//             y1={Math.min(H - PAD_B, Math.max(PAD_T, zeroYSvg))}
//             x2={W - PAD_R}
//             y2={Math.min(H - PAD_B, Math.max(PAD_T, zeroYSvg))}
//             stroke="#94a3b8"
//             strokeWidth={2}
//           />
//           <line
//             x1={Math.min(W - PAD_R, Math.max(PAD_L, zeroXSvg))}
//             y1={PAD_T}
//             x2={Math.min(W - PAD_R, Math.max(PAD_L, zeroXSvg))}
//             y2={H - PAD_B}
//             stroke="#94a3b8"
//             strokeWidth={2}
//           />
//
//           {/* X-Axis Ticks & Labels */}
//           {xTicks.map((val, i) => {
//             const sx = toSvgX(val);
//             return (
//               <g key={i}>
//                 <line x1={sx} y1={H - PAD_B} x2={sx} y2={H - PAD_B + 5} stroke="#94a3b8" strokeWidth={1.2} />
//                 <text x={sx} y={H - PAD_B + 18} textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
//                   {val}
//                 </text>
//               </g>
//             );
//           })}
//           <text x={PAD_L + PLOT_W / 2} y={H - 10} textAnchor="middle" fill="#60a5fa" fontSize="12" fontWeight="bold" fontFamily="monospace">
//             {cfg.xLabel} ({cfg.xUnitNote || ""})
//           </text>
//
//           {/* Y-Axis Ticks & Labels */}
//           {yTicks.map((val, i) => {
//             const sy = toSvgY(val);
//             return (
//               <g key={i}>
//                 <line x1={PAD_L - 5} y1={sy} x2={PAD_L} y2={sy} stroke="#94a3b8" strokeWidth={1.2} />
//                 <text x={PAD_L - 9} y={sy + 3.5} textAnchor="end" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
//                   {val}
//                 </text>
//               </g>
//             );
//           })}
//           <text
//             x={16}
//             y={PAD_T + PLOT_H / 2}
//             textAnchor="middle"
//             fill="#93c5fd"
//             fontSize="12"
//             fontWeight="bold"
//             fontFamily="monospace"
//             transform={`rotate(-90 16 ${PAD_T + PLOT_H / 2})`}
//           >
//             {cfg.yLabel}
//           </text>
//
//           {/* Student's Freehand Pen & Straight-Ruler Drawn Strokes */}
//           {[...strokes, ...(activeStroke ? [activeStroke] : [])].map((st, idx) =>
//             st.kind === "line" ? (
//               <line
//                 key={`sk-${idx}`}
//                 x1={st.pts[0].x}
//                 y1={st.pts[0].y}
//                 x2={st.pts[st.pts.length - 1].x}
//                 y2={st.pts[st.pts.length - 1].y}
//                 stroke={st.color}
//                 strokeWidth={2.6}
//                 strokeLinecap="round"
//               />
//             ) : (
//               <polyline
//                 key={`sk-${idx}`}
//                 points={st.pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
//                 fill="none"
//                 stroke={st.color}
//                 strokeWidth={2.4}
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               />
//             )
//           )}
//
//           {/* Post-Submit Official Model Overlay (Best-fit line + slope triangle + intercepts) */}
//           {submitted && (
//             <g>
//               <line
//                 x1={toSvgX(modelLineGeom.xStart)}
//                 y1={toSvgY(modelLineGeom.yStart)}
//                 x2={toSvgX(modelLineGeom.xEnd)}
//                 y2={toSvgY(modelLineGeom.yEnd)}
//                 stroke="#60a5fa"
//                 strokeWidth={2.8}
//                 strokeDasharray="6 4"
//               />
//               {scenario.slopeLinePoints && (
//                 <g>
//                   <line
//                     x1={toSvgX(scenario.slopeLinePoints.x1)}
//                     y1={toSvgY(scenario.slopeLinePoints.y1)}
//                     x2={toSvgX(scenario.slopeLinePoints.x2)}
//                     y2={toSvgY(scenario.slopeLinePoints.y1)}
//                     stroke="#fbbf24"
//                     strokeWidth={2}
//                     strokeDasharray="4 3"
//                   />
//                   <line
//                     x1={toSvgX(scenario.slopeLinePoints.x2)}
//                     y1={toSvgY(scenario.slopeLinePoints.y1)}
//                     x2={toSvgX(scenario.slopeLinePoints.x2)}
//                     y2={toSvgY(scenario.slopeLinePoints.y2)}
//                     stroke="#fbbf24"
//                     strokeWidth={2}
//                     strokeDasharray="4 3"
//                   />
//                   <text
//                     x={(toSvgX(scenario.slopeLinePoints.x1) + toSvgX(scenario.slopeLinePoints.x2)) / 2}
//                     y={toSvgY(scenario.slopeLinePoints.y1) + 14}
//                     textAnchor="middle"
//                     fill="#fde68a"
//                     fontSize="10"
//                     fontWeight="bold"
//                     fontFamily="monospace"
//                   >
//                     ΔX
//                   </text>
//                   <text
//                     x={toSvgX(scenario.slopeLinePoints.x2) + 16}
//                     y={(toSvgY(scenario.slopeLinePoints.y1) + toSvgY(scenario.slopeLinePoints.y2)) / 2}
//                     fill="#fde68a"
//                     fontSize="10"
//                     fontWeight="bold"
//                     fontFamily="monospace"
//                   >
//                     ΔY
//                   </text>
//                 </g>
//               )}
//               {cfg.plotPointsDisplay.map((pt, i) => (
//                 <circle
//                   key={`exp-${i}`}
//                   cx={toSvgX(pt.x)}
//                   cy={toSvgY(pt.y)}
//                   r={5}
//                   fill="none"
//                   stroke="#93c5fd"
//                   strokeWidth={2}
//                 />
//               ))}
//               {cfg.extendNegativeX && modelLineGeom.xIntercept !== null && (
//                 <g>
//                   <circle
//                     cx={toSvgX(modelLineGeom.xIntercept)}
//                     cy={toSvgY(0)}
//                     r={6}
//                     fill="#c084fc"
//                     stroke="#ffffff"
//                     strokeWidth={1.8}
//                   />
//                   <text
//                     x={Math.max(PAD_L + 58, toSvgX(modelLineGeom.xIntercept))}
//                     y={toSvgY(0) - 12}
//                     textAnchor="middle"
//                     fill="#e9d5ff"
//                     fontSize="10.5"
//                     fontWeight="bold"
//                     fontFamily="monospace"
//                   >
//                     B (|OB|={Math.abs(modelLineGeom.xIntercept).toFixed(2)})
//                   </text>
//                 </g>
//               )}
//             </g>
//           )}
//
//           {/* Student's Adjustable Best-Fit Straight Line */}
//           {lineEnabled && studentLineGeom && (
//             <g>
//               <line
//                 x1={toSvgX(studentLineGeom.xStart)}
//                 y1={toSvgY(studentLineGeom.yStart)}
//                 x2={toSvgX(studentLineGeom.xEnd)}
//                 y2={toSvgY(studentLineGeom.yEnd)}
//                 stroke="#f59e0b"
//                 strokeWidth={2.5}
//               />
//               {!submitted && canvasMode === "plot" && (
//                 <g
//                   className="cursor-grab active:cursor-grabbing"
//                   onPointerDown={(e) => {
//                     e.stopPropagation();
//                     setDraggingHandle(1);
//                     try {
//                       (e.currentTarget as Element).setPointerCapture(e.pointerId);
//                     } catch {}
//                   }}
//                 >
//                   <circle cx={toSvgX(lineP1.x)} cy={toSvgY(lineP1.y)} r={12} fill="transparent" />
//                   <circle cx={toSvgX(lineP1.x)} cy={toSvgY(lineP1.y)} r={6.5} fill="#fbbf24" stroke="#0f172a" strokeWidth={2} />
//                 </g>
//               )}
//               {!submitted && canvasMode === "plot" && (
//                 <g
//                   className="cursor-grab active:cursor-grabbing"
//                   onPointerDown={(e) => {
//                     e.stopPropagation();
//                     setDraggingHandle(2);
//                     try {
//                       (e.currentTarget as Element).setPointerCapture(e.pointerId);
//                     } catch {}
//                   }}
//                 >
//                   <circle cx={toSvgX(lineP2.x)} cy={toSvgY(lineP2.y)} r={12} fill="transparent" />
//                   <circle cx={toSvgX(lineP2.x)} cy={toSvgY(lineP2.y)} r={6.5} fill="#fbbf24" stroke="#0f172a" strokeWidth={2} />
//                 </g>
//               )}
//             </g>
//           )}
//
//           {/* Student's Plotted Dots */}
//           {plottedPts.map((pt, i) => (
//             <g key={`stu-${i}`}>
//               <circle
//                 cx={toSvgX(pt.x)}
//                 cy={toSvgY(pt.y)}
//                 r={5.5}
//                 fill="#38bdf8"
//                 stroke="#ffffff"
//                 strokeWidth={1.6}
//               />
//             </g>
//           ))}
//         </svg>
//       </div>
//
//       {submitted && (
//         <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
//           <span className="inline-flex items-center gap-1">
//             <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
//             {isAr ? "نقاطك ورسمك" : "Your Plot / Sketch"}
//           </span>
//           <span className="inline-flex items-center gap-1">
//             <span className="w-2.5 h-2.5 rounded-full border-2 border-blue-400 inline-block" />
//             {isAr ? "النقاط النموذجية + الخط المتوسط المتقطع ومثلث الميل ΔY/ΔX" : "Model Points + Best-Fit Line & Slope Triangle"}
//           </span>
//           {plotAccuracy >= 0.8 && (
//             <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-bold">
//               <CheckCircle2 className="w-3.5 h-3.5" />
//               {isAr ? "رسم وتنقيط ممتاز!" : "Great Graph Plot!"}
//             </span>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }
//