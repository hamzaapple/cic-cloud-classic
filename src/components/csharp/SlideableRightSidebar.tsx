// import React, { useState, useRef, useEffect } from "react";
// import { ChevronLeft, ChevronRight, GripVertical, PanelRightClose, X } from "lucide-react";
// import { playClickSfx } from "@/hooks/use-sfx";
//
// interface SlideableRightSidebarProps {
//   /** Header title displayed inside the mobile drawer & right-edge reopen tab */
//   title: string;
//   /** Optional icon shown next to the title */
//   icon?: React.ReactNode;
//   /** Whether the desktop right sidebar is collapsed off to the right */
//   desktopCollapsed: boolean;
//   onDesktopCollapsedChange: (collapsed: boolean) => void;
//   /** Whether the mobile right drawer is open */
//   mobileOpen: boolean;
//   onMobileOpenChange: (open: boolean) => void;
//   /** Sidebar inner content */
//   sidebarContent: React.ReactNode;
//   /** Main content alongside the sidebar */
//   children: React.ReactNode;
// }
//
// /**
//  * RTL-native slideable right sidebar:
//  * - On Desktop: sits on the right edge; user can CLICK "طي لليمين" or DRAG the edge handle
//  *   to the right to slide it away cleanly and expand main content to 100% width.
//  *   When collapsed, a sleek docked tab sticks to the right edge — click or drag left to bring it back.
//  * - On Mobile: slides in from the right edge and supports live swipe-right gesture to dismiss.
//  */
// export function SlideableRightSidebar({
//   title,
//   icon,
//   desktopCollapsed,
//   onDesktopCollapsedChange,
//   mobileOpen,
//   onMobileOpenChange,
//   sidebarContent,
//   children,
// }: SlideableRightSidebarProps) {
//   // Desktop drag-to-slide state (positive dx = dragged rightward toward screen edge)
//   const [desktopDragX, setDesktopDragX] = useState(0);
//   const [isDesktopDragging, setIsDesktopDragging] = useState(false);
//   const desktopStartX = useRef<number | null>(null);
//   const desktopDidDrag = useRef(false);
//
//   // Collapsed edge-tab drag-left to reopen state
//   const [tabDragX, setTabDragX] = useState(0);
//   const tabStartX = useRef<number | null>(null);
//   const tabDidDrag = useRef(false);
//
//   // Mobile drawer touch/pointer swipe-right to close state
//   const [mobileDragX, setMobileDragX] = useState(0);
//   const [isMobileDragging, setIsMobileDragging] = useState(false);
//   const mobileStartX = useRef<number | null>(null);
//   const mobileStartY = useRef<number | null>(null);
//   const mobileAxisLocked = useRef<"x" | "y" | null>(null);
//
//   // Close mobile drawer on Escape
//   useEffect(() => {
//     if (!mobileOpen) return;
//     const onKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") onMobileOpenChange(false);
//     };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [mobileOpen, onMobileOpenChange]);
//
//   // Reset mobile drag when drawer closes
//   useEffect(() => {
//     if (!mobileOpen) {
//       setMobileDragX(0);
//       setIsMobileDragging(false);
//     }
//   }, [mobileOpen]);
//
//   // --- Desktop sidebar right-edge drag handle handlers ---
//   const handleDesktopHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
//     e.currentTarget.setPointerCapture(e.pointerId);
//     desktopStartX.current = e.clientX;
//     desktopDidDrag.current = false;
//     setIsDesktopDragging(true);
//     setDesktopDragX(0);
//   };
//
//   const handleDesktopHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
//     if (desktopStartX.current === null) return;
//     const dx = e.clientX - desktopStartX.current;
//     if (Math.abs(dx) > 6) desktopDidDrag.current = true;
//     // Allow dragging rightward (dx > 0) to push the right sidebar out to the right
//     setDesktopDragX(Math.max(0, Math.min(dx, 320)));
//   };
//
//   const handleDesktopHandleUp = (e: React.PointerEvent<HTMLButtonElement>) => {
//     if (desktopStartX.current === null) return;
//     try {
//       e.currentTarget.releasePointerCapture(e.pointerId);
//     } catch {}
//     const finalDx = desktopDragX;
//     const wasDrag = desktopDidDrag.current;
//     desktopStartX.current = null;
//     setIsDesktopDragging(false);
//     setDesktopDragX(0);
//
//     if (!wasDrag || finalDx > 65) {
//       playClickSfx();
//       onDesktopCollapsedChange(true);
//     }
//   };
//
//   // --- Docked right-edge reopen tab handlers (click OR drag left to pull sidebar back out) ---
//   const handleTabPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
//     e.currentTarget.setPointerCapture(e.pointerId);
//     tabStartX.current = e.clientX;
//     tabDidDrag.current = false;
//     setTabDragX(0);
//   };
//
//   const handleTabPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
//     if (tabStartX.current === null) return;
//     const dx = e.clientX - tabStartX.current;
//     if (Math.abs(dx) > 6) tabDidDrag.current = true;
//     // Dragging leftward (dx < 0) pulls the sidebar out from the right edge
//     setTabDragX(Math.min(0, Math.max(dx, -120)));
//   };
//
//   const handleTabPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
//     if (tabStartX.current === null) return;
//     try {
//       e.currentTarget.releasePointerCapture(e.pointerId);
//     } catch {}
//     const finalDx = tabDragX;
//     const wasDrag = tabDidDrag.current;
//     tabStartX.current = null;
//     setTabDragX(0);
//
//     if (!wasDrag || finalDx < -35) {
//       playClickSfx();
//       onDesktopCollapsedChange(false);
//     }
//   };
//
//   // --- Mobile drawer swipe-right-to-close handlers ---
//   const handleMobileTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
//     const touch = e.touches[0];
//     if (!touch) return;
//     mobileStartX.current = touch.clientX;
//     mobileStartY.current = touch.clientY;
//     mobileAxisLocked.current = null;
//     setIsMobileDragging(true);
//   };
//
//   const handleMobileTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
//     if (mobileStartX.current === null || mobileStartY.current === null) return;
//     const touch = e.touches[0];
//     if (!touch) return;
//     const dx = touch.clientX - mobileStartX.current;
//     const dy = touch.clientY - mobileStartY.current;
//
//     if (!mobileAxisLocked.current) {
//       if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
//         mobileAxisLocked.current = "x";
//       } else if (Math.abs(dy) > 10) {
//         mobileAxisLocked.current = "y";
//       }
//     }
//
//     if (mobileAxisLocked.current === "x") {
//       // Rightward swipe (dx > 0) slides the right drawer back to the right
//       setMobileDragX(Math.max(0, Math.min(dx, 320)));
//     }
//   };
//
//   const handleMobileTouchEnd = () => {
//     const shouldClose = mobileAxisLocked.current === "x" && mobileDragX > 70;
//     mobileStartX.current = null;
//     mobileStartY.current = null;
//     mobileAxisLocked.current = null;
//     setIsMobileDragging(false);
//     setMobileDragX(0);
//     if (shouldClose) {
//       playClickSfx();
//       onMobileOpenChange(false);
//     }
//   };
//
//   return (
//     <>
//       {/* Mobile Slide-Over Right Drawer (supports touch swipe right to close) */}
//       {mobileOpen && (
//         <div
//           className="fixed inset-0 z-50 lg:hidden flex"
//           dir="rtl"
//           role="dialog"
//           aria-modal="true"
//           aria-label={title}
//         >
//           <div
//             className="fixed inset-0 bg-black/55 transition-opacity"
//             style={{ opacity: Math.max(0.15, 1 - mobileDragX / 300) }}
//             onClick={() => onMobileOpenChange(false)}
//           />
//           <div
//             onTouchStart={handleMobileTouchStart}
//             onTouchMove={handleMobileTouchMove}
//             onTouchEnd={handleMobileTouchEnd}
//             style={{
//               transform: mobileDragX > 0 ? `translateX(${mobileDragX}px)` : undefined,
//               transition: isMobileDragging ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
//             }}
//             className="relative z-10 w-80 max-w-[85vw] h-full bg-background border-e border-border shadow-2xl flex flex-col"
//           >
//             <div className="p-3.5 border-b border-border flex items-center justify-between gap-2">
//               <span className="font-bold text-sm flex items-center gap-2 min-w-0 truncate">
//                 {icon}
//                 <span className="truncate">{title}</span>
//               </span>
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   onMobileOpenChange(false);
//                 }}
//                 aria-label="إغلاق القائمة"
//                 className="p-1.5 rounded-lg hover:bg-secondary cursor-pointer shrink-0 inline-flex items-center gap-1 text-xs text-muted-foreground"
//               >
//                 <ChevronRight className="w-4 h-4" />
//                 <X className="w-4 h-4" />
//               </button>
//             </div>
//             <div className="px-3 py-1 bg-secondary/40 border-b border-border/50 text-[10px] text-muted-foreground text-center">
//               اسحب القائمة لليمين لإغلاقها →
//             </div>
//             <div className="flex-1 min-h-0">{sidebarContent}</div>
//           </div>
//         </div>
//       )}
//
//       {/* Mobile Floating Right-Edge Quick Pull Tab (when closed) */}
//       {!mobileOpen && (
//         <button
//           type="button"
//           onClick={() => {
//             playClickSfx();
//             onMobileOpenChange(true);
//           }}
//           aria-label={`فتح ${title}`}
//           className="lg:hidden fixed top-1/2 right-0 -translate-y-1/2 z-30 flex items-center gap-1 pl-2 pr-1.5 py-3 rounded-l-[4px] bg-[#323232] text-white shadow-lg border-y border-l border-[#33afe1] hover:bg-[#33afe1] transition-colors cursor-pointer"
//         >
//           <ChevronLeft className="w-4 h-4" />
//           <span className="text-[11px] font-bold [writing-mode:vertical-rl] rotate-180 tracking-wide">
//             الفهرس
//           </span>
//         </button>
//       )}
//
//       {/* Desktop Docked Right-Edge Reopen Pull Tab (slim 34px vertical tab — click or drag left to bring sidebar back) */}
//       {desktopCollapsed && (
//         <button
//           type="button"
//           onPointerDown={handleTabPointerDown}
//           onPointerMove={handleTabPointerMove}
//           onPointerUp={handleTabPointerUp}
//           onPointerCancel={handleTabPointerUp}
//           style={{
//             transform: `translateY(-50%) translateX(${tabDragX}px)`,
//             transition: tabStartX.current !== null ? "none" : "transform 200ms ease, background-color 150ms ease",
//           }}
//           title="اضغط أو اسحب لليسار لإظهار القائمة"
//           aria-label={`إظهار ${title}`}
//           className="hidden lg:flex fixed top-1/2 right-0 z-30 flex-col items-center justify-center gap-1.5 w-[34px] py-3.5 px-1 rounded-l-[4px] bg-[#323232] hover:bg-[#33afe1] text-white shadow-lg border border-r-0 border-[#33afe1] cursor-grab active:cursor-grabbing select-none"
//         >
//           <ChevronLeft className="w-4 h-4 shrink-0" />
//           <span className="text-[11px] font-bold [writing-mode:vertical-rl] rotate-180 tracking-wide max-h-32 truncate">
//             {title}
//           </span>
//         </button>
//       )}
//
//       {/* Main Responsive Layout (Right Sidebar + Auto-Expanding Content) */}
//       <div className="flex flex-col lg:flex-row gap-5 items-start">
//         {/* Desktop Slideable Right Sidebar */}
//         <div
//           className={`hidden lg:block shrink-0 sticky top-24 transition-[width,opacity,margin] duration-300 ease-out ${
//             desktopCollapsed
//               ? "w-0 opacity-0 pointer-events-none overflow-hidden -me-5"
//               : "w-[290px] xl:w-[310px] opacity-100"
//           }`}
//         >
//           <div
//             style={{
//               transform: desktopDragX > 0 ? `translateX(${desktopDragX}px)` : undefined,
//               opacity: desktopDragX > 0 ? Math.max(0.25, 1 - desktopDragX / 280) : undefined,
//               transition: isDesktopDragging ? "none" : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease",
//             }}
//             className="relative group/sidebar"
//           >
//             <aside className="classic-card rounded-[6px] overflow-hidden h-[calc(100vh-7.5rem)] flex flex-col">
//               {/* Top Slide-Right Bar */}
//               <div className="px-3 py-2.5 border-b border-border bg-[#f7f7f7] dark:bg-[#2a2a2a] flex items-center justify-between gap-2 shrink-0">
//                 <span className="text-xs font-extrabold text-foreground flex items-center gap-1.5 min-w-0 truncate">
//                   {icon}
//                   <span className="truncate">{title}</span>
//                 </span>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     onDesktopCollapsedChange(true);
//                   }}
//                   title="سحب القائمة لليمين وإخفاؤها"
//                   aria-label="سحب القائمة لليمين وإخفاؤها"
//                   className="inline-flex items-center gap-1 px-2 py-1 rounded-[3px] text-[11px] font-bold text-muted-foreground hover:text-[#33afe1] hover:bg-background transition-colors cursor-pointer shrink-0"
//                 >
//                   <PanelRightClose className="w-3.5 h-3.5" />
//                   <span>سحب لليمين</span>
//                   <ChevronRight className="w-3.5 h-3.5" />
//                 </button>
//               </div>
//
//               <div className="flex-1 min-h-0">{sidebarContent}</div>
//             </aside>
//
//             {/* Interactive Left-Border Drag Handle: grab & pull right (or click) to slide sidebar away */}
//             <button
//               type="button"
//               onPointerDown={handleDesktopHandleDown}
//               onPointerMove={handleDesktopHandleMove}
//               onPointerUp={handleDesktopHandleUp}
//               onPointerCancel={handleDesktopHandleUp}
//               title="اسحب لليمين أو اضغط لطي القائمة"
//               aria-label="اسحب القائمة لليمين لإخفائها"
//               className="absolute top-1/2 -translate-y-1/2 -left-3 z-20 w-6 h-16 rounded-[3px] bg-card border border-border shadow-md hover:border-[#33afe1] hover:bg-[#33afe1] hover:text-white text-muted-foreground flex flex-col items-center justify-center gap-0.5 transition-colors cursor-grab active:cursor-grabbing select-none opacity-85 group-hover/sidebar:opacity-100"
//             >
//               <ChevronRight className="w-3.5 h-3.5" />
//               <GripVertical className="w-3 h-3 opacity-70" />
//             </button>
//           </div>
//         </div>
//
//         {/* Main Content (smoothly expands to full width with safe clearance for the slim right pull tab!) */}
//         <main
//           className={`flex-1 min-w-0 w-full space-y-5 transition-[padding] duration-300 ${
//             desktopCollapsed ? "lg:ps-7" : ""
//           }`}
//         >
//           {children}
//         </main>
//       </div>
//     </>
//   );
// }
//