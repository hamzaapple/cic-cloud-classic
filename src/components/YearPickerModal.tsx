// import { motion, AnimatePresence } from "framer-motion";
// import { GraduationCap } from "lucide-react";
// import { useI18n } from "@/lib/i18n";
// import { YEARS, yearLabel, setStoredYear, setStoredClassRoute } from "@/lib/year-context";
// import { useYear } from "@/hooks/use-year";
// import { syncPushPreferences } from "@/lib/push-registration";
// import { useEffect, useState } from "react";
// import { useQuery } from "@tanstack/react-query";
// import { useLocation, useNavigate } from "react-router-dom";
// import { db, fallbackCourses, fallbackDepartments } from "@/lib/store";
// import { playClickSfx } from "@/hooks/use-sfx";
// import { isCrawlerUserAgent } from "@/lib/seo";
//
// interface Props {
//   /** Force the picker open even when a year is already saved */
//   open?: boolean;
//   onClose?: () => void;
// }
//
// /**
//  * Asks the visitor once which academic year they are in.
//  * The answer is saved locally and filters the calendar, schedule and notifications.
//  */
// const YearPickerModal = ({ open, onClose }: Props) => {
//   const { lang } = useI18n();
//   const { year, setYear } = useYear();
//   const location = useLocation();
//   const navigate = useNavigate();
//
//   const [manualOpen, setManualOpen] = useState(false);
//
//   // Listen for Navbar "Switch Year / Department" button event
//   useEffect(() => {
//     const onOpenPicker = () => {
//       setStep(1);
//       setSelectedYear(year);
//       setManualOpen(true);
//     };
//     window.addEventListener("cic-open-year-picker", onOpenPicker);
//     return () => window.removeEventListener("cic-open-year-picker", onOpenPicker);
//   }, [year]);
//
//   // Never auto-show the picker on admin/auth pages, search crawlers, interactive learning labs,
//   // utility pages, or when directly opening year/course/slug course pages (prevents intrusive interstitials for SEO).
//   const pathParts = location.pathname.split("/").filter(Boolean);
//   const isSlugCourseRoute =
//     pathParts.length >= 3 &&
//     ["1", "2", "3", "4", "2b"].includes(pathParts[0]) &&
//     ["1", "2"].includes(pathParts[1]);
//   const isDirectContentRoute =
//     location.pathname === "/" ||
//     location.pathname.startsWith("/year/") ||
//     location.pathname.startsWith("/course/") ||
//     location.pathname.startsWith("/learn") ||
//     location.pathname === "/schedule" ||
//     location.pathname === "/calendar" ||
//     location.pathname === "/links" ||
//     location.pathname === "/bachelor-tech" ||
//     isSlugCourseRoute;
//   const isAdminRoute = location.pathname.startsWith("/admin") || location.pathname.startsWith("/login");
//   const isBot = isCrawlerUserAgent();
//   const isForcedOpen = Boolean(open || manualOpen);
//   const visible =
//     !isAdminRoute &&
//     !isBot &&
//     (isForcedOpen || (!isDirectContentRoute && (!year || !localStorage.getItem("cic_dept_context"))));
//
//   const handleClose = () => {
//     setManualOpen(false);
//     onClose?.();
//   };
//
//   // Allow dismissing manually opened YearPickerModal via Escape key
//   useEffect(() => {
//     if (!visible || (!onClose && !manualOpen)) return;
//     const onKeyDown = (e: KeyboardEvent) => {
//       if (e.key === "Escape") {
//         setManualOpen(false);
//         onClose?.();
//       }
//     };
//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//   }, [visible, onClose, manualOpen]);
//
//   const [step, setStep] = useState<1 | 2>(!year ? 1 : 2);
//   const [selectedYear, setSelectedYear] = useState<string | null>(year);
//
//   const { data: allDepartments = [] } = useQuery({
//     queryKey: ["departments"],
//     queryFn: db.getDepartments,
//     placeholderData: fallbackDepartments,
//     enabled: visible,
//   });
//   const { data: allCourses = [] } = useQuery({
//     queryKey: ["courses"],
//     queryFn: db.getCourses,
//     placeholderData: fallbackCourses,
//     enabled: visible,
//   });
//
//   const availableDepts = allDepartments.filter(d => d.name_en !== "Bachelor");
//
//   const chooseYear = (y: string) => {
//     playClickSfx();
//     setSelectedYear(y);
//     if (["3", "4"].includes(y)) {
//       setYear(y);
//       setStoredYear(y);
//       localStorage.setItem("cic_dept_context", "all");
//       localStorage.setItem("cic_push_dept", "all");
//       syncPushPreferences("all", y);
//       window.dispatchEvent(new CustomEvent("cic-dept-change", { detail: "all" }));
//       setStoredClassRoute(`/year/${y}/semesters`);
//       navigate(`/year/${y}/semesters`);
//       handleClose();
//     } else {
//       setStep(2);
//     }
//   };
//
//   const chooseDept = (deptContext: string, deptId?: string) => {
//     playClickSfx();
//     const targetYear = selectedYear || year || "2";
//     setYear(targetYear);
//     setStoredYear(targetYear);
//
//     localStorage.setItem("cic_dept_context", deptContext);
//     localStorage.setItem("cic_push_dept", deptContext);
//     syncPushPreferences(deptContext, targetYear);
//     window.dispatchEvent(new CustomEvent("cic-dept-change", { detail: deptContext }));
//
//     const dept = availableDepts.find(d =>
//       deptId ? d.id === deptId : (d.name_en === "CS" ? "cs" : "ai_cyber") === deptContext
//     );
//     const actualDeptId = dept?.id || deptId;
//
//     if (["1", "2"].includes(targetYear) && actualDeptId && actualDeptId !== "all") {
//       const targetUrl = `/year/${targetYear}/semesters?dept=${actualDeptId}`;
//       setStoredClassRoute(targetUrl);
//       navigate(targetUrl);
//     } else {
//       const targetUrl = ["1", "2"].includes(targetYear)
//         ? `/year/${targetYear}/departments`
//         : `/year/${targetYear}/semesters`;
//       setStoredClassRoute(targetUrl);
//       navigate(targetUrl);
//     }
//
//     handleClose();
//   };
//
//   // If there are no departments for this year yet, just finish (side effect, not during render)
//   useEffect(() => {
//     if (step === 2 && availableDepts.length === 0 && selectedYear && allDepartments.length > 0 && allCourses.length > 0) {
//       chooseDept("all");
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [step, availableDepts.length, selectedYear, allDepartments.length, allCourses.length]);
//
//   return (
//     <AnimatePresence>
//       {visible && (
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           exit={{ opacity: 0 }}
//           role="dialog"
//           aria-modal="true"
//           onClick={() => { if (onClose || manualOpen) handleClose(); }}
//           className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 px-4"
//         >
//           <motion.div
//             initial={{ opacity: 0, y: 12 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: 8 }}
//             transition={{ duration: 0.18 }}
//             onClick={(e) => e.stopPropagation()}
//             className="classic-card border-t-[6px] border-t-[#33afe1] p-6 w-full max-w-sm text-center"
//           >
//             <GraduationCap className="w-10 h-10 text-[#33afe1] stroke-[1.6] mx-auto mb-3" />
//             {step === 1 ? (
//               <>
//                 <h2 className="font-extrabold text-lg text-foreground mb-1">
//                   {lang === "ar" ? "أنت في أي فرقة دراسية؟" : "Which year are you in?"}
//                 </h2>
//                 <p className="text-xs sm:text-sm text-muted-foreground mb-5">
//                   {lang === "ar"
//                     ? "هنعرضلك المقررات والتقويم والجدول الخاص بفرقتك مباشرة."
//                     : "We'll show only your year's courses, calendar, schedule and notifications."}
//                 </p>
//                 <div className="grid grid-cols-2 gap-2.5">
//                   {YEARS.map(y => (
//                     <button
//                       key={y}
//                       type="button"
//                       onClick={() => chooseYear(y)}
//                       className={`px-4 py-3 rounded-[3px] text-xs font-bold border-2 transition-colors cursor-pointer ${
//                         selectedYear === y
//                           ? "border-[#33afe1] bg-[#33afe1] text-white"
//                           : "border-border hover:border-[#33afe1] hover:text-[#33afe1] text-foreground"
//                       }`}
//                     >
//                       {yearLabel(y, lang)}
//                     </button>
//                   ))}
//                 </div>
//               </>
//             ) : (
//               <>
//                 <h2 className="font-extrabold text-lg text-foreground mb-1">
//                   {lang === "ar" ? "أنت في أي قسم؟" : "Which department are you in?"}
//                 </h2>
//                 <p className="text-xs sm:text-sm text-muted-foreground mb-5">
//                   {lang === "ar"
//                     ? "عشان نعرضلك الإشعارات والجداول الخاصة بتخصصك."
//                     : "To show notifications and schedules for your specialization."}
//                 </p>
//                 <div className="grid grid-cols-2 gap-2.5">
//                   {availableDepts.map(d => (
//                     <button
//                       key={d.id}
//                       type="button"
//                       onClick={() => chooseDept(d.name_en === "CS" ? "cs" : "ai_cyber", d.id)}
//                       className="px-4 py-3 rounded-[3px] text-xs font-bold border-2 border-border hover:border-[#33afe1] hover:bg-[#33afe1] hover:text-white text-foreground transition-colors cursor-pointer"
//                     >
//                       {lang === "ar" ? d.name_ar : d.name_en}
//                     </button>
//                   ))}
//                 </div>
//                 {availableDepts.length === 0 && (
//                    <button type="button" onClick={() => chooseDept("all")} className="mt-4 px-4 py-2 w-full rounded-[3px] text-xs font-bold border-2 border-border hover:border-[#33afe1] transition-colors cursor-pointer">
//                      {lang === "ar" ? "تخطي" : "Skip"}
//                    </button>
//                 )}
//               </>
//             )}
//             {(onClose || manualOpen) && (
//               <button type="button" onClick={handleClose} className="mt-5 text-xs font-semibold text-muted-foreground hover:text-[#33afe1] cursor-pointer">
//                 {lang === "ar" ? "إغلاق" : "Close"}
//               </button>
//             )}
//           </motion.div>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };
//
// export default YearPickerModal;
//