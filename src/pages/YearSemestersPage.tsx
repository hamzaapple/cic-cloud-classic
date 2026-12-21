// import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
// import { useI18n } from "@/lib/i18n";
// import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";
// import { playBackSfx, playClickSfx } from "@/hooks/use-sfx";
// import { useEffect } from "react";
// import { useQuery } from "@tanstack/react-query";
// import { db, fallbackCourses, fallbackDepartments } from "@/lib/store";
// import { setPushAudience } from "@/lib/push-registration";
// import {
//   setStoredYear,
//   setStoredClassRoute,
//   CS_DEPT_ID,
//   AI_CYBER_DEPT_ID,
//   BACHELOR_DEPT_ID,
//   resolveDeptIdFromContext,
// } from "@/lib/year-context";
//
// const SEMESTERS = [
//   { id: "1", name_ar: "الفصل الدراسي الأول", name_en: "First Semester", code: "TERM 01" },
//   { id: "2", name_ar: "الفصل الدراسي الثاني", name_en: "Second Semester", code: "TERM 02" },
// ];
//
// const YearSemestersPage = () => {
//   const { yearId } = useParams<{ yearId: string }>();
//   const [searchParams] = useSearchParams();
//   const deptId = searchParams.get("dept");
//   const { lang } = useI18n();
//   const isAr = lang === "ar";
//
//   const resolvedDeptId =
//     deptId === "cs-dept-id" || deptId === "cs"
//       ? CS_DEPT_ID
//       : deptId === "ai-cyber-dept-id" || deptId === "ai_cyber"
//         ? AI_CYBER_DEPT_ID
//         : deptId;
//
//   const requiresDepartment = yearId === "1" || yearId === "2";
//   const missingRequiredDept = requiresDepartment && !resolvedDeptId;
//   const savedDeptFallback = missingRequiredDept ? resolveDeptIdFromContext() : null;
//
//   useEffect(() => {
//     if (missingRequiredDept) return;
//     if (yearId === "2b") {
//       setPushAudience("bachelor");
//     }
//     if (yearId) {
//       setStoredYear(yearId);
//       const current = resolvedDeptId
//         ? `/year/${yearId}/semesters?dept=${resolvedDeptId}`
//         : `/year/${yearId}/semesters`;
//       setStoredClassRoute(current);
//     }
//   }, [yearId, resolvedDeptId, missingRequiredDept]);
//
//   const { data: allDepartments = [] } = useQuery({
//     queryKey: ["departments"],
//     queryFn: db.getDepartments,
//     placeholderData: fallbackDepartments,
//     enabled: !missingRequiredDept,
//   });
//
//   const { data: allCourses = [] } = useQuery({
//     queryKey: ["courses"],
//     queryFn: db.getCourses,
//     placeholderData: fallbackCourses,
//     enabled: !missingRequiredDept,
//   });
//
//   const { data: sharedCourseIds = [] } = useQuery({
//     queryKey: ["shared-courses-dept", resolvedDeptId],
//     queryFn: () => db.getSharedCoursesForDept(resolvedDeptId!),
//     enabled: Boolean(resolvedDeptId) && !missingRequiredDept,
//   });
//
//   const sharedSet = new Set(sharedCourseIds);
//   const currentDept = allDepartments.find((d) => d.id === resolvedDeptId || d.id === deptId);
//
//   const getSemCount = (semId: string) =>
//     allCourses.filter(
//       (c) =>
//         (c.academic_year || "1") === yearId &&
//         c.code !== "BACHELOR-PROG" &&
//         (yearId === "2b" || (c.department_id !== BACHELOR_DEPT_ID && c.code !== "BACH-1")) &&
//         (c.semester || "2") === semId &&
//         (!resolvedDeptId || c.department_id === resolvedDeptId || sharedSet.has(c.id))
//     ).length;
//
//   const Arrow = isAr ? ArrowLeft : ArrowRight;
//   const BackArrow = isAr ? ArrowRight : ArrowLeft;
//
//   if (missingRequiredDept) {
//     if (savedDeptFallback) {
//       return <Navigate to={`/year/${yearId}/semesters?dept=${savedDeptFallback}`} replace />;
//     }
//     return <Navigate to={`/year/${yearId}/departments`} replace />;
//   }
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
//       <section className="bg-[#f7f7f7] dark:bg-[#212121] border-b border-border py-10">
//         <div className="classic-container">
//           {deptId ? (
//             <Link
//               to={`/year/${yearId}/departments`}
//               onClick={playBackSfx}
//               className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-[#33afe1] mb-5 transition-colors"
//             >
//               <BackArrow className="w-3.5 h-3.5" />
//               {isAr ? "العودة للأقسام" : "Back to Departments"}
//             </Link>
//           ) : (
//             <Link
//               to="/?change=true"
//               onClick={() => {
//                 playBackSfx();
//                 sessionStorage.setItem("cic_view_all_years", "true");
//               }}
//               className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-[#33afe1] mb-5 transition-colors"
//             >
//               <BackArrow className="w-3.5 h-3.5" />
//               {isAr ? "الرجوع للرئيسية (كل الفرق)" : "Back to All Years"}
//             </Link>
//           )}
//
//           <div className="flex flex-wrap items-center gap-2 mb-2">
//             <span className="classic-tag">
//               {isAr ? "الفصول الدراسية" : "SEMESTERS"}
//             </span>
//             {currentDept && (
//               <span className="classic-tag-dark">
//                 {isAr ? currentDept.name_ar : currentDept.name_en}
//               </span>
//             )}
//           </div>
//           <h1 className="text-3xl md:text-4xl font-extrabold text-foreground">
//             {yearName}
//           </h1>
//           <p className="text-sm text-muted-foreground mt-1.5">
//             {isAr ? "اختر الفصل الدراسي لعرض المقررات والمحاضرات" : "Select a semester to browse courses"}
//           </p>
//         </div>
//       </section>
//
//       <section className="py-12 md:py-16 bg-background">
//         <div className="classic-container">
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
//             {SEMESTERS.map((semester, idx) => {
//               const targetUrl = deptId
//                 ? `/year/${yearId}/courses?dept=${deptId}&semester=${semester.id}`
//                 : `/year/${yearId}/courses?semester=${semester.id}`;
//               const count = getSemCount(semester.id);
//
//               return (
//                 <Link
//                   key={semester.id}
//                   to={targetUrl}
//                   onClick={() => playClickSfx()}
//                   className="classic-card overflow-hidden flex flex-col justify-between group"
//                 >
//                   <div
//                     className={`h-[8px] w-full ${
//                       idx === 1 ? "bg-[#33afe1]" : "bg-[#1a1a1a] dark:bg-[#4a4a4a]"
//                     }`}
//                   />
//                   <div className="p-8 flex flex-col items-center text-center">
//                     <span
//                       translate="no"
//                       className="notranslate font-latin text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground mb-3"
//                     >
//                       {semester.code}
//                     </span>
//                     <CalendarDays className="w-11 h-11 text-[#33afe1] stroke-[1.6] mb-3.5" />
//                     <h3 className="font-extrabold text-xl text-foreground group-hover:text-[#33afe1] transition-colors mb-2">
//                       {isAr ? semester.name_ar : semester.name_en}
//                     </h3>
//                     <span className="mt-1 text-xs font-semibold px-3 py-1 rounded-[3px] bg-[#f5f5f5] dark:bg-[#2f2f2f] text-muted-foreground border border-border">
//                       {count > 0
//                         ? isAr
//                           ? `${count} مقررات متاحة`
//                           : `${count} courses available`
//                         : isAr
//                           ? "لا توجد مقررات حالياً"
//                           : "No courses yet"}
//                     </span>
//                     <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#33afe1]">
//                       <span>{isAr ? "عرض المقررات" : "Open Courses"}</span>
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
// export default YearSemestersPage;
//