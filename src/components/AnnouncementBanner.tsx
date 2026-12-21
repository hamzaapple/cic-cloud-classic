// import { useState, useEffect, useMemo, useRef } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { AlertCircle, Clock, Volume2, X, Sparkles } from "lucide-react";
// import { useQuery } from "@tanstack/react-query";
// import { db, fallbackCourses, fallbackDepartments, type Course } from "@/lib/store";
// import { useI18n } from "@/lib/i18n";
// import { useYear } from "@/hooks/use-year";
// import { useNavigate } from "react-router-dom";
// import { openLink, extractFirstUrl, parseDeadlineDate } from "@/lib/utils";
//
// const BANNER_STALE_MS = 5 * 60 * 1000; // 5 minutes
// const BANNER_POLL_MS = 10 * 60 * 1000; // 10 minutes
// const ITEM_ROTATE_MS = 7_500; // 7.5s per item
// const SESSION_DISMISS_KEY = "cic_banner_dismissed_v1";
//
// const AnnouncementBanner = () => {
//   const { lang } = useI18n();
//   const navigate = useNavigate();
//   const { year } = useYear();
//   const [deptContext, setDeptContext] = useState<string | null>(() =>
//     typeof localStorage !== "undefined" ? localStorage.getItem("cic_dept_context") : null
//   );
//   const [currentIndex, setCurrentIndex] = useState(0);
//
//   const [urgentDismissed, setUrgentDismissed] = useState(false);
//   const [normalDismissed, setNormalDismissed] = useState(() => {
//     try {
//       return sessionStorage.getItem(SESSION_DISMISS_KEY) === "1";
//     } catch {
//       return false;
//     }
//   });
//
//   const urgentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
//   const normalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
//
//   useEffect(() => {
//     const onDeptChange = () => {
//       setDeptContext(localStorage.getItem("cic_dept_context"));
//     };
//     window.addEventListener("cic-dept-change", onDeptChange);
//     return () => window.removeEventListener("cic-dept-change", onDeptChange);
//   }, []);
//
//   // Lightweight ~3 KB banner feed (replaces fetching all 820 materials = 600 KB on every page!)
//   const { data: feed } = useQuery({
//     queryKey: ["banner-feed"],
//     queryFn: db.getBannerFeed,
//     staleTime: BANNER_STALE_MS,
//     refetchInterval: BANNER_POLL_MS,
//     refetchIntervalInBackground: false,
//   });
//
//   const { data: courses = [] } = useQuery({
//     queryKey: ["courses"],
//     queryFn: db.getCourses,
//     placeholderData: fallbackCourses,
//     staleTime: BANNER_STALE_MS,
//   });
//
//   const { data: departments = [] } = useQuery({
//     queryKey: ["departments"],
//     queryFn: db.getDepartments,
//     placeholderData: fallbackDepartments,
//     staleTime: 15 * 60 * 1000,
//   });
//
//   const { announcements, urgentAssignments, recentUpdates } = useMemo(() => {
//     const rawAnnouncements = feed?.announcements || [];
//     const rawUrgent = feed?.urgentAssignments || [];
//     const rawRecent = feed?.recentMaterials || [];
//
//     const courseById = new Map<string, Course>();
//     for (const c of courses) courseById.set(c.id, c);
//
//     const deptById = new Map(departments.map((d) => [d.id, d]));
//
//     const courseMatchesUser = (course?: Course | null) => {
//       if (!course || course.code === "BACHELOR-PROG") return false;
//       if (year && year !== "all" && (course.academic_year || "1") !== year) return false;
//
//       if (deptContext && deptContext !== "all" && course.department_id) {
//         const courseDept = deptById.get(course.department_id);
//         if (courseDept) {
//           const isCs = courseDept.name_en === "CS";
//           if (deptContext === "cs" && !isCs) return false;
//           if (deptContext === "ai_cyber" && isCs) return false;
//           if (deptContext === "bachelor" && courseDept.name_en !== "Bachelor") return false;
//         }
//       }
//       return true;
//     };
//
//     const filteredAnns = rawAnnouncements.filter((a) => {
//       const yearMatch = !a.target_year || a.target_year === "all" || a.target_year === year;
//       const deptMatch = !a.target_dept || a.target_dept === "all" || a.target_dept === deptContext;
//       return yearMatch && deptMatch;
//     });
//
//     const nowMs = Date.now();
//     const urgent = rawUrgent
//       .map((m) => {
//         const course = courseById.get(m.course_id);
//         if (!courseMatchesUser(course)) return null;
//         const deadline = parseDeadlineDate(m.deadline);
//         if (!deadline) return null;
//         const diffMs = deadline.getTime() - nowMs;
//         const minutesLeft = Math.floor(diffMs / 60_000);
//         if (minutesLeft <= 0 || minutesLeft > 24 * 60) return null;
//         return {
//           id: m.id,
//           courseId: m.course_id,
//           categoryId: m.category_id,
//           title: m.title,
//           course: course ? (lang === "ar" ? course.name : course.code) : "",
//           hoursLeft: Math.floor(minutesLeft / 60),
//           minutesLeft,
//         };
//       })
//       .filter((m): m is NonNullable<typeof m> => Boolean(m))
//       .sort((a, b) => a.minutesLeft - b.minutesLeft);
//
//     const recent: Array<{ id: string; title: string; course: string; courseId: string }> = [];
//     for (const m of rawRecent) {
//       if (recent.length >= 3) break;
//       const course = courseById.get(m.course_id);
//       if (!courseMatchesUser(course)) continue;
//       recent.push({
//         id: m.id,
//         title: m.pdf_display_name || m.title,
//         course: course ? (lang === "ar" ? course.name : course.code) : "",
//         courseId: m.course_id,
//       });
//     }
//
//     return {
//       announcements: filteredAnns,
//       urgentAssignments: urgent,
//       recentUpdates: recent,
//     };
//   }, [feed, courses, departments, year, deptContext, lang]);
//
//   const allItems = useMemo(
//     () => [
//       ...urgentAssignments.map((a) => ({
//         type: "assignment",
//         id: `ass-${a.id}`,
//         content:
//           lang === "ar"
//             ? `عاجل: تكليف "${a.title}" في مادة ${a.course} ينتهي خلال ${a.hoursLeft > 0 ? a.hoursLeft + " ساعة" : a.minutesLeft + " دقيقة"}!`
//             : `Urgent: Assignment "${a.title}" in ${a.course} is due in ${a.hoursLeft > 0 ? a.hoursLeft + " hours" : a.minutesLeft + " minutes"}!`,
//         icon: Clock,
//         color: "text-red-500",
//         bg: "bg-red-950/90 dark:bg-red-950/95 border-red-500/50 text-red-50 font-medium",
//         pulse: true,
//         link: `/course/${a.courseId}?material=${encodeURIComponent(a.id)}${a.categoryId ? `&category=${encodeURIComponent(a.categoryId)}` : ""}` as
//           | string
//           | null
//           | undefined,
//         customColor: undefined as string | undefined,
//       })),
//       ...announcements.map((a) => {
//         const isUrgent = a.content.startsWith("[URGENT]");
//         return {
//           type: "announcement",
//           id: `ann-${a.id}`,
//           content: isUrgent ? a.content.replace("[URGENT] ", "") : a.content,
//           icon: isUrgent ? AlertCircle : Volume2,
//           color: isUrgent ? "text-red-500" : "text-primary",
//           bg: isUrgent
//             ? "bg-red-950/90 border-red-500/50 text-red-50 font-medium"
//             : "bg-card/95 border-primary/30 text-foreground",
//           pulse: isUrgent,
//           link: a.link || extractFirstUrl(a.content),
//           customColor: a.color,
//         };
//       }),
//       ...recentUpdates.map((u) => ({
//         type: "update",
//         id: `upd-${u.id}`,
//         content:
//           lang === "ar"
//             ? `جديد في ${u.course}: "${u.title}" — اضغط للعرض`
//             : `New in ${u.course}: "${u.title}" — Tap to view`,
//         icon: Sparkles,
//         color: "text-amber-500",
//         bg: "bg-card/95 border-amber-500/40 text-foreground font-medium",
//         pulse: false,
//         link: `/course/${u.courseId}`,
//         customColor: undefined as string | undefined,
//       })),
//     ],
//     [urgentAssignments, announcements, recentUpdates, lang]
//   );
//
//   const urgentBannerItems = allItems.filter((i) => i.pulse);
//   const normalBannerItems = allItems.filter((i) => !i.pulse);
//
//   useEffect(() => {
//     if (urgentBannerItems.length <= 1 && normalBannerItems.length <= 1) return;
//     const timer = setInterval(() => {
//       setCurrentIndex((prev) => prev + 1);
//     }, ITEM_ROTATE_MS);
//     return () => clearInterval(timer);
//   }, [urgentBannerItems.length, normalBannerItems.length]);
//
//   // Auto-dismiss after viewing all items (minimum 12s, scales with count)
//   useEffect(() => {
//     if (urgentBannerItems.length === 0 || urgentDismissed) return;
//     const duration = Math.max(15_000, urgentBannerItems.length * ITEM_ROTATE_MS);
//     urgentTimerRef.current = setTimeout(() => setUrgentDismissed(true), duration);
//     return () => {
//       if (urgentTimerRef.current) clearTimeout(urgentTimerRef.current);
//     };
//   }, [urgentBannerItems.length, urgentDismissed]);
//
//   useEffect(() => {
//     if (normalBannerItems.length === 0 || normalDismissed) return;
//     const duration = Math.max(12_000, Math.min(24_000, normalBannerItems.length * ITEM_ROTATE_MS));
//     normalTimerRef.current = setTimeout(() => setNormalDismissed(true), duration);
//     return () => {
//       if (normalTimerRef.current) clearTimeout(normalTimerRef.current);
//     };
//   }, [normalBannerItems.length, normalDismissed]);
//
//   if (allItems.length === 0) return null;
//
//   const urgentCurrent =
//     !urgentDismissed && urgentBannerItems.length > 0
//       ? urgentBannerItems[currentIndex % urgentBannerItems.length]
//       : null;
//   const normalCurrent =
//     !normalDismissed && normalBannerItems.length > 0 && !urgentCurrent
//       ? normalBannerItems[currentIndex % normalBannerItems.length]
//       : null;
//
//   const activeItem = urgentCurrent || normalCurrent;
//   if (!activeItem) return null;
//
//   const ActiveIcon = activeItem.icon;
//   const activeGroup = urgentCurrent ? urgentBannerItems : normalBannerItems;
//
//   const handleDismiss = (e: React.MouseEvent) => {
//     e.stopPropagation();
//     if (urgentCurrent) {
//       setUrgentDismissed(true);
//     } else {
//       setNormalDismissed(true);
//       try {
//         sessionStorage.setItem(SESSION_DISMISS_KEY, "1");
//       } catch {}
//     }
//   };
//
//   // Bottom-center non-overlapping compact toast (never covers H1 titles or Back buttons on desktop/mobile!)
//   return (
//     <div className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:start-1/2 sm:-translate-x-1/2 rtl:sm:translate-x-1/2 z-40 flex justify-center pointer-events-none">
//       <AnimatePresence mode="wait">
//         <motion.div
//           key={activeItem.id}
//           initial={{ opacity: 0, y: 18, scale: 0.97 }}
//           animate={{ opacity: 1, y: 0, scale: 1 }}
//           exit={{ opacity: 0, y: 12, scale: 0.97 }}
//           transition={{ duration: 0.22, ease: "easeOut" }}
//           className={`pointer-events-auto border rounded-[4px] px-3.5 py-2.5 flex items-center gap-2.5 w-full sm:w-auto sm:max-w-lg shadow-lg border-s-[4px] border-s-[#33afe1] ${activeItem.bg} ${
//             activeItem.link ? "cursor-pointer hover:brightness-105 transition-all" : ""
//           }`}
//           style={
//             activeItem.customColor
//               ? {
//                   borderColor: `${activeItem.customColor}55`,
//                 }
//               : undefined
//           }
//           onClick={() => {
//             if (activeItem.link) openLink(activeItem.link, navigate);
//           }}
//         >
//           <div
//             className={`p-1.5 rounded-xl bg-background/80 shrink-0 ${activeItem.color}`}
//             style={activeItem.customColor ? { color: activeItem.customColor } : undefined}
//           >
//             <ActiveIcon className="w-4 h-4" />
//           </div>
//
//           <p className="text-xs sm:text-[13px] leading-snug flex-1 min-w-0 line-clamp-2">
//             {activeItem.content}
//           </p>
//
//           {activeGroup.length > 1 && (
//             <div className="hidden sm:flex items-center gap-1 shrink-0">
//               {activeGroup.map((_, i) => (
//                 <span
//                   key={i}
//                   className={`w-1.5 h-1.5 rounded-full transition-all ${
//                     i === currentIndex % activeGroup.length ? "bg-primary scale-125" : "bg-muted-foreground/30"
//                   }`}
//                 />
//               ))}
//             </div>
//           )}
//
//           <button
//             type="button"
//             onClick={handleDismiss}
//             aria-label={lang === "ar" ? "إغلاق التنبيه" : "Dismiss alert"}
//             className="p-1.5 rounded-lg hover:bg-secondary/70 transition-colors shrink-0 cursor-pointer"
//           >
//             <X className="w-3.5 h-3.5 opacity-75" />
//           </button>
//         </motion.div>
//       </AnimatePresence>
//     </div>
//   );
// };
//
// export default AnnouncementBanner;
//