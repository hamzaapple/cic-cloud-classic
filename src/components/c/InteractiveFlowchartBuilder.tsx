// import { useState, useRef, useEffect, useCallback } from "react";
// import {
//   GitBranch,
//   PenTool,
//   FileText,
//   Trash2,
//   RotateCcw,
//   ArrowRight,
//   MousePointer2,
//   Plus,
//   Undo2,
//   Eraser,
//   Sparkles,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { playClickSfx } from "@/hooks/use-sfx";
//
// export type FlowShapeKind = "oval" | "parallelogram" | "rect" | "diamond";
// export type FlowArrowKind = "plain" | "yes" | "no";
//
// export interface DrawnFlowNode {
//   id: string;
//   shape: FlowShapeKind;
//   x: number;
//   y: number;
//   label: string;
// }
//
// export interface DrawnFlowEdge {
//   id: string;
//   from: string;
//   to: string;
//   kind: FlowArrowKind;
// }
//
// interface InteractiveFlowchartBuilderProps {
//   modelId: string;
//   algorithmArtifact: "pseudocode" | "flowchart" | "both";
//   pseudoDraft: string;
//   onPseudoDraftChange: (val: string) => void;
//   onSummaryChange?: (summary: string) => void;
//   disabled?: boolean;
//   isAr: boolean;
//   showBothLangs: boolean;
// }
//
// const SVG_W = 680;
// const SVG_H = 380;
//
// const SHAPE_PRESETS: Array<{
//   shape: FlowShapeKind;
//   defaultLabel: string;
//   labelEn: string;
//   labelAr: string;
//   colorCls: string;
// }> = [
//   {
//     shape: "oval",
//     defaultLabel: "START",
//     labelEn: "Start / End (Oval)",
//     labelAr: "بداية / نهاية (بيضاوي)",
//     colorCls: "border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20",
//   },
//   {
//     shape: "parallelogram",
//     defaultLabel: "READ x",
//     labelEn: "Input / Output",
//     labelAr: "إدخال / إخراج (متوازي)",
//     colorCls: "border-sky-500/50 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20",
//   },
//   {
//     shape: "rect",
//     defaultLabel: "Process",
//     labelEn: "Process (Rect)",
//     labelAr: "عملية حسابية (مستطيل)",
//     colorCls: "border-purple-500/50 bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20",
//   },
//   {
//     shape: "diamond",
//     defaultLabel: "Condition ?",
//     labelEn: "Decision (Diamond)",
//     labelAr: "شرط / قرار (معيّن)",
//     colorCls: "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20",
//   },
// ];
//
// const PSEUDO_SNIPPETS = [
//   "START",
//   "READ n",
//   "SET sum = 0",
//   "IF (condition) THEN",
//   "ELSE",
//   "END IF",
//   "WHILE (i <= n) DO",
//   "END WHILE",
//   "PRINT result",
//   "END",
// ];
//
// const PEN_COLORS = [
//   { hex: "#f8fafc", name: "White" },
//   { hex: "#34d399", name: "Green" },
//   { hex: "#38bdf8", name: "Blue" },
//   { hex: "#fbbf24", name: "Amber" },
// ];
//
// function getAnchorPoints(a: DrawnFlowNode, b: DrawnFlowNode) {
//   const dx = b.x - a.x;
//   const dy = b.y - a.y;
//   const dist = Math.hypot(dx, dy) || 1;
//   const padStart = a.shape === "diamond" ? 36 : 26;
//   const padEnd = b.shape === "diamond" ? 40 : 30;
//   return {
//     x1: a.x + (dx / dist) * padStart,
//     y1: a.y + (dy / dist) * padStart,
//     x2: b.x - (dx / dist) * padEnd,
//     y2: b.y - (dy / dist) * padEnd,
//   };
// }
//
// /**
//  * Interactive Flowchart Drawing Studio + Freehand Sketch Pad + LTR Pseudocode Editor
//  * Designed for CS 101 Self-Test Models so students can literally build standard Flowcharts
//  * (Oval, Parallelogram, Rectangle, Diamond + Arrows/Yes/No) OR sketch freehand OR write Pseudocode.
//  */
// export function InteractiveFlowchartBuilder({
//   modelId,
//   algorithmArtifact,
//   pseudoDraft,
//   onPseudoDraftChange,
//   onSummaryChange,
//   disabled = false,
//   isAr,
//   showBothLangs,
// }: InteractiveFlowchartBuilderProps) {
//   const defaultTab: "blocks" | "draw" | "pseudo" =
//     algorithmArtifact === "pseudocode" ? "pseudo" : "blocks";
//
//   const [activeTab, setActiveTab] = useState<"blocks" | "draw" | "pseudo">(defaultTab);
//
//   // Flowchart Blocks & Edges State (per model reset)
//   const [nodes, setNodes] = useState<DrawnFlowNode[]>([
//     { id: "n1", shape: "oval", x: 340, y: 42, label: "START" },
//   ]);
//   const [edges, setEdges] = useState<DrawnFlowEdge[]>([]);
//   const [selectedNodeId, setSelectedNodeId] = useState<string | null>("n1");
//   const [tool, setTool] = useState<"select" | "connect">("select");
//   const [arrowKind, setArrowKind] = useState<FlowArrowKind>("plain");
//   const [connectSourceId, setConnectSourceId] = useState<string | null>(null);
//   const [draggingId, setDraggingId] = useState<string | null>(null);
//   const svgRef = useRef<SVGSVGElement | null>(null);
//
//   // Freehand Pen Sketch State
//   const canvasRef = useRef<HTMLCanvasElement | null>(null);
//   const [penColor, setPenColor] = useState<string>("#34d399");
//   const [isEraser, setIsEraser] = useState<boolean>(false);
//   const [isDrawing, setIsDrawing] = useState<boolean>(false);
//   const strokesRef = useRef<Array<{ color: string; width: number; pts: Array<{ x: number; y: number }> }>>([]);
//   const [strokeCount, setStrokeCount] = useState<number>(0);
//
//   // Reset cleanly when switching models
//   useEffect(() => {
//     setActiveTab(algorithmArtifact === "pseudocode" ? "pseudo" : "blocks");
//     setNodes([{ id: "n1", shape: "oval", x: 340, y: 42, label: "START" }]);
//     setEdges([]);
//     setSelectedNodeId("n1");
//     setTool("select");
//     setConnectSourceId(null);
//     strokesRef.current = [];
//     setStrokeCount(0);
//   }, [modelId, algorithmArtifact]);
//
//   // Emit text summary of student's Flowchart + Pseudocode for AI Tutor awareness
//   useEffect(() => {
//     if (!onSummaryChange) return;
//     const nodeMap = new Map(nodes.map((n) => [n.id, n]));
//     const blockDesc = nodes.map((n) => `[${n.shape}: ${n.label}]`).join(" -> ");
//     const edgeDesc = edges
//       .map((e) => {
//         const a = nodeMap.get(e.from)?.label || e.from;
//         const b = nodeMap.get(e.to)?.label || e.to;
//         const tag = e.kind === "plain" ? "" : ` (${e.kind.toUpperCase()})`;
//         return `${a} --${tag}--> ${b}`;
//       })
//       .join(" ; ");
//     const parts: string[] = [];
//     if (nodes.length > 1 || edges.length > 0) {
//       parts.push(`Flowchart blocks: ${blockDesc}`);
//       if (edgeDesc) parts.push(`Flowchart arrows: ${edgeDesc}`);
//     }
//     if (strokeCount > 0) {
//       parts.push(`Freehand flowchart sketch strokes: ${strokeCount}`);
//     }
//     if (pseudoDraft.trim()) {
//       parts.push(`Pseudocode draft:\n${pseudoDraft.trim()}`);
//     }
//     onSummaryChange(parts.join("\n"));
//   }, [nodes, edges, strokeCount, pseudoDraft, onSummaryChange]);
//
//   const toSvgCoords = (e: React.PointerEvent<SVGSVGElement | SVGGElement>) => {
//     const svg = svgRef.current;
//     if (!svg) return { x: 340, y: 180 };
//     const rect = svg.getBoundingClientRect();
//     const x = ((e.clientX - rect.left) / rect.width) * SVG_W;
//     const y = ((e.clientY - rect.top) / rect.height) * SVG_H;
//     return {
//       x: Math.max(68, Math.min(SVG_W - 68, Math.round(x))),
//       y: Math.max(28, Math.min(SVG_H - 28, Math.round(y))),
//     };
//   };
//
//   const handleAddShape = (shape: FlowShapeKind, defaultLabel: string) => {
//     if (disabled) return;
//     playClickSfx();
//     const count = nodes.length;
//     const col = count % 3;
//     const row = Math.floor(count / 3);
//     const id = `n_${Date.now()}_${count}`;
//     const label =
//       shape === "oval" && nodes.some((n) => n.label.toUpperCase() === "START")
//         ? "END"
//         : defaultLabel;
//     const newNode: DrawnFlowNode = {
//       id,
//       shape,
//       x: Math.min(SVG_W - 90, Math.max(90, 340 + (col === 0 ? 0 : col === 1 ? -170 : 170))),
//       y: Math.min(SVG_H - 36, 46 + row * 74 + (col > 0 ? 34 : 0)),
//       label,
//     };
//     setNodes((prev) => [...prev, newNode]);
//     setSelectedNodeId(id);
//     setTool("select");
//     setConnectSourceId(null);
//   };
//
//   const handleAddStarterSkeleton = () => {
//     if (disabled) return;
//     playClickSfx();
//     const starterNodes: DrawnFlowNode[] = [
//       { id: "st_1", shape: "oval", x: 340, y: 38, label: "START" },
//       { id: "st_2", shape: "parallelogram", x: 340, y: 112, label: "READ input" },
//       { id: "st_3", shape: "diamond", x: 340, y: 194, label: "Condition ?" },
//       { id: "st_4", shape: "rect", x: 170, y: 274, label: "Process A" },
//       { id: "st_5", shape: "parallelogram", x: 510, y: 274, label: "PRINT output" },
//       { id: "st_6", shape: "oval", x: 340, y: 344, label: "END" },
//     ];
//     const starterEdges: DrawnFlowEdge[] = [
//       { id: "e_1", from: "st_1", to: "st_2", kind: "plain" },
//       { id: "e_2", from: "st_2", to: "st_3", kind: "plain" },
//       { id: "e_3", from: "st_3", to: "st_4", kind: "yes" },
//       { id: "e_4", from: "st_3", to: "st_5", kind: "no" },
//       { id: "e_5", from: "st_4", to: "st_6", kind: "plain" },
//       { id: "e_6", from: "st_5", to: "st_6", kind: "plain" },
//     ];
//     setNodes(starterNodes);
//     setEdges(starterEdges);
//     setSelectedNodeId("st_2");
//     setTool("select");
//     setConnectSourceId(null);
//   };
//
//   const handleNodePointerDown = (e: React.PointerEvent<SVGGElement>, nodeId: string) => {
//     e.stopPropagation();
//     if (disabled) return;
//
//     if (tool === "connect") {
//       playClickSfx();
//       if (!connectSourceId) {
//         setConnectSourceId(nodeId);
//         setSelectedNodeId(nodeId);
//       } else if (connectSourceId === nodeId) {
//         setConnectSourceId(null);
//       } else {
//         const exists = edges.some((ed) => ed.from === connectSourceId && ed.to === nodeId);
//         if (!exists) {
//           setEdges((prev) => [
//             ...prev,
//             { id: `e_${Date.now()}`, from: connectSourceId, to: nodeId, kind: arrowKind },
//           ]);
//         }
//         setConnectSourceId(null);
//       }
//       return;
//     }
//
//     setSelectedNodeId(nodeId);
//     setDraggingId(nodeId);
//     try {
//       (e.currentTarget as unknown as HTMLElement).setPointerCapture(e.pointerId);
//     } catch {}
//   };
//
//   const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
//     if (!draggingId || disabled) return;
//     const pt = toSvgCoords(e);
//     setNodes((prev) => prev.map((n) => (n.id === draggingId ? { ...n, x: pt.x, y: pt.y } : n)));
//   };
//
//   const handleDeleteSelectedNode = () => {
//     if (!selectedNodeId || disabled) return;
//     playClickSfx();
//     setNodes((prev) => prev.filter((n) => n.id !== selectedNodeId));
//     setEdges((prev) => prev.filter((ed) => ed.from !== selectedNodeId && ed.to !== selectedNodeId));
//     setSelectedNodeId(null);
//   };
//
//   const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;
//
//   // ---- Freehand Canvas Helpers ----
//   const redrawCanvas = useCallback(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;
//     const ctx = canvas.getContext("2d");
//     if (!ctx) return;
//
//     ctx.fillStyle = "#0d1117";
//     ctx.fillRect(0, 0, canvas.width, canvas.height);
//
//     // Subtle grid lines
//     ctx.strokeStyle = "rgba(148,163,184,0.12)";
//     ctx.lineWidth = 1;
//     for (let gx = 0; gx <= canvas.width; gx += 28) {
//       ctx.beginPath();
//       ctx.moveTo(gx, 0);
//       ctx.lineTo(gx, canvas.height);
//       ctx.stroke();
//     }
//     for (let gy = 0; gy <= canvas.height; gy += 28) {
//       ctx.beginPath();
//       ctx.moveTo(0, gy);
//       ctx.lineTo(canvas.width, gy);
//       ctx.stroke();
//     }
//
//     for (const s of strokesRef.current) {
//       if (s.pts.length < 2) continue;
//       ctx.strokeStyle = s.color;
//       ctx.lineWidth = s.width;
//       ctx.lineCap = "round";
//       ctx.lineJoin = "round";
//       ctx.beginPath();
//       ctx.moveTo(s.pts[0].x, s.pts[0].y);
//       for (let i = 1; i < s.pts.length; i++) {
//         ctx.lineTo(s.pts[i].x, s.pts[i].y);
//       }
//       ctx.stroke();
//     }
//   }, []);
//
//   useEffect(() => {
//     if (activeTab === "draw") {
//       redrawCanvas();
//     }
//   }, [activeTab, redrawCanvas, strokeCount]);
//
//   const canvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
//     const c = canvasRef.current!;
//     const rect = c.getBoundingClientRect();
//     return {
//       x: ((e.clientX - rect.left) / rect.width) * c.width,
//       y: ((e.clientY - rect.top) / rect.height) * c.height,
//     };
//   };
//
//   const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
//     if (disabled) return;
//     e.currentTarget.setPointerCapture(e.pointerId);
//     const pt = canvasPoint(e);
//     strokesRef.current.push({
//       color: isEraser ? "#0d1117" : penColor,
//       width: isEraser ? 16 : 2.6,
//       pts: [pt],
//     });
//     setIsDrawing(true);
//   };
//
//   const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
//     if (!isDrawing || disabled) return;
//     const pt = canvasPoint(e);
//     const cur = strokesRef.current[strokesRef.current.length - 1];
//     if (cur) {
//       cur.pts.push(pt);
//       redrawCanvas();
//     }
//   };
//
//   const handleCanvasUp = () => {
//     if (!isDrawing) return;
//     setIsDrawing(false);
//     setStrokeCount(strokesRef.current.length);
//   };
//
//   const handleUndoStroke = () => {
//     if (disabled || strokesRef.current.length === 0) return;
//     playClickSfx();
//     strokesRef.current.pop();
//     setStrokeCount(strokesRef.current.length);
//     redrawCanvas();
//   };
//
//   const handleClearSketch = () => {
//     if (disabled) return;
//     playClickSfx();
//     strokesRef.current = [];
//     setStrokeCount(0);
//     redrawCanvas();
//   };
//
//   const appendPseudoSnippet = (snippet: string) => {
//     if (disabled) return;
//     playClickSfx();
//     const trimmed = pseudoDraft.trimEnd();
//     onPseudoDraftChange(trimmed ? `${trimmed}\n${snippet}` : snippet);
//   };
//
//   return (
//     <div className="rounded-2xl border border-border/70 bg-secondary/25 p-3.5 space-y-3">
//       {/* Studio Mode Switcher */}
//       <div className="flex flex-wrap items-center justify-between gap-2">
//         <div className="inline-flex flex-wrap rounded-xl bg-background/80 p-1 border border-border/70 gap-1">
//           <button
//             type="button"
//             onClick={() => {
//               playClickSfx();
//               setActiveTab("blocks");
//             }}
//             className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//               activeTab === "blocks"
//                 ? "bg-blue-600 text-white shadow-sm"
//                 : "text-muted-foreground hover:text-foreground"
//             }`}
//           >
//             <GitBranch className="w-3.5 h-3.5" />
//             {showBothLangs
//               ? "رسم Flowchart (Shapes & Arrows)"
//               : isAr
//                 ? "رسم خريطة التدفق (بلوكات وأسهم)"
//                 : "Draw Flowchart (Shapes & Arrows)"}
//           </button>
//           <button
//             type="button"
//             onClick={() => {
//               playClickSfx();
//               setActiveTab("draw");
//             }}
//             className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//               activeTab === "draw"
//                 ? "bg-amber-500 text-white shadow-sm"
//                 : "text-muted-foreground hover:text-foreground"
//             }`}
//           >
//             <PenTool className="w-3.5 h-3.5" />
//             {showBothLangs
//               ? "رسم حر بالقلم (Freehand)"
//               : isAr
//                 ? "رسم حر بالقلم"
//                 : "Freehand Sketch"}
//           </button>
//           <button
//             type="button"
//             onClick={() => {
//               playClickSfx();
//               setActiveTab("pseudo");
//             }}
//             className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//               activeTab === "pseudo"
//                 ? "bg-sky-600 text-white shadow-sm"
//                 : "text-muted-foreground hover:text-foreground"
//             }`}
//           >
//             <FileText className="w-3.5 h-3.5" />
//             {showBothLangs
//               ? "كتابة Pseudocode"
//               : isAr
//                 ? "مسودة Pseudocode"
//                 : "Write Pseudocode"}
//           </button>
//         </div>
//
//         <span className="text-[11px] text-muted-foreground font-mono" dir="ltr">
//           {activeTab === "blocks"
//             ? `${nodes.length} shapes • ${edges.length} arrows`
//             : activeTab === "draw"
//               ? `${strokeCount} strokes`
//               : `${pseudoDraft.split("\n").filter((l) => l.trim()).length} lines`}
//         </span>
//       </div>
//
//       {/* ==================== TAB A: DRAG & WIRE FLOWCHART SHAPES ==================== */}
//       {activeTab === "blocks" && (
//         <div className="space-y-2.5">
//           {/* Shape Palette + Arrow Controls */}
//           {!disabled && (
//             <div className="flex flex-wrap items-center justify-between gap-2">
//               <div className="flex flex-wrap items-center gap-1.5">
//                 {SHAPE_PRESETS.map((sp) => (
//                   <button
//                     key={sp.shape}
//                     type="button"
//                     onClick={() => handleAddShape(sp.shape, sp.defaultLabel)}
//                     className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${sp.colorCls}`}
//                   >
//                     <Plus className="w-3 h-3" />
//                     <span>{isAr && !showBothLangs ? sp.labelAr : showBothLangs ? `${sp.labelEn}` : sp.labelEn}</span>
//                   </button>
//                 ))}
//               </div>
//
//               <div className="flex flex-wrap items-center gap-1.5">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setTool("select");
//                     setConnectSourceId(null);
//                   }}
//                   className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
//                     tool === "select"
//                       ? "bg-foreground text-background border-foreground"
//                       : "bg-background text-muted-foreground border-border"
//                   }`}
//                 >
//                   <MousePointer2 className="w-3 h-3" />
//                   {isAr ? "تحريك" : "Move"}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setTool("connect");
//                     setArrowKind("plain");
//                     setConnectSourceId(null);
//                   }}
//                   className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
//                     tool === "connect" && arrowKind === "plain"
//                       ? "bg-blue-600 text-white border-blue-600"
//                       : "bg-background text-muted-foreground border-border"
//                   }`}
//                 >
//                   <ArrowRight className="w-3 h-3" />
//                   {isAr ? "سهم →" : "Arrow →"}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setTool("connect");
//                     setArrowKind("yes");
//                     setConnectSourceId(null);
//                   }}
//                   className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
//                     tool === "connect" && arrowKind === "yes"
//                       ? "bg-emerald-600 text-white border-emerald-500"
//                       : "bg-background text-emerald-600 dark:text-sky-400 border-emerald-500/40"
//                   }`}
//                 >
//                   Yes ✓
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setTool("connect");
//                     setArrowKind("no");
//                     setConnectSourceId(null);
//                   }}
//                   className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
//                     tool === "connect" && arrowKind === "no"
//                       ? "bg-rose-600 text-white border-rose-500"
//                       : "bg-background text-rose-600 dark:text-rose-400 border-rose-500/40"
//                   }`}
//                 >
//                   No ✗
//                 </button>
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="outline"
//                   onClick={handleAddStarterSkeleton}
//                   className="h-7 px-2 text-[11px] gap-1 border-sky-500/40 text-sky-600 dark:text-sky-400"
//                 >
//                   <Sparkles className="w-3 h-3" />
//                   {isAr ? "هيكل جاهز" : "Starter"}
//                 </Button>
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="outline"
//                   onClick={() => {
//                     playClickSfx();
//                     setNodes([{ id: "n1", shape: "oval", x: 340, y: 42, label: "START" }]);
//                     setEdges([]);
//                     setSelectedNodeId("n1");
//                   }}
//                   className="h-7 px-2 text-[11px] gap-1 text-rose-600 dark:text-rose-400"
//                 >
//                   <RotateCcw className="w-3 h-3" />
//                   {isAr ? "مسح" : "Clear"}
//                 </Button>
//               </div>
//             </div>
//           )}
//
//           {/* Contextual Hint */}
//           <div
//             dir={isAr ? "rtl" : "ltr"}
//             className={`text-[11px] text-muted-foreground flex flex-wrap items-center justify-between gap-2 ${isAr ? "text-right" : "text-left"}`}
//           >
//             <span>
//               {tool === "connect"
//                 ? connectSourceId
//                   ? isAr
//                     ? "اضغط على الشكل الهدف لتوصيل السهم إليه (اضغط على أي سهم لحذفه)"
//                     : "Click target shape to complete the arrow (click any arrow to delete)"
//                   : isAr
//                     ? "وضع التوصيل: اضغط على الشكل الأول ثم الشكل الثاني لرسم السهم"
//                     : "Connect mode: click source shape then target shape to draw an arrow"
//                 : isAr
//                   ? "أضف الأشكال القياسية واسحبها بالماوس أو اللمس، واضغط على أي شكل لتعديل النص بداخله."
//                   : "Add standard shapes, drag freely on the canvas, and click any shape to edit its label."}
//             </span>
//           </div>
//
//           {/* Interactive SVG Flowchart Canvas (strictly LTR!) */}
//           <div dir="ltr" className="rounded-xl overflow-hidden border-2 border-slate-700/80 bg-[#0d1117] text-left">
//             <svg
//               ref={svgRef}
//               dir="ltr"
//               viewBox={`0 0 ${SVG_W} ${SVG_H}`}
//               className="w-full h-auto block select-none touch-none"
//               onPointerMove={handleSvgPointerMove}
//               onPointerUp={() => setDraggingId(null)}
//               onPointerCancel={() => setDraggingId(null)}
//               onClick={() => {
//                 if (tool === "select") setSelectedNodeId(null);
//               }}
//             >
//               <defs>
//                 <pattern id="fc-grid" width="24" height="24" patternUnits="userSpaceOnUse">
//                   <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.9" />
//                 </pattern>
//                 <marker id="fc-arrow-plain" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
//                   <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
//                 </marker>
//                 <marker id="fc-arrow-yes" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
//                   <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
//                 </marker>
//                 <marker id="fc-arrow-no" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
//                   <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185" />
//                 </marker>
//               </defs>
//
//               <rect x={0} y={0} width={SVG_W} height={SVG_H} fill="url(#fc-grid)" />
//
//               {/* Drawn Edges */}
//               {edges.map((ed) => {
//                 const a = nodes.find((n) => n.id === ed.from);
//                 const b = nodes.find((n) => n.id === ed.to);
//                 if (!a || !b) return null;
//                 const { x1, y1, x2, y2 } = getAnchorPoints(a, b);
//                 const stroke =
//                   ed.kind === "yes" ? "#34d399" : ed.kind === "no" ? "#fb7185" : "#94a3b8";
//                 const marker =
//                   ed.kind === "yes"
//                     ? "url(#fc-arrow-yes)"
//                     : ed.kind === "no"
//                       ? "url(#fc-arrow-no)"
//                       : "url(#fc-arrow-plain)";
//                 const mx = (x1 + x2) / 2;
//                 const my = (y1 + y2) / 2;
//                 return (
//                   <g
//                     key={ed.id}
//                     className={disabled ? "" : "cursor-pointer"}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       if (disabled) return;
//                       playClickSfx();
//                       setEdges((prev) => prev.filter((item) => item.id !== ed.id));
//                     }}
//                   >
//                     <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={14} />
//                     <line
//                       x1={x1}
//                       y1={y1}
//                       x2={x2}
//                       y2={y2}
//                       stroke={stroke}
//                       strokeWidth={2.3}
//                       markerEnd={marker}
//                     />
//                     {ed.kind !== "plain" && (
//                       <g>
//                         <rect
//                           x={mx - 18}
//                           y={my - 9}
//                           width={36}
//                           height={18}
//                           rx={9}
//                           fill="#0d1117"
//                           stroke={stroke}
//                           strokeWidth={1.3}
//                         />
//                         <text
//                           x={mx}
//                           y={my + 3.5}
//                           textAnchor="middle"
//                           fill={stroke}
//                           fontSize="9.5"
//                           fontWeight="bold"
//                           fontFamily="monospace"
//                         >
//                           {ed.kind === "yes" ? "Yes" : "No"}
//                         </text>
//                       </g>
//                     )}
//                   </g>
//                 );
//               })}
//
//               {/* Drawn Flowchart Nodes */}
//               {nodes.map((node) => {
//                 const isSelected = node.id === selectedNodeId;
//                 const isConnSrc = node.id === connectSourceId;
//                 const strokeHighlight = isConnSrc
//                   ? "#f59e0b"
//                   : isSelected
//                     ? "#ffffff"
//                     : node.shape === "oval"
//                       ? "#60a5fa"
//                       : node.shape === "parallelogram"
//                         ? "#38bdf8"
//                         : node.shape === "diamond"
//                           ? "#f59e0b"
//                           : "#818cf8";
//                 const fill =
//                   node.shape === "oval"
//                     ? "#172554"
//                     : node.shape === "parallelogram"
//                       ? "#0c4a6e"
//                       : node.shape === "diamond"
//                         ? "#451a03"
//                         : "#1e1b4b";
//
//                 const truncated = node.label.length > 22 ? `${node.label.slice(0, 21)}…` : node.label;
//
//                 return (
//                   <g
//                     key={node.id}
//                     transform={`translate(${node.x}, ${node.y})`}
//                     className={
//                       disabled
//                         ? ""
//                         : tool === "connect"
//                           ? "cursor-crosshair"
//                           : "cursor-grab active:cursor-grabbing"
//                     }
//                     onPointerDown={(e) => handleNodePointerDown(e, node.id)}
//                     onClick={(e) => e.stopPropagation()}
//                   >
//                     {node.shape === "oval" && (
//                       <rect
//                         x={-62}
//                         y={-21}
//                         width={124}
//                         height={42}
//                         rx={21}
//                         fill={fill}
//                         stroke={strokeHighlight}
//                         strokeWidth={isSelected || isConnSrc ? 2.8 : 2}
//                       />
//                     )}
//                     {node.shape === "parallelogram" && (
//                       <polygon
//                         points="-68,21 -52,-21 68,-21 52,21"
//                         fill={fill}
//                         stroke={strokeHighlight}
//                         strokeWidth={isSelected || isConnSrc ? 2.8 : 2}
//                       />
//                     )}
//                     {node.shape === "rect" && (
//                       <rect
//                         x={-68}
//                         y={-21}
//                         width={136}
//                         height={42}
//                         rx={6}
//                         fill={fill}
//                         stroke={strokeHighlight}
//                         strokeWidth={isSelected || isConnSrc ? 2.8 : 2}
//                       />
//                     )}
//                     {node.shape === "diamond" && (
//                       <polygon
//                         points="0,-32 76,0 0,32 -76,0"
//                         fill={fill}
//                         stroke={strokeHighlight}
//                         strokeWidth={isSelected || isConnSrc ? 2.8 : 2}
//                       />
//                     )}
//                     <text
//                       x={0}
//                       y={4}
//                       textAnchor="middle"
//                       fill="#f8fafc"
//                       fontSize="11"
//                       fontWeight="bold"
//                       fontFamily="monospace"
//                     >
//                       {truncated}
//                     </text>
//                   </g>
//                 );
//               })}
//             </svg>
//           </div>
//
//           {/* Inline Label Editor for Selected Shape */}
//           {!disabled && selectedNode && (
//             <div className="rounded-xl bg-background/85 border border-border/70 px-3 py-2 flex flex-wrap items-center gap-2">
//               <span className="text-[11px] font-bold text-muted-foreground">
//                 {isAr ? "نص الشكل المحدد:" : "Selected shape text:"}
//               </span>
//               <input
//                 type="text"
//                 dir="ltr"
//                 value={selectedNode.label}
//                 onChange={(e) => {
//                   const val = e.target.value;
//                   setNodes((prev) =>
//                     prev.map((n) => (n.id === selectedNode.id ? { ...n, label: val } : n))
//                   );
//                 }}
//                 placeholder="e.g. READ n, L == W ?, A = L * W"
//                 className="flex-1 min-w-[180px] h-8 px-2.5 rounded-lg bg-secondary/60 border border-border text-xs font-mono font-bold text-foreground focus:outline-none focus:border-blue-600"
//               />
//               <Button
//                 type="button"
//                 size="sm"
//                 variant="outline"
//                 onClick={handleDeleteSelectedNode}
//                 className="h-8 text-[11px] gap-1 text-rose-600 dark:text-rose-400 border-rose-500/30"
//               >
//                 <Trash2 className="w-3.5 h-3.5" />
//                 {isAr ? "حذف الشكل" : "Delete"}
//               </Button>
//             </div>
//           )}
//         </div>
//       )}
//
//       {/* ==================== TAB B: FREEHAND PEN SKETCH PAD ==================== */}
//       {activeTab === "draw" && (
//         <div className="space-y-2.5">
//           {!disabled && (
//             <div className="flex flex-wrap items-center justify-between gap-2">
//               <div className="flex items-center gap-1.5">
//                 {PEN_COLORS.map((c) => (
//                   <button
//                     key={c.hex}
//                     type="button"
//                     onClick={() => {
//                       setIsEraser(false);
//                       setPenColor(c.hex);
//                     }}
//                     title={c.name}
//                     className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
//                       !isEraser && penColor === c.hex
//                         ? "scale-110 border-blue-600 ring-2 ring-blue-600/40"
//                         : "border-slate-500"
//                     }`}
//                     style={{ backgroundColor: c.hex }}
//                   />
//                 ))}
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant={isEraser ? "default" : "outline"}
//                   onClick={() => setIsEraser((v) => !v)}
//                   className="h-7 px-2.5 text-[11px] gap-1 ms-1"
//                 >
//                   <Eraser className="w-3 h-3" />
//                   {isAr ? "ممحاة" : "Eraser"}
//                 </Button>
//               </div>
//               <div className="flex items-center gap-1.5">
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="outline"
//                   disabled={strokeCount === 0}
//                   onClick={handleUndoStroke}
//                   className="h-7 px-2.5 text-[11px] gap-1"
//                 >
//                   <Undo2 className="w-3 h-3" />
//                   {isAr ? "تراجع" : "Undo"}
//                 </Button>
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="outline"
//                   disabled={strokeCount === 0}
//                   onClick={handleClearSketch}
//                   className="h-7 px-2.5 text-[11px] gap-1 text-rose-600 dark:text-rose-400"
//                 >
//                   <RotateCcw className="w-3 h-3" />
//                   {isAr ? "مسح الورقة" : "Clear"}
//                 </Button>
//               </div>
//             </div>
//           )}
//
//           <div dir="ltr" className="rounded-xl overflow-hidden border-2 border-slate-700/80 bg-[#0d1117]">
//             <canvas
//               ref={canvasRef}
//               width={680}
//               height={320}
//               className="w-full h-auto block touch-none cursor-crosshair"
//               onPointerDown={handleCanvasDown}
//               onPointerMove={handleCanvasMove}
//               onPointerUp={handleCanvasUp}
//               onPointerCancel={handleCanvasUp}
//             />
//           </div>
//         </div>
//       )}
//
//       {/* ==================== TAB C: LTR PSEUDOCODE EDITOR ==================== */}
//       {activeTab === "pseudo" && (
//         <div className="space-y-2">
//           {!disabled && (
//             <div className="flex flex-wrap items-center gap-1" dir="ltr">
//               <span className="text-[10px] font-bold text-muted-foreground me-1">Quick insert:</span>
//               {PSEUDO_SNIPPETS.map((sn) => (
//                 <button
//                   key={sn}
//                   type="button"
//                   onClick={() => appendPseudoSnippet(sn)}
//                   className="px-2 py-0.5 rounded-md bg-background border border-border/70 hover:border-blue-600 text-[10px] font-mono font-bold text-foreground cursor-pointer transition-colors"
//                 >
//                   + {sn}
//                 </button>
//               ))}
//             </div>
//           )}
//           <textarea
//             dir="ltr"
//             rows={5}
//             disabled={disabled}
//             value={pseudoDraft}
//             onChange={(e) => onPseudoDraftChange(e.target.value)}
//             placeholder={"1. START\n2. READ input\n3. ...\n4. PRINT output\n5. END"}
//             className="w-full rounded-xl bg-[#0d1117] text-[#e6edf3] border border-slate-700/80 px-3.5 py-2.5 text-xs font-mono leading-relaxed text-left focus:outline-none focus:border-blue-600"
//           />
//         </div>
//       )}
//     </div>
//   );
// }
//