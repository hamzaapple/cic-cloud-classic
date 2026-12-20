import { useState, useRef, useMemo, useEffect, useCallback } from "react";
import { Crosshair, Ruler, RotateCcw, Sparkles, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { playClickSfx } from "@/hooks/use-sfx";
import type { ExamScenario } from "@/lib/physics-exam-scenarios";

interface InteractiveExamGraphCanvasProps {
  scenario: ExamScenario;
  isAr: boolean;
  submitted: boolean;
  resetToken: number;
  onPlotProgressChange?: (scoreRatio: number, plottedCount: number, hasLine: boolean) => void;
}

const W = 640;
const H = 370;
const PAD_L = 62;
const PAD_R = 28;
const PAD_T = 26;
const PAD_B = 50;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

/**
 * Interactive Millimeter Graph Paper for BS 121 Practical Exam:
 *  - Students click directly on the grid to plot their (X, Y) points from the table.
 *  - Students enable & drag a 2-handle straight-edge ruler to draw the average best-fit line
 *    across scattered points (extending to negative X for Voltmeter Rv!).
 *  - Displays 2 clean readouts ON the straight line so students calculate Slope = ΔY / ΔX
 *    from points ON the line (not raw noisy points!).
 *  - After submission, overlays the official mathematical best-fit line, slope triangle, and intercepts.
 */
export function InteractiveExamGraphCanvas({
  scenario,
  isAr,
  submitted,
  resetToken,
  onPlotProgressChange,
}: InteractiveExamGraphCanvasProps) {
  const cfg = scenario.graphConfig;
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [plottedPts, setPlottedPts] = useState<Array<{ x: number; y: number }>>([]);
  const [lineEnabled, setLineEnabled] = useState<boolean>(false);
  const [lineP1, setLineP1] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [lineP2, setLineP2] = useState<{ x: number; y: number }>({ x: 1, y: 1 });
  const [draggingHandle, setDraggingHandle] = useState<1 | 2 | null>(null);
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(null);

  const xMin = cfg?.plotXMin ?? 0;
  const xMax = cfg?.plotXMax ?? 6;
  const yMin = cfg?.plotYMin ?? 0;
  const yMax = cfg?.plotYMax ?? 1;

  // Reset when scenario or resetToken changes
  useEffect(() => {
    setPlottedPts([]);
    setLineEnabled(false);
    setLineP1({ x: xMin < 0 ? 0.5 : xMax * 0.15, y: yMax * 0.2 });
    setLineP2({ x: xMax * 0.85, y: yMax * 0.82 });
    setDraggingHandle(null);
  }, [scenario.expId, scenario.seed, resetToken, xMin, xMax, yMax]);

  const toSvgX = useCallback(
    (x: number) => PAD_L + ((x - xMin) / Math.max(xMax - xMin, 1e-6)) * PLOT_W,
    [xMin, xMax]
  );
  const toSvgY = useCallback(
    (y: number) => PAD_T + PLOT_H - ((y - yMin) / Math.max(yMax - yMin, 1e-6)) * PLOT_H,
    [yMin, yMax]
  );
  const fromSvgX = useCallback(
    (sx: number) => xMin + ((sx - PAD_L) / PLOT_W) * (xMax - xMin),
    [xMin, xMax]
  );
  const fromSvgY = useCallback(
    (sy: number) => yMin + ((PAD_T + PLOT_H - sy) / PLOT_H) * (yMax - yMin),
    [yMin, yMax]
  );

  const clientToSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { sx: PAD_L, sy: PAD_T };
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const t = pt.matrixTransform(ctm.inverse());
      return { sx: t.x, sy: t.y };
    }
    const r = svg.getBoundingClientRect();
    return {
      sx: ((clientX - r.left) / Math.max(r.width, 1)) * W,
      sy: ((clientY - r.top) / Math.max(r.height, 1)) * H,
    };
  }, []);

  // Compute student's graph grade ratio (0..1): 70% plotted points accuracy + 30% straight line drawn
  const plotAccuracy = useMemo(() => {
    if (!cfg) return 0;
    const expected = cfg.plotPointsDisplay;
    const tolX = (xMax - xMin) * 0.085;
    const tolY = (yMax - yMin) * 0.095;
    let matched = 0;
    for (const ep of expected) {
      if (plottedPts.some((sp) => Math.abs(sp.x - ep.x) <= tolX && Math.abs(sp.y - ep.y) <= tolY)) {
        matched++;
      }
    }
    const ptsRatio = expected.length > 0 ? matched / expected.length : 0;
    return Math.min(1, ptsRatio * 0.7 + (lineEnabled ? 0.3 : 0));
  }, [cfg, plottedPts, lineEnabled, xMin, xMax, yMin, yMax]);

  useEffect(() => {
    onPlotProgressChange?.(plotAccuracy, plottedPts.length, lineEnabled);
  }, [plotAccuracy, plottedPts.length, lineEnabled, onPlotProgressChange]);

  if (!cfg) return null;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (submitted || draggingHandle !== null) return;
    const { sx, sy } = clientToSvg(e.clientX, e.clientY);
    if (sx < PAD_L || sx > W - PAD_R || sy < PAD_T || sy > H - PAD_B) return;

    const x = Number(fromSvgX(sx).toFixed(3));
    const y = Number(fromSvgY(sy).toFixed(3));

    // If clicking right near an existing student dot, remove it
    const nearIdx = plottedPts.findIndex(
      (pt) => Math.hypot(toSvgX(pt.x) - sx, toSvgY(pt.y) - sy) < 12
    );
    playClickSfx();
    if (nearIdx >= 0) {
      setPlottedPts((prev) => prev.filter((_, i) => i !== nearIdx));
    } else {
      setPlottedPts((prev) => [...prev.slice(-11), { x, y }]);
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const { sx, sy } = clientToSvg(e.clientX, e.clientY);
    const clampedSx = Math.max(PAD_L, Math.min(W - PAD_R, sx));
    const clampedSy = Math.max(PAD_T, Math.min(H - PAD_B, sy));
    const gx = Number(fromSvgX(clampedSx).toFixed(2));
    const gy = Number(fromSvgY(clampedSy).toFixed(2));
    setHoverCoord({ x: gx, y: gy });

    if (draggingHandle === 1) {
      setLineP1({ x: gx, y: gy });
    } else if (draggingHandle === 2) {
      setLineP2({ x: gx, y: gy });
    }
  };

  const handleEnableBestFitRuler = () => {
    playClickSfx();
    setLineEnabled(true);
    if (plottedPts.length >= 2) {
      // Fit line through student's own plotted points as a smooth starting ruler!
      const n = plottedPts.length;
      let sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (const p of plottedPts) {
        sx += p.x;
        sy += p.y;
        sxx += p.x * p.x;
        sxy += p.x * p.y;
      }
      const denom = n * sxx - sx * sx;
      if (Math.abs(denom) > 1e-6) {
        const m = (n * sxy - sx * sy) / denom;
        const b = (sy - m * sx) / n;
        const xs = plottedPts.map((p) => p.x);
        const xA = Math.min(...xs);
        const xB = Math.max(...xs);
        setLineP1({ x: Number(xA.toFixed(2)), y: Number((m * xA + b).toFixed(3)) });
        setLineP2({ x: Number(xB.toFixed(2)), y: Number((m * xB + b).toFixed(3)) });
        return;
      }
    }
    setLineP1({ x: Number((xMax * 0.2).toFixed(2)), y: Number((yMax * 0.25).toFixed(2)) });
    setLineP2({ x: Number((xMax * 0.8).toFixed(2)), y: Number((yMax * 0.78).toFixed(2)) });
  };

  const handleQuickPlotExpected = () => {
    playClickSfx();
    setPlottedPts(cfg.plotPointsDisplay.map((p) => ({ ...p })));
  };

  // Extended student line across full X range (including negative X intercept!)
  const studentLineGeom = useMemo(() => {
    const dx = lineP2.x - lineP1.x;
    if (Math.abs(dx) < 1e-4) return null;
    const m = (lineP2.y - lineP1.y) / dx;
    const b = lineP1.y - m * lineP1.x;
    const xStart = cfg.extendNegativeX && m > 0 ? Math.max(xMin, -b / m) : xMin;
    const xEnd = xMax;
    const yStart = m * xStart + b;
    const yEnd = m * xEnd + b;
    return {
      m,
      b,
      xIntercept: m !== 0 ? -b / m : null,
      xStart,
      yStart,
      xEnd,
      yEnd,
    };
  }, [lineP1, lineP2, cfg.extendNegativeX, xMin, xMax]);

  // Extended model best-fit line (revealed after submission)
  const modelLineGeom = useMemo(() => {
    const m = cfg.displaySlope;
    const b = cfg.displayIntercept;
    const xStart = cfg.extendNegativeX && m > 0 ? Math.max(xMin, -b / m) : xMin;
    const xEnd = xMax;
    return {
      xStart,
      yStart: m * xStart + b,
      xEnd,
      yEnd: m * xEnd + b,
      xIntercept: m !== 0 ? -b / m : null,
    };
  }, [cfg, xMin, xMax]);

  // Major tick values
  const xTicks = useMemo(() => {
    const count = 6;
    const step = (xMax - xMin) / count;
    return Array.from({ length: count + 1 }, (_, i) => Number((xMin + i * step).toFixed(2)));
  }, [xMin, xMax]);

  const yTicks = useMemo(() => {
    const count = 5;
    const step = (yMax - yMin) / count;
    return Array.from({ length: count + 1 }, (_, i) => Number((yMin + i * step).toFixed(2)));
  }, [yMin, yMax]);

  const zeroXSvg = toSvgX(0);
  const zeroYSvg = toSvgY(0);

  return (
    <div className="rounded-2xl border border-border/70 bg-secondary/30 p-3.5 sm:p-4 space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
            <Crosshair className="w-4 h-4 text-[#04AA6D]" />
            {isAr
              ? "ورق الرسم البياني المليمتري التفاعلي (اضغط لتنقيط القراءات ثم اضبط الخط المتوسط)"
              : "Interactive Millimeter Graph Paper (Click to Plot Points, Then Fit Straight Line)"}
          </div>
          <p className="text-[11px] text-muted-foreground">
            {isAr
              ? "اضغط على الشبكة لوضع كل نقطة من الجدول (اضغط على أي نقطة لحذفها) • ثم اضغط «اضبط الخط المستقيم» وحرّك النقطتين الذهبيتين ليتوسط الخط كل النقط!"
              : "Click grid to plot points from your table (click dot to remove), then fit the straight-edge ruler across all points."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!submitted && (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleQuickPlotExpected}
                className="h-7 text-[11px] gap-1 border-sky-500/40 text-sky-700 dark:text-sky-300"
              >
                <Sparkles className="w-3 h-3" />
                {isAr ? "تنقيط نقاط الجدول" : "Auto-Plot Table"}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleEnableBestFitRuler}
                className="h-7 text-[11px] gap-1 bg-[#04AA6D] hover:bg-[#059862] text-white"
              >
                <Ruler className="w-3 h-3" />
                {lineEnabled
                  ? isAr
                    ? "إعادة ضبط الخط المتوسط"
                    : "Re-Fit Best Line"
                  : isAr
                    ? "ارسم الخط المستقيم المتوسط"
                    : "Draw Best-Fit Line"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={plottedPts.length === 0 && !lineEnabled}
                onClick={() => {
                  playClickSfx();
                  setPlottedPts([]);
                  setLineEnabled(false);
                }}
                className="h-7 text-[11px] gap-1 text-rose-600 dark:text-rose-400"
              >
                <RotateCcw className="w-3 h-3" />
                {isAr ? "مسح" : "Clear"}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Live Coordinates & Line Readout Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono px-3 py-1.5 rounded-xl bg-background/80 border border-border/60" dir="ltr">
        <span className="text-muted-foreground">
          {hoverCoord
            ? `Cursor: ${cfg.xLabel} = ${hoverCoord.x}, ${cfg.yLabel.split(" ")[0]} = ${hoverCoord.y}`
            : `Points plotted: ${plottedPts.length}/${cfg.plotPointsDisplay.length}`}
        </span>
        {lineEnabled && studentLineGeom && (
          <span className="text-[#04AA6D] dark:text-emerald-400 font-bold">
            On Your Line: P₁({lineP1.x}, {lineP1.y}) → P₂({lineP2.x}, {lineP2.y}) | ΔY/ΔX ≈ {studentLineGeom.m.toFixed(3)}
            {cfg.extendNegativeX && studentLineGeom.xIntercept !== null
              ? ` | |OB| ≈ ${Math.abs(studentLineGeom.xIntercept).toFixed(2)} ${cfg.xUnitNote || ""}`
              : ""}
          </span>
        )}
      </div>

      {/* Millimeter Graph Paper SVG */}
      <div dir="ltr" className="rounded-xl overflow-hidden border-2 border-slate-700/80 bg-[#0d1117] text-left">
        <svg
          ref={svgRef}
          dir="ltr"
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none touch-none cursor-crosshair"
          onClick={handleSvgClick}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={() => setDraggingHandle(null)}
          onPointerCancel={() => setDraggingHandle(null)}
        >
          <defs>
            <pattern id="exam-mm-minor" width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M 12 0 L 0 0 0 12" fill="none" stroke="#1e293b" strokeWidth="0.7" />
            </pattern>
            <pattern id="exam-mm-major" width="60" height="60" patternUnits="userSpaceOnUse">
              <rect width="60" height="60" fill="url(#exam-mm-minor)" />
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#334155" strokeWidth="1.1" />
            </pattern>
          </defs>

          {/* Millimeter Grid */}
          <rect x={PAD_L} y={PAD_T} width={PLOT_W} height={PLOT_H} fill="url(#exam-mm-major)" />

          {/* Main Axes (X=0 & Y=0) */}
          <line
            x1={PAD_L}
            y1={Math.min(H - PAD_B, Math.max(PAD_T, zeroYSvg))}
            x2={W - PAD_R}
            y2={Math.min(H - PAD_B, Math.max(PAD_T, zeroYSvg))}
            stroke="#94a3b8"
            strokeWidth={2}
          />
          <line
            x1={Math.min(W - PAD_R, Math.max(PAD_L, zeroXSvg))}
            y1={PAD_T}
            x2={Math.min(W - PAD_R, Math.max(PAD_L, zeroXSvg))}
            y2={H - PAD_B}
            stroke="#94a3b8"
            strokeWidth={2}
          />

          {/* X-Axis Ticks & Labels */}
          {xTicks.map((val, i) => {
            const sx = toSvgX(val);
            return (
              <g key={i}>
                <line x1={sx} y1={H - PAD_B} x2={sx} y2={H - PAD_B + 5} stroke="#94a3b8" strokeWidth={1.2} />
                <text x={sx} y={H - PAD_B + 18} textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                  {val}
                </text>
              </g>
            );
          })}
          <text x={PAD_L + PLOT_W / 2} y={H - 10} textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="bold" fontFamily="monospace">
            {cfg.xLabel} ({cfg.xUnitNote || ""})
          </text>

          {/* Y-Axis Ticks & Labels */}
          {yTicks.map((val, i) => {
            const sy = toSvgY(val);
            return (
              <g key={i}>
                <line x1={PAD_L - 5} y1={sy} x2={PAD_L} y2={sy} stroke="#94a3b8" strokeWidth={1.2} />
                <text x={PAD_L - 9} y={sy + 3.5} textAnchor="end" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                  {val}
                </text>
              </g>
            );
          })}
          <text
            x={16}
            y={PAD_T + PLOT_H / 2}
            textAnchor="middle"
            fill="#34d399"
            fontSize="12"
            fontWeight="bold"
            fontFamily="monospace"
            transform={`rotate(-90 16 ${PAD_T + PLOT_H / 2})`}
          >
            {cfg.yLabel}
          </text>

          {/* Post-Submit Official Model Overlay (Best-fit line + slope triangle + intercepts) */}
          {submitted && (
            <g>
              {/* Official Model Line */}
              <line
                x1={toSvgX(modelLineGeom.xStart)}
                y1={toSvgY(modelLineGeom.yStart)}
                x2={toSvgX(modelLineGeom.xEnd)}
                y2={toSvgY(modelLineGeom.yEnd)}
                stroke="#10b981"
                strokeWidth={2.8}
                strokeDasharray="6 4"
              />
              {/* Slope ΔY / ΔX Right Triangle using 2 points ON the line */}
              {scenario.slopeLinePoints && (
                <g>
                  <line
                    x1={toSvgX(scenario.slopeLinePoints.x1)}
                    y1={toSvgY(scenario.slopeLinePoints.y1)}
                    x2={toSvgX(scenario.slopeLinePoints.x2)}
                    y2={toSvgY(scenario.slopeLinePoints.y1)}
                    stroke="#fbbf24"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={toSvgX(scenario.slopeLinePoints.x2)}
                    y1={toSvgY(scenario.slopeLinePoints.y1)}
                    x2={toSvgX(scenario.slopeLinePoints.x2)}
                    y2={toSvgY(scenario.slopeLinePoints.y2)}
                    stroke="#fbbf24"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                  <text
                    x={(toSvgX(scenario.slopeLinePoints.x1) + toSvgX(scenario.slopeLinePoints.x2)) / 2}
                    y={toSvgY(scenario.slopeLinePoints.y1) + 14}
                    textAnchor="middle"
                    fill="#fde68a"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    ΔX
                  </text>
                  <text
                    x={toSvgX(scenario.slopeLinePoints.x2) + 16}
                    y={(toSvgY(scenario.slopeLinePoints.y1) + toSvgY(scenario.slopeLinePoints.y2)) / 2}
                    fill="#fde68a"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    ΔY
                  </text>
                </g>
              )}
              {/* Expected Data Points */}
              {cfg.plotPointsDisplay.map((pt, i) => (
                <circle
                  key={`exp-${i}`}
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r={5}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth={2}
                />
              ))}
              {/* Negative X-Intercept Marker |OB| = Rv */}
              {cfg.extendNegativeX && modelLineGeom.xIntercept !== null && (
                <g>
                  <circle
                    cx={toSvgX(modelLineGeom.xIntercept)}
                    cy={toSvgY(0)}
                    r={6}
                    fill="#c084fc"
                    stroke="#ffffff"
                    strokeWidth={1.8}
                  />
                  <text
                    x={Math.max(PAD_L + 58, toSvgX(modelLineGeom.xIntercept))}
                    y={toSvgY(0) - 12}
                    textAnchor="middle"
                    fill="#e9d5ff"
                    fontSize="10.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    B (|OB|={Math.abs(modelLineGeom.xIntercept).toFixed(2)})
                  </text>
                </g>
              )}
            </g>
          )}

          {/* Student's Adjustable Best-Fit Straight Line */}
          {lineEnabled && studentLineGeom && (
            <g>
              <line
                x1={toSvgX(studentLineGeom.xStart)}
                y1={toSvgY(studentLineGeom.yStart)}
                x2={toSvgX(studentLineGeom.xEnd)}
                y2={toSvgY(studentLineGeom.yEnd)}
                stroke="#f59e0b"
                strokeWidth={2.5}
              />
              {/* Draggable Handle P1 */}
              {!submitted && (
                <g
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingHandle(1);
                    try {
                      (e.currentTarget as Element).setPointerCapture(e.pointerId);
                    } catch {}
                  }}
                >
                  <circle cx={toSvgX(lineP1.x)} cy={toSvgY(lineP1.y)} r={12} fill="transparent" />
                  <circle cx={toSvgX(lineP1.x)} cy={toSvgY(lineP1.y)} r={6.5} fill="#fbbf24" stroke="#0f172a" strokeWidth={2} />
                </g>
              )}
              {/* Draggable Handle P2 */}
              {!submitted && (
                <g
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingHandle(2);
                    try {
                      (e.currentTarget as Element).setPointerCapture(e.pointerId);
                    } catch {}
                  }}
                >
                  <circle cx={toSvgX(lineP2.x)} cy={toSvgY(lineP2.y)} r={12} fill="transparent" />
                  <circle cx={toSvgX(lineP2.x)} cy={toSvgY(lineP2.y)} r={6.5} fill="#fbbf24" stroke="#0f172a" strokeWidth={2} />
                </g>
              )}
            </g>
          )}

          {/* Student's Plotted Dots */}
          {plottedPts.map((pt, i) => (
            <g key={`stu-${i}`}>
              <circle
                cx={toSvgX(pt.x)}
                cy={toSvgY(pt.y)}
                r={5.5}
                fill="#38bdf8"
                stroke="#ffffff"
                strokeWidth={1.6}
              />
            </g>
          ))}
        </svg>
      </div>

      {submitted && (
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
            {isAr ? "نقاطك المرسومة" : "Your Plotted Points"}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-400 inline-block" />
            {isAr ? "النقاط النموذجية + الخط المتوسط الأخضر ومثلث الميل ΔY/ΔX" : "Model Points + Best-Fit Line & Slope Triangle"}
          </span>
          {plotAccuracy >= 0.8 && (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isAr ? "رسم وتنقيط ممتاز!" : "Great Graph Plot!"}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
