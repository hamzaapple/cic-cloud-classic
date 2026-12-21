// import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
// import { db, fallbackCourses, fallbackDepartments } from "@/lib/store";
// import { useI18n } from "@/lib/i18n";
// import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
// import { useQuery } from "@tanstack/react-query";
// import { BulkOfflineDownloadButton } from "@/components/BulkOfflineDownloadButton";
// import { DhikrTopPill } from "@/components/DhikrBanner";
// import { playBackSfx, playClickSfx } from "@/hooks/use-sfx";
// import { useEffect } from "react";
// import { setPushAudience, syncPushPreferences } from "@/lib/push-registration";
// import {
//   setStoredYear,
//   setStoredClassRoute,
//   CS_DEPT_ID,
//   AI_CYBER_DEPT_ID,
//   BACHELOR_DEPT_ID,
//   resolveDeptIdFromContext,
// } from "@/lib/year-context";
// import { coursePath } from "@/lib/utils";
//
// const YearCoursesPage = () => {
//   const { yearId } = useParams<{ yearId: string }>();
//   const [searchParams, setSearchParams] = useSearchParams();
//   const deptId = searchParams.get("dept");
//   const explicitSemester = searchParams.get("semester");
//   const { t, lang } = useI18n();
//   const isAr = lang === "ar";
//
//   const { data: departments = [] } = useQuery({
//     queryKey: ["departments"],
//     queryFn: db.getDepartments,
//     placeholderData: fallbackDepartments,
//   });
//
//   const targetDeptId = (() => {
//     if (!deptId) return null;
//     const lower = deptId.trim().toLowerCase();
//     if (lower === "cs-dept-id" || lower === "cs") return CS_DEPT_ID;
//     if (lower === "ai-cyber-dept-id" || lower === "ai_cyber" || lower === "ai" || lower === "cyber") {
//       return AI_CYBER_DEPT_ID;
//     }
//     if (lower === "bachelor" || lower === "bachelor-dept-id") return BACHELOR_DEPT_ID;
//     return deptId;
//   })();
//
//   const requiresDepartment = yearId === "1" || yearId === "2";
//   const missingRequiredDept = requiresDepartment && !targetDeptId;
//   const savedDeptFallback = missingRequiredDept ? resolveDeptIdFromContext() : null;
//
//   const { data: allCourses = [] } = useQuery({
//     queryKey: ["courses"],
//     queryFn: db.getCourses,
//     placeholderData: fallbackCourses,
//     enabled: !missingRequiredDept,
//   });
//
//   const { data: sharedCourseIds = [] } = useQuery({
//     queryKey: ["shared-courses-dept", targetDeptId],
//     queryFn: () => db.getSharedCoursesForDept(targetDeptId!),
//     enabled: Boolean(targetDeptId) && !missingRequiredDept,
//   });
//
//   const sharedSet = new Set(sharedCourseIds);
//   const baseCourses = targetDeptId
//     ? allCourses.filter((c) => c.department_id === targetDeptId || sharedSet.has(c.id))
//     : allCourses;
//
//   const yearBaseCourses = baseCourses.filter(
//     (c) =>
//       (c.academic_year || "1") === yearId &&
//       c.code !== "BACHELOR-PROG" &&
//       (yearId === "2b" || (c.department_id !== BACHELOR_DEPT_ID && c.code !== "BACH-1"))
//   );
//
//   const sem1Courses = yearBaseCourses.filter((c) => (c.semester || "2") === "1");
//   const sem2Courses = yearBaseCourses.filter((c) => (c.semester || "2") === "2");
//
//   const semesterId = explicitSemester || (sem2Courses.length > 0 ? "2" : sem1Courses.length > 0 ? "1" : "1");
//
//   useEffect(() => {
//     if (missingRequiredDept) return;
//     if (yearId === "2b") {
//       setPushAudience("bachelor");
//     }
//     if (yearId) {
//       setStoredYear(yearId);
//       const current = targetDeptId
//         ? `/year/${yearId}/courses?dept=${targetDeptId}&semester=${semesterId}`
//         : `/year/${yearId}/courses?semester=${semesterId}`;
//       setStoredClassRoute(current);
//     }
//   }, [yearId, targetDeptId, semesterId, missingRequiredDept]);
//
//   const courses = yearBaseCourses.filter(
//     (c) => !semesterId || semesterId === "all" || (c.semester || "2") === semesterId
//   );
//
//   const otherSemester = semesterId === "1" ? "2" : "1";
//   const otherSemesterCount = otherSemester === "1" ? sem1Courses.length : sem2Courses.length;
//
//   const department = departments.find((d) => d.id === deptId || d.id === targetDeptId);
//
//   useEffect(() => {
//     if (!department) return;
//     const ctx =
//       department.name_en === "CS"
//         ? "cs"
//         : department.name_en === "Bachelor"
//           ? "bachelor"
//           : "ai_cyber";
//     localStorage.setItem("cic_dept_context", ctx);
//     syncPushPreferences(ctx, yearId);
//     window.dispatchEvent(new CustomEvent("cic-dept-change", { detail: ctx }));
//   }, [department, yearId]);
//
//   const loadCourseUrls = () => db.getMaterialUrlsForCourses(courses.map((c) => c.id));
//
//   const Arrow = isAr ? ArrowLeft : ArrowRight;
//   const BackArrow = isAr ? ArrowRight : ArrowLeft;
//
//   if (missingRequiredDept) {
//     if (savedDeptFallback) {
//       const qs = new URLSearchParams();
//       qs.set("dept", savedDeptFallback);
//       if (explicitSemester) qs.set("semester", explicitSemester);
//       return <Navigate to={`/year/${yearId}/courses?${qs.toString()}`} replace />;
//     }
//     return <Navigate to={`/year/${yearId}/departments`} replace />;
//   }
//
//   return (
//     <div className="flex-1 pt-[62px]">
//       {/* Classic Header Band */}
//       <section className="bg-[#f7f7f7] dark:bg-[#212121] border-b border-border py-10">
//         <div className="classic-container">
//           <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
//             <Link
//               to={deptId ? `/year/${yearId}/semesters?dept=${deptId}` : `/year/${yearId}/semesters`}
//               onClick={playBackSfx}
//               className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-[#33afe1] transition-colors shrink-0"
//             >
//               <BackArrow className="w-3.5 h-3.5" />
//               {isAr ? "العودة للفصول الدراسية" : "Back to Semesters"}
//             </Link>
//             <div className="sm:hidden min-w-0 max-w-full">
//               <DhikrTopPill />
//             </div>
//           </div>
//
//           <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
//             <div>
//               <div className="flex flex-wrap items-center gap-2 mb-2">
//                 <span className="classic-tag">
//                   {isAr
//                     ? `الفصل الدراسي ${semesterId === "1" ? "الأول" : "الثاني"}`
//                     : `SEMESTER ${semesterId}`}
//                 </span>
//                 <span className="classic-tag-dark">
//                   {courses.length} {isAr ? "مقرر" : "COURSES"}
//                 </span>
//               </div>
//               <h1 className="text-3xl md:text-4xl font-extrabold text-foreground">
//                 {department
//                   ? isAr
//                     ? department.name_ar
//                     : department.name_en
//                   : isAr
//                     ? "المواد الدراسية"
//                     : "Courses"}
//               </h1>
//               <p className="text-sm text-muted-foreground mt-1">{t("dept.coursesIn")}</p>
//             </div>
//
//             <div className="flex flex-wrap items-center gap-2">
//               {otherSemesterCount > 0 && (
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     const next = new URLSearchParams(searchParams);
//                     next.set("semester", otherSemester);
//                     setSearchParams(next, { replace: true });
//                   }}
//                   className="classic-btn-outline text-xs py-2 px-3.5"
//                 >
//                   {isAr
//                     ? `الفصل ${otherSemester === "1" ? "الأول" : "الثاني"} (${otherSemesterCount})`
//                     : `Semester ${otherSemester} (${otherSemesterCount})`}
//                 </button>
//               )}
//               <BulkOfflineDownloadButton
//                 loadUrls={loadCourseUrls}
//                 hasContent={courses.length > 0}
//                 variant="default"
//                 label={{
//                   ar: `تحميل الفصل أوفلاين (${courses.length})`,
//                   en: `Save Semester Offline (${courses.length})`,
//                 }}
//               />
//             </div>
//           </div>
//         </div>
//       </section>
//
//       {/* Pure White Course Grid */}
//       <section className="py-12 md:py-16 bg-background">
//         <div className="classic-container">
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//             {courses.length === 0 ? (
//               <div className="col-span-full classic-card p-12 text-center space-y-4">
//                 <p className="text-sm text-muted-foreground">{t("index.noCourses")}</p>
//                 {otherSemesterCount > 0 && (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       const next = new URLSearchParams(searchParams);
//                       next.set("semester", otherSemester);
//                       setSearchParams(next, { replace: true });
//                     }}
//                     className="classic-btn-primary text-xs"
//                   >
//                     {isAr
//                       ? `عرض مقررات الفصل الدراسي ${otherSemester === "1" ? "الأول" : "الثاني"} (${otherSemesterCount} مقررات)`
//                       : `View Semester ${otherSemester} Courses (${otherSemesterCount})`}
//                   </button>
//                 )}
//               </div>
//             ) : (
//               courses.map((course) => (
//                 <Link
//                   key={course.id}
//                   to={coursePath(course, allCourses)}
//                   onClick={() => playClickSfx()}
//                   className="classic-card border-t-[5px] border-t-[#33afe1] p-6 flex flex-col justify-between group"
//                 >
//                   <div>
//                     <div className="flex items-start justify-between gap-3 mb-4">
//                       <BookOpen className="w-7 h-7 text-[#33afe1] stroke-[1.6] shrink-0" />
//                       <span className="classic-tag">{course.code}</span>
//                     </div>
//
//                     <h3 className="font-extrabold text-lg text-foreground group-hover:text-[#33afe1] transition-colors leading-snug mb-2">
//                       {course.name}
//                     </h3>
//                     {course.description && (
//                       <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed line-clamp-3">
//                         {course.description}
//                       </p>
//                     )}
//                   </div>
//
//                   <div className="mt-6 pt-3.5 border-t border-border/80 flex items-center justify-between text-xs font-bold text-[#33afe1] group-hover:text-[#353535] dark:group-hover:text-white transition-colors">
//                     <span>{t("index.openCourse")}</span>
//                     <Arrow className="w-3.5 h-3.5" />
//                   </div>
//                 </Link>
//               ))
//             )}
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// };
//
// export default YearCoursesPage;
//