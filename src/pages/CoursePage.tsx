// import { Alert, AlertDescription } from "@/components/ui/alert";
// import { Info, ArrowDownToLine } from "lucide-react"; // أيقونة للتنبيه
// import { useParams, useSearchParams, useNavigate } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";
// import { useState, useEffect, useRef, useMemo } from "react";
// import { db, categoriesForDepartment, fallbackCourses, fallbackCategories } from "@/lib/store";
// import { useI18n } from "@/lib/i18n";
// import { useQuery } from "@tanstack/react-query";
// import MaterialCard from "@/components/MaterialCard";
// import { BulkOfflineDownloadButton } from "@/components/BulkOfflineDownloadButton";
// import { DhikrTopPill } from "@/components/DhikrBanner";
// import { ArrowRight, ArrowLeft, ChevronLeft, ChevronRight, FolderDown, Share2, Code2, Cpu, FlaskConical, HardDrive, Sparkles, Terminal, Trophy } from "lucide-react";
// import {
//   loadCSharpCompletedIds,
//   CSHARP_W3_LESSONS_TOTAL,
//   loadCCompletedIds,
//   C_LESSONS_TOTAL,
//   loadAsmCompletedIds,
//   ASM_LESSONS_TOTAL,
//   loadPhysicsLabCompletedIds,
//   PHYSICS_LAB_EXPERIMENTS_TOTAL,
//   loadFpCompletedIds,
//   FP_LESSONS_TOTAL,
// } from "@/lib/csharp-progress";
// import { toast } from "sonner";
// import { playBackSfx, playClickSfx } from "@/hooks/use-sfx";
// import { slugify, findCourseBySlug, coursePath } from "@/lib/utils";
// import { useSeo, buildBreadcrumbJsonLd, SITE_NAME, SITE_ORIGIN } from "@/lib/seo";
// import { toR2ViewUrl } from "@/lib/r2";
// import { isOfflineCacheableUrl } from "@/lib/cloudinary";
//
//
// const CoursePage = () => {
//   const { id, yearId, semesterId, courseSlug, categorySlug } = useParams<{ id?: string, yearId?: string, semesterId?: string, courseSlug?: string, categorySlug?: string }>();
//   const { t, tCourse, lang } = useI18n();
//   const navigate = useNavigate();
//   const [searchParams, setSearchParams] = useSearchParams();
//
//   const { data: courses = [], isFetching: isFetchingCourses } = useQuery({
//     queryKey: ["courses"],
//     queryFn: db.getCourses,
//     placeholderData: fallbackCourses,
//   });
//   
//   const course = id
//     ? courses.find(c => c.id === id)
//     : (yearId && semesterId && courseSlug ? findCourseBySlug(courses, yearId, semesterId, courseSlug) : undefined);
//
//   const { data: allMaterials = [], isLoading: isLoadingMaterials } = useQuery({ 
//     queryKey: ["materials", course?.id], 
//     queryFn: () => db.getMaterials(course?.id),
//     enabled: !!course?.id
//   });
//   
//   const { data: allCategories = [] } = useQuery({
//     queryKey: ["material_categories"],
//     queryFn: db.getCategories,
//     placeholderData: fallbackCategories,
//   });
//   const tabsScrollRef = useRef<HTMLDivElement>(null);
//
//   // Categories scoped to this course's department and academic year (memoized for stable effect deps)
//   const categories = useMemo(
//     () => categoriesForDepartment(allCategories, course?.department_id ?? null, course?.academic_year ?? null),
//     [allCategories, course?.department_id, course?.academic_year]
//   );
//
//   const activeCategoryBySlug = categories.find(c => slugify(c.name_en) === categorySlug || slugify(c.name_ar) === categorySlug);
//   const activeCategoryIdRaw = activeCategoryBySlug?.id || searchParams.get("category") || null;
//   const defaultCategory = categories.find(c => allMaterials.some(m => !m.archived && m.category_id === c.id))?.id || categories[0]?.id || "";
//   const activeCategory = activeCategoryIdRaw || defaultCategory;
//
//   useSeo(
//     course
//       ? (() => {
//           const canonicalPath = coursePath(course, courses);
//           const codeSuffix = course.code ? ` (${course.code})` : "";
//           const catSuffix = activeCategoryBySlug
//             ? ` — ${lang === "ar" ? activeCategoryBySlug.name_ar : activeCategoryBySlug.name_en}`
//             : "";
//           const yearNum = course.academic_year || "1";
//           const semLabel =
//             (course.semester || "1") === "1"
//               ? lang === "ar"
//                 ? "الترم الأول"
//                 : "Term 1"
//               : lang === "ar"
//                 ? "الترم الثاني"
//                 : "Term 2";
//           const title = `${course.name}${codeSuffix}${catSuffix} | CIC Cloud`;
//           const description =
//             (lang === "ar" ? course.description_ar : course.description)?.trim() ||
//             (lang === "ar"
//               ? `محاضرات، سكاشن، ملخصات ومراجعات مادة ${course.name}${codeSuffix} (الفرقة ${yearNum} — ${semLabel}) على منصة CIC Cloud التعليمية.`
//               : `Lectures, sections, notes, and study materials for ${course.name}${codeSuffix} (Year ${yearNum} — ${semLabel}) on CIC Cloud.`);
//           return {
//             title,
//             description,
//             keywords: `${course.name}, ${course.code || ""}, محاضرات ${course.name}, سكاشن ${course.name}, CIC Cloud`,
//             canonicalPath,
//             jsonLd: [
//               {
//                 "@context": "https://schema.org",
//                 "@type": "Course",
//                 name: course.name,
//                 courseCode: course.code || undefined,
//                 description,
//                 inLanguage: ["ar", "en"],
//                 isAccessibleForFree: true,
//                 url: `${SITE_ORIGIN}${canonicalPath}`,
//                 provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//               },
//               buildBreadcrumbJsonLd([
//                 { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
//                 { name: lang === "ar" ? `الفرقة ${yearNum}` : `Year ${yearNum}`, path: `/year/${yearNum}/courses` },
//                 { name: `${course.name}${codeSuffix}`, path: canonicalPath },
//               ]),
//             ],
//           };
//         })()
//       : !isFetchingCourses && courses.length > 0
//         ? {
//             title: lang === "ar" ? "المقرر غير موجود | CIC Cloud" : "Course Not Found | CIC Cloud",
//             description: lang === "ar" ? "لم يتم العثور على المقرر المطلوب على منصة CIC Cloud." : "Requested course not found on CIC Cloud.",
//             canonicalPath: "/",
//             robots: "noindex, nofollow",
//             jsonLd: [],
//           }
//         : null,
//     [course?.id, course?.name, course?.code, activeCategoryBySlug?.id, isFetchingCourses, courses.length]
//   );
//
//   // Wrapper that keeps the URL in sync with the active tab
//   const setActiveCategoryId = (catId: string, preserveMaterial = false) => {
//     const cat = categories.find(c => c.id === catId);
//     if (yearId && semesterId && courseSlug && cat) {
//       const nextSlug = slugify(cat.name_en) || slugify(cat.name_ar) || cat.id;
//       const qs = preserveMaterial && searchParams.get("material")
//         ? `?material=${encodeURIComponent(searchParams.get("material")!)}`
//         : "";
//       navigate(`/${yearId}/${semesterId}/${courseSlug}/${nextSlug}${qs}`, { replace: true });
//     } else {
//       setSearchParams(prev => {
//         const next = new URLSearchParams(prev);
//         next.set("category", catId);
//         if (!preserveMaterial) next.delete("material");
//         return next;
//       }, { replace: true });
//     }
//   };
//   
//   const [highlightedMaterialId, setHighlightedMaterialId] = useState<string | null>(null);
//   const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
//   const [sectionFilter, setSectionFilter] = useState<string>("all");
//   const [groupBySection, setGroupBySection] = useState<boolean>(false);
//
//   useEffect(() => {
//     setSectionFilter("all");
//     setGroupBySection(false);
//   }, [course?.id, activeCategory]);
//
//   const validCategoryIds = useMemo(() => new Set(categories.map(c => c.id)), [categories]);
//   const isDefaultCat = activeCategory === defaultCategory;
//
//   const materials = useMemo(
//     () =>
//       allMaterials
//         .filter(m => !m.archived && (
//           m.category_id === activeCategory ||
//           // Also surface any uncategorized material under the default category so it's never hidden!
//           (isDefaultCat && (!m.category_id || !validCategoryIds.has(m.category_id)))
//         ))
//         .sort((a, b) => {
//           if (a.is_reference && !b.is_reference) return -1;
//           if (!a.is_reference && b.is_reference) return 1;
//           if (a.sort_order !== null && a.sort_order !== undefined && b.sort_order !== null && b.sort_order !== undefined && a.sort_order !== b.sort_order) {
//             return a.sort_order - b.sort_order;
//           }
//           const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
//           const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
//           return timeB - timeA;
//         }),
//     [allMaterials, activeCategory, isDefaultCat, validCategoryIds]
//   );
//
//   const activeCategoryObj = categories.find(c => c.id === activeCategory);
//   const isAssignmentsCategory = Boolean(
//     activeCategoryObj && (
//       activeCategoryObj.name_en.toLowerCase().includes("assignment") ||
//       activeCategoryObj.name_ar.includes("تكليف") ||
//       activeCategoryObj.name_ar.includes("سكشن") ||
//       activeCategoryObj.name_ar.includes("سكاشن")
//     )
//   );
//
//   const sectionsInMaterials = useMemo(() => {
//     const set = new Set<string>();
//     materials.forEach(m => {
//       if (m.section_number && m.section_number !== "all") {
//         set.add(m.section_number);
//       }
//     });
//     return Array.from(set).sort((a, b) => {
//       const numA = parseInt(a.replace(/\D/g, ""), 10);
//       const numB = parseInt(b.replace(/\D/g, ""), 10);
//       if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
//       return a.localeCompare(b);
//     });
//   }, [materials]);
//
//   const displayedMaterials = useMemo(() => {
//     if (sectionFilter === "all") return materials;
//     if (sectionFilter === "common") {
//       return materials.filter(m => !m.section_number || m.section_number === "all");
//     }
//     return materials.filter(m => m.section_number === sectionFilter || !m.section_number || m.section_number === "all");
//   }, [materials, sectionFilter]);
//
//   const BackArrow = lang === "ar" ? ArrowRight : ArrowLeft;
//   const [isDownloadingAll, setIsDownloadingAll] = useState(false);
//
//   // Download all files in current view as ZIP (respects active section filter & preserves real extensions)
//   const handleDownloadAllZip = async () => {
//     const downloadable = displayedMaterials.filter(m => m.pdf_url && isOfflineCacheableUrl(m.pdf_url));
//     if (downloadable.length === 0) {
//       toast.error(t("material.noFiles"));
//       return;
//     }
//     setIsDownloadingAll(true);
//     const toastId = "zip-download";
//     toast.loading(t("material.downloading"), { id: toastId });
//     try {
//       const JSZip = (await import("jszip")).default;
//       const zip = new JSZip();
//       let done = 0;
//       const usedNames = new Set<string>();
//       
//       await Promise.all(
//         downloadable.map(async (m) => {
//           try {
//             const res = await fetch(toR2ViewUrl(m.pdf_url!));
//             if (!res.ok) return;
//             const blob = await res.blob();
//             
//             const urlExtMatch = m.pdf_url!.match(/\.([a-z0-9]{2,5})(\?.*)?$/i);
//             const nameExtMatch = (m.pdf_display_name || m.title || "").match(/\.([a-z0-9]{2,5})$/i);
//             const ext = urlExtMatch ? `.${urlExtMatch[1].toLowerCase()}` : (nameExtMatch ? `.${nameExtMatch[1].toLowerCase()}` : ".pdf");
//             let baseName = (m.title || m.pdf_display_name || "material").replace(/[\\/:*?"<>|]/g, "_").trim();
//             if (baseName.toLowerCase().endsWith(ext)) {
//               baseName = baseName.slice(0, -ext.length);
//             }
//             
//             let fileName = `${baseName}${ext}`;
//             let counter = 1;
//             while (usedNames.has(fileName)) {
//               fileName = `${baseName} (${counter})${ext}`;
//               counter++;
//             }
//             usedNames.add(fileName);
//
//             zip.file(fileName, blob);
//             done++;
//             toast.loading(`${t("material.downloading")} (${done}/${downloadable.length})`, { id: toastId });
//           } catch {
//             // skip failed files
//           }
//         })
//       );
//       if (Object.keys(zip.files).length === 0) {
//         toast.error(t("material.downloadFail"), { id: toastId });
//         return;
//       }
//       const content = await zip.generateAsync({ type: "blob" });
//       const a = document.createElement("a");
//       a.href = URL.createObjectURL(content);
//       const categoryObj = categories.find(c => c.id === activeCategory);
//       const catName = categoryObj ? (lang === "ar" ? categoryObj.name_ar : categoryObj.name_en) : "materials";
//       const courseNameStr = course ? course.name : "course";
//       a.download = `${catName} (${courseNameStr}).zip`;
//       document.body.appendChild(a);
//       a.click();
//       a.remove();
//       URL.revokeObjectURL(a.href);
//       toast.success(t("material.downloadSuccess"), { id: toastId });
//     } catch {
//       toast.error(t("material.downloadFail"), { id: toastId });
//     } finally {
//       setIsDownloadingAll(false);
//     }
//   };
//
//   // Handle shared material link: auto-select category, scroll smoothly, highlight, and preserve active category!
//   const sharedMaterialId = searchParams.get("material");
//   const sharedCategoryId = searchParams.get("category");
//
//   useEffect(() => {
//     if (!sharedMaterialId || categories.length === 0) return;
//
//     if (sharedCategoryId && sharedCategoryId !== activeCategory) {
//       setActiveCategoryId(sharedCategoryId, true);
//     }
//     setHighlightedMaterialId(sharedMaterialId);
//
//     const cleanMaterialParamOnly = () => {
//       setSearchParams(prev => {
//         if (!prev.has("material")) return prev;
//         const next = new URLSearchParams(prev);
//         next.delete("material");
//         return next;
//       }, { replace: true });
//     };
//
//     let attempts = 0;
//     const scrollInterval = setInterval(() => {
//       const el = document.getElementById(`material-${sharedMaterialId}`);
//       if (el) {
//         clearInterval(scrollInterval);
//         setTimeout(() => {
//           el.scrollIntoView({ behavior: "smooth", block: "center" });
//         }, 350);
//         cleanMaterialParamOnly();
//       } else if (attempts > 80) {
//         clearInterval(scrollInterval);
//         cleanMaterialParamOnly();
//       }
//       attempts++;
//     }, 100);
//
//     if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
//     highlightTimeoutRef.current = setTimeout(() => {
//       setHighlightedMaterialId(null);
//     }, 6000);
//
//     return () => {
//       clearInterval(scrollInterval);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [sharedMaterialId, sharedCategoryId, categories.length]);
//
//   useEffect(() => {
//     return () => {
//       if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
//     };
//   }, []);
//
//   // ─── Share Category Link ───
//   const handleShareCategory = async () => {
//     const categoryObj = categories.find(c => c.id === activeCategory);
//     const catName = categoryObj ? (lang === "ar" ? categoryObj.name_ar : categoryObj.name_en) : "";
//     const courseName = course ? course.name : "";
//     const shareTitle = lang === "ar"
//       ? `${catName} — ${courseName}`
//       : `Check out the ${catName} materials for ${courseName}`;
//
//     // Build URL with the current category param or slug
//     let shareUrl = window.location.href;
//     const cat = categories.find(c => c.id === activeCategory);
//     
//     if (yearId && semesterId && courseSlug && cat) {
//       const catSlug = slugify(cat.name_en) || slugify(cat.name_ar) || cat.id;
//       const url = new URL(window.location.origin + `/${yearId}/${semesterId}/${courseSlug}/${catSlug}`);
//       // Keep any other search params except material/category
//       searchParams.forEach((value, key) => {
//         if (key !== "material" && key !== "category") url.searchParams.set(key, value);
//       });
//       shareUrl = url.toString();
//     } else {
//       const url = new URL(window.location.href);
//       url.searchParams.set("category", activeCategory);
//       url.searchParams.delete("material"); // clean up stale params
//       shareUrl = url.toString();
//     }
//
//     try {
//       if (navigator.share) {
//         await navigator.share({ title: shareTitle, url: shareUrl });
//       } else {
//         await navigator.clipboard.writeText(shareUrl);
//         toast.success(lang === "ar" ? "تم نسخ رابط القسم! 📋" : "Category link copied to clipboard! 📋");
//       }
//     } catch (err: any) {
//       // User cancelled the native share dialog — not an error
//       if (err?.name !== "AbortError") {
//         try {
//           await navigator.clipboard.writeText(shareUrl);
//           toast.success(lang === "ar" ? "تم نسخ رابط القسم! 📋" : "Category link copied to clipboard! 📋");
//         } catch {
//           toast.error(lang === "ar" ? "فشل نسخ الرابط" : "Failed to copy link");
//         }
//       }
//     }
//   };
//
//   if (!course) {
//     if (isFetchingCourses) {
//       return (
//         <div className="min-h-screen pt-24 flex items-center justify-center">
//           <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
//         </div>
//       );
//     }
//     return (
//       <div className="min-h-screen pt-24 flex items-center justify-center">
//         <p className="text-muted-foreground">{t("course.notFound")}</p>
//       </div>
//     );
//   }
//
//   return (
//     <div className="min-h-screen pt-24 pb-12 px-4">
//       <div className="container mx-auto max-w-4xl">
//         <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
//           <button onClick={() => { playBackSfx(); navigate(-1); }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
//             <BackArrow className="w-4 h-4" /> {t("course.back")}
//           </button>
//         </motion.div>
//
//         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
//           <div className="flex flex-wrap items-start justify-between gap-3">
//             <div className="min-w-0">
//               <div
//                 className="inline-block px-3 py-1 rounded-lg text-xs font-semibold mb-2"
//                 style={{ background: `hsl(${course.color} / 0.15)`, color: `hsl(${course.color})` }}
//               >
//                 {course.code}
//               </div>
//               <h1 className="text-3xl font-display font-bold">{course.name}</h1>
//               <p className="text-muted-foreground mt-1">{course.description}</p>
//             </div>
//             <div className="shrink-0 pt-1">
//               <DhikrTopPill />
//             </div>
//           </div>
//           
//           <div className="mt-4 flex flex-wrap gap-2">
//             <BulkOfflineDownloadButton 
//               urls={allMaterials
//                 .filter(m => !m.archived)
//                 .flatMap(m => [m.pdf_url, m.video_url].filter((u): u is string => Boolean(u && isOfflineCacheableUrl(u))))}
//               label={{ ar: "حفظ المقرر أوفلاين", en: "Save Course Offline" }}
//               variant="secondary"
//             />
//           </div>
//         </motion.div>
//
//         {/* Interactive "Learn C with CIC!" Card inside Year 1 Intro to Computer Science (CS 101 — both CS & AI/Cyber) */}
//         {(course.id === "b9ad6dd1-3971-4248-aef2-be9b29d911e8" ||
//           course.id === "d15f3518-4283-405f-8291-b50839e513b4" ||
//           /intro\s+to\s+computer|cs\s*101|مقدمة\s+في\s+(علوم\s+)?الحاسب/i.test(`${course.name} ${course.code}`)) && (() => {
//           const doneCount = loadCCompletedIds().length;
//           const totalCount = C_LESSONS_TOTAL;
//           const pct = Math.min(100, Math.round((doneCount / totalCount) * 100));
//           return (
//             <motion.div
//               initial={{ opacity: 0, y: 12 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="mb-8 classic-card border-t-[5px] border-t-[#33afe1] p-5 sm:p-6 relative overflow-hidden"
//             >
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                 <div className="space-y-2 min-w-0">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <span className="classic-tag gap-1">
//                       <Sparkles className="w-3 h-3" />
//                       {lang === "ar" ? "منصة تعلم تفاعلية جديدة" : "Interactive Learning Path"}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#33afe1]">
//                       <Terminal className="w-3 h-3" />
//                       {lang === "ar" ? `${totalCount} درس + محرر كود مباشر + AI` : `${totalCount} Lessons + Live Editor + AI`}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
//                       <Trophy className="w-3 h-3" />
//                       {lang === "ar" ? "اختبر نفسك (6 نماذج عملي)" : "6 Practical Self-Tests"}
//                     </span>
//                   </div>
//                   <h2 className="text-xl sm:text-2xl font-display font-extrabold text-foreground flex items-center gap-2.5">
//                     <span className="w-9 h-9 rounded-[4px] bg-[#323232] text-[#33afe1] flex items-center justify-center shrink-0">
//                       <Code2 className="w-5 h-5" />
//                     </span>
//                     {lang === "ar" ? "تعلّم لغة C مع CIC!" : "Learn C with CIC!"}
//                   </h2>
//                   <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
//                     {lang === "ar"
//                       ? "منهج لغة C التفاعلي المتكامل داخل CIC Cloud (سكشن 5 – 11): 55 درساً باللغتين الإنجليزية والعربية بالمعنى، محرر كود مباشر، 165 تمريناً عملياً، و6 نماذج «اختبر نفسك» شاملة (تحويل الأنظمة + Flowchart/Pseudocode + كود C) بشرح تفاعلي متحرك + مساعد AI."
//                       : "Complete interactive C curriculum inside CIC Cloud (Sections 5–11): 55 bilingual lessons, live in-browser C playground, 165 exercises, 6 animated practical self-test models (Number Systems + Flowchart/Pseudocode + C Code), and an embedded AI tutor."}
//                   </p>
//                   {doneCount > 0 && (
//                     <div className="pt-1 max-w-xs space-y-1">
//                       <div className="flex justify-between text-[11px] font-bold text-[#33afe1]">
//                         <span>{lang === "ar" ? "تقدمك الحالي" : "Your Progress"}</span>
//                         <span>{doneCount} / {totalCount} ({pct}%)</span>
//                       </div>
//                       <div className="h-1.5 rounded-[2px] bg-secondary overflow-hidden">
//                         <div className="h-full bg-[#33afe1]" style={{ width: `${pct}%` }} />
//                       </div>
//                     </div>
//                   )}
//                 </div>
//
//                 <div className="shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       navigate("/learn/c");
//                     }}
//                     className="w-full sm:w-auto classic-btn-primary py-3 px-5"
//                   >
//                     <Code2 className="w-4 h-4" />
//                     <span>
//                       {doneCount > 0
//                         ? (lang === "ar" ? "أكمل التعلم الآن" : "Continue Learning")
//                         : (lang === "ar" ? "ابدأ تعلم C الآن" : "Start Learning C")}
//                     </span>
//                   </button>
//                 </div>
//               </div>
//             </motion.div>
//           );
//         })()}
//
//         {/* Interactive "Learn C# with CIC!" Card inside Object-Oriented Programming (CS 210) */}
//         {(course.id === "b7afc4d8-2a2e-4f10-ba94-2a51a2930526" ||
//           /object[- ]oriented|\boop\b|cs\s*210|البرمجة الشيئية/i.test(`${course.name} ${course.code}`)) && (() => {
//           const doneCount = loadCSharpCompletedIds().length;
//           const totalCount = CSHARP_W3_LESSONS_TOTAL;
//           const pct = Math.min(100, Math.round((doneCount / totalCount) * 100));
//           return (
//             <motion.div
//               initial={{ opacity: 0, y: 12 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="mb-8 classic-card border-t-[5px] border-t-[#33afe1] p-5 sm:p-6 relative overflow-hidden"
//             >
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                 <div className="space-y-2 min-w-0">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <span className="classic-tag gap-1">
//                       <Sparkles className="w-3 h-3" />
//                       {lang === "ar" ? "منصة تعلم تفاعلية جديدة" : "Interactive Learning Path"}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#33afe1]">
//                       <Terminal className="w-3 h-3" />
//                       {lang === "ar" ? "65 درس منهجنا + مواضيع إضافية + AI" : "65 CS 210 Lessons + Extras + AI"}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
//                       <Trophy className="w-3 h-3" />
//                       {lang === "ar" ? "اختبار شامل 25 سؤال" : "25-Q Final Exam"}
//                     </span>
//                   </div>
//                   <h2 className="text-xl sm:text-2xl font-display font-extrabold text-foreground flex items-center gap-2.5">
//                     <span className="w-9 h-9 rounded-[4px] bg-[#323232] text-[#33afe1] flex items-center justify-center shrink-0">
//                       <Code2 className="w-5 h-5" />
//                     </span>
//                     {lang === "ar" ? "تعلم سي شارب مع CIC!" : "Learn C# with CIC!"}
//                   </h2>
//                   <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
//                     {lang === "ar"
//                       ? "منهج C# والبرمجة الشيئية (OOP) المطابق لمحاضرات وسكاشن CS 210 (65 درساً محدداً بعلامة نهاية المنهج + مواضيع وتفاصيل إضافية خارج المنهج للتوسّع)، محرر كود مباشر، 438 تمريناً، ومساعد AI مدمج."
//                       : "Interactive C# & OOP path aligned with CS 210 lectures & labs (65 core syllabus lessons clearly marked up to Lec 12 + collapsible extra topics), live C# playground, 438 exercises, and an embedded AI tutor."}
//                   </p>
//                   {doneCount > 0 && (
//                     <div className="pt-1 max-w-xs space-y-1">
//                       <div className="flex justify-between text-[11px] font-bold text-[#33afe1]">
//                         <span>{lang === "ar" ? "تقدمك الحالي" : "Your Progress"}</span>
//                         <span>{doneCount} / {totalCount} ({pct}%)</span>
//                       </div>
//                       <div className="h-1.5 rounded-[2px] bg-secondary overflow-hidden">
//                         <div className="h-full bg-[#33afe1]" style={{ width: `${pct}%` }} />
//                       </div>
//                     </div>
//                   )}
//                 </div>
//
//                 <div className="shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       navigate("/learn/csharp");
//                     }}
//                     className="w-full sm:w-auto classic-btn-primary py-3 px-5"
//                   >
//                     <Code2 className="w-4 h-4" />
//                     <span>
//                       {doneCount > 0
//                         ? (lang === "ar" ? "أكمل التعلم الآن" : "Continue Learning")
//                         : (lang === "ar" ? "ابدأ تعلم C# الآن" : "Start Learning C#")}
//                     </span>
//                   </button>
//                 </div>
//               </div>
//             </motion.div>
//           );
//         })()}
//
//         {/* Interactive "Learn 8086 Assembly with CIC!" Card inside Computer Organization & Assembly Language (CS 220) */}
//         {(course.id === "9fa35c19-bb3a-420b-934c-5f510d23bba1" ||
//           course.id === "b14a5e5c-da49-4d20-bd71-70a7ae38d1ea" ||
//           /computer\s+organization|assembly|cs\s*220|تنظيم\s+الحاسب|لغة\s+التجميع/i.test(`${course.name} ${course.code}`)) && (() => {
//           const doneCount = loadAsmCompletedIds().length;
//           const totalCount = ASM_LESSONS_TOTAL;
//           const pct = Math.min(100, Math.round((doneCount / totalCount) * 100));
//           return (
//             <motion.div
//               initial={{ opacity: 0, y: 12 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="mb-8 classic-card border-t-[5px] border-t-[#33afe1] p-5 sm:p-6 relative overflow-hidden"
//             >
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                 <div className="space-y-2 min-w-0">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <span className="classic-tag gap-1">
//                       <Sparkles className="w-3 h-3" />
//                       {lang === "ar" ? "منصة تعلم تفاعلية جديدة" : "Interactive Learning Path"}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#33afe1]">
//                       <Terminal className="w-3 h-3" />
//                       {lang === "ar" ? `${totalCount} درس + محاكي 8086 مباشر + AI` : `${totalCount} Lessons + Live 8086 Emulator + AI`}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
//                       <Trophy className="w-3 h-3" />
//                       {lang === "ar" ? "اختبار شامل 15 سؤال" : "15-Q Final Exam"}
//                     </span>
//                   </div>
//                   <h2 className="text-xl sm:text-2xl font-display font-extrabold text-foreground flex items-center gap-2.5">
//                     <span className="w-9 h-9 rounded-[4px] bg-[#323232] text-[#33afe1] flex items-center justify-center shrink-0">
//                       <Cpu className="w-5 h-5" />
//                     </span>
//                     {lang === "ar" ? "تعلّم لغة التجميع (Assembly) مع CIC!" : "Learn 8086 Assembly with CIC!"}
//                   </h2>
//                   <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
//                     {lang === "ar"
//                       ? "منهج تنظيم الحاسب ولغة التجميع 8086 المطابق لسكاشن CS 220 (من سكشن 1 لحد 10): 24 درساً باللغتين الإنجليزية والعربية بالمعنى، محاكي 8086 مباشر يعرض الـ Registers والأعلام والذاكرة، 46 تمريناً عملياً، ومساعد AI مدمج."
//                       : "Complete interactive CS 220 Computer Organization & 8086 Assembly path (Sections 1–10): 24 bilingual lessons (English default + conceptual Arabic), live in-browser 8086 emulator with Registers/Flags/Memory view, 46 hands-on exercises, and an embedded AI tutor."}
//                   </p>
//                   {doneCount > 0 && (
//                     <div className="pt-1 max-w-xs space-y-1">
//                       <div className="flex justify-between text-[11px] font-bold text-[#33afe1]">
//                         <span>{lang === "ar" ? "تقدمك الحالي" : "Your Progress"}</span>
//                         <span>{doneCount} / {totalCount} ({pct}%)</span>
//                       </div>
//                       <div className="h-1.5 rounded-[2px] bg-secondary overflow-hidden">
//                         <div className="h-full bg-[#33afe1]" style={{ width: `${pct}%` }} />
//                       </div>
//                     </div>
//                   )}
//                 </div>
//
//                 <div className="shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       navigate("/learn/assembly");
//                     }}
//                     className="w-full sm:w-auto classic-btn-primary py-3 px-5"
//                   >
//                     <Cpu className="w-4 h-4" />
//                     <span>
//                       {doneCount > 0
//                         ? (lang === "ar" ? "أكمل التعلم الآن" : "Continue Learning")
//                         : (lang === "ar" ? "ابدأ تعلم Assembly الآن" : "Start Learning Assembly")}
//                     </span>
//                   </button>
//                 </div>
//               </div>
//             </motion.div>
//           );
//         })()}
//
//         {/* Interactive "Year 1 Physics Practical Lab (BS 121)" Card inside Physics */}
//         {(course.id === "44fef7f7-f0a1-49af-b861-2407d3c9a6bd" ||
//           /\bphysics\b|bs\s*121|فيزياء/i.test(`${course.name} ${course.code}`)) && (() => {
//           const doneCount = loadPhysicsLabCompletedIds().length;
//           const totalCount = PHYSICS_LAB_EXPERIMENTS_TOTAL;
//           const pct = Math.min(100, Math.round((doneCount / totalCount) * 100));
//           return (
//             <motion.div
//               initial={{ opacity: 0, y: 12 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="mb-8 classic-card border-t-[5px] border-t-[#33afe1] p-5 sm:p-6 relative overflow-hidden"
//             >
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                 <div className="space-y-2 min-w-0">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <span className="classic-tag gap-1">
//                       <Sparkles className="w-3 h-3" />
//                       {lang === "ar" ? "معمل عملي تفاعلي — سنة أولى" : "Interactive Practical Lab — Year 1"}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#33afe1]">
//                       <FlaskConical className="w-3 h-3" />
//                       {lang === "ar" ? "4 تجارب + محاكيات حية + PhET + حاسبة رسم بياني" : "4 Experiments + Live Simulators + PhET + Graph Calc"}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
//                       <Trophy className="w-3 h-3" />
//                       {lang === "ar" ? "محاكي ورقة الامتحان + 20 سؤال" : "Exam Sheet Trainer + 20-Q Quiz"}
//                     </span>
//                   </div>
//                   <h2 className="text-xl sm:text-2xl font-display font-extrabold text-foreground flex items-center gap-2.5">
//                     <span className="w-9 h-9 rounded-[4px] bg-[#323232] text-[#33afe1] flex items-center justify-center shrink-0">
//                       <FlaskConical className="w-5 h-5" />
//                     </span>
//                     {lang === "ar" ? "معمل عملي الفيزياء مع CIC! (BS 121)" : "CIC Physics Practical Lab! (BS 121)"}
//                   </h2>
//                   <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
//                     {lang === "ar"
//                       ? "كل تجارب عملي الفيزياء الأربع (المقاومة الداخلية للفولتميتر، القنطرة المترية، حساسية الجلفانوميتر، وقانون أوم) مع محاكيات تفاعلية حية بالجدول والرسم البياني، ورشة تركيب ورسم الدوائر بنفسك بالأسلاك والقلم، امتحان عملي شامل (4 نماذج ترسم كل تجربة وتستخرج نواتجها من 40 درجة)، ورقة ليلة الامتحان، حاسبة قراءاتك ومساعد AI."
//                       : "All 4 Physics practical experiments (Voltmeter Rv, Meter Bridge, Galvanometer Sensitivity, Ohm's Law) with interactive bench simulators, Hands-On Circuit Builder & Sketch Pad, Comprehensive 4-Model Practical Exam (/40 — draw/wire every circuit & extract results), exam cheat sheet, graph calculator, and AI tutor."}
//                   </p>
//                   {doneCount > 0 && (
//                     <div className="pt-1 max-w-xs space-y-1">
//                       <div className="flex justify-between text-[11px] font-bold text-[#33afe1]">
//                         <span>{lang === "ar" ? "تقدمك في التجارب" : "Lab Progress"}</span>
//                         <span>{doneCount} / {totalCount} ({pct}%)</span>
//                       </div>
//                       <div className="h-1.5 rounded-[2px] bg-secondary overflow-hidden">
//                         <div className="h-full bg-[#33afe1]" style={{ width: `${pct}%` }} />
//                       </div>
//                     </div>
//                   )}
//                 </div>
//
//                 <div className="shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       navigate("/learn/physics-lab");
//                     }}
//                     className="w-full sm:w-auto classic-btn-primary py-3 px-5"
//                   >
//                     <FlaskConical className="w-4 h-4" />
//                     <span>
//                       {doneCount > 0
//                         ? (lang === "ar" ? "أكمل تجارب العملي" : "Continue Physics Lab")
//                         : (lang === "ar" ? "ادخل معمل الفيزياء الآن" : "Enter Physics Lab")}
//                     </span>
//                   </button>
//                 </div>
//               </div>
//             </motion.div>
//           );
//         })()}
//
//         {/* Interactive "Learn File Processing (CS 221) with CIC!" Card */}
//         {(course.id === "2ddacbf2-7a39-4077-9a00-5b2c386080eb" ||
//           /file\s+processing|cs\s*221|معالجة\s+الملفات/i.test(`${course.name} ${course.code}`)) && (() => {
//           const doneCount = loadFpCompletedIds().length;
//           const totalCount = FP_LESSONS_TOTAL;
//           const pct = Math.min(100, Math.round((doneCount / totalCount) * 100));
//           return (
//             <motion.div
//               initial={{ opacity: 0, y: 12 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="mb-8 classic-card border-t-[5px] border-t-[#33afe1] p-5 sm:p-6 relative overflow-hidden"
//             >
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                 <div className="space-y-2 min-w-0">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <span className="classic-tag gap-1">
//                       <Sparkles className="w-3 h-3" />
//                       {lang === "ar" ? "مسار تفاعلي — سنة تانية (Lab 1 – 8)" : "Interactive Path — Year 2 (Labs 1–8)"}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#33afe1]">
//                       <HardDrive className="w-3 h-3" />
//                       {lang === "ar" ? `${totalCount} درس + محاكي FileStream و Index + AI` : `${totalCount} Lessons + Live FileStream & Index Sim + AI`}
//                     </span>
//                     <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
//                       <Trophy className="w-3 h-3" />
//                       {lang === "ar" ? "33 تمرين + اختبار 15 سؤال" : "33 Exercises + 15-Q Exam"}
//                     </span>
//                   </div>
//                   <h2 className="text-xl sm:text-2xl font-display font-extrabold text-foreground flex items-center gap-2.5">
//                     <span className="w-9 h-9 rounded-[4px] bg-[#323232] text-[#33afe1] flex items-center justify-center shrink-0">
//                       <HardDrive className="w-5 h-5" />
//                     </span>
//                     {lang === "ar" ? "تعلّم معالجة الملفات (File Processing) مع CIC!" : "Learn File Processing with CIC!"}
//                   </h2>
//                   <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
//                     {lang === "ar"
//                       ? "شرح وتطبيق كامل لجميع سكاشن File Processing (من Lab 1 لحد Lab 8 + دليل المشروع): WinForms و System.IO و FileMode و Seek والحذف المنطقي (*) والـ Squeeze وملف الفهرسة Primary Index مع محاكي بايتات حيّ، محرر C# مباشر، ومساعد AI."
//                       : "Complete interactive CS 221 File Processing path (Labs 1–8 + Project Blueprint): WinForms, System.IO, FileMode, Seek, Logical Delete (*), Squeeze, and Lab 8 Primary Index with live byte-offset simulator, C# runner, 33 exercises, and AI tutor."}
//                   </p>
//                   {doneCount > 0 && (
//                     <div className="pt-1 max-w-xs space-y-1">
//                       <div className="flex justify-between text-[11px] font-bold text-[#33afe1]">
//                         <span>{lang === "ar" ? "تقدمك الحالي" : "Your Progress"}</span>
//                         <span>{doneCount} / {totalCount} ({pct}%)</span>
//                       </div>
//                       <div className="h-1.5 rounded-[2px] bg-secondary overflow-hidden">
//                         <div className="h-full bg-[#33afe1]" style={{ width: `${pct}%` }} />
//                       </div>
//                     </div>
//                   )}
//                 </div>
//
//                 <div className="shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       navigate("/learn/file-processing");
//                     }}
//                     className="w-full sm:w-auto classic-btn-primary py-3 px-5"
//                   >
//                     <HardDrive className="w-4 h-4" />
//                     <span>
//                       {doneCount > 0
//                         ? (lang === "ar" ? "أكمل التعلم الآن" : "Continue Learning")
//                         : (lang === "ar" ? "ابدأ File Processing الآن" : "Start File Processing")}
//                     </span>
//                   </button>
//                 </div>
//               </div>
//             </motion.div>
//           );
//         })()}
//
//         {/* Course Notes banner with subtle light background */}
//         {course.notes && (
//           <motion.div
//             initial={{ opacity: 0, y: 10 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="mb-8 p-4 sm:p-5 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 text-foreground shadow-sm backdrop-blur-sm"
//           >
//             <div className="flex items-start gap-3">
//               <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0">
//                 <Info className="w-5 h-5" />
//               </div>
//               <div className="flex-1 min-w-0">
//                 <h3 className="font-semibold text-sm mb-1 text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
//                   <span>📌</span>
//                   <span>{lang === "ar" ? "ملحوظات وتنبيهات المقرر:" : "Course Notes & Notices:"}</span>
//                 </h3>
//                 <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-foreground/85 font-normal">
//                   {course.notes}
//                 </p>
//               </div>
//             </div>
//           </motion.div>
//         )}
//
//         {/* Dynamic tabs from DB + Scroll buttons + Share button */}
//         <div className="flex items-center gap-1.5 mb-8">
//           <button
//             type="button"
//             onClick={() => tabsScrollRef.current?.scrollBy({ left: lang === "ar" ? 220 : -220, behavior: "smooth" })}
//             aria-label={lang === "ar" ? "الأقسام السابقة" : "Scroll tabs back"}
//             className="shrink-0 p-2 rounded-xl bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
//           >
//             {lang === "ar" ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
//           </button>
//           <div
//             ref={tabsScrollRef}
//             className="flex gap-1 flex-1 bg-secondary/50 rounded-xl p-1 overflow-x-auto scrollbar-hide scroll-smooth"
//           >
//             {categories.map(cat => (
//                 <button
//                   key={cat.id}
//                   onClick={() => { playClickSfx(); setActiveCategoryId(cat.id); }}
//                   className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
//                     activeCategory === cat.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
//                   }`}
//                 >
//                   <span>{lang === "ar" ? cat.name_ar : cat.name_en}</span>
//                 </button>
//               ))}
//           </div>
//           <button
//             type="button"
//             onClick={() => tabsScrollRef.current?.scrollBy({ left: lang === "ar" ? -220 : 220, behavior: "smooth" })}
//             aria-label={lang === "ar" ? "الأقسام التالية" : "Scroll tabs forward"}
//             className="shrink-0 p-2 rounded-xl bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
//           >
//             {lang === "ar" ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
//           </button>
//           <button
//             onClick={handleShareCategory}
//             title={lang === "ar" ? "مشاركة القسم" : "Share Category"}
//             aria-label={lang === "ar" ? "مشاركة القسم" : "Share Category"}
//             className="shrink-0 p-2.5 rounded-xl bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
//           >
//             <Share2 className="w-4 h-4" />
//           </button>
//         </div>
//
//         {/* Section branches for assignments / sections */}
//         {(isAssignmentsCategory || sectionsInMaterials.length > 0) && materials.length > 0 && (
//           <motion.div
//             initial={{ opacity: 0, y: 5 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="mb-6 p-3 rounded-2xl bg-secondary/40 border border-border/50 backdrop-blur-sm"
//           >
//             <div className="flex items-center justify-between mb-2 px-1 flex-wrap gap-2">
//               <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
//                 <span>📂</span>
//                 <span>{lang === "ar" ? "فروع وتكليفات السكاشن:" : "Assignments by Section:"}</span>
//               </span>
//               {sectionsInMaterials.length > 1 && (
//                 <button
//                   onClick={() => setGroupBySection(!groupBySection)}
//                   className="text-[11px] font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
//                 >
//                   {groupBySection
//                     ? (lang === "ar" ? "عرض كقائمة واحدة" : "List view")
//                     : (lang === "ar" ? "عرض مقسم لكل سكشن" : "Group by section")}
//                 </button>
//               )}
//             </div>
//
//             <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
//               <button
//                 onClick={() => { playClickSfx(); setSectionFilter("all"); }}
//                 className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
//                   sectionFilter === "all"
//                     ? "bg-primary text-primary-foreground shadow-sm"
//                     : "bg-secondary/70 text-muted-foreground hover:text-foreground hover:bg-secondary"
//                 }`}
//               >
//                 {lang === "ar" ? "جميع السكاشن" : "All Sections"} ({materials.length})
//               </button>
//
//               {sectionsInMaterials.map(sec => {
//                 const count = materials.filter(m => m.section_number === sec).length;
//                 const secLabel = sec.startsWith("سكشن") ? sec : (lang === "ar" ? `سكشن ${sec}` : `Section ${sec}`);
//                 return (
//                   <button
//                     key={sec}
//                     onClick={() => { playClickSfx(); setSectionFilter(sec); }}
//                     className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
//                       sectionFilter === sec
//                         ? "bg-primary text-primary-foreground shadow-sm"
//                         : "bg-secondary/70 text-muted-foreground hover:text-foreground hover:bg-secondary"
//                     }`}
//                   >
//                     {secLabel} ({count})
//                   </button>
//                 );
//               })}
//             </div>
//           </motion.div>
//         )}
//
//         <AnimatePresence mode="wait">
//           <motion.div key={activeCategory + sectionFilter + String(groupBySection)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-3">
//             {/* Download All ZIP button */}
//             {displayedMaterials.some(m => m.pdf_url) && (
//               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-end mb-2">
//                 <button
//                   onClick={handleDownloadAllZip}
//                   disabled={isDownloadingAll}
//                   className="flex items-center gap-2 text-xs font-medium px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
//                 >
//                   <FolderDown className="w-4 h-4" />
//                   {isDownloadingAll ? t("material.downloading") : t("material.downloadAll")}
//                 </button>
//               </motion.div>
//             )}
//             {isLoadingMaterials && allMaterials.length === 0 ? (
//               <div className="space-y-3 animate-pulse">
//                 <div className="h-20 rounded-2xl bg-secondary/50" />
//                 <div className="h-20 rounded-2xl bg-secondary/40" />
//                 <div className="h-20 rounded-2xl bg-secondary/30" />
//               </div>
//             ) : displayedMaterials.length === 0 ? (
//               <div className="text-center py-16 text-muted-foreground">
//                 {t("course.noMaterials")}
//               </div>
//             ) : groupBySection && sectionFilter === "all" && sectionsInMaterials.length > 0 ? (
//               <div className="space-y-6">
//                 {sectionsInMaterials.map(sec => {
//                   const secMats = materials.filter(m => m.section_number === sec);
//                   if (secMats.length === 0) return null;
//                   const secTitle = sec.startsWith("سكشن") ? sec : (lang === "ar" ? `سكشن ${sec}` : `Section ${sec}`);
//                   return (
//                     <div key={sec} className="space-y-2">
//                       <div className="flex items-center gap-2 px-1">
//                         <span className="text-xs font-bold text-primary flex items-center gap-1.5">
//                           <span>📂</span>
//                           <span>{secTitle}</span>
//                         </span>
//                         <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
//                           {secMats.length}
//                         </span>
//                         <div className="flex-1 h-px bg-border/50" />
//                       </div>
//                       <div className="space-y-3">
//                         {secMats.map((m, i) => (
//                           <MaterialCard key={m.id} material={m} index={i} highlightedId={highlightedMaterialId} courses={courses} categories={categories} />
//                         ))}
//                       </div>
//                     </div>
//                   );
//                 })}
//
//                 {/* Common/Unassigned materials */}
//                 {(() => {
//                   const commonMats = materials.filter(m => !m.section_number || m.section_number === "all");
//                   if (commonMats.length === 0) return null;
//                   return (
//                     <div className="space-y-2 pt-2">
//                       <div className="flex items-center gap-2 px-1">
//                         <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
//                           <span>🌐</span>
//                           <span>{lang === "ar" ? "تكليفات عامة (لكل السكاشن)" : "General (All Sections)"}</span>
//                         </span>
//                         <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-semibold">
//                           {commonMats.length}
//                         </span>
//                         <div className="flex-1 h-px bg-border/50" />
//                       </div>
//                       <div className="space-y-3">
//                         {commonMats.map((m, i) => (
//                           <MaterialCard key={m.id} material={m} index={i} highlightedId={highlightedMaterialId} courses={courses} categories={categories} />
//                         ))}
//                       </div>
//                     </div>
//                   );
//                 })()}
//               </div>
//             ) : (
//               displayedMaterials.map((m, i) => <MaterialCard key={m.id} material={m} index={i} highlightedId={highlightedMaterialId} courses={courses} categories={categories} />)
//             )}
//           </motion.div>
//         </AnimatePresence>
//       </div>
//     </div>
//   );
// };
//
// export default CoursePage;
//