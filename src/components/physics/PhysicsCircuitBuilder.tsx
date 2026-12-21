// import { useState, useMemo, useRef, useEffect, useCallback } from "react";
// import {
//   Cable,
//   PenTool,
//   CheckCircle2,
//   XCircle,
//   Sparkles,
//   Trash2,
//   Undo2,
//   RotateCcw,
//   Eye,
//   EyeOff,
//   Download,
//   Eraser,
//   Minus,
//   Zap,
//   Layers,
//   Plus,
//   MousePointerClick,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { toast } from "sonner";
// import { playClickSfx } from "@/hooks/use-sfx";
// import { PHYSICS_EXPERIMENTS, type PhysicsExperimentId } from "@/data/physics-lab-data";
// import {
//   CIRCUIT_PALETTE,
//   getPinOffset,
//   validateExperimentCircuit,
//   getModelCircuitPreset,
//   type CircuitCompType,
//   type PinId,
//   type PlacedComponent,
//   type WireConnection,
//   type CircuitValidationResult,
// } from "@/lib/physics-circuit-validator";
// import { PhysicsCircuitDiagram } from "./PhysicsCircuitDiagram";
//
// interface PhysicsCircuitBuilderProps {
//   isAr: boolean;
//   initialExpId?: PhysicsExperimentId;
//   /** When embedded inside the Comprehensive Exam, hides experiment selector & hides model solution until submitted */
//   embeddedExamMode?: boolean;
//   /** Whether model solution & trace guide are allowed (true in sandbox mode, or after exam submission) */
//   allowModelReveal?: boolean;
//   /** Optional incrementable token to clear the active board/canvas when resetting an exam model */
//   resetToken?: number;
//   /** Notifies parent exam grader whenever the electrical netlist validation changes */
//   onValidationChange?: (result: CircuitValidationResult) => void;
//   /** Notifies parent exam grader whenever freehand sketch strokes change */
//   onSketchStrokeCountChange?: (count: number) => void;
//   /** Notifies parent when switching between wire and draw tabs */
//   onModeTabChange?: (tab: "wire" | "draw") => void;
// }
//
// type BuilderTab = "wire" | "draw";
// type DrawTool = "pen" | "line" | "eraser";
//
// interface BoardSnapshot {
//   components: PlacedComponent[];
//   wires: WireConnection[];
// }
//
// interface DrawStroke {
//   tool: DrawTool;
//   color: string;
//   width: number;
//   points: Array<{ x: number; y: number }>;
// }
//
// const SVG_W = 620;
// const SVG_H = 390;
// const CANVAS_W = 920;
// const CANVAS_H = 500;
//
// const RECOMMENDED_COMPONENTS: Record<PhysicsExperimentId, CircuitCompType[]> = {
//   "voltmeter-rv": ["dc_source", "resistance_box", "voltmeter", "plug_key", "rv_dotted"],
//   "meter-bridge": ["dc_source", "resistor", "resistance_box", "meter_wire", "galvanometer"],
//   "galvanometer-sensitivity": ["dc_source", "rheostat", "galvanometer", "big_resistor", "voltmeter"],
//   "ohms-law": ["dc_source", "ammeter", "rheostat", "resistor", "voltmeter", "plug_key"],
// };
//
// const PEN_COLORS = [
//   { hex: "#34d399", label: "Emerald" },
//   { hex: "#38bdf8", label: "Sky" },
//   { hex: "#fbbf24", label: "Amber" },
//   { hex: "#f472b6", label: "Pink" },
//   { hex: "#c084fc", label: "Purple" },
//   { hex: "#ffffff", label: "White" },
// ];
//
// const PEN_SIZES = [
//   { width: 2.5, labelAr: "رفيع", labelEn: "Thin" },
//   { width: 4.5, labelAr: "متوسط", labelEn: "Med" },
//   { width: 7.5, labelAr: "عريض", labelEn: "Bold" },
// ];
//
// function snap(val: number, step = 10) {
//   return Math.round(val / step) * step;
// }
//
// function clampComponentPos(type: CircuitCompType, x: number, y: number) {
//   const padX = type === "meter_wire" ? 110 : type === "rheostat" ? 72 : 62;
//   return {
//     x: Math.max(padX, Math.min(SVG_W - padX, snap(x, 10))),
//     y: Math.max(46, Math.min(SVG_H - 42, snap(y, 10))),
//   };
// }
//
// function getPinWorldPos(comp: PlacedComponent, pin: PinId) {
//   const { dx, dy } = getPinOffset(comp.type, pin);
//   return { x: comp.x + dx, y: comp.y + dy };
// }
//
// function computeWirePath(x1: number, y1: number, x2: number, y2: number): string {
//   const dx = x2 - x1;
//   const dy = y2 - y1;
//   const dist = Math.hypot(dx, dy);
//   if (dist < 1) return `M ${x1} ${y1} L ${x2} ${y2}`;
//   // Gentle curved routing so overlapping wires stay visually readable
//   const mx = (x1 + x2) / 2;
//   const my = (y1 + y2) / 2;
//   const bend = Math.min(26, dist * 0.14);
//   if (Math.abs(dy) < 12) {
//     return `M ${x1} ${y1} Q ${mx} ${my - bend * 0.45} ${x2} ${y2}`;
//   }
//   if (Math.abs(dx) < 12) {
//     return `M ${x1} ${y1} Q ${mx + bend * 0.45} ${my} ${x2} ${y2}`;
//   }
//   return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
// }
//
// function renderComponentSymbol(comp: PlacedComponent, isSelected: boolean, isEnergized: boolean) {
//   const strokeAccent = isEnergized ? "#34d399" : undefined;
//
//   switch (comp.type) {
//     case "dc_source":
//       return (
//         <g>
//           <line x1={-44} y1={0} x2={-9} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <line x1={-9} y1={-19} x2={-9} y2={19} stroke="#fbbf24" strokeWidth={3.2} />
//           <line x1={7} y1={-11} x2={7} y2={11} stroke="#fbbf24" strokeWidth={5.2} />
//           <line x1={7} y1={0} x2={44} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <text x={-19} y={-13} fill="#fbbf24" fontSize={11} fontWeight="bold" fontFamily="monospace">
//             +
//           </text>
//           <text x={14} y={-13} fill="#fbbf24" fontSize={11} fontWeight="bold" fontFamily="monospace">
//             −
//           </text>
//           <text x={0} y={31} textAnchor="middle" fill="#fde68a" fontSize={11} fontWeight="bold" fontFamily="monospace">
//             E (DC)
//           </text>
//         </g>
//       );
//
//     case "voltmeter":
//       return (
//         <g>
//           <line x1={-44} y1={0} x2={-22} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <line x1={22} y1={0} x2={44} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <circle
//             cx={0}
//             cy={0}
//             r={22}
//             fill="#0f172a"
//             stroke={isSelected ? "#38bdf8" : "#10b981"}
//             strokeWidth={2.8}
//           />
//           <text x={0} y={5} textAnchor="middle" fill="#34d399" fontSize={16} fontWeight="bold" fontFamily="monospace">
//             V
//           </text>
//           <text x={0} y={34} textAnchor="middle" fill="#6ee7b7" fontSize={10} fontWeight="bold" fontFamily="monospace">
//             Voltmeter
//           </text>
//         </g>
//       );
//
//     case "ammeter":
//       return (
//         <g>
//           <line x1={-44} y1={0} x2={-22} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <line x1={22} y1={0} x2={44} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <circle
//             cx={0}
//             cy={0}
//             r={22}
//             fill="#0f172a"
//             stroke={isSelected ? "#38bdf8" : "#f59e0b"}
//             strokeWidth={2.8}
//           />
//           <text x={0} y={5} textAnchor="middle" fill="#fbbf24" fontSize={16} fontWeight="bold" fontFamily="monospace">
//             A
//           </text>
//           <text x={0} y={34} textAnchor="middle" fill="#fde68a" fontSize={10} fontWeight="bold" fontFamily="monospace">
//             Ammeter
//           </text>
//         </g>
//       );
//
//     case "galvanometer":
//       return (
//         <g>
//           <line x1={-44} y1={0} x2={-22} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <line x1={22} y1={0} x2={44} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <circle
//             cx={0}
//             cy={0}
//             r={22}
//             fill="#0f172a"
//             stroke={isSelected ? "#38bdf8" : "#a855f7"}
//             strokeWidth={2.8}
//           />
//           <text x={0} y={5} textAnchor="middle" fill="#d8b4fe" fontSize={16} fontWeight="bold" fontFamily="monospace">
//             G
//           </text>
//           <line x1={0} y1={-16} x2={0} y2={-11} stroke="#c084fc" strokeWidth={1.6} />
//           <text x={0} y={34} textAnchor="middle" fill="#d8b4fe" fontSize={10} fontWeight="bold" fontFamily="monospace">
//             Galv. (G)
//           </text>
//         </g>
//       );
//
//     case "resistance_box":
//       return (
//         <g>
//           <line x1={-44} y1={0} x2={-28} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <polyline
//             points="-28,0 -22,-11 -13,11 -4,-11 5,11 14,-11 23,11 28,0"
//             fill="none"
//             stroke="#38bdf8"
//             strokeWidth={2.6}
//           />
//           <line x1={-18} y1={16} x2={20} y2={-16} stroke="#38bdf8" strokeWidth={1.8} />
//           <polygon points="23,-19 14,-15 19,-9" fill="#38bdf8" />
//           <line x1={28} y1={0} x2={44} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <text x={0} y={29} textAnchor="middle" fill="#7dd3fc" fontSize={10.5} fontWeight="bold" fontFamily="monospace">
//             R/S (Box)
//           </text>
//         </g>
//       );
//
//     case "resistor":
//       return (
//         <g>
//           <line x1={-44} y1={0} x2={-28} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <polyline
//             points="-28,0 -22,-11 -13,11 -4,-11 5,11 14,-11 23,11 28,0"
//             fill="none"
//             stroke="#f472b6"
//             strokeWidth={2.6}
//           />
//           <line x1={28} y1={0} x2={44} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <text x={0} y={28} textAnchor="middle" fill="#f9a8d4" fontSize={10.5} fontWeight="bold" fontFamily="monospace">
//             R / X
//           </text>
//         </g>
//       );
//
//     case "big_resistor":
//       return (
//         <g>
//           <line x1={-44} y1={0} x2={-30} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <rect
//             x={-30}
//             y={-13}
//             width={60}
//             height={26}
//             rx={5}
//             fill="#1e1b2e"
//             stroke="#ec4899"
//             strokeWidth={2.4}
//           />
//           <polyline
//             points="-24,0 -18,-7 -10,7 -2,-7 6,7 14,-7 22,7 25,0"
//             fill="none"
//             stroke="#f472b6"
//             strokeWidth={2}
//           />
//           <line x1={30} y1={0} x2={44} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <text x={0} y={29} textAnchor="middle" fill="#f472b6" fontSize={10.5} fontWeight="bold" fontFamily="monospace">
//             Big R
//           </text>
//         </g>
//       );
//
//     case "rheostat":
//       return (
//         <g>
//           <line x1={-54} y1={0} x2={-36} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <polyline
//             points="-36,0 -30,-11 -20,11 -10,-11 0,11 10,-11 20,11 30,-11 36,0"
//             fill="none"
//             stroke="#06b6d4"
//             strokeWidth={2.6}
//           />
//           <line x1={36} y1={0} x2={54} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           {/* Sliding Wiper arrow pointing up to coil from pin W (0, 24) */}
//           <line x1={0} y1={24} x2={0} y2={11} stroke="#22d3ee" strokeWidth={2.4} />
//           <polygon points="0,7 -5,15 5,15" fill="#22d3ee" />
//           <text x={0} y={-17} textAnchor="middle" fill="#67e8f9" fontSize={10.5} fontWeight="bold" fontFamily="monospace">
//             Rheostat (W ↓)
//           </text>
//         </g>
//       );
//
//     case "meter_wire":
//       return (
//         <g>
//           {/* Wooden Meter Scale Backing */}
//           <rect
//             x={-95}
//             y={-7}
//             width={190}
//             height={14}
//             rx={3}
//             fill="#1e293b"
//             stroke="#64748b"
//             strokeWidth={1.6}
//           />
//           {/* Resistance Wire AC */}
//           <line x1={-95} y1={0} x2={95} y2={0} stroke="#e2e8f0" strokeWidth={3} />
//           {/* Ruler Ticks */}
//           {[-75, -50, -25, 0, 25, 50, 75].map((tx) => (
//             <line key={tx} x1={tx} y1={4} x2={tx} y2={10} stroke="#94a3b8" strokeWidth={1.2} />
//           ))}
//           {/* Jockey D tap coming from top pin W (0, -22) */}
//           <line x1={0} y1={-22} x2={0} y2={-6} stroke="#a855f7" strokeWidth={2.4} />
//           <polygon points="0,-1 -5,-10 5,-10" fill="#a855f7" />
//           <text x={-88} y={22} fill="#cbd5e1" fontSize={10} fontWeight="bold" fontFamily="monospace">
//             A (0cm)
//           </text>
//           <text x={0} y={22} textAnchor="middle" fill="#94a3b8" fontSize={10} fontWeight="bold" fontFamily="monospace">
//             100 cm Wire
//           </text>
//           <text x={55} y={22} fill="#cbd5e1" fontSize={10} fontWeight="bold" fontFamily="monospace">
//             C (100)
//           </text>
//           <text x={11} y={-18} fill="#d8b4fe" fontSize={10} fontWeight="bold" fontFamily="monospace">
//             D (Jockey)
//           </text>
//         </g>
//       );
//
//     case "plug_key":
//       return (
//         <g>
//           <line x1={-44} y1={0} x2={-16} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <circle cx={-16} cy={0} r={4} fill="#cbd5e1" />
//           <circle cx={16} cy={0} r={4} fill="#cbd5e1" />
//           <line x1={-14} y1={0} x2={14} y2={0} stroke="#10b981" strokeWidth={3} />
//           <line x1={16} y1={0} x2={44} y2={0} stroke={strokeAccent || "#94a3b8"} strokeWidth={2.5} />
//           <text x={0} y={24} textAnchor="middle" fill="#94a3b8" fontSize={10.5} fontWeight="bold" fontFamily="monospace">
//             Key K (ON)
//           </text>
//         </g>
//       );
//
//     case "rv_dotted":
//       return (
//         <g>
//           <line
//             x1={-44}
//             y1={0}
//             x2={-26}
//             y2={0}
//             stroke="#c084fc"
//             strokeWidth={2}
//             strokeDasharray="4,3"
//           />
//           <polyline
//             points="-26,0 -20,-9 -12,9 -4,-9 4,9 12,-9 20,9 26,0"
//             fill="none"
//             stroke="#c084fc"
//             strokeWidth={2.2}
//             strokeDasharray="4,2"
//           />
//           <line
//             x1={26}
//             y1={0}
//             x2={44}
//             y2={0}
//             stroke="#c084fc"
//             strokeWidth={2}
//             strokeDasharray="4,3"
//           />
//           <text x={0} y={25} textAnchor="middle" fill="#d8b4fe" fontSize={10.5} fontWeight="bold" fontFamily="monospace">
//             Rv (dotted)
//           </text>
//         </g>
//       );
//   }
// }
//
// export function PhysicsCircuitBuilder({
//   isAr,
//   initialExpId = "voltmeter-rv",
//   embeddedExamMode = false,
//   allowModelReveal = true,
//   resetToken = 0,
//   onValidationChange,
//   onSketchStrokeCountChange,
//   onModeTabChange,
// }: PhysicsCircuitBuilderProps) {
//   const [expId, setExpId] = useState<PhysicsExperimentId>(initialExpId);
//   const [activeTab, setActiveTab] = useState<BuilderTab>("wire");
//
//   // Keep per-experiment boards in memory so switching experiments preserves progress
//   const [boards, setBoards] = useState<Record<PhysicsExperimentId, BoardSnapshot>>({
//     "voltmeter-rv": { components: [], wires: [] },
//     "meter-bridge": { components: [], wires: [] },
//     "galvanometer-sensitivity": { components: [], wires: [] },
//     "ohms-law": { components: [], wires: [] },
//   });
//   const [history, setHistory] = useState<Record<PhysicsExperimentId, BoardSnapshot[]>>({
//     "voltmeter-rv": [],
//     "meter-bridge": [],
//     "galvanometer-sensitivity": [],
//     "ohms-law": [],
//   });
//
//   // Wire Workbench interaction state
//   const [selectedCompId, setSelectedCompId] = useState<string | null>(null);
//   const [pendingPin, setPendingPin] = useState<{ compId: string; pin: PinId } | null>(null);
//   const [cursorSvgPos, setCursorSvgPos] = useState<{ x: number; y: number } | null>(null);
//   const [hoveredWireId, setHoveredWireId] = useState<string | null>(null);
//   const [draggingState, setDraggingState] = useState<{
//     compId: string;
//     offsetX: number;
//     offsetY: number;
//     hasMoved: boolean;
//   } | null>(null);
//   const svgRef = useRef<SVGSVGElement | null>(null);
//
//   // Freehand Sketch Pad state
//   const canvasRef = useRef<HTMLCanvasElement | null>(null);
//   const [drawTool, setDrawTool] = useState<DrawTool>("pen");
//   const [penColor, setPenColor] = useState<string>("#34d399");
//   const [penWidth, setPenWidth] = useState<number>(4.5);
//   const [showGhostGuide, setShowGhostGuide] = useState<boolean>(!embeddedExamMode);
//   const [strokesByExp, setStrokesByExp] = useState<Record<PhysicsExperimentId, DrawStroke[]>>({
//     "voltmeter-rv": [],
//     "meter-bridge": [],
//     "galvanometer-sensitivity": [],
//     "ohms-law": [],
//   });
//   const activeStrokeRef = useRef<DrawStroke | null>(null);
//
//   useEffect(() => {
//     setExpId(initialExpId);
//     setPendingPin(null);
//     setSelectedCompId(null);
//   }, [initialExpId]);
//
//   useEffect(() => {
//     if (embeddedExamMode && !allowModelReveal) {
//       setShowGhostGuide(false);
//     }
//   }, [embeddedExamMode, allowModelReveal]);
//
//   useEffect(() => {
//     if (resetToken <= 0) return;
//     setBoards((all) => ({ ...all, [expId]: { components: [], wires: [] } }));
//     setHistory((h) => ({ ...h, [expId]: [] }));
//     setStrokesByExp((all) => ({ ...all, [expId]: [] }));
//     setPendingPin(null);
//     setSelectedCompId(null);
//   }, [resetToken, expId]);
//
//   const currentBoard = boards[expId];
//   const currentHistory = history[expId];
//   const currentExp = PHYSICS_EXPERIMENTS.find((e) => e.id === expId) || PHYSICS_EXPERIMENTS[0];
//   const recommendedSet = useMemo(() => new Set(RECOMMENDED_COMPONENTS[expId]), [expId]);
//
//   const validation = useMemo(
//     () => validateExperimentCircuit(expId, currentBoard.components, currentBoard.wires),
//     [expId, currentBoard.components, currentBoard.wires]
//   );
//
//   useEffect(() => {
//     onValidationChange?.(validation);
//   }, [validation, onValidationChange]);
//
//   useEffect(() => {
//     onSketchStrokeCountChange?.(strokesByExp[expId].length);
//   }, [strokesByExp, expId, onSketchStrokeCountChange]);
//
//   useEffect(() => {
//     onModeTabChange?.(activeTab);
//   }, [activeTab, onModeTabChange]);
//
//   const commitBoardUpdate = useCallback(
//     (updater: (prev: BoardSnapshot) => BoardSnapshot, recordHistory = true) => {
//       setBoards((all) => {
//         const prev = all[expId];
//         const next = updater(prev);
//         if (recordHistory) {
//           setHistory((h) => ({
//             ...h,
//             [expId]: [...h[expId].slice(-24), prev],
//           }));
//         }
//         return { ...all, [expId]: next };
//       });
//     },
//     [expId]
//   );
//
//   // Convert client pointer coordinates cleanly into SVG (0..620 x 0..390) coordinates
//   const clientToSvg = useCallback((clientX: number, clientY: number) => {
//     const svg = svgRef.current;
//     if (!svg) return { x: SVG_W / 2, y: SVG_H / 2 };
//     const ctm = svg.getScreenCTM();
//     if (ctm) {
//       const pt = svg.createSVGPoint();
//       pt.x = clientX;
//       pt.y = clientY;
//       const svgPt = pt.matrixTransform(ctm.inverse());
//       return { x: svgPt.x, y: svgPt.y };
//     }
//     const rect = svg.getBoundingClientRect();
//     return {
//       x: ((clientX - rect.left) / Math.max(rect.width, 1)) * SVG_W,
//       y: ((clientY - rect.top) / Math.max(rect.height, 1)) * SVG_H,
//     };
//   }, []);
//
//   // Delete selected component via Delete/Backspace key or Escape to cancel pending wire
//   useEffect(() => {
//     const onKeyDown = (e: KeyboardEvent) => {
//       if (activeTab !== "wire") return;
//       const tag = (e.target as HTMLElement | null)?.tagName;
//       if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
//       if (e.key === "Escape") {
//         setPendingPin(null);
//         setSelectedCompId(null);
//       } else if ((e.key === "Delete" || e.key === "Backspace") && selectedCompId) {
//         e.preventDefault();
//         playClickSfx();
//         const targetId = selectedCompId;
//         commitBoardUpdate((prev) => ({
//           components: prev.components.filter((c) => c.id !== targetId),
//           wires: prev.wires.filter((w) => w.fromCompId !== targetId && w.toCompId !== targetId),
//         }));
//         setSelectedCompId(null);
//         setPendingPin((p) => (p?.compId === targetId ? null : p));
//       }
//     };
//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//   }, [activeTab, selectedCompId, commitBoardUpdate]);
//
//   const handleAddComponent = (type: CircuitCompType) => {
//     playClickSfx();
//     const existingCount = currentBoard.components.length;
//     // Place on open staggered slots inside workbench
//     const slots = [
//       { x: 160, y: 80 },
//       { x: 320, y: 80 },
//       { x: 470, y: 80 },
//       { x: 160, y: 190 },
//       { x: 320, y: 190 },
//       { x: 470, y: 190 },
//       { x: 180, y: 300 },
//       { x: 340, y: 300 },
//       { x: 470, y: 300 },
//     ];
//     let target = slots[existingCount % slots.length];
//     if (type === "meter_wire") {
//       target = { x: 310, y: 240 };
//     } else {
//       for (const s of slots) {
//         const occupied = currentBoard.components.some(
//           (c) => Math.hypot(c.x - s.x, c.y - s.y) < 55
//         );
//         if (!occupied) {
//           target = s;
//           break;
//         }
//       }
//     }
//     const clamped = clampComponentPos(type, target.x, target.y);
//     const newId = `cmp_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
//     commitBoardUpdate((prev) => ({
//       ...prev,
//       components: [...prev.components, { id: newId, type, x: clamped.x, y: clamped.y }],
//     }));
//     setSelectedCompId(newId);
//     setPendingPin(null);
//   };
//
//   const handlePinClick = (compId: string, pin: PinId, e: React.MouseEvent) => {
//     e.stopPropagation();
//     playClickSfx();
//     if (!pendingPin) {
//       setPendingPin({ compId, pin });
//       const comp = currentBoard.components.find((c) => c.id === compId);
//       if (comp) {
//         setCursorSvgPos(getPinWorldPos(comp, pin));
//       }
//       return;
//     }
//
//     // Clicked same pin again → cancel wiring
//     if (pendingPin.compId === compId && pendingPin.pin === pin) {
//       setPendingPin(null);
//       return;
//     }
//
//     // Prevent shorting a component onto itself accidentally unless user truly wants? Block self-comp wire to save mistakes!
//     if (pendingPin.compId === compId) {
//       toast.error(
//         isAr
//           ? "لا توصّل طرفَي نفس المكوّن ببعض (قصر دائرة)! اختر طرفاً على مكوّن آخر."
//           : "Cannot wire a component directly to itself! Pick a pin on another component."
//       );
//       setPendingPin(null);
//       return;
//     }
//
//     // Check duplicate wire
//     const exists = currentBoard.wires.some(
//       (w) =>
//         (w.fromCompId === pendingPin.compId &&
//           w.fromPin === pendingPin.pin &&
//           w.toCompId === compId &&
//           w.toPin === pin) ||
//         (w.fromCompId === compId &&
//           w.fromPin === pin &&
//           w.toCompId === pendingPin.compId &&
//           w.toPin === pendingPin.pin)
//     );
//     if (exists) {
//       toast.info(isAr ? "السلك ده متوصّل بالفعل بين الطرفين!" : "Wire already exists between these pins!");
//       setPendingPin(null);
//       return;
//     }
//
//     const newWire: WireConnection = {
//       id: `w_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
//       fromCompId: pendingPin.compId,
//       fromPin: pendingPin.pin,
//       toCompId: compId,
//       toPin: pin,
//     };
//     commitBoardUpdate((prev) => ({
//       ...prev,
//       wires: [...prev.wires, newWire],
//     }));
//     setPendingPin(null);
//   };
//
//   const handleRemoveWire = (wireId: string, e: React.MouseEvent) => {
//     e.stopPropagation();
//     playClickSfx();
//     commitBoardUpdate((prev) => ({
//       ...prev,
//       wires: prev.wires.filter((w) => w.id !== wireId),
//     }));
//     setHoveredWireId(null);
//   };
//
//   const handleDeleteSelected = () => {
//     if (!selectedCompId) return;
//     playClickSfx();
//     const targetId = selectedCompId;
//     commitBoardUpdate((prev) => ({
//       components: prev.components.filter((c) => c.id !== targetId),
//       wires: prev.wires.filter((w) => w.fromCompId !== targetId && w.toCompId !== targetId),
//     }));
//     setSelectedCompId(null);
//     setPendingPin((p) => (p?.compId === targetId ? null : p));
//   };
//
//   const handleUndoWireBoard = () => {
//     if (!currentHistory.length) return;
//     playClickSfx();
//     const prevSnapshot = currentHistory[currentHistory.length - 1];
//     setHistory((h) => ({ ...h, [expId]: h[expId].slice(0, -1) }));
//     setBoards((all) => ({ ...all, [expId]: prevSnapshot }));
//     setPendingPin(null);
//     setSelectedCompId(null);
//   };
//
//   const handleSpawnRequiredComponentsOnly = () => {
//     playClickSfx();
//     const preset = getModelCircuitPreset(expId);
//     commitBoardUpdate(() => ({
//       components: preset.components.map((c) => ({ ...c })),
//       wires: [],
//     }));
//     setPendingPin(null);
//     setSelectedCompId(null);
//     toast.info(
//       isAr
//         ? "تم وضع مكوّنات التجربة على اللوحة — اضغط على الأطراف (●) ووصّل الأسلاك بنفسك!"
//         : "Experiment components placed! Tap terminal pins (●) to wire them yourself!"
//     );
//   };
//
//   const handleLoadModelSolution = () => {
//     playClickSfx();
//     const preset = getModelCircuitPreset(expId);
//     commitBoardUpdate(() => ({
//       components: preset.components.map((c) => ({ ...c })),
//       wires: preset.wires.map((w) => ({ ...w })),
//     }));
//     setPendingPin(null);
//     setSelectedCompId(null);
//     toast.success(
//       isAr
//         ? "تم تحميل التوصيلة النموذجية (10/10)! راجع مسار الأسلاك ثم امسح اللوحة وجرّبها بنفسك."
//         : "Model solution (10/10) loaded! Study the wiring, then clear and build it from scratch."
//     );
//   };
//
//   const handleClearWireBoard = () => {
//     playClickSfx();
//     commitBoardUpdate(() => ({ components: [], wires: [] }));
//     setPendingPin(null);
//     setSelectedCompId(null);
//   };
//
//   const handleValidateClick = () => {
//     playClickSfx();
//     if (validation.valid) {
//       toast.success(isAr ? validation.hintAr : validation.hintEn);
//     } else {
//       toast.warning(isAr ? validation.hintAr : validation.hintEn);
//     }
//   };
//
//   const handleComponentPointerDown = (comp: PlacedComponent, e: React.PointerEvent<SVGGElement>) => {
//     e.stopPropagation();
//     const pt = clientToSvg(e.clientX, e.clientY);
//     setSelectedCompId(comp.id);
//     // Snapshot once before drag begins so undo reverts the drag cleanly
//     setHistory((h) => ({
//       ...h,
//       [expId]: [...h[expId].slice(-24), currentBoard],
//     }));
//     setDraggingState({
//       compId: comp.id,
//       offsetX: comp.x - pt.x,
//       offsetY: comp.y - pt.y,
//       hasMoved: false,
//     });
//     try {
//       (e.currentTarget as Element).setPointerCapture(e.pointerId);
//     } catch {}
//   };
//
//   const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
//     const pt = clientToSvg(e.clientX, e.clientY);
//     if (pendingPin) {
//       setCursorSvgPos(pt);
//     }
//     if (draggingState) {
//       const targetComp = currentBoard.components.find((c) => c.id === draggingState.compId);
//       if (!targetComp) return;
//       const clamped = clampComponentPos(
//         targetComp.type,
//         pt.x + draggingState.offsetX,
//         pt.y + draggingState.offsetY
//       );
//       if (clamped.x !== targetComp.x || clamped.y !== targetComp.y) {
//         if (!draggingState.hasMoved) {
//           setDraggingState((d) => (d ? { ...d, hasMoved: true } : null));
//         }
//         setBoards((all) => ({
//           ...all,
//           [expId]: {
//             ...all[expId],
//             components: all[expId].components.map((c) =>
//               c.id === draggingState.compId ? { ...c, x: clamped.x, y: clamped.y } : c
//             ),
//           },
//         }));
//       }
//     }
//   };
//
//   const handleSvgPointerUp = () => {
//     if (draggingState) {
//       // If user only clicked without dragging, pop the redundant history snapshot
//       if (!draggingState.hasMoved) {
//         setHistory((h) => ({ ...h, [expId]: h[expId].slice(0, -1) }));
//       }
//       setDraggingState(null);
//     }
//   };
//
//   // ==================== FREEHAND SKETCH PAD CANVAS RENDERING ====================
//   const redrawCanvas = useCallback(
//     (strokes: DrawStroke[], liveStroke: DrawStroke | null = null) => {
//       const canvas = canvasRef.current;
//       if (!canvas) return;
//       const ctx = canvas.getContext("2d");
//       if (!ctx) return;
//
//       ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
//       const list = liveStroke ? [...strokes, liveStroke] : strokes;
//
//       for (const stroke of list) {
//         if (stroke.points.length === 0) continue;
//         ctx.save();
//         ctx.lineCap = "round";
//         ctx.lineJoin = "round";
//         ctx.lineWidth = stroke.tool === "eraser" ? stroke.width * 3.5 : stroke.width;
//         if (stroke.tool === "eraser") {
//           ctx.globalCompositeOperation = "destination-out";
//           ctx.strokeStyle = "rgba(0,0,0,1)";
//         } else {
//           ctx.globalCompositeOperation = "source-over";
//           ctx.strokeStyle = stroke.color;
//         }
//
//         ctx.beginPath();
//         if (stroke.tool === "line" && stroke.points.length >= 2) {
//           const first = stroke.points[0];
//           const last = stroke.points[stroke.points.length - 1];
//           ctx.moveTo(first.x, first.y);
//           ctx.lineTo(last.x, last.y);
//         } else if (stroke.points.length === 1) {
//           const p = stroke.points[0];
//           ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
//           ctx.fillStyle = stroke.tool === "eraser" ? "rgba(0,0,0,1)" : stroke.color;
//           ctx.fill();
//           ctx.restore();
//           continue;
//         } else {
//           ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
//           for (let i = 1; i < stroke.points.length; i++) {
//             ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
//           }
//         }
//         ctx.stroke();
//         ctx.restore();
//       }
//     },
//     []
//   );
//
//   useEffect(() => {
//     if (activeTab === "draw") {
//       redrawCanvas(strokesByExp[expId]);
//     }
//   }, [activeTab, expId, strokesByExp, redrawCanvas]);
//
//   const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
//     const canvas = canvasRef.current!;
//     const rect = canvas.getBoundingClientRect();
//     return {
//       x: ((e.clientX - rect.left) / Math.max(rect.width, 1)) * CANVAS_W,
//       y: ((e.clientY - rect.top) / Math.max(rect.height, 1)) * CANVAS_H,
//     };
//   };
//
//   const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
//     e.preventDefault();
//     try {
//       e.currentTarget.setPointerCapture(e.pointerId);
//     } catch {}
//     const pt = getCanvasPoint(e);
//     activeStrokeRef.current = {
//       tool: drawTool,
//       color: penColor,
//       width: penWidth,
//       points: [pt],
//     };
//     redrawCanvas(strokesByExp[expId], activeStrokeRef.current);
//   };
//
//   const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
//     const live = activeStrokeRef.current;
//     if (!live) return;
//     e.preventDefault();
//     const pt = getCanvasPoint(e);
//     if (live.tool === "line") {
//       live.points = [live.points[0], pt];
//     } else {
//       live.points.push(pt);
//     }
//     redrawCanvas(strokesByExp[expId], live);
//   };
//
//   const handleCanvasPointerUp = () => {
//     const live = activeStrokeRef.current;
//     if (!live) return;
//     activeStrokeRef.current = null;
//     setStrokesByExp((all) => ({
//       ...all,
//       [expId]: [...all[expId], live],
//     }));
//   };
//
//   const handleUndoStroke = () => {
//     playClickSfx();
//     setStrokesByExp((all) => ({
//       ...all,
//       [expId]: all[expId].slice(0, -1),
//     }));
//   };
//
//   const handleClearCanvas = () => {
//     playClickSfx();
//     setStrokesByExp((all) => ({
//       ...all,
//       [expId]: [],
//     }));
//   };
//
//   const handleDownloadSketchPng = () => {
//     const srcCanvas = canvasRef.current;
//     if (!srcCanvas) return;
//     playClickSfx();
//     const out = document.createElement("canvas");
//     out.width = CANVAS_W;
//     out.height = CANVAS_H;
//     const octx = out.getContext("2d");
//     if (!octx) return;
//
//     // Dark lab grid background
//     octx.fillStyle = "#0d1117";
//     octx.fillRect(0, 0, CANVAS_W, CANVAS_H);
//     octx.fillStyle = "rgba(148, 163, 184, 0.16)";
//     for (let x = 20; x < CANVAS_W; x += 24) {
//       for (let y = 20; y < CANVAS_H; y += 24) {
//         octx.fillRect(x, y, 2, 2);
//       }
//     }
//     // Header label on exported PNG
//     octx.fillStyle = "#34d399";
//     octx.font = "bold 16px monospace";
//     octx.fillText(`BS 121 Circuit Sketch — Exp (${currentExp.number}): ${currentExp.shortTitleEn}`, 18, 28);
//     // Composite user strokes
//     octx.drawImage(srcCanvas, 0, 0);
//
//     const link = document.createElement("a");
//     link.download = `cic-physics-circuit-${expId}.png`;
//     link.href = out.toDataURL("image/png");
//     link.click();
//     toast.success(isAr ? "تم حفظ رسمتك كصورة PNG بنجاح! 📥" : "Circuit sketch exported as PNG!");
//   };
//
//   const pendingPinWorld = useMemo(() => {
//     if (!pendingPin) return null;
//     const c = currentBoard.components.find((comp) => comp.id === pendingPin.compId);
//     if (!c) return null;
//     return getPinWorldPos(c, pendingPin.pin);
//   }, [pendingPin, currentBoard.components]);
//
//   return (
//     <div className="space-y-4">
//       {/* Header & Experiment Selector (hidden or compact in embedded Exam Mode) */}
//       {!embeddedExamMode ? (
//         <div className="glass-card rounded-2xl p-4 sm:p-5 border border-blue-600/35 bg-gradient-to-l from-[#2563eb]/[0.08] via-background to-cyan-500/[0.04] space-y-4">
//           <div className="flex flex-wrap items-center justify-between gap-3">
//             <div>
//               <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 text-[11px] font-bold mb-1">
//                 <Sparkles className="w-3.5 h-3.5" />
//                 {isAr ? "ورشة تركيب ورسم الدوائر بنفسك" : "Hands-On Circuit Builder & Exam Sketch Pad"}
//               </div>
//               <h2 className="text-lg sm:text-xl font-display font-extrabold text-foreground">
//                 {isAr
//                   ? "ركّب المكوّنات ووصّل الأسلاك — أو ارسم الدائرة بإيدك!"
//                   : "Place Components, Wire Them Up — or Freehand Sketch Your Circuit!"}
//               </h2>
//               <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
//                 {isAr
//                   ? "اختر التجربة، حط المكوّنات وحرّكها على اللوحة ووصّل الأسلاك والنظام هيفحص توصيلتك فوراً (توالي / توازي / مجزئ جهد / قنطرة مترية)، أو بدّل للرسم الحر بالقلم زي ورقة الامتحان."
//                   : "Pick an experiment, place & drag components, wire terminal pins with real electrical topology verification, or switch to the Freehand Sketch Pad to practice drawing Figure (1)."}
//               </p>
//             </div>
//
//             {/* Sub-mode Switcher: Drag & Wire vs Freehand Sketch */}
//             <div className="inline-flex rounded-xl bg-secondary/80 p-1 border border-border/60 gap-1">
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setActiveTab("wire");
//                 }}
//                 className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//                   activeTab === "wire"
//                     ? "bg-blue-600 text-white shadow-sm"
//                     : "text-muted-foreground hover:text-foreground"
//                 }`}
//               >
//                 <Cable className="w-4 h-4" />
//                 {isAr ? "تركيب وتوصيل بالأسلاك" : "Drag & Wire Circuit"}
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setActiveTab("draw");
//                 }}
//                 className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//                   activeTab === "draw"
//                     ? "bg-blue-600 text-white shadow-sm"
//                     : "text-muted-foreground hover:text-foreground"
//                 }`}
//               >
//                 <PenTool className="w-4 h-4" />
//                 {isAr ? "رسم حر بالقلم (ورقة الامتحان)" : "Freehand Exam Sketch"}
//               </button>
//             </div>
//           </div>
//
//           {/* 4 Experiment Selector Pills */}
//           <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
//             {PHYSICS_EXPERIMENTS.map((exp) => {
//               const active = exp.id === expId;
//               return (
//                 <button
//                   key={exp.id}
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setExpId(exp.id);
//                     setPendingPin(null);
//                     setSelectedCompId(null);
//                   }}
//                   className={`px-3 py-2.5 rounded-xl border text-start transition-all cursor-pointer ${
//                     active
//                       ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-900/15"
//                       : "bg-secondary/40 hover:bg-secondary border-border/60 text-foreground"
//                   }`}
//                 >
//                   <div className="text-xs font-bold leading-snug">
//                     {exp.number}. {isAr ? exp.shortTitleAr : exp.shortTitleEn}
//                   </div>
//                   <div
//                     dir="ltr"
//                     className={`text-[10px] font-mono truncate mt-0.5 ${
//                       active ? "text-blue-100" : "text-muted-foreground"
//                     }`}
//                   >
//                     {exp.shortTitleEn}
//                   </div>
//                 </button>
//               );
//             })}
//           </div>
//         </div>
//       ) : (
//         <div className="flex flex-wrap items-center justify-between gap-2">
//           <div className="inline-flex rounded-xl bg-secondary/80 p-1 border border-border/60 gap-1">
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setActiveTab("wire");
//               }}
//               className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//                 activeTab === "wire"
//                   ? "bg-blue-600 text-white shadow-sm"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               <Cable className="w-3.5 h-3.5" />
//               {isAr ? "تركيب وتوصيل بالأسلاك (تصحيح تلقائي 4/4)" : "Wire Circuit (Auto-Graded 4/4)"}
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setActiveTab("draw");
//               }}
//               className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
//                 activeTab === "draw"
//                   ? "bg-blue-600 text-white shadow-sm"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               <PenTool className="w-3.5 h-3.5" />
//               {isAr ? "رسم حر بالقلم (ورقة الامتحان)" : "Freehand Sketch"}
//             </button>
//           </div>
//         </div>
//       )}
//
//       {/* ==================== TAB A: INTERACTIVE DRAG & WIRE WORKBENCH ==================== */}
//       {activeTab === "wire" && (
//         <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
//           {/* Left/Right Side: Component Palette */}
//           <div className="xl:col-span-3 glass-card rounded-2xl p-4 border border-border/60 space-y-3">
//             <div className="flex items-center justify-between">
//               <h3 className="text-xs sm:text-sm font-bold flex items-center gap-1.5 text-foreground">
//                 <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//                 {isAr ? "صندوق المكوّنات (اضغط للإضافة)" : "Component Kit (Click to Add)"}
//               </h3>
//               <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
//                 {currentBoard.components.length} {isAr ? "على اللوحة" : "placed"}
//               </span>
//             </div>
//
//             <div className="grid grid-cols-2 xl:grid-cols-1 gap-1.5">
//               {CIRCUIT_PALETTE.map((item) => {
//                 const count = currentBoard.components.filter((c) => c.type === item.type).length;
//                 const isRecommended = recommendedSet.has(item.type);
//                 return (
//                   <button
//                     key={item.type}
//                     type="button"
//                     onClick={() => handleAddComponent(item.type)}
//                     className={`group px-2.5 py-2 rounded-xl border text-start transition-all flex items-center justify-between gap-2 cursor-pointer ${
//                       isRecommended
//                         ? "border-blue-600/40 bg-blue-600/[0.06] hover:bg-blue-600/15"
//                         : "border-border/60 bg-secondary/30 hover:bg-secondary/70 opacity-85 hover:opacity-100"
//                     }`}
//                   >
//                     <div className="flex items-center gap-2 min-w-0">
//                       <span
//                         className="w-7 h-7 rounded-lg flex items-center justify-center font-mono text-[10px] font-extrabold shrink-0 border"
//                         style={{
//                           color: item.color,
//                           borderColor: `${item.color}55`,
//                           backgroundColor: `${item.color}15`,
//                         }}
//                         dir="ltr"
//                       >
//                         {item.symbol}
//                       </span>
//                       <div className="min-w-0">
//                         <div className="text-[11px] font-bold text-foreground truncate">
//                           {isAr ? item.labelAr : item.labelEn}
//                         </div>
//                         {isRecommended && (
//                           <div className="text-[9px] font-semibold text-blue-600 dark:text-blue-400">
//                             {isAr ? "مستخدم في التجربة ✓" : "Used in this exp ✓"}
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                     <div className="flex items-center gap-1 shrink-0">
//                       {count > 0 && (
//                         <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-mono font-bold">
//                           ×{count}
//                         </span>
//                       )}
//                       <Plus className="w-3.5 h-3.5 text-muted-foreground group-hover:text-blue-600 dark:text-blue-400" />
//                     </div>
//                   </button>
//                 );
//               })}
//             </div>
//           </div>
//
//           {/* Center & Validation Column */}
//           <div className="xl:col-span-9 space-y-4">
//             {/* Workbench Action Bar */}
//             <div className="glass-card rounded-2xl p-3.5 border border-border/60 space-y-3">
//               <div className="flex flex-wrap items-center justify-between gap-2">
//                 <div className="flex flex-wrap items-center gap-1.5">
//                   {(!embeddedExamMode || allowModelReveal) && (
//                     <Button
//                       size="sm"
//                       onClick={handleValidateClick}
//                       className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
//                     >
//                       <CheckCircle2 className="w-3.5 h-3.5" />
//                       {isAr ? "افحص توصيلتي" : "Check My Circuit"}
//                     </Button>
//                   )}
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     onClick={handleSpawnRequiredComponentsOnly}
//                     className="gap-1.5 text-xs border-cyan-500/40 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/10"
//                   >
//                     <Cable className="w-3.5 h-3.5" />
//                     {isAr ? "ضع المكوّنات ووصّل أنت الأسلاك" : "Place Parts (Wire Yourself)"}
//                   </Button>
//                   {allowModelReveal && (
//                     <Button
//                       size="sm"
//                       variant="outline"
//                       onClick={handleLoadModelSolution}
//                       className="gap-1.5 text-xs border-emerald-500/40 text-emerald-700 dark:text-sky-300 hover:bg-emerald-500/10"
//                     >
//                       <Eye className="w-3.5 h-3.5" />
//                       {isAr ? "عرض التوصيلة النموذجية (الحل)" : "Show Model Solution"}
//                     </Button>
//                   )}
//                 </div>
//
//                 <div className="flex flex-wrap items-center gap-1.5">
//                   {selectedCompId && (
//                     <Button
//                       size="sm"
//                       variant="destructive"
//                       onClick={handleDeleteSelected}
//                       className="gap-1 text-xs h-8"
//                     >
//                       <Trash2 className="w-3.5 h-3.5" />
//                       {isAr ? "حذف المحدد" : "Delete"}
//                     </Button>
//                   )}
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     disabled={!currentHistory.length}
//                     onClick={handleUndoWireBoard}
//                     className="gap-1 text-xs h-8"
//                   >
//                     <Undo2 className="w-3.5 h-3.5" />
//                     {isAr ? "تراجع" : "Undo"}
//                   </Button>
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     disabled={!currentBoard.components.length && !currentBoard.wires.length}
//                     onClick={handleClearWireBoard}
//                     className="gap-1 text-xs h-8 text-rose-600 dark:text-rose-400 hover:text-rose-700"
//                   >
//                     <RotateCcw className="w-3.5 h-3.5" />
//                     {isAr ? "مسح اللوحة" : "Clear"}
//                   </Button>
//                 </div>
//               </div>
//
//               {/* Quick Usage Instruction / Active Wire Status Banner */}
//               <div
//                 className={`rounded-xl px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border ${
//                   pendingPin
//                     ? "bg-amber-500/15 border-amber-500/40 text-amber-800 dark:text-amber-200 font-bold"
//                     : validation.valid && (!embeddedExamMode || allowModelReveal)
//                       ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-sky-200 font-bold"
//                       : "bg-secondary/50 border-border/60 text-muted-foreground"
//                 }`}
//               >
//                 <span className="flex items-center gap-1.5">
//                   {pendingPin ? (
//                     <>
//                       <Zap className="w-4 h-4 text-amber-500 animate-pulse shrink-0" />
//                       {isAr
//                         ? "اضغط الآن على الدائرة (●) في المكوّن الآخر لتوصيل السلك — أو اضغط في الفراغ للإلغاء."
//                         : "Now tap a terminal pin (●) on another component to connect the wire — or click empty space to cancel."}
//                     </>
//                   ) : validation.valid && (!embeddedExamMode || allowModelReveal) ? (
//                     <>
//                       <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
//                       {isAr ? validation.hintAr : validation.hintEn}
//                     </>
//                   ) : (
//                     <>
//                       <MousePointerClick className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
//                       {isAr
//                         ? "اسحب أي مكوّن لتحريكه • اضغط على طرف (●) ثم طرف آخر لتوصيل سلك • اضغط على أي سلك لحذفه."
//                         : "Drag components to move • Tap one pin (●) then another to wire • Click any wire to delete it."}
//                     </>
//                   )}
//                 </span>
//                 {(!embeddedExamMode || allowModelReveal) ? (
//                   <span
//                     dir="ltr"
//                     className={`font-mono text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
//                       validation.valid
//                         ? "bg-emerald-500 text-white"
//                         : "bg-background/80 text-foreground border border-border"
//                     }`}
//                   >
//                     {validation.score}% {validation.valid ? "✓ LIVE" : ""}
//                   </span>
//                 ) : (
//                   <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-background/80 text-muted-foreground border border-border">
//                     {currentBoard.components.length} {isAr ? "مكوّن" : "parts"} • {currentBoard.wires.length} {isAr ? "سلك" : "wires"}
//                   </span>
//                 )}
//               </div>
//
//               {/* Interactive SVG Circuit Breadboard */}
//               <div className="relative rounded-2xl overflow-hidden border-2 border-slate-700/80 bg-[#0d1117] shadow-inner">
//                 <svg
//                   ref={svgRef}
//                   viewBox={`0 0 ${SVG_W} ${SVG_H}`}
//                   className="w-full h-auto block select-none touch-none"
//                   onPointerMove={handleSvgPointerMove}
//                   onPointerUp={handleSvgPointerUp}
//                   onPointerCancel={handleSvgPointerUp}
//                   onClick={() => {
//                     setPendingPin(null);
//                     setSelectedCompId(null);
//                   }}
//                 >
//                   <defs>
//                     <pattern id="cic-lab-grid" width="20" height="20" patternUnits="userSpaceOnUse">
//                       <circle cx="10" cy="10" r="1.1" fill="#334155" opacity="0.55" />
//                     </pattern>
//                     <filter id="cic-wire-glow" x="-20%" y="-20%" width="140%" height="140%">
//                       <feGaussianBlur stdDeviation="2.2" result="blur" />
//                       <feMerge>
//                         <feMergeNode in="blur" />
//                         <feMergeNode in="SourceGraphic" />
//                       </feMerge>
//                     </filter>
//                   </defs>
//
//                   {/* Breadboard dot grid */}
//                   <rect width={SVG_W} height={SVG_H} fill="url(#cic-lab-grid)" />
//
//                   {/* Empty Board Watermark Hint */}
//                   {currentBoard.components.length === 0 && (
//                     <g opacity={0.75}>
//                       <text
//                         x={SVG_W / 2}
//                         y={SVG_H / 2 - 12}
//                         textAnchor="middle"
//                         fill="#94a3b8"
//                         fontSize={16}
//                         fontWeight="bold"
//                       >
//                         {isAr
//                           ? "لوحة التجربة فارغة — أضف مكوّنات من الصندوق أو اضغط «ضع المكوّنات»"
//                           : "Empty Workbench — Click Components on the Side or 'Place Parts'"}
//                       </text>
//                       <text
//                         x={SVG_W / 2}
//                         y={SVG_H / 2 + 16}
//                         textAnchor="middle"
//                         fill="#64748b"
//                         fontSize={12}
//                         fontFamily="monospace"
//                       >
//                         Exp ({currentExp.number}): {currentExp.shortTitleEn}
//                       </text>
//                     </g>
//                   )}
//
//                   {/* Drawn Electrical Wires */}
//                   {currentBoard.wires.map((w) => {
//                     const c1 = currentBoard.components.find((c) => c.id === w.fromCompId);
//                     const c2 = currentBoard.components.find((c) => c.id === w.toCompId);
//                     if (!c1 || !c2) return null;
//                     const p1 = getPinWorldPos(c1, w.fromPin);
//                     const p2 = getPinWorldPos(c2, w.toPin);
//                     const d = computeWirePath(p1.x, p1.y, p2.x, p2.y);
//                     const isHovered = hoveredWireId === w.id;
//                     return (
//                       <g
//                         key={w.id}
//                         className="cursor-pointer"
//                         onMouseEnter={() => setHoveredWireId(w.id)}
//                         onMouseLeave={() => setHoveredWireId((h) => (h === w.id ? null : h))}
//                         onClick={(e) => handleRemoveWire(w.id, e)}
//                       >
//                         <title>{isAr ? "اضغط لحذف السلك" : "Click to remove wire"}</title>
//                         {/* Wide invisible hit target */}
//                         <path d={d} fill="none" stroke="transparent" strokeWidth={14} />
//                         {/* Main conductor */}
//                         <path
//                           d={d}
//                           fill="none"
//                           stroke={isHovered ? "#f43f5e" : validation.valid ? "#10b981" : "#38bdf8"}
//                           strokeWidth={isHovered ? 4 : 3}
//                           strokeLinecap="round"
//                           filter={validation.valid && !isHovered ? "url(#cic-wire-glow)" : undefined}
//                         />
//                         {/* Energized Animated Current Flow when circuit is 100% valid */}
//                         {validation.valid && !isHovered && (
//                           <path
//                             d={d}
//                             fill="none"
//                             stroke="#a7f3d0"
//                             strokeWidth={2.6}
//                             strokeDasharray="6 10"
//                             strokeLinecap="round"
//                           >
//                             <animate
//                               attributeName="stroke-dashoffset"
//                               from="32"
//                               to="0"
//                               dur="0.85s"
//                               repeatCount="indefinite"
//                             />
//                           </path>
//                         )}
//                       </g>
//                     );
//                   })}
//
//                   {/* Live Rubber-Band Wire Preview while connecting */}
//                   {pendingPinWorld && cursorSvgPos && (
//                     <line
//                       x1={pendingPinWorld.x}
//                       y1={pendingPinWorld.y}
//                       x2={cursorSvgPos.x}
//                       y2={cursorSvgPos.y}
//                       stroke="#fbbf24"
//                       strokeWidth={2.8}
//                       strokeDasharray="7 5"
//                       pointerEvents="none"
//                     />
//                   )}
//
//                   {/* Placed Electrical Components */}
//                   {currentBoard.components.map((comp) => {
//                     const meta = CIRCUIT_PALETTE.find((m) => m.type === comp.type);
//                     const pins = meta?.pins || (["L", "R"] as PinId[]);
//                     const isSelected = selectedCompId === comp.id;
//                     const boxW = comp.type === "meter_wire" ? 204 : comp.type === "rheostat" ? 122 : 102;
//                     const boxH = comp.type === "rheostat" || comp.type === "meter_wire" ? 68 : 66;
//                     return (
//                       <g
//                         key={comp.id}
//                         transform={`translate(${comp.x}, ${comp.y})`}
//                         onPointerDown={(e) => handleComponentPointerDown(comp, e)}
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           setSelectedCompId(comp.id);
//                         }}
//                         className="cursor-grab active:cursor-grabbing"
//                       >
//                         {/* Selection Frame */}
//                         {isSelected && (
//                           <rect
//                             x={-boxW / 2}
//                             y={-boxH / 2}
//                             width={boxW}
//                             height={boxH}
//                             rx={12}
//                             fill="rgba(56, 189, 248, 0.08)"
//                             stroke="#38bdf8"
//                             strokeWidth={1.5}
//                             strokeDasharray="4 3"
//                           />
//                         )}
//
//                         {/* Invisible Drag Hitbox */}
//                         <rect
//                           x={-boxW / 2 + 12}
//                           y={-boxH / 2 + 4}
//                           width={boxW - 24}
//                           height={boxH - 8}
//                           fill="transparent"
//                         />
//
//                         {/* Electrical Symbol */}
//                         {renderComponentSymbol(comp, isSelected, validation.valid)}
//
//                         {/* Clickable Terminal Pins */}
//                         {pins.map((pin) => {
//                           const { dx, dy } = getPinOffset(comp.type, pin);
//                           const isPendingSource =
//                             pendingPin?.compId === comp.id && pendingPin.pin === pin;
//                           const isConnected = currentBoard.wires.some(
//                             (w) =>
//                               (w.fromCompId === comp.id && w.fromPin === pin) ||
//                               (w.toCompId === comp.id && w.toPin === pin)
//                           );
//                           return (
//                             <g
//                               key={pin}
//                               transform={`translate(${dx}, ${dy})`}
//                               className="cursor-crosshair"
//                               onPointerDown={(e) => e.stopPropagation()}
//                               onClick={(e) => handlePinClick(comp.id, pin, e)}
//                             >
//                               {/* Generous touch target */}
//                               <circle r={13} fill="transparent" />
//                               {/* Pulsing ring if awaiting wire completion */}
//                               {isPendingSource && (
//                                 <circle
//                                   r={11}
//                                   fill="rgba(251, 191, 36, 0.25)"
//                                   stroke="#fbbf24"
//                                   strokeWidth={2}
//                                 />
//                               )}
//                               <circle
//                                 r={6}
//                                 fill={
//                                   isPendingSource
//                                     ? "#fbbf24"
//                                     : isConnected
//                                       ? validation.valid
//                                         ? "#10b981"
//                                         : "#38bdf8"
//                                       : "#0f172a"
//                                 }
//                                 stroke={
//                                   isPendingSource
//                                     ? "#fef08a"
//                                     : validation.valid && isConnected
//                                       ? "#a7f3d0"
//                                       : "#e2e8f0"
//                                 }
//                                 strokeWidth={2.2}
//                               />
//                             </g>
//                           );
//                         })}
//                       </g>
//                     );
//                   })}
//                 </svg>
//               </div>
//             </div>
//
//             {/* Live Electrical Netlist Verification Checklist (hidden during active exam until submitted) */}
//             {(!embeddedExamMode || allowModelReveal) && (
//               <div
//                 className={`glass-card rounded-2xl p-4 sm:p-5 border space-y-3 ${
//                   validation.valid
//                     ? "border-emerald-500/50 bg-blue-500/[0.06]"
//                     : "border-border/60"
//                 }`}
//               >
//               <div className="flex flex-wrap items-center justify-between gap-2">
//                 <h3 className="text-sm font-bold flex items-center gap-2 text-foreground">
//                   {validation.valid ? (
//                     <CheckCircle2 className="w-5 h-5 text-emerald-500" />
//                   ) : (
//                     <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//                   )}
//                   {isAr
//                     ? `فحص الدائرة الكهربائي المباشر — تجربة (${currentExp.number})`
//                     : `Live Electrical Netlist Check — Exp (${currentExp.number})`}
//                 </h3>
//                 <span
//                   className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full ${
//                     validation.valid
//                       ? "bg-emerald-500 text-white"
//                       : "bg-secondary text-foreground"
//                   }`}
//                 >
//                   {validation.checks.filter((c) => c.ok).length} / {validation.checks.length} ({validation.score}%)
//                 </span>
//               </div>
//
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
//                 {validation.checks.map((chk, idx) => (
//                   <div
//                     key={idx}
//                     dir={isAr ? "rtl" : "ltr"}
//                     className={`rounded-xl px-3 py-2 text-xs flex items-start gap-2 border ${
//                       chk.ok
//                         ? "bg-emerald-500/10 border-blue-500/25 text-emerald-800 dark:text-sky-200"
//                         : "bg-secondary/40 border-border/60 text-muted-foreground"
//                     }`}
//                   >
//                     {chk.ok ? (
//                       <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
//                     ) : (
//                       <XCircle className="w-4 h-4 text-rose-400/80 shrink-0 mt-0.5" />
//                     )}
//                     <span className="leading-snug font-medium">
//                       {isAr ? chk.labelAr : chk.labelEn}
//                     </span>
//                   </div>
//                 ))}
//               </div>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//
//       {/* ==================== TAB B: FREEHAND EXAM SKETCH PAD ==================== */}
//       {activeTab === "draw" && (
//         <div className="glass-card rounded-2xl p-4 sm:p-5 border border-border/60 space-y-4">
//           {/* Sketch Toolbar */}
//           <div className="flex flex-wrap items-center justify-between gap-3">
//             <div className="flex flex-wrap items-center gap-2">
//               {/* Tool Selector: Pen / Straight Wire / Eraser */}
//               <div className="inline-flex rounded-xl bg-secondary/80 p-1 border border-border/60 gap-0.5">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setDrawTool("pen");
//                   }}
//                   className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
//                     drawTool === "pen"
//                       ? "bg-blue-600 text-white"
//                       : "text-muted-foreground hover:text-foreground"
//                   }`}
//                 >
//                   <PenTool className="w-3.5 h-3.5" />
//                   {isAr ? "قلم حر" : "Pen"}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setDrawTool("line");
//                   }}
//                   className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
//                     drawTool === "line"
//                       ? "bg-blue-600 text-white"
//                       : "text-muted-foreground hover:text-foreground"
//                   }`}
//                 >
//                   <Minus className="w-3.5 h-3.5" />
//                   {isAr ? "سلك مستقيم" : "Straight Line"}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setDrawTool("eraser");
//                   }}
//                   className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
//                     drawTool === "eraser"
//                       ? "bg-rose-500 text-white"
//                       : "text-muted-foreground hover:text-foreground"
//                   }`}
//                 >
//                   <Eraser className="w-3.5 h-3.5" />
//                   {isAr ? "ممحاة" : "Eraser"}
//                 </button>
//               </div>
//
//               {/* Color Swatches */}
//               <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-secondary/50 border border-border/60">
//                 {PEN_COLORS.map((c) => (
//                   <button
//                     key={c.hex}
//                     type="button"
//                     aria-label={c.label}
//                     onClick={() => {
//                       setPenColor(c.hex);
//                       if (drawTool === "eraser") setDrawTool("pen");
//                     }}
//                     className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
//                       penColor === c.hex && drawTool !== "eraser"
//                         ? "ring-2 ring-offset-2 ring-offset-background ring-blue-600 scale-110"
//                         : "hover:scale-105"
//                     }`}
//                     style={{ backgroundColor: c.hex }}
//                   />
//                 ))}
//               </div>
//
//               {/* Brush Widths */}
//               <div className="inline-flex rounded-xl bg-secondary/50 p-1 border border-border/60 gap-0.5">
//                 {PEN_SIZES.map((s) => (
//                   <button
//                     key={s.width}
//                     type="button"
//                     onClick={() => setPenWidth(s.width)}
//                     className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
//                       penWidth === s.width
//                         ? "bg-foreground text-background"
//                         : "text-muted-foreground hover:text-foreground"
//                     }`}
//                   >
//                     {isAr ? s.labelAr : s.labelEn}
//                   </button>
//                 ))}
//               </div>
//             </div>
//
//             {/* Ghost Template Toggle + Undo / Clear / Export */}
//             <div className="flex flex-wrap items-center gap-1.5">
//               {allowModelReveal && (
//                 <Button
//                   size="sm"
//                   variant={showGhostGuide ? "default" : "outline"}
//                   onClick={() => {
//                     playClickSfx();
//                     setShowGhostGuide((v) => !v);
//                   }}
//                   className={`gap-1.5 text-xs ${
//                     showGhostGuide ? "bg-blue-600 hover:bg-blue-700 text-white" : ""
//                   }`}
//                 >
//                   {showGhostGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
//                   {isAr
//                     ? showGhostGuide
//                       ? "إخفاء المساعدة الشفافة"
//                       : "إظهار مساعدة شفافة للرسم"
//                     : showGhostGuide
//                       ? "Hide Trace Guide"
//                       : "Show Trace Guide"}
//                 </Button>
//               )}
//               <Button
//                 size="sm"
//                 variant="outline"
//                 disabled={!strokesByExp[expId].length}
//                 onClick={handleUndoStroke}
//                 className="gap-1 text-xs"
//               >
//                 <Undo2 className="w-3.5 h-3.5" />
//                 {isAr ? "تراجع" : "Undo"}
//               </Button>
//               <Button
//                 size="sm"
//                 variant="outline"
//                 disabled={!strokesByExp[expId].length}
//                 onClick={handleClearCanvas}
//                 className="gap-1 text-xs text-rose-600 dark:text-rose-400"
//               >
//                 <RotateCcw className="w-3.5 h-3.5" />
//                 {isAr ? "مسح" : "Clear"}
//               </Button>
//               <Button
//                 size="sm"
//                 onClick={handleDownloadSketchPng}
//                 className="gap-1.5 text-xs bg-sky-600 hover:bg-sky-700 text-white"
//               >
//                 <Download className="w-3.5 h-3.5" />
//                 {isAr ? "حفظ رسمتي PNG" : "Save PNG"}
//               </Button>
//             </div>
//           </div>
//
//           <p className="text-xs text-muted-foreground">
//             {isAr
//               ? "💡 تدرّب على رسم الشكل (1) بالقلم أو بالماوس فوق المساعدة الشفافة، ثم اضغط «إخفاء المساعدة الشفافة» واختبر نفسك في رسم الدائرة من ذاكرتك زي ورقة الامتحان!"
//               : "Tip: Trace over the faint schematic guide with mouse or touch, then hide the guide and test drawing Figure (1) from memory!"}
//           </p>
//
//           {/* Layered Sketch Canvas with Optional Faint Schematic Guide Behind It */}
//           <div className="relative rounded-2xl overflow-hidden border-2 border-slate-700/80 bg-[#0d1117] aspect-[920/500]">
//             {/* Faint Graph Paper Grid */}
//             <div
//               className="absolute inset-0 pointer-events-none opacity-25"
//               style={{
//                 backgroundImage:
//                   "radial-gradient(circle, rgba(148,163,184,0.6) 1px, transparent 1px)",
//                 backgroundSize: "24px 24px",
//               }}
//             />
//
//             {/* Optional Ghost Schematic Overlay for Tracing */}
//             {showGhostGuide && (
//               <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-8 pointer-events-none select-none opacity-25">
//                 <div className="w-full max-w-[760px]">
//                   <PhysicsCircuitDiagram experimentId={expId} isAr={isAr} />
//                 </div>
//               </div>
//             )}
//
//             {/* Interactive HTML5 Drawing Surface */}
//             <canvas
//               ref={canvasRef}
//               width={CANVAS_W}
//               height={CANVAS_H}
//               onPointerDown={handleCanvasPointerDown}
//               onPointerMove={handleCanvasPointerMove}
//               onPointerUp={handleCanvasPointerUp}
//               onPointerCancel={handleCanvasPointerUp}
//               className="relative z-10 w-full h-full block touch-none cursor-crosshair"
//             />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
//