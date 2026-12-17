import { motion, type Variants } from "framer-motion";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { db, fallbackCourses, fallbackDepartments } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { BulkOfflineDownloadButton } from "@/components/BulkOfflineDownloadButton";
import { DhikrTopPill } from "@/components/DhikrBanner";
import { playBackSfx, playClickSfx } from "@/hooks/use-sfx";
import { useEffect } from "react";
import { setPushAudience, syncPushPreferences } from "@/lib/push-registration";
import {
  setStoredYear,
  setStoredClassRoute,
  CS_DEPT_ID,
  AI_CYBER_DEPT_ID,
  BACHELOR_DEPT_ID,
  resolveDeptIdFromContext,
} from "@/lib/year-context";
import { coursePath } from "@/lib/utils";

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } }
};
const item: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" as const } }
};

const YearCoursesPage = () => {
  const { yearId } = useParams<{ yearId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const deptId = searchParams.get("dept");
  const explicitSemester = searchParams.get("semester");
  const { t, lang } = useI18n();

  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: db.getDepartments,
    placeholderData: fallbackDepartments,
  });

  const targetDeptId = (() => {
    if (!deptId) return null;
    const lower = deptId.trim().toLowerCase();
    if (lower === "cs-dept-id" || lower === "cs") return CS_DEPT_ID;
    if (lower === "ai-cyber-dept-id" || lower === "ai_cyber" || lower === "ai" || lower === "cyber") {
      return AI_CYBER_DEPT_ID;
    }
    if (lower === "bachelor" || lower === "bachelor-dept-id") return BACHELOR_DEPT_ID;
    return deptId;
  })();

  // Years 1 & 2 have separate departments (CS vs AI & Cyber) — never mix departments when ?dept= is omitted
  const requiresDepartment = yearId === "1" || yearId === "2";
  const missingRequiredDept = requiresDepartment && !targetDeptId;
  const savedDeptFallback = missingRequiredDept ? resolveDeptIdFromContext() : null;

  const { data: allCourses = [] } = useQuery({
    queryKey: ["courses"],
    queryFn: db.getCourses,
    placeholderData: fallbackCourses,
    enabled: !missingRequiredDept,
  });

  // Also include courses explicitly shared with this department via shared_department_courses!
  const { data: sharedCourseIds = [] } = useQuery({
    queryKey: ["shared-courses-dept", targetDeptId],
    queryFn: () => db.getSharedCoursesForDept(targetDeptId!),
    enabled: Boolean(targetDeptId) && !missingRequiredDept,
  });

  const sharedSet = new Set(sharedCourseIds);
  const baseCourses = targetDeptId
    ? allCourses.filter(c => c.department_id === targetDeptId || sharedSet.has(c.id))
    : allCourses;

  const yearBaseCourses = baseCourses.filter(c =>
    (c.academic_year || "1") === yearId &&
    c.code !== "BACHELOR-PROG" &&
    (yearId === "2b" || (c.department_id !== BACHELOR_DEPT_ID && c.code !== "BACH-1"))
  );

  const sem1Courses = yearBaseCourses.filter(c => (c.semester || "2") === "1");
  const sem2Courses = yearBaseCourses.filter(c => (c.semester || "2") === "2");

  // Smart default when ?semester= is omitted: pick the semester that actually has courses (fixes Year 2 default!)
  const semesterId = explicitSemester || (sem2Courses.length > 0 ? "2" : sem1Courses.length > 0 ? "1" : "1");

  useEffect(() => {
    if (missingRequiredDept) return;
    if (yearId === "2b") {
      setPushAudience("bachelor");
    }
    if (yearId) {
      setStoredYear(yearId);
      const current = targetDeptId
        ? `/year/${yearId}/courses?dept=${targetDeptId}&semester=${semesterId}`
        : `/year/${yearId}/courses?semester=${semesterId}`;
      setStoredClassRoute(current);
    }
  }, [yearId, targetDeptId, semesterId, missingRequiredDept]);

  const courses = yearBaseCourses.filter(c =>
    !semesterId || semesterId === "all" || (c.semester || "2") === semesterId
  );

  const otherSemester = semesterId === "1" ? "2" : "1";
  const otherSemesterCount = otherSemester === "1" ? sem1Courses.length : sem2Courses.length;

  const department = departments.find(d => d.id === deptId || d.id === targetDeptId);

  // Save department context for schedule page and notifications (proper useEffect, handles Bachelor too!)
  useEffect(() => {
    if (!department) return;
    const ctx =
      department.name_en === "CS"
        ? "cs"
        : department.name_en === "Bachelor"
          ? "bachelor"
          : "ai_cyber";
    localStorage.setItem("cic_dept_context", ctx);
    syncPushPreferences(ctx, yearId);
    window.dispatchEvent(new CustomEvent("cic-dept-change", { detail: ctx }));
  }, [department, yearId]);

  const loadCourseUrls = () => db.getMaterialUrlsForCourses(courses.map(c => c.id));

  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;
  const BackArrow = lang === "ar" ? ArrowRight : ArrowLeft;

  if (missingRequiredDept) {
    if (savedDeptFallback) {
      const qs = new URLSearchParams();
      qs.set("dept", savedDeptFallback);
      if (explicitSemester) qs.set("semester", explicitSemester);
      return <Navigate to={`/year/${yearId}/courses?${qs.toString()}`} replace />;
    }
    return <Navigate to={`/year/${yearId}/departments`} replace />;
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="container mx-auto max-w-5xl">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-wrap items-center justify-between gap-2 mb-6">
          {deptId ? (
            <Link to={`/year/${yearId}/semesters?dept=${deptId}`} onClick={playBackSfx} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors shrink-0">
              <BackArrow className="w-4 h-4" /> {lang === "ar" ? "العودة للفصول" : "Back to Semesters"}
            </Link>
          ) : (
            <Link to={`/year/${yearId}/semesters`} onClick={playBackSfx} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors shrink-0">
              <BackArrow className="w-4 h-4" /> {lang === "ar" ? "العودة للفصول" : "Back to Semesters"}
            </Link>
          )}
          <div className="sm:hidden min-w-0 max-w-full">
            <DhikrTopPill />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            {department ? (lang === "ar" ? department.name_ar : department.name_en) : (lang === "ar" ? "المواد الدراسية" : "Courses")}
          </h1>
          <p className="text-muted-foreground mb-4">{t("dept.coursesIn")}</p>
          
          <div className="flex justify-center">
            <BulkOfflineDownloadButton 
              loadUrls={loadCourseUrls}
              hasContent={courses.length > 0}
              label={{
                ar: `تحميل الفصل الدراسي ${semesterId === "1" ? "الأول" : "الثاني"} أوفلاين (${courses.length} مقرر)`,
                en: `Download Semester ${semesterId} Offline (${courses.length} courses)`,
              }}
            />
          </div>
        </motion.div>

        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {courses.length === 0 ? (
            <div className="col-span-full text-center py-16 space-y-4 text-muted-foreground">
              <p>{t("index.noCourses")}</p>
              {otherSemesterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    const next = new URLSearchParams(searchParams);
                    next.set("semester", otherSemester);
                    setSearchParams(next, { replace: true });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {lang === "ar"
                    ? `عرض مقررات الفصل الدراسي ${otherSemester === "1" ? "الأول" : "الثاني"} (${otherSemesterCount} مقررات)`
                    : `View Semester ${otherSemester} Courses (${otherSemesterCount})`}
                </button>
              )}
            </div>
          ) : (
            courses.map((course) =>
              <motion.div key={course.id} variants={item}>
                <Link to={coursePath(course, allCourses)} onClick={() => playClickSfx()}>
                  <motion.div
                    whileHover={{ y: -6, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="glass-card rounded-2xl p-6 md:p-8 h-full group relative overflow-hidden flex flex-col">
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500"
                      style={{
                        background: `radial-gradient(circle at top right, hsl(${course.color}), transparent 70%)`,
                      }}
                    />
                    <div className="relative z-10 flex-1 flex flex-col h-full">
                      <div className="flex justify-end mb-6">
                        <div
                          className="px-4 py-1.5 rounded-full flex items-center justify-center text-xs font-bold shadow-sm"
                          style={{ background: `hsl(${course.color} / 0.15)`, color: `hsl(${course.color})` }}>
                          {course.code}
                        </div>
                      </div>
                      
                      <div className="text-start flex-1 mb-8">
                        <h3 className="font-display font-semibold text-xl mb-3 text-foreground leading-tight">
                          {course.name}
                        </h3>
                        {course.description && (
                          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                            {course.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-1.5 text-sm font-medium transition-colors mt-auto opacity-80 group-hover:opacity-100" style={{ color: `hsl(${course.color})` }}>
                         <Arrow className="w-4 h-4" /> {t("index.openCourse")}
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            )
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default YearCoursesPage;
