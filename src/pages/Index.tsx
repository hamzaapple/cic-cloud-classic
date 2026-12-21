// import { Link, useSearchParams, Navigate } from "react-router-dom";
// import { useI18n } from "@/lib/i18n";
// import {
//   ExternalLink,
//   BookOpen,
//   Cpu,
//   Code2,
//   Terminal,
//   FlaskConical,
//   HardDrive,
//   HardDriveDownload,
//   Calendar,
//   Link2,
//   CalendarClock,
//   Check,
//   Award,
//   ArrowLeft,
//   ArrowRight,
//   Play,
// } from "lucide-react";
// import { useQuery } from "@tanstack/react-query";
// import { db } from "@/lib/store";
// import { BulkOfflineDownloadButton } from "@/components/BulkOfflineDownloadButton";
// import { playClickSfx } from "@/hooks/use-sfx";
// import {
//   setStoredYear,
//   getStoredYear,
//   getStudentHomeRoute,
//   setStoredClassRoute,
//   BACHELOR_DEPT_ID,
// } from "@/lib/year-context";
//
// const SHOROUK_QUICK_LINKS = [
//   {
//     label_ar: "الخطة الزمنية والتعليمية",
//     label_en: "Academic Calendar",
//     href: "https://sha.edu.eg/Home/EducationalMap",
//   },
//   {
//     label_ar: "جداول ونتائج شروق نت",
//     label_en: "Schedules & Results",
//     href: "https://shorouknet.sha.edu.eg",
//   },
//   {
//     label_ar: "قسم علوم الحاسب HICIT",
//     label_en: "CS Department HICIT",
//     href: "https://hicit.sha.edu.eg/",
//   },
//   {
//     label_ar: "بوابة أكاديمية الشروق",
//     label_en: "Shorouk Academy Portal",
//     href: "https://sha.edu.eg",
//   },
// ];
//
// const PLATFORM_FEATURES = [
//   {
//     icon: BookOpen,
//     title_ar: "أرشيف محاضرات وسكاشن منظم",
//     title_en: "Structured Lecture Archive",
//     desc_ar: "كل مادة مقسّمة بوضوح لمحاضرات، سكاشن، شيتات، وملخصات جاهزة للتحميل المباشر.",
//     desc_en: "Every subject neatly organized into lectures, sections, sheets, and past exams.",
//   },
//   {
//     icon: Terminal,
//     title_ar: "تشغيل الكود مباشرة في المتصفح",
//     title_en: "Instant In-Browser Code Labs",
//     desc_ar: "طبّق على لغة C و C# و 8086 Assembly فوراً بدون تثبيت برامج ثقيلة على جهازك.",
//     desc_en: "Write and run C, C#, and 8086 Assembly directly in the browser with zero setup.",
//   },
//   {
//     icon: FlaskConical,
//     title_ar: "محاكاة العملي ونماذج الاختبارات",
//     title_en: "Practical Simulators & Models",
//     desc_ar: "ركّب دوائر الفيزياء، ارسم البياني الملليمتري و Flowcharts، واختبر نفسك قبل الامتحان.",
//     desc_en: "Build physics circuits, plot millimeter graphs, draw flowcharts, and test yourself.",
//   },
//   {
//     icon: HardDriveDownload,
//     title_ar: "تصفح ومذاكرة بدون إنترنت",
//     title_en: "Full Offline Study Mode",
//     desc_ar: "احفظ ملفات فرقتك أوفلاين بضغطة زر واحدة وافتحها في القاعة أو المواصلات في أي وقت.",
//     desc_en: "Save your entire academic year offline in one click and review files anywhere.",
//   },
// ];
//
// const INTERACTIVE_LABS = [
//   {
//     href: "/learn/c",
//     examHref: "/learn/c/exams",
//     code: "CS 141",
//     badge: "YEAR 1",
//     icon: Terminal,
//     title_ar: "تعلم لغة C التفاعلي",
//     title_en: "Interactive C Programming",
//     desc_ar: "55 درساً بشرح عربي وإنجليزي، محرر كود مباشر، استوديو رسم Flowchart، و 6 نماذج اختبر نفسك.",
//     desc_en: "55 bilingual lessons, live C runner, Flowchart studio, and 6 practical self-test models.",
//     examLabel_ar: "اختبر نفسك (6 نماذج)",
//     examLabel_en: "Self-Test (6 Models)",
//   },
//   {
//     href: "/learn/physics-lab",
//     examHref: "/learn/physics-lab/exams",
//     code: "BS 121",
//     badge: "YEAR 1",
//     icon: FlaskConical,
//     title_ar: "معمل الفيزياء العملي",
//     title_en: "Physics Practical Lab",
//     desc_ar: "4 تجارب تفاعلية مع تركيب الدوائر الكهربائية، رسم الورق البياني الملليمتري، و 4 نماذج امتحان.",
//     desc_en: "4 interactive experiments with circuit builder, millimeter graph plotting, and 4 exam models.",
//     examLabel_ar: "اختبر نفسك (4 نماذج)",
//     examLabel_en: "Self-Test (4 Models)",
//   },
//   {
//     href: "/learn/csharp",
//     code: "CS 210",
//     badge: "YEAR 2",
//     icon: Code2,
//     title_ar: "تعلم لغة C# و OOP",
//     title_en: "Interactive C# & OOP",
//     desc_ar: "137 درساً شاملاً للبرمجة الشيئية مع تمييز حدود المنهج وتمارين تفاعلية ومشغّل كود فوري.",
//     desc_en: "137 comprehensive OOP lessons aligned with syllabus bounds, exercises, and live runner.",
//   },
//   {
//     href: "/learn/assembly",
//     code: "CS 220",
//     badge: "YEAR 2",
//     icon: Cpu,
//     title_ar: "8086 Assembly وتنظيم الحاسب",
//     title_en: "8086 Assembly & COA",
//     desc_ar: "24 درساً عملياً لشرح المسجلات والتعليمات مع محاكي معالج 8086 لمتابعة السجلات والذاكرة.",
//     desc_en: "24 practical lessons covering registers and instructions with a live 8086 CPU emulator.",
//   },
//   {
//     href: "/learn/file-processing",
//     code: "CS 221",
//     badge: "YEAR 2",
//     icon: HardDrive,
//     title_ar: "معالجة الملفات File Processing",
//     title_en: "File Processing Lab",
//     desc_ar: "18 درساً لشرح FileStream و StreamReader و Binary Files والفهارس خطوة بخطوة مع أمثلة C#.",
//     desc_en: "18 step-by-step lessons on FileStream, StreamReader, binary I/O, and indexing in C#.",
//   },
// ];
//
// const YEARS = [
//   {
//     id: "1",
//     code: "YEAR 01",
//     featured: true,
//     name_ar: "الفرقة الأولى",
//     name_en: "First Year",
//     route: "departments",
//     desc_ar: "الأساسيات البرمجية والفيزياء والرياضيات",
//     desc_en: "Foundations in CS, Physics & Math",
//     highlights_ar: ["قسم CS و AI & Cyber", "مختبر لغة C + 6 نماذج", "معمل الفيزياء + 4 نماذج"],
//     highlights_en: ["CS & AI/Cyber Tracks", "C Lab + 6 Exam Models", "Physics Lab + 4 Models"],
//   },
//   {
//     id: "2",
//     code: "YEAR 02",
//     featured: true,
//     name_ar: "الفرقة الثانية",
//     name_en: "Second Year",
//     route: "departments",
//     desc_ar: "البرمجة الشيئية وتنظيم الحاسب والملفات",
//     desc_en: "OOP, Computer Org & File Systems",
//     highlights_ar: ["مختبر C# و OOP كامل", "محاكي 8086 Assembly", "معمل File Processing"],
//     highlights_en: ["Full C# & OOP Track", "8086 Assembly Emulator", "File Processing Lab"],
//   },
//   {
//     id: "3",
//     code: "YEAR 03",
//     featured: false,
//     name_ar: "الفرقة الثالثة",
//     name_en: "Third Year",
//     route: "departments",
//     desc_ar: "مواد التخصص المتقدمة وهندسة البرمجيات",
//     desc_en: "Advanced Specialization Studies",
//     highlights_ar: ["محاضرات وسكاشن مرتبة", "ملخصات وشيتات التخصص", "دعم التحميل الأوفلاين"],
//     highlights_en: ["Organized Lectures & Labs", "Sheets & Summaries", "Offline Archive Ready"],
//   },
//   {
//     id: "4",
//     code: "YEAR 04",
//     featured: false,
//     name_ar: "الفرقة الرابعة",
//     name_en: "Fourth Year",
//     route: "departments",
//     desc_ar: "مشاريع التخرج والمقررات التطبيقية",
//     desc_en: "Graduation Projects & Electives",
//     highlights_ar: ["أرشيف مقررات التخرج", "مراجع وامتحانات سابقة", "دعم التحميل الأوفلاين"],
//     highlights_en: ["Senior Courses Archive", "Past Exams & References", "Offline Archive Ready"],
//   },
// ];
//
// const YearCard = ({ year }: { year: (typeof YEARS)[0] }) => {
//   const { lang } = useI18n();
//   const isAr = lang === "ar";
//   const targetRoute = `/year/${year.id}/${year.route}`;
//   const Arrow = isAr ? ArrowLeft : ArrowRight;
//
//   const { data: allCourses = [] } = useQuery({
//     queryKey: ["courses"],
//     queryFn: db.getCourses,
//   });
//
//   const yearCourses = allCourses.filter(
//     (c) =>
//       (c.academic_year || "1") === year.id &&
//       c.department_id !== BACHELOR_DEPT_ID &&
//       c.code !== "BACH-1" &&
//       c.code !== "BACHELOR-PROG"
//   );
//   const loadYearUrls = () => db.getMaterialUrlsForCourses(yearCourses.map((c) => c.id));
//
//   const handleNavigate = () => {
//     playClickSfx();
//     sessionStorage.removeItem("cic_view_all_years");
//     setStoredYear(year.id);
//     setStoredClassRoute(targetRoute);
//   };
//
//   const highlights = isAr ? year.highlights_ar : year.highlights_en;
//
//   return (
//     <div className="classic-card overflow-hidden flex flex-col justify-between">
//       {/* Iconic EpicPen 8px solid top accent bar (#33afe1 featured vs #1a1a1a standard) */}
//       <div
//         className={`h-[8px] w-full ${
//           year.featured ? "bg-[#33afe1]" : "bg-[#1a1a1a] dark:bg-[#4a4a4a]"
//         }`}
//       />
//
//       <div className="p-6 flex-1 flex flex-col">
//         <div className="flex items-center justify-between mb-3">
//           <span
//             translate="no"
//             className={`notranslate font-latin text-[11px] font-extrabold uppercase tracking-[0.1em] ${
//               year.featured ? "text-[#33afe1]" : "text-muted-foreground"
//             }`}
//           >
//             {year.code}
//           </span>
//           {year.featured && (
//             <span className="classic-tag">
//               {isAr ? "مختبرات" : "LABS"}
//             </span>
//           )}
//         </div>
//
//         <div className="flex items-baseline gap-2.5 mb-2">
//           <span
//             aria-hidden="true"
//             className={`font-latin text-4xl font-extrabold leading-none ${
//               year.featured ? "text-[#33afe1]" : "text-foreground"
//             }`}
//           >
//             {year.id}
//           </span>
//           <h3 className="text-xl font-extrabold text-foreground">
//             {isAr ? year.name_ar : year.name_en}
//           </h3>
//         </div>
//
//         <p className="text-xs text-muted-foreground leading-relaxed mb-5">
//           {isAr ? year.desc_ar : year.desc_en}
//         </p>
//
//         <ul className="space-y-2 py-4 border-t border-border/80 text-xs text-foreground/85 flex-1">
//           {highlights.map((h) => (
//             <li key={h} className="flex items-center gap-2">
//               <Check className="w-3.5 h-3.5 text-[#33afe1] shrink-0 stroke-[2.6]" />
//               <span>{h}</span>
//             </li>
//           ))}
//         </ul>
//
//         <div className="pt-4 space-y-2.5">
//           <Link
//             to={targetRoute}
//             onClick={handleNavigate}
//             className={`w-full ${year.featured ? "classic-btn-primary" : "classic-btn-outline"} text-xs py-2.5`}
//           >
//             <span>{isAr ? "دخول المقررات" : "Open Courses"}</span>
//             <Arrow className="w-3.5 h-3.5" />
//           </Link>
//
//           <div
//             onClick={(e) => {
//               e.preventDefault();
//               e.stopPropagation();
//             }}
//           >
//             <BulkOfflineDownloadButton
//               loadUrls={loadYearUrls}
//               hasContent={yearCourses.length > 0}
//               variant="secondary"
//               size="sm"
//               label={{ ar: "حفظ الصف أوفلاين", en: "Save Year Offline" }}
//               className="w-full sm:w-full rounded-[3px] text-[11px] h-8"
//             />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };
//
// const Index = () => {
//   const { lang } = useI18n();
//   const isAr = lang === "ar";
//   const [searchParams] = useSearchParams();
//   const Arrow = isAr ? ArrowLeft : ArrowRight;
//
//   const allowAllYears =
//     searchParams.get("change") === "true" ||
//     sessionStorage.getItem("cic_view_all_years") === "true";
//   const storedYear = getStoredYear();
//
//   if (storedYear && !allowAllYears) {
//     const destination = getStudentHomeRoute();
//     return <Navigate to={destination} replace />;
//   }
//
//   const scrollToSection = (id: string) => {
//     playClickSfx();
//     document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
//   };
//
//   return (
//     <main className="flex-1 pt-[62px]">
//       {/* =================================================================
//           BAND 1 — Full-Bleed Classic Dark Editorial Hero (EpicPen Style)
//          ================================================================= */}
//       <section className="relative bg-[#1d252c] text-white overflow-hidden border-b border-black/30">
//         {/* Subtle technical graph-paper texture — flat, zero neon blur */}
//         <div
//           aria-hidden="true"
//           className="absolute inset-0 opacity-[0.07] pointer-events-none"
//           style={{
//             backgroundImage:
//               "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
//             backgroundSize: "36px 36px",
//           }}
//         />
//         {/* Clean classic dark scrim */}
//         <div
//           aria-hidden="true"
//           className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/45 pointer-events-none"
//         />
//
//         <div className="classic-container relative z-10 py-14 sm:py-20 lg:py-24">
//           <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
//             {/* Hero Editorial Column */}
//             <div className="lg:col-span-7 space-y-5">
//               <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#33afe1]">
//                 <span className="inline-block w-6 h-[3px] bg-[#33afe1]" aria-hidden="true" />
//                 <span translate="no" className="notranslate font-latin">
//                   CA INTERACTIVE CLOUD • HICIT SHOROUK
//                 </span>
//               </div>
//
//               <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.35] text-white">
//                 {isAr ? (
//                   <>
//                     محاضراتك ومختبراتك العملية في{" "}
//                     <span className="inline-block border-b-4 border-[#33afe1] pb-1.5">مكان واحد واضح</span>
//                   </>
//                 ) : (
//                   <>
//                     CS Lectures & Practical Labs in{" "}
//                     <span className="inline-block border-b-4 border-[#33afe1] pb-1.5">One Clean Workspace</span>
//                   </>
//                 )}
//               </h1>
//
//               <p className="pt-1 text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
//                 {isAr
//                   ? "أرشيف كامل لمحاضرات وسكاشن حاسبات ومعلومات أكاديمية الشروق، مع 5 مختبرات تفاعلية لتشغيل الكود ومحاكاة تجارب الفيزياء والامتحانات العملية — مجاناً وبدون تسجيل."
//                   : "Complete lecture & section archive for Computer Science students at El-Shorouk Academy, paired with 5 interactive browser labs for C, C#, 8086 Assembly, File Processing, and Physics."}
//               </p>
//
//               {/* Sharp 3px Classic Action Buttons */}
//               <div className="flex flex-wrap items-center gap-3 pt-2">
//                 <button
//                   type="button"
//                   onClick={() => scrollToSection("academic-years")}
//                   className="classic-btn-primary px-6 py-3 text-sm"
//                 >
//                   <span>{isAr ? "تصفح الفرق والمقررات" : "Browse Academic Years"}</span>
//                   <Arrow className="w-4 h-4" />
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => scrollToSection("interactive-labs")}
//                   className="classic-btn-hero-outline px-6 py-3 text-sm"
//                 >
//                   <Play className="w-3.5 h-3.5" />
//                   <span>{isAr ? "افتح المختبرات التفاعلية" : "Explore Interactive Labs"}</span>
//                 </button>
//               </div>
//
//               {/* Clean honest checkmarks row (no pill bloat) */}
//               <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/75 font-semibold">
//                 <span className="inline-flex items-center gap-1.5">
//                   <Check className="w-3.5 h-3.5 text-[#33afe1] stroke-[2.8]" />
//                   {isAr ? "5 مختبرات برمجة وفيزياء" : "5 Interactive Labs"}
//                 </span>
//                 <span className="inline-flex items-center gap-1.5">
//                   <Check className="w-3.5 h-3.5 text-[#33afe1] stroke-[2.8]" />
//                   {isAr ? "10 نماذج «اختبر نفسك» عملية" : "10 Practical Self-Test Models"}
//                 </span>
//                 <span className="inline-flex items-center gap-1.5">
//                   <Check className="w-3.5 h-3.5 text-[#33afe1] stroke-[2.8]" />
//                   {isAr ? "يعمل أوفلاين بالكامل (PWA)" : "Offline PWA Ready"}
//                 </span>
//               </div>
//             </div>
//
//             {/* Classic Desktop Software Preview Card (real-product showcase like EpicPen) */}
//             <div className="lg:col-span-5" dir="ltr">
//               <div className="bg-[#14191f] border border-white/15 rounded-[6px] shadow-[0_22px_50px_rgba(0,0,0,0.45)] overflow-hidden">
//                 {/* Classic Window Titlebar */}
//                 <div className="bg-[#272f37] px-3.5 py-2.5 flex items-center justify-between border-b border-white/10">
//                   <div className="flex items-center gap-1.5">
//                     <span className="w-2.5 h-2.5 rounded-full bg-[#e05d44]" />
//                     <span className="w-2.5 h-2.5 rounded-full bg-[#e6b44b]" />
//                     <span className="w-2.5 h-2.5 rounded-full bg-[#5cb85c]" />
//                   </div>
//                   <span className="font-mono text-[11px] text-white/75 font-semibold">
//                     CIC Studio — main.c
//                   </span>
//                   <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] bg-[#33afe1] text-white">
//                     CS 141
//                   </span>
//                 </div>
//
//                 {/* Clean Code Body */}
//                 <pre className="p-4 text-[12px] leading-[1.65] font-mono text-[#dbe4ee] overflow-x-auto bg-[#14191f]">
//                   <code>
//                     <span className="text-[#7ec699]">#include</span>{" "}
//                     <span className="text-[#f08d49]">&lt;stdio.h&gt;</span>
//                     {"\n\n"}
//                     <span className="text-[#33afe1]">int</span>{" "}
//                     <span className="text-white font-bold">main</span>() {"{\n"}
//                     {"  "}
//                     <span className="text-[#33afe1]">int</span> n = 4, fact = 1;{"\n"}
//                     {"  "}
//                     <span className="text-[#33afe1]">for</span> (
//                     <span className="text-[#33afe1]">int</span> i = 1; i &lt;= n; i++)
//                     {"\n"}
//                     {"    "}fact *= i;{"\n"}
//                     {"  "}printf(
//                     <span className="text-[#f8c555]">&quot;Factorial = %d\n&quot;</span>,
//                     fact);{"\n"}
//                     {"  "}
//                     <span className="text-[#33afe1]">return</span> 0;{"\n"}
//                     {"}"}
//                   </code>
//                 </pre>
//
//                 {/* Live Console Strip */}
//                 <div className="px-4 py-3 bg-[#0f1318] border-t border-white/10 flex items-center justify-between text-xs font-mono">
//                   <div className="text-[#7ee787]">
//                     <span className="text-white/45 me-2">&gt;</span>Factorial = 24
//                   </div>
//                   <Link
//                     to="/learn/c/exams"
//                     onClick={() => playClickSfx()}
//                     className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] bg-[#33afe1] hover:bg-white text-white hover:text-[#14191f] font-sans text-[11px] font-bold transition-colors"
//                   >
//                     <Play className="w-3 h-3" />
//                     <span>{isAr ? "جرّب الآن" : "Try Live"}</span>
//                   </Link>
//                 </div>
//
//                 {/* Classic Status Bar */}
//                 <div className="bg-[#33afe1] text-white px-3.5 py-1.5 flex items-center justify-between text-[11px] font-semibold font-sans">
//                   <span>GCC • Interactive Runner</span>
//                   <span>5 Labs • 10 Exam Models</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>
//
//       {/* =================================================================
//           BAND 2 — Pure #ffffff Feature Overview (Bare #33afe1 Line Icons!)
//          ================================================================= */}
//       <section className="bg-background py-16 md:py-20">
//         <div className="classic-container">
//           <div className="text-center max-w-2xl mx-auto mb-12">
//             <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-3">
//               {isAr ? (
//                 <>
//                   ذاكر بوضوح،{" "}
//                   <span className="classic-highlight">من غير تشتيت أو تعقيد</span>
//                 </>
//               ) : (
//                 <>
//                   Built for Focus,{" "}
//                   <span className="classic-highlight">Zero Distraction</span>
//                 </>
//               )}
//             </h2>
//             <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
//               {isAr
//                 ? "صمّمنا كل أداة في المنصة لتوصل للمحاضرة أو المعمل في ثانية واحدة، بأسلوب عملي مباشر يركز على المذاكرة."
//                 : "Every page is designed to get you straight to your lectures, code exercises, and practical exam prep in one click."}
//             </p>
//           </div>
//
//           {/* 4-column bare line icon grid — NO pastel boxes around icons! */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
//             {PLATFORM_FEATURES.map((feat) => {
//               const Icon = feat.icon;
//               return (
//                 <div key={feat.title_en} className="text-center sm:text-start space-y-3">
//                   <div className="flex justify-center sm:justify-start">
//                     <Icon className="w-10 h-10 text-[#33afe1] stroke-[1.6]" />
//                   </div>
//                   <h3 className="text-base font-extrabold text-foreground">
//                     {isAr ? feat.title_ar : feat.title_en}
//                   </h3>
//                   <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
//                     {isAr ? feat.desc_ar : feat.desc_en}
//                   </p>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       </section>
//
//       {/* =================================================================
//           BAND 3 — #f7f7f7 Alternating Band: Academic Years (8px Top Bars)
//          ================================================================= */}
//       <section id="academic-years" className="classic-band-alt py-16 md:py-20 scroll-mt-16">
//         <div className="classic-container">
//           <div className="text-center max-w-2xl mx-auto mb-12">
//             <span className="classic-tag mb-3">
//               {isAr ? "المقررات الدراسية" : "CURRICULUM"}
//             </span>
//             <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-2.5">
//               {isAr ? (
//                 <>
//                   اختر <span className="classic-highlight">الفرقة الدراسية</span>
//                 </>
//               ) : (
//                 <>
//                   Select Your <span className="classic-highlight">Academic Year</span>
//                 </>
//               )}
//             </h2>
//             <p className="text-sm text-muted-foreground">
//               {isAr
//                 ? "اختر صفك الدراسي للوصول إلى الأقسام والفصول الدراسية وتحميل المحاضرات أوفلاين."
//                 : "Pick your academic year to browse departments, semesters, lectures, and offline bundles."}
//             </p>
//           </div>
//
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
//             {YEARS.map((year) => (
//               <YearCard key={year.id} year={year} />
//             ))}
//           </div>
//         </div>
//       </section>
//
//       {/* =================================================================
//           BAND 4 — Pure #ffffff Band: Interactive Labs & Self-Test Models
//          ================================================================= */}
//       <section id="interactive-labs" className="bg-background py-16 md:py-20 scroll-mt-16">
//         <div className="classic-container">
//           <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-border">
//             <div>
//               <span className="classic-tag mb-2.5">
//                 {isAr ? "مختبرات عملية تفاعلية" : "HANDS-ON LABS"}
//               </span>
//               <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
//                 {isAr ? (
//                   <>
//                     تعلّم البرمجة والفيزياء{" "}
//                     <span className="classic-highlight">بالتطبيق العملي</span>
//                   </>
//                 ) : (
//                   <>
//                     Learn Programming & Physics{" "}
//                     <span className="classic-highlight">By Doing</span>
//                   </>
//                 )}
//               </h2>
//             </div>
//
//             <div className="flex flex-wrap items-center gap-2.5">
//               <Link
//                 to="/learn/c/exams"
//                 onClick={() => playClickSfx()}
//                 className="classic-btn-outline text-xs py-2 px-4"
//               >
//                 <Award className="w-3.5 h-3.5" />
//                 <span>{isAr ? "نماذج عملي C" : "C Exam Models"}</span>
//               </Link>
//               <Link
//                 to="/learn/physics-lab/exams"
//                 onClick={() => playClickSfx()}
//                 className="classic-btn-outline text-xs py-2 px-4"
//               >
//                 <FlaskConical className="w-3.5 h-3.5" />
//                 <span>{isAr ? "نماذج عملي الفيزياء" : "Physics Exam Models"}</span>
//               </Link>
//             </div>
//           </div>
//
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {INTERACTIVE_LABS.map((lab) => {
//               const Icon = lab.icon;
//               return (
//                 <div
//                   key={lab.href}
//                   className="classic-card p-6 flex flex-col justify-between border-t-[4px] border-t-[#33afe1]"
//                 >
//                   <div>
//                     <div className="flex items-start justify-between gap-3 mb-4">
//                       {/* Bare crisp line icon — EpicPen style */}
//                       <Icon className="w-9 h-9 text-[#33afe1] stroke-[1.6] shrink-0" />
//                       <div className="flex items-center gap-1.5">
//                         <span className="classic-tag-dark">{lab.badge}</span>
//                         <span className="classic-tag">{lab.code}</span>
//                       </div>
//                     </div>
//
//                     <h3 className="text-lg font-extrabold text-foreground mb-2">
//                       {isAr ? lab.title_ar : lab.title_en}
//                     </h3>
//                     <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed mb-5">
//                       {isAr ? lab.desc_ar : lab.desc_en}
//                     </p>
//                   </div>
//
//                   <div className="pt-4 border-t border-border/80 flex flex-wrap items-center gap-2">
//                     <Link
//                       to={lab.href}
//                       onClick={() => playClickSfx()}
//                       className="classic-btn-primary text-xs py-2 px-4 flex-1"
//                     >
//                       <span>{isAr ? "افتح المختبر" : "Open Lab"}</span>
//                       <Arrow className="w-3.5 h-3.5" />
//                     </Link>
//                     {lab.examHref && (
//                       <Link
//                         to={lab.examHref}
//                         onClick={() => playClickSfx()}
//                         className="classic-btn-outline text-xs py-2 px-3"
//                       >
//                         {isAr ? lab.examLabel_ar : lab.examLabel_en}
//                       </Link>
//                     )}
//                   </div>
//                 </div>
//               );
//             })}
//
//             {/* 6th Balanced Card: Practical Self-Test Hub */}
//             <div className="classic-card p-6 flex flex-col justify-between bg-[#1d252c] dark:bg-[#1a2229] text-white border-[#1d252c] border-t-[4px] border-t-[#33afe1]">
//               <div>
//                 <div className="flex items-start justify-between gap-3 mb-4">
//                   <Award className="w-9 h-9 text-[#33afe1] stroke-[1.6] shrink-0" />
//                   <span className="classic-tag">
//                     {isAr ? "10 نماذج" : "10 MODELS"}
//                   </span>
//                 </div>
//                 <h3 className="text-lg font-extrabold text-white mb-2">
//                   {isAr ? "بوابة «اختبر نفسك» للامتحانات العملية" : "Practical Exam Self-Test Hub"}
//                 </h3>
//                 <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed mb-5">
//                   {isAr
//                     ? "تدرّب على نماذج الامتحانات العملية بالدرجات والتصحيح الفوري، مع شرح تفصيلي بالعامية ورسومات متحركة ومساعد ذكي مدمج."
//                     : "Practice real graded lab exam models with instant feedback, interactive walkthroughs, and a built-in tutor."}
//                 </p>
//               </div>
//               <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-2">
//                 <Link
//                   to="/learn/c/exams"
//                   onClick={() => playClickSfx()}
//                   className="classic-btn-primary text-xs py-2 px-2.5 text-center"
//                 >
//                   {isAr ? "امتحان C العملي" : "C Practical"}
//                 </Link>
//                 <Link
//                   to="/learn/physics-lab/exams"
//                   onClick={() => playClickSfx()}
//                   className="classic-btn-hero-outline text-xs py-2 px-2.5 text-center"
//                 >
//                   {isAr ? "امتحان الفيزياء" : "Physics Lab"}
//                 </Link>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>
//
//       {/* =================================================================
//           BAND 5 — #f7f7f7 Alternating Band: Student Tools & Shorouk Pills
//          ================================================================= */}
//       <section className="classic-band-alt py-14 md:py-16">
//         <div className="classic-container space-y-10">
//           {/* Student Tools 3-Column Strip */}
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//             <div className="classic-card p-6 flex flex-col justify-between">
//               <div>
//                 <CalendarClock className="w-8 h-8 text-[#33afe1] stroke-[1.6] mb-3" />
//                 <h3 className="text-base font-extrabold text-foreground mb-1.5">
//                   {isAr ? "منشئ الجدول الدراسي" : "Schedule Builder"}
//                 </h3>
//                 <p className="text-xs text-muted-foreground leading-relaxed mb-4">
//                   {isAr
//                     ? "استعرض جدول محاضراتك وسكاشنك الأسبوعي أو خصّصه واحفظه على جهازك."
//                     : "View or customize your weekly lectures and sections schedule."}
//                 </p>
//               </div>
//               <Link
//                 to="/schedule"
//                 onClick={() => playClickSfx()}
//                 className="classic-btn-outline text-xs py-2 w-full"
//               >
//                 {isAr ? "افتح الجدول" : "Open Schedule"}
//               </Link>
//             </div>
//
//             <div className="classic-card p-6 flex flex-col justify-between">
//               <div>
//                 <Calendar className="w-8 h-8 text-[#33afe1] stroke-[1.6] mb-3" />
//                 <h3 className="text-base font-extrabold text-foreground mb-1.5">
//                   {isAr ? "التقويم والمواعيد المهمة" : "Academic Calendar"}
//                 </h3>
//                 <p className="text-xs text-muted-foreground leading-relaxed mb-4">
//                   {isAr
//                     ? "تابع مواعيد الكويزات والتكليفات وامتحانات العملي والفاينال أولاً بأول."
//                     : "Track quiz dates, assignment deadlines, practicals, and final exams."}
//                 </p>
//               </div>
//               <Link
//                 to="/calendar"
//                 onClick={() => playClickSfx()}
//                 className="classic-btn-outline text-xs py-2 w-full"
//               >
//                 {isAr ? "عرض التقويم" : "View Calendar"}
//               </Link>
//             </div>
//
//             <div className="classic-card p-6 flex flex-col justify-between">
//               <div>
//                 <Link2 className="w-8 h-8 text-[#33afe1] stroke-[1.6] mb-3" />
//                 <h3 className="text-base font-extrabold text-foreground mb-1.5">
//                   {isAr ? "روابط ومصادر مهمة" : "Important Student Links"}
//                 </h3>
//                 <p className="text-xs text-muted-foreground leading-relaxed mb-4">
//                   {isAr
//                     ? "بوابات الكلية، جروبات الدفعة، ومصادر المذاكرة الموثوقة في صفحة واحدة."
//                     : "Direct access to academy portals, study groups, and verified resources."}
//                 </p>
//               </div>
//               <Link
//                 to="/links"
//                 onClick={() => playClickSfx()}
//                 className="classic-btn-outline text-xs py-2 w-full"
//               >
//                 {isAr ? "تصفح الروابط" : "Browse Links"}
//               </Link>
//             </div>
//           </div>
//
//           {/* EpicPen-style Compatibility Pill Strip for Shorouk Official Portals */}
//           <div className="pt-6 border-t border-border/80 text-center">
//             <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-muted-foreground mb-4">
//               {isAr ? "روابط أكاديمية الشروق الرسمية" : "Official El-Shorouk Academy Portals"}
//             </p>
//             <div className="flex flex-wrap items-center justify-center gap-2.5">
//               {SHOROUK_QUICK_LINKS.map((item) => (
//                 <a
//                   key={item.href}
//                   href={item.href}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="classic-pill bg-white dark:bg-[#2a2a2a]"
//                 >
//                   <span>{isAr ? item.label_ar : item.label_en}</span>
//                   <ExternalLink className="w-3 h-3 text-[#33afe1]" />
//                 </a>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>
//     </main>
//   );
// };
//
// export default Index;
//