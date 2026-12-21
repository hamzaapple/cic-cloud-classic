// import { Link, useParams } from "react-router-dom";
// import { db, fallbackDepartments, fallbackCourses } from "@/lib/store";
// import { useI18n } from "@/lib/i18n";
// import { ArrowLeft, ArrowRight, Monitor, Brain } from "lucide-react";
// import { useQuery } from "@tanstack/react-query";
// import { BulkOfflineDownloadButton } from "@/components/BulkOfflineDownloadButton";
// import { playBackSfx, playClickSfx } from "@/hooks/use-sfx";
// import { useEffect } from "react";
// import { setPushAudience, syncPushPreferences } from "@/lib/push-registration";
// import { setStoredYear, setStoredClassRoute, BACHELOR_DEPT_ID } from "@/lib/year-context";
//
// const DEPT_ICONS: Record<string, typeof Monitor> = {
//   CS: Monitor,
//   "AI, Cyber": Brain,
// };
//
// const YearDepartmentsPage = () => {
//   const { yearId } = useParams<{ yearId: string }>();
//   const { t, lang } = useI18n();
//   const isAr = lang === "ar";
//
//   useEffect(() => {
//     if (yearId === "2b") {
//       setPushAudience("bachelor");
//     }
//     if (yearId) {
//       setStoredYear(yearId);
//       setStoredClassRoute(`/year/${yearId}/departments`);
//     }
//   }, [yearId]);
//
//   const { data: rawDepartments } = useQuery({
//     queryKey: ["departments"],
//     queryFn: db.getDepartments,
//     initialData: fallbackDepartments,
//     placeholderData: fallbackDepartments,
//   });
//
//   const { data: rawCourses } = useQuery({
//     queryKey: ["courses"],
//     queryFn: db.getCourses,
//     initialData: fallbackCourses,
//     placeholderData: fallbackCourses,
//   });
//
//   const allDepartments =
//     Array.isArray(rawDepartments) && rawDepartments.length > 0
//       ? rawDepartments
//       : fallbackDepartments;
//   const allCourses =
//     Array.isArray(rawCourses) && rawCourses.length > 0
//       ? rawCourses
//       : fallbackCourses;
//
//   const yearCourses = allCourses.filter(
//     (c) =>
//       (c.academic_year || "1") === yearId &&
//       (yearId === "2b" ||
//         (c.department_id !== BACHELOR_DEPT_ID &&
//           c.code !== "BACH-1" &&
//           c.code !== "BACHELOR-PROG"))
//   );
//   const loadYearUrls = () => db.getMaterialUrlsForCourses(yearCourses.map((c) => c.id));
//
//   const departments =
//     yearId === "2b"
//       ? allDepartments.filter((d) => d.name_en === "Bachelor")
//       : allDepartments.filter((d) => d.name_en !== "Bachelor");
//
//   const Arrow = isAr ? ArrowLeft : ArrowRight;
//   const BackArrow = isAr ? ArrowRight : ArrowLeft;
//
//   const yearNamesAr: Record<string, string> = {
//     "1": "الفرقة الأولى",
//     "2": "الفرقة الثانية",
//     "3": "الفرقة الثالثة",
//     "4": "الفرقة الرابعة",
//     "2b": "الصف الدراسي الثاني - بكالوريا",
//   };
//   const yearNamesEn: Record<string, string> = {
//     "1": "First Year",
//     "2": "Second Year",
//     "3": "Third Year",
//     "4": "Fourth Year",
//     "2b": "Second Year - Bachelor",
//   };
//   const yearName = isAr ? yearNamesAr[yearId || ""] : yearNamesEn[yearId || ""];
//
//   return (
//     <div className="flex-1 pt-[62px]">
//       {/* Classic Solid Header Band */}
//       <section className="bg-[#f7f7f7] dark:bg-[#212121] border-b border-border py-10">
//         <div className="classic-container">
//           <Link
//             to="/?change=true"
//             onClick={() => {
//               playBackSfx();
//               sessionStorage.setItem("cic_view_all_years", "true");
//             }}
//             className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-[#33afe1] mb-5 transition-colors"
//           >
//             <BackArrow className="w-3.5 h-3.5" />
//             {isAr ? "الرجوع للرئيسية (كل الفرق)" : "Back to All Years"}
//           </Link>
//
//           <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
//             <div>
//               <span className="classic-tag mb-2">
//                 {isAr ? "اختيار القسم" : "DEPARTMENTS"}
//               </span>
//               <h1 className="text-3xl md:text-4xl font-extrabold text-foreground">
//                 {yearName}
//               </h1>
//               <p className="text-sm text-muted-foreground mt-1.5">
//                 {t("dept.selectDepartment")}
//               </p>
//             </div>
//             <BulkOfflineDownloadButton
//               loadUrls={loadYearUrls}
//               hasContent={yearCourses.length > 0}
//               variant="outline"
//               label={{ ar: "حفظ الصف كاملاً أوفلاين", en: "Save Entire Year Offline" }}
//             />
//           </div>
//         </div>
//       </section>
//
//       {/* Pure White Cards Grid */}
//       <section className="py-12 md:py-16 bg-background">
//         <div className="classic-container">
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
//             {departments.map((dept, idx) => {
//               const Icon = DEPT_ICONS[dept.name_en] || Monitor;
//               const isPrimaryBar = idx === 0;
//               return (
//                 <Link
//                   key={dept.id}
//                   to={`/year/${yearId}/semesters?dept=${dept.id}`}
//                   onClick={() => {
//                     playClickSfx();
//                     const deptContext =
//                       dept.name_en === "CS"
//                         ? "cs"
//                         : dept.name_en === "Bachelor"
//                           ? "bachelor"
//                           : "ai_cyber";
//                     localStorage.setItem("cic_dept_context", deptContext);
//                     syncPushPreferences(deptContext, yearId);
//                     window.dispatchEvent(
//                       new CustomEvent("cic-dept-change", { detail: deptContext })
//                     );
//                   }}
//                   className="classic-card overflow-hidden flex flex-col justify-between group"
//                 >
//                   <div
//                     className={`h-[8px] w-full ${
//                       isPrimaryBar ? "bg-[#33afe1]" : "bg-[#1a1a1a] dark:bg-[#4a4a4a]"
//                     }`}
//                   />
//                   <div className="p-8 flex flex-col items-center text-center">
//                     <Icon className="w-12 h-12 text-[#33afe1] stroke-[1.6] mb-4" />
//                     <h3 className="font-extrabold text-xl text-foreground group-hover:text-[#33afe1] transition-colors mb-2">
//                       {isAr ? dept.name_ar : dept.name_en}
//                     </h3>
//                     <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#33afe1] group-hover:text-[#353535] dark:group-hover:text-white transition-colors">
//                       <span>{isAr ? "تصفح الفصول الدراسية" : "Browse Semesters"}</span>
//                       <Arrow className="w-3.5 h-3.5" />
//                     </span>
//                   </div>
//                 </Link>
//               );
//             })}
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// };
//
// export default YearDepartmentsPage;
//