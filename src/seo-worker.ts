// /**
//  * Cloudflare Worker Edge SEO Engine for CIC Cloud (https://cic-cloud.com)
//  *
//  * Responsibilities:
//  * 1. Dynamic `/sitemap.xml` combining all static routes, 238 interactive lessons & labs,
//  *    and live public courses from Cloudflare D1.
//  * 2. Clean `/robots.txt` with explicit Sitemap & crawl-budget protection for `/admin`, `/login`, `/api/`, `/pdfjs-viewer/`.
//  * 3. AI Search / GEO `/llms.txt` structured guide for ChatGPT Search, Perplexity, Claude, and Google AI Overviews.
//  * 4. Route-aware Edge HTML head rewriting (`<title>`, `<meta description>`, `<link canonical>`,
//  *    Open Graph, Twitter Cards, `robots`, JSON-LD Structured Data) + styled semantic pre-hydration HTML
//  *    for instant FCP and full first-wave search engine indexing.
//  * 5. True HTTP 404 for unknown routes (eliminates SPA Soft-404s) and `X-Robots-Tag: noindex` on private/utility routes.
//  */
//
// import { SEO_LEARN_LESSONS, type SeoLearnTrackKey, type SeoLessonEntry } from "./data/seo-catalog";
// import { PHYSICS_EXPERIMENTS, type PhysicsExperiment } from "./data/physics-lab-data";
// import { C_PRACTICAL_EXAM_MODELS } from "./data/c-practical-exam-models";
//
// export const SITE_ORIGIN = "https://cic-cloud.com";
// export const SITE_NAME = "CIC Cloud — CA Interactive Cloud";
// export const SITE_SHORT_NAME = "CIC Cloud";
// export const OG_IMAGE_URL = `${SITE_ORIGIN}/og-image.png`;
// export const LOGO_IMAGE_URL = `${SITE_ORIGIN}/logo.png`;
//
// export interface EdgeCourseRow {
//   id: string;
//   name: string;
//   code?: string | null;
//   description?: string | null;
//   description_ar?: string | null;
//   department_id?: string | null;
//   academic_year?: string | null;
//   semester?: string | null;
//   created_at?: string | null;
// }
//
// export interface EdgeSeoMeta {
//   status: number;
//   title: string;
//   description: string;
//   keywords: string;
//   canonical: string;
//   robots: string;
//   xRobotsTag?: string;
//   ogType: "website" | "article";
//   jsonLd: Record<string, unknown>[];
//   h1: string;
//   leadText: string;
//   breadcrumbs: Array<{ name: string; href: string }>;
//   links: Array<{ label: string; href: string }>;
// }
//
// const VALID_YEARS: Record<string, { ar: string; en: string; descAr: string }> = {
//   "1": {
//     ar: "الفرقة الأولى",
//     en: "First Year",
//     descAr: "محاضرات، سكاشن، ملخصات ومختبرات الفرقة الأولى حاسبات ومعلومات — أكاديمية الشروق (CIC Cloud).",
//   },
//   "2": {
//     ar: "الفرقة الثانية",
//     en: "Second Year",
//     descAr: "محاضرات، سكاشن، ملخصات ومختبرات الفرقة الثانية حاسبات ومعلومات — أكاديمية الشروق (CIC Cloud).",
//   },
//   "3": {
//     ar: "الفرقة الثالثة",
//     en: "Third Year",
//     descAr: "محاضرات وسكاشن ومصادر الفرقة الثالثة حاسبات ومعلومات وتكنولوجيا المعلومات — أكاديمية الشروق.",
//   },
//   "4": {
//     ar: "الفرقة الرابعة",
//     en: "Fourth Year",
//     descAr: "محاضرات ومصادر ومشاريع التخرج للفرقة الرابعة حاسبات ومعلومات — أكاديمية الشروق.",
//   },
//   "2b": {
//     ar: "الصف الثاني بكالوريا تكنولوجيا",
//     en: "Bachelor Tech Track",
//     descAr: "مناهج ودروس الصف الثاني بكالوريا تكنولوجيا المعلومات على منصة CIC Cloud.",
//   },
// };
//
// const LEARN_TRACK_META: Record<
//   SeoLearnTrackKey,
//   {
//     nameAr: string;
//     nameEn: string;
//     courseCode: string;
//     title: string;
//     description: string;
//     keywords: string;
//   }
// > = {
//   c: {
//     nameAr: "تعلم لغة C التفاعلي",
//     nameEn: "Interactive C Programming Course",
//     courseCode: "CS 141",
//     title: "تعلم لغة C من الصفر بالعربي مع محرر كود تفاعلي (55 درس) | CIC Cloud",
//     description:
//       "كورس شامل ومجاني لتعلم لغة البرمجة C بالعربي والإنجليزي (55 درساً تفاعلياً + تمارين عملية + تشغيل الكود مباشرة في المتصفح) — منهج CS 141 لطلاب علوم الحاسب.",
//     keywords:
//       "تعلم لغة C, شرح لغة C بالعربي, كورس C لطلاب حاسبات, CS 141, برمجة الحاسبات, محرر C اونلاين, C programming Arabic, CIC Cloud",
//   },
//   csharp: {
//     nameAr: "تعلم لغة C# والبرمجة كائنية التوجه OOP",
//     nameEn: "Interactive C# & OOP Programming Course",
//     courseCode: "CS 210",
//     title: "تعلم لغة C# و OOP بالعربي مع محرر كود تفاعلي (137 درس) | CIC Cloud",
//     description:
//       "مسار تفاعلي متكامل لتعلم لغة C# والبرمجة كائنية التوجه OOP بالعربي والإنجليزي (137 درساً + تمارين تفاعلية + تشغيل الكود أونلاين) — منهج CS 210 لطلاب علوم الحاسب.",
//     keywords:
//       "تعلم سي شارب, شرح C# بالعربي, كورس OOP سي شارب, CS 210, Object Oriented Programming C#, محرر سي شارب اونلاين, CIC Cloud",
//   },
//   assembly: {
//     nameAr: "تعلم لغة التجميع 8086 Assembly وتنظيم الحاسب",
//     nameEn: "8086 Assembly & Computer Organization Lab",
//     courseCode: "CS 220",
//     title: "تعلم 8086 Assembly وتنظيم الحاسب بالعربي مع محاكي تفاعلي | CIC Cloud",
//     description:
//       "شرح تفاعلي كامل لمادة تنظيم الحاسب ولغة التجميع 8086 Assembly (24 درساً + محاكي معالج 8086 داخل المتصفح + تمارين محلولة) — منهج CS 220 لطلاب علوم الحاسب.",
//     keywords:
//       "شرح 8086 Assembly بالعربي, تنظيم الحاسب, Computer Organization, CS 220, محاكي 8086 اونلاين, لغة التجميع, CIC Cloud",
//   },
//   "file-processing": {
//     nameAr: "معالجة الملفات File Processing (CS 221)",
//     nameEn: "File Processing Interactive Course (CS 221)",
//     courseCode: "CS 221",
//     title: "شرح معالجة الملفات File Processing بالعربي مع محاكي FileStream | CIC Cloud",
//     description:
//       "مسار تعليمي تفاعلي لمادة معالجة الملفات File Processing (CS 221): شرح FileStream، الفهارس الأولية Primary Index، الوصول المتسلسل والعشوائي مع محاكي تفاعلي وتمارين.",
//     keywords:
//       "شرح File Processing بالعربي, معالجة الملفات, CS 221, FileStream C#, Primary Index, معالجة ملفات حاسبات, CIC Cloud",
//   },
// };
//
// const CORE_NAV_LINKS = [
//   { label: "الرئيسية — CIC Cloud", href: "/" },
//   { label: "تعلم لغة C (CS 141)", href: "/learn/c" },
//   { label: "تعلم لغة C# و OOP (CS 210)", href: "/learn/csharp" },
//   { label: "تعلم 8086 Assembly (CS 220)", href: "/learn/assembly" },
//   { label: "معالجة الملفات File Processing (CS 221)", href: "/learn/file-processing" },
//   { label: "معمل الفيزياء العملي (BS 121)", href: "/learn/physics-lab" },
//   { label: "الفرقة الأولى", href: "/year/1/courses" },
//   { label: "الفرقة الثانية", href: "/year/2/courses" },
//   { label: "الفرقة الثالثة", href: "/year/3/courses" },
//   { label: "الفرقة الرابعة", href: "/year/4/courses" },
//   { label: "منشئ الجدول الدراسي", href: "/schedule" },
//   { label: "التقويم والمواعيد", href: "/calendar" },
//   { label: "روابط أكاديمية مهمة", href: "/links" },
// ];
//
// // ---- Pure zero-dep slug helpers matching src/lib/utils.ts ----
//
// export function edgeSlugify(text: string): string {
//   if (!text) return "";
//   return text
//     .toString()
//     .toLowerCase()
//     .trim()
//     .replace(/[^a-z0-9\u0621-\u064A]+/g, "-")
//     .replace(/(^-|-$)+/g, "");
// }
//
// export function edgeCourseSlug(course: EdgeCourseRow, allCourses: EdgeCourseRow[]): string {
//   const base = edgeSlugify(course.name);
//   const y = course.academic_year || "1";
//   const s = course.semester || "2";
//   const clash = allCourses.some(
//     (c) =>
//       c.id !== course.id &&
//       (c.academic_year || "1") === y &&
//       (c.semester || "2") === s &&
//       edgeSlugify(c.name) === base
//   );
//   return clash ? `${base}-${course.id.slice(0, 6)}` : base;
// }
//
// export function edgeCoursePath(course: EdgeCourseRow, allCourses: EdgeCourseRow[]): string {
//   return `/${course.academic_year || "1"}/${course.semester || "2"}/${edgeCourseSlug(course, allCourses)}`;
// }
//
// export function edgeFindCourseBySlug(
//   courses: EdgeCourseRow[],
//   yearId: string,
//   semesterId: string,
//   slug: string
// ): EdgeCourseRow | undefined {
//   let decoded = slug;
//   try {
//     decoded = decodeURIComponent(slug);
//   } catch {
//     // keep raw slug
//   }
//   const inTerm = courses.filter(
//     (c) => (c.academic_year || "1") === yearId && (c.semester || "2") === semesterId
//   );
//   const matched =
//     inTerm.find((c) => edgeCourseSlug(c, courses) === decoded) ||
//     inTerm.find((c) => edgeSlugify(c.name) === decoded);
//   if (matched) return matched;
//   const inYear = courses.filter((c) => (c.academic_year || "1") === yearId);
//   return (
//     inYear.find((c) => edgeCourseSlug(c, courses) === decoded) ||
//     inYear.find((c) => edgeSlugify(c.name) === decoded)
//   );
// }
//
// // ---- Escaping & Bot detection ----
//
// export function escapeHtml(str: string): string {
//   return String(str)
//     .replace(/&/g, "&amp;")
//     .replace(/</g, "&lt;")
//     .replace(/>/g, "&gt;")
//     .replace(/"/g, "&quot;")
//     .replace(/'/g, "&#39;");
// }
//
// export function escapeXml(str: string): string {
//   return escapeHtml(str);
// }
//
// export function isSearchCrawler(userAgent: string): boolean {
//   if (!userAgent) return false;
//   return /googlebot|google-extended|bingbot|slurp|duckduckbot|baiduspider|yandex|sogou|exabot|facebot|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|slackbot|discordbot|applebot|oai-searchbot|chatgpt-user|gptbot|perplexitybot|claudebot|anthropic-ai|meta-externalagent|bytespider|petalbot|semrushbot|ahrefsbot|lighthouse|pagespeed|chrome-lighthouse/i.test(
//     userAgent
//   );
// }
//
// function makeBreadcrumbLd(items: Array<{ name: string; href: string }>): Record<string, unknown> {
//   return {
//     "@context": "https://schema.org",
//     "@type": "BreadcrumbList",
//     itemListElement: items.map((item, idx) => ({
//       "@type": "ListItem",
//       position: idx + 1,
//       name: item.name,
//       item: item.href.startsWith("http") ? item.href : `${SITE_ORIGIN}${item.href}`,
//     })),
//   };
// }
//
// function findLesson(track: SeoLearnTrackKey, rawId: string): SeoLessonEntry | undefined {
//   const norm = rawId.trim().toLowerCase();
//   const list = SEO_LEARN_LESSONS[track] || [];
//   return list.find((l) => l.id.toLowerCase() === norm || l.alias?.toLowerCase() === norm);
// }
//
// function findPhysicsExperiment(rawId: string): PhysicsExperiment | undefined {
//   const norm = rawId.trim().toLowerCase();
//   return PHYSICS_EXPERIMENTS.find((e) => e.id.toLowerCase() === norm);
// }
//
// // ---- Core Route -> SEO Metadata Resolver ----
//
// export function resolveEdgeSeo(pathname: string, courses: EdgeCourseRow[] = []): EdgeSeoMeta {
//   const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
//   const parts = cleanPath.split("/").filter(Boolean);
//
//   // 1) Private / Admin routes (strictly noindex)
//   if (cleanPath === "/admin" || cleanPath.startsWith("/admin/")) {
//     return {
//       status: 200,
//       title: "لوحة التحكم | CIC Cloud",
//       description: "لوحة إدارة منصة CIC Cloud.",
//       keywords: "CIC Cloud Admin",
//       canonical: `${SITE_ORIGIN}/admin`,
//       robots: "noindex, nofollow, noarchive",
//       xRobotsTag: "noindex, nofollow, noarchive",
//       ogType: "website",
//       jsonLd: [],
//       h1: "لوحة تحكم CIC Cloud",
//       leadText: "صفحة إدارة داخلية مخصصة للمشرفين فقط.",
//       breadcrumbs: [],
//       links: [{ label: "العودة للرئيسية", href: "/" }],
//     };
//   }
//
//   if (cleanPath === "/login") {
//     return {
//       status: 200,
//       title: "تسجيل الدخول | CIC Cloud",
//       description: "صفحة تسجيل دخول المشرفين إلى منصة CIC Cloud.",
//       keywords: "CIC Cloud Login",
//       canonical: `${SITE_ORIGIN}/login`,
//       robots: "noindex, nofollow, noarchive",
//       xRobotsTag: "noindex, nofollow, noarchive",
//       ogType: "website",
//       jsonLd: [],
//       h1: "تسجيل الدخول — CIC Cloud",
//       leadText: "صفحة تسجيل الدخول الخاصة بفريق إدارة المنصة.",
//       breadcrumbs: [],
//       links: [{ label: "العودة للرئيسية", href: "/" }],
//     };
//   }
//
//   // 2) Homepage `/`
//   if (cleanPath === "/") {
//     const title = "CIC Cloud — منصة التعلم التفاعلية والمحاضرات لطلاب علوم الحاسب (أكاديمية الشروق)";
//     const description =
//       "منصة CIC (CA Interactive Cloud) التعليمية: محاضرات وسكاشن وملخصات جميع فرق حاسبات ومعلومات أكاديمية الشروق، مع 5 مختبرات تفاعلية مجانية لتعلم لغة C و C# و 8086 Assembly و File Processing ومعمل الفيزياء العملي.";
//     const websiteLd = {
//       "@context": "https://schema.org",
//       "@type": "WebSite",
//       name: SITE_NAME,
//       alternateName: ["CIC", "CIC Cloud", "CA Interactive Cloud", "منصة CIC"],
//       url: `${SITE_ORIGIN}/`,
//       inLanguage: ["ar", "en"],
//       description,
//     };
//     const orgLd = {
//       "@context": "https://schema.org",
//       "@type": "EducationalOrganization",
//       name: SITE_NAME,
//       url: `${SITE_ORIGIN}/`,
//       logo: LOGO_IMAGE_URL,
//       description,
//       areaServed: { "@type": "Country", name: "Egypt" },
//     };
//     const itemListLd = {
//       "@context": "https://schema.org",
//       "@type": "ItemList",
//       name: "مسارات التعلم التفاعلية على CIC Cloud",
//       itemListElement: [
//         { "@type": "ListItem", position: 1, name: "تعلم لغة C (55 درساً)", url: `${SITE_ORIGIN}/learn/c` },
//         { "@type": "ListItem", position: 2, name: "تعلم لغة C# و OOP (137 درساً)", url: `${SITE_ORIGIN}/learn/csharp` },
//         { "@type": "ListItem", position: 3, name: "تعلم 8086 Assembly وتنظيم الحاسب (24 درساً)", url: `${SITE_ORIGIN}/learn/assembly` },
//         { "@type": "ListItem", position: 4, name: "شرح معالجة الملفات File Processing (18 درساً)", url: `${SITE_ORIGIN}/learn/file-processing` },
//         { "@type": "ListItem", position: 5, name: "معمل الفيزياء العملي التفاعلي BS 121", url: `${SITE_ORIGIN}/learn/physics-lab` },
//       ],
//     };
//     return {
//       status: 200,
//       title,
//       description,
//       keywords:
//         "CIC Cloud, CA Interactive Cloud, أكاديمية الشروق حاسبات ومعلومات, محاضرات علوم حاسب, تعلم لغة C بالعربي, تعلم C# بالعربي, شرح 8086 Assembly, معمل الفيزياء العملي BS 121, File Processing CS 221",
//       canonical: `${SITE_ORIGIN}/`,
//       robots: "index, follow, max-image-preview:large, max-snippet:-1",
//       ogType: "website",
//       jsonLd: [websiteLd, orgLd, itemListLd],
//       h1: "CIC Cloud — منصة التعلم التفاعلية والمحاضرات لطلاب علوم الحاسب",
//       leadText: description,
//       breadcrumbs: [{ name: "الرئيسية", href: "/" }],
//       links: CORE_NAV_LINKS,
//     };
//   }
//
//   // 3) `/learn` redirect hub
//   if (cleanPath === "/learn") {
//     return {
//       status: 200,
//       title: "المختبرات التفاعلية لتعلم البرمجة والفيزياء | CIC Cloud",
//       description:
//         "تعلّم لغة C و C# و 8086 Assembly ومعالجة الملفات ومعمل الفيزياء العملي عبر محررات كود ومحاكيات تفاعلية مجانية بالعربي والإنجليزي.",
//       keywords: "تعلم البرمجة بالعربي, كورس C, كورس C#, شرح 8086 Assembly, معمل الفيزياء, CIC Cloud",
//       canonical: `${SITE_ORIGIN}/learn/c`,
//       robots: "index, follow",
//       ogType: "website",
//       jsonLd: [],
//       h1: "المختبرات التفاعلية — CIC Cloud",
//       leadText: "اختر مسار التعلم التفاعلي: لغة C، لغة C#، لغة التجميع 8086 Assembly، معالجة الملفات، أو معمل الفيزياء العملي.",
//       breadcrumbs: [
//         { name: "الرئيسية", href: "/" },
//         { name: "المختبرات التفاعلية", href: "/learn/c" },
//       ],
//       links: CORE_NAV_LINKS.slice(0, 6),
//     };
//   }
//
//   // 4) Interactive Learn Tracks: `/learn/(c|csharp|assembly|file-processing)[/:lessonId]`
//   if (parts[0] === "learn" && parts[1] && parts[1] in LEARN_TRACK_META) {
//     const trackKey = parts[1] as SeoLearnTrackKey;
//     const track = LEARN_TRACK_META[trackKey];
//     const allLessons = SEO_LEARN_LESSONS[trackKey] || [];
//
//     if (parts.length === 2) {
//       const breadcrumbs = [
//         { name: "الرئيسية", href: "/" },
//         { name: track.nameAr, href: `/learn/${trackKey}` },
//       ];
//       const courseLd = {
//         "@context": "https://schema.org",
//         "@type": "Course",
//         name: `${track.nameAr} — ${track.nameEn}`,
//         courseCode: track.courseCode,
//         description: track.description,
//         inLanguage: ["ar", "en"],
//         isAccessibleForFree: true,
//         provider: {
//           "@type": "EducationalOrganization",
//           name: SITE_NAME,
//           sameAs: `${SITE_ORIGIN}/`,
//         },
//         url: `${SITE_ORIGIN}/learn/${trackKey}`,
//         numberOfCredits: allLessons.length,
//       };
//       return {
//         status: 200,
//         title: track.title,
//         description: track.description,
//         keywords: track.keywords,
//         canonical: `${SITE_ORIGIN}/learn/${trackKey}`,
//         robots: "index, follow, max-image-preview:large, max-snippet:-1",
//         ogType: "website",
//         jsonLd: [courseLd, makeBreadcrumbLd(breadcrumbs)],
//         h1: track.nameAr,
//         leadText: track.description,
//         breadcrumbs,
//         links: [
//           ...allLessons.slice(0, 24).map((l) => ({
//             label: `${l.titleAr} (${l.titleEn})`,
//             href: `/learn/${trackKey}/${l.id}`,
//           })),
//           ...CORE_NAV_LINKS.slice(0, 6),
//         ],
//       };
//     }
//
//     if (
//       trackKey === "c" &&
//       parts[2]?.toLowerCase() === "exams" &&
//       (parts.length === 3 || parts.length === 4)
//     ) {
//       const requestedModel = parts[3]?.trim().toLowerCase();
//       const matchedModel = requestedModel
//         ? C_PRACTICAL_EXAM_MODELS.find(
//             (m) =>
//               m.id.toLowerCase() === requestedModel ||
//               String(m.number) === requestedModel ||
//               `model-${m.number}` === requestedModel
//           )
//         : undefined;
//       if (!requestedModel || matchedModel) {
//         const canonical = matchedModel
//           ? `${SITE_ORIGIN}/learn/c/exams/${matchedModel.id}`
//           : `${SITE_ORIGIN}/learn/c/exams`;
//         const title = matchedModel
//           ? `${matchedModel.titleAr} — اختبر نفسك (CS 101) | CIC Cloud`
//           : "اختبر نفسك — 6 نماذج عملي لغة C (أنظمة العد + Flowchart + كود C) | CIC Cloud";
//         const description = matchedModel
//           ? `${matchedModel.taskPromptAr} مع تحويل أنظمة العد، رسم خريطة التدفق التفاعلي، محرر كود C بالتصحيح التلقائي والشرح المتحرك باللغتين.`
//           : "6 نماذج عملية تفاعلية شاملة لمادة مقدمة علوم الحاسب ولغة C (CS 101): تحويل أنظمة العد، رسم خريطة التدفق (Flowchart)، كود C بتصحيح تلقائي وشرح متحرك باللغتين.";
//         const breadcrumbs = [
//           { name: "الرئيسية", href: "/" },
//           { name: track.nameAr, href: "/learn/c" },
//           { name: "اختبر نفسك (6 نماذج عملي)", href: "/learn/c/exams" },
//           ...(matchedModel
//             ? [{ name: matchedModel.shortTitleAr, href: `/learn/c/exams/${matchedModel.id}` }]
//             : []),
//         ];
//         return {
//           status: 200,
//           title,
//           description,
//           keywords:
//             "اختبر نفسك لغة C, نماذج عملي CS 101, تحويل أنظمة العد, رسم Flowchart, Pseudocode, محرر C اونلاين, CIC Cloud",
//           canonical,
//           robots: "index, follow, max-image-preview:large, max-snippet:-1",
//           ogType: "website",
//           jsonLd: [
//             {
//               "@context": "https://schema.org",
//               "@type": "Quiz",
//               name: title,
//               description,
//               inLanguage: ["ar", "en"],
//               isAccessibleForFree: true,
//               url: canonical,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             makeBreadcrumbLd(breadcrumbs),
//           ],
//           h1: matchedModel ? matchedModel.titleAr : "اختبر نفسك — 6 نماذج عملي لغة C (CS 101)",
//           leadText: description,
//           breadcrumbs,
//           links: [
//             ...C_PRACTICAL_EXAM_MODELS.map((m) => ({
//               label: `${m.number}. ${m.shortTitleAr} (${m.shortTitleEn})`,
//               href: `/learn/c/exams/${m.id}`,
//             })),
//             { label: "العودة لدروس لغة C", href: "/learn/c" },
//           ],
//         };
//       }
//     }
//
//     if (parts.length === 3) {
//       const lesson = findLesson(trackKey, parts[2]);
//       if (lesson) {
//         const idx = allLessons.findIndex((l) => l.id === lesson.id);
//         const prev = idx > 0 ? allLessons[idx - 1] : null;
//         const next = idx >= 0 && idx < allLessons.length - 1 ? allLessons[idx + 1] : null;
//         const canonical = `${SITE_ORIGIN}/learn/${trackKey}/${lesson.id}`;
//         const title = `${lesson.titleAr} — ${lesson.titleEn} | ${track.nameAr} | CIC Cloud`;
//         const description =
//           lesson.summaryAr ||
//           lesson.summaryEn ||
//           `شرح تفاعلي لدرس ${lesson.titleAr} (${lesson.titleEn}) ضمن مسار ${track.nameAr} (${track.courseCode}) مع أمثلة كود قابلة للتشغيل وتمارين عملية على CIC Cloud.`;
//         const breadcrumbs = [
//           { name: "الرئيسية", href: "/" },
//           { name: track.nameAr, href: `/learn/${trackKey}` },
//           { name: lesson.titleAr, href: `/learn/${trackKey}/${lesson.id}` },
//         ];
//         const resourceLd = {
//           "@context": "https://schema.org",
//           "@type": "LearningResource",
//           name: `${lesson.titleAr} (${lesson.titleEn})`,
//           description,
//           inLanguage: ["ar", "en"],
//           educationalLevel: "University / Undergraduate Computer Science",
//           learningResourceType: "Interactive Lesson",
//           isAccessibleForFree: true,
//           url: canonical,
//           isPartOf: {
//             "@type": "Course",
//             name: track.nameAr,
//             courseCode: track.courseCode,
//             url: `${SITE_ORIGIN}/learn/${trackKey}`,
//           },
//           provider: {
//             "@type": "EducationalOrganization",
//             name: SITE_NAME,
//             url: `${SITE_ORIGIN}/`,
//           },
//         };
//         const navLinks: Array<{ label: string; href: string }> = [
//           { label: `كل دروس ${track.nameAr}`, href: `/learn/${trackKey}` },
//         ];
//         if (prev) navLinks.push({ label: `الدرس السابق: ${prev.titleAr}`, href: `/learn/${trackKey}/${prev.id}` });
//         if (next) navLinks.push({ label: `الدرس التالي: ${next.titleAr}`, href: `/learn/${trackKey}/${next.id}` });
//         navLinks.push(...CORE_NAV_LINKS.slice(0, 6));
//
//         return {
//           status: 200,
//           title,
//           description,
//           keywords: `${lesson.titleAr}, ${lesson.titleEn}, ${lesson.groupAr}, ${track.keywords}`,
//           canonical,
//           robots: "index, follow, max-image-preview:large, max-snippet:-1",
//           ogType: "article",
//           jsonLd: [resourceLd, makeBreadcrumbLd(breadcrumbs)],
//           h1: `${lesson.titleAr} — ${lesson.titleEn}`,
//           leadText: [lesson.summaryAr, lesson.summaryEn].filter(Boolean).join(" — ") || description,
//           breadcrumbs,
//           links: navLinks,
//         };
//       }
//     }
//   }
//
//   // 5) Physics Practical Lab: `/learn/physics-lab[/:experimentId]`
//   if (parts[0] === "learn" && parts[1] === "physics-lab") {
//     if (parts.length === 2) {
//       const title = "معمل الفيزياء العملي التفاعلي (BS 121) — تجارب، محاكي دوائر وامتحان عملي | CIC Cloud";
//       const description =
//         "معمل فيزياء عملي تفاعلي لطلاب الفرقة الأولى حاسبات وهندسة (BS 121): المقاومة الداخلية للفولتميتر Rv، قنطرة مترية Meter Bridge، حساسية الجلفانومتر، وتحقيق قانون أوم مع محاكي توصيل الدوائر وحاسبة الرسم البياني و4 نماذج اختبر نفسك.";
//       const breadcrumbs = [
//         { name: "الرئيسية", href: "/" },
//         { name: "معمل الفيزياء العملي (BS 121)", href: "/learn/physics-lab" },
//       ];
//       const courseLd = {
//         "@context": "https://schema.org",
//         "@type": "Course",
//         name: "معمل الفيزياء العملي التفاعلي — Physics Practical Lab (BS 121)",
//         courseCode: "BS 121",
//         description,
//         inLanguage: ["ar", "en"],
//         isAccessibleForFree: true,
//         provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//         url: `${SITE_ORIGIN}/learn/physics-lab`,
//       };
//       return {
//         status: 200,
//         title,
//         description,
//         keywords:
//           "معمل الفيزياء العملي, BS 121, تجربة الفولتميتر Rv, القنطرة المترية Meter Bridge, حساسية الجلفانومتر, قانون أوم, امتحان عملي فيزياء حاسبات, CIC Cloud",
//         canonical: `${SITE_ORIGIN}/learn/physics-lab`,
//         robots: "index, follow, max-image-preview:large, max-snippet:-1",
//         ogType: "website",
//         jsonLd: [courseLd, makeBreadcrumbLd(breadcrumbs)],
//         h1: "معمل الفيزياء العملي التفاعلي (BS 121)",
//         leadText: description,
//         breadcrumbs,
//         links: [
//           ...PHYSICS_EXPERIMENTS.map((e) => ({
//             label: `${e.titleAr} (${e.titleEn})`,
//             href: `/learn/physics-lab/${e.id}`,
//           })),
//           ...CORE_NAV_LINKS.slice(0, 6),
//         ],
//       };
//     }
//
//     if (parts[2]?.toLowerCase() === "exams" && (parts.length === 3 || parts.length === 4)) {
//       const requestedExp = parts[3]?.trim().toLowerCase();
//       const matchedExp = requestedExp
//         ? PHYSICS_EXPERIMENTS.find(
//             (e) =>
//               e.id.toLowerCase() === requestedExp ||
//               String(e.number) === requestedExp ||
//               `model-${e.number}` === requestedExp
//           )
//         : undefined;
//       if (!requestedExp || matchedExp) {
//         const canonical = matchedExp
//           ? `${SITE_ORIGIN}/learn/physics-lab/exams/${matchedExp.id}`
//           : `${SITE_ORIGIN}/learn/physics-lab/exams`;
//         const title = matchedExp
//           ? `اختبر نفسك — نموذج (${matchedExp.number}): ${matchedExp.shortTitleAr} | عملي الفيزياء BS 121 | CIC Cloud`
//           : "اختبر نفسك — 4 نماذج عملي الفيزياء التفاعلية (BS 121) | CIC Cloud";
//         const description = matchedExp
//           ? `نموذج عملي تفاعلي كامل (2+1+7 = 10 درجات) لتجربة ${matchedExp.titleAr}: توصيل المكوّنات، مسألة القانون المباشر، الجدول، الرسم البياني المليمتري وحساب الميل والنواتج مع شرح متحرك.`
//           : "4 نماذج عملي فيزياء تفاعلية شاملة (BS 121) بتوزيع 2+1+7 درجات لكل تجربة مع رسم الدائرة، ورق رسم بياني مليمتري تفاعلي، حساب الميل والوحدات، وشرح متحرك.";
//         const breadcrumbs = [
//           { name: "الرئيسية", href: "/" },
//           { name: "معمل الفيزياء العملي", href: "/learn/physics-lab" },
//           { name: "اختبر نفسك (4 نماذج عملي)", href: "/learn/physics-lab/exams" },
//           ...(matchedExp
//             ? [{ name: matchedExp.shortTitleAr, href: `/learn/physics-lab/exams/${matchedExp.id}` }]
//             : []),
//         ];
//         return {
//           status: 200,
//           title,
//           description,
//           keywords:
//             "اختبر نفسك عملي فيزياء, نماذج عملي BS 121, الفولتميتر Rv, القنطرة المترية, الجلفانومتر, قانون أوم, CIC Cloud",
//           canonical,
//           robots: "index, follow, max-image-preview:large, max-snippet:-1",
//           ogType: "website",
//           jsonLd: [
//             {
//               "@context": "https://schema.org",
//               "@type": "Quiz",
//               name: title,
//               description,
//               inLanguage: ["ar", "en"],
//               isAccessibleForFree: true,
//               url: canonical,
//               provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//             },
//             makeBreadcrumbLd(breadcrumbs),
//           ],
//           h1: matchedExp
//             ? `اختبر نفسك — نموذج (${matchedExp.number}): ${matchedExp.shortTitleAr}`
//             : "اختبر نفسك — 4 نماذج عملي الفيزياء (BS 121)",
//           leadText: description,
//           breadcrumbs,
//           links: [
//             ...PHYSICS_EXPERIMENTS.map((e) => ({
//               label: `نموذج ${e.number}: ${e.shortTitleAr}`,
//               href: `/learn/physics-lab/exams/${e.id}`,
//             })),
//             { label: "العودة لمعمل الفيزياء", href: "/learn/physics-lab" },
//           ],
//         };
//       }
//     }
//
//     if (parts.length === 3) {
//       const exp = findPhysicsExperiment(parts[2]);
//       if (exp) {
//         const canonical = `${SITE_ORIGIN}/learn/physics-lab/${exp.id}`;
//         const title = `${exp.titleAr} — ${exp.titleEn} | معمل الفيزياء BS 121 | CIC Cloud`;
//         const description = `${exp.objectiveAr} — شرح نظري، خطوات العمل، حاسبة الرسم البياني، ومحاكاة توصيل الدائرة مع نماذج اختبر نفسك للعملي.`;
//         const breadcrumbs = [
//           { name: "الرئيسية", href: "/" },
//           { name: "معمل الفيزياء العملي", href: "/learn/physics-lab" },
//           { name: exp.shortTitleAr, href: `/learn/physics-lab/${exp.id}` },
//         ];
//         const resourceLd = {
//           "@context": "https://schema.org",
//           "@type": "LearningResource",
//           name: `${exp.titleAr} (${exp.titleEn})`,
//           description,
//           inLanguage: ["ar", "en"],
//           learningResourceType: "Virtual Physics Lab Experiment",
//           isAccessibleForFree: true,
//           url: canonical,
//           provider: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
//         };
//         const jsonLd: Record<string, unknown>[] = [resourceLd, makeBreadcrumbLd(breadcrumbs)];
//         if (exp.vivaQuestions && exp.vivaQuestions.length > 0) {
//           jsonLd.push({
//             "@context": "https://schema.org",
//             "@type": "FAQPage",
//             mainEntity: exp.vivaQuestions.slice(0, 10).map((q) => ({
//               "@type": "Question",
//               name: q.qAr || q.qEn,
//               acceptedAnswer: {
//                 "@type": "Answer",
//                 text: q.aAr || q.aEn,
//               },
//             })),
//           });
//         }
//         return {
//           status: 200,
//           title,
//           description,
//           keywords: `${exp.titleAr}, ${exp.titleEn}, معمل فيزياء BS 121, تجربة فيزياء عملي, CIC Cloud`,
//           canonical,
//           robots: "index, follow, max-image-preview:large, max-snippet:-1",
//           ogType: "article",
//           jsonLd,
//           h1: `${exp.titleAr} — ${exp.titleEn}`,
//           leadText: `${exp.objectiveAr} ${exp.conceptSummaryAr}`,
//           breadcrumbs,
//           links: [
//             ...PHYSICS_EXPERIMENTS.map((e) => ({
//               label: `${e.shortTitleAr} (${e.shortTitleEn})`,
//               href: `/learn/physics-lab/${e.id}`,
//             })),
//             { label: "كل مسارات التعلم", href: "/" },
//           ],
//         };
//       }
//     }
//   }
//
//   // 6) Academic Years: `/year/:yearId/(departments|semesters|courses)`
//   if (
//     parts[0] === "year" &&
//     parts.length === 3 &&
//     parts[1] in VALID_YEARS &&
//     ["departments", "semesters", "courses"].includes(parts[2])
//   ) {
//     const yearId = parts[1];
//     const section = parts[2];
//     const yInfo = VALID_YEARS[yearId];
//     const sectionLabelAr =
//       section === "departments" ? "الأقسام" : section === "semesters" ? "الفصول الدراسية" : "المقررات الدراسية";
//     const title = `${sectionLabelAr} — ${yInfo.ar} | CIC Cloud`;
//     const description = yInfo.descAr;
//     const breadcrumbs = [
//       { name: "الرئيسية", href: "/" },
//       { name: `${yInfo.ar} — ${sectionLabelAr}`, href: cleanPath },
//     ];
//     const yearCourses = courses.filter((c) => (c.academic_year || "1") === yearId);
//     const collectionLd = {
//       "@context": "https://schema.org",
//       "@type": "CollectionPage",
//       name: title,
//       description,
//       url: `${SITE_ORIGIN}${cleanPath}`,
//       inLanguage: ["ar", "en"],
//     };
//     return {
//       status: 200,
//       title,
//       description,
//       keywords: `${yInfo.ar}, ${yInfo.en}, حاسبات ومعلومات, أكاديمية الشروق, محاضرات ${yInfo.ar}, CIC Cloud`,
//       canonical: `${SITE_ORIGIN}${cleanPath}`,
//       robots: "index, follow, max-image-preview:large",
//       ogType: "website",
//       jsonLd: [collectionLd, makeBreadcrumbLd(breadcrumbs)],
//       h1: `${yInfo.ar} — ${sectionLabelAr}`,
//       leadText: description,
//       breadcrumbs,
//       links: [
//         ...yearCourses.slice(0, 24).map((c) => ({
//           label: c.code ? `${c.name} (${c.code})` : c.name,
//           href: edgeCoursePath(c, courses),
//         })),
//         ...CORE_NAV_LINKS.slice(0, 6),
//       ],
//     };
//   }
//
//   // 7) Utility & Info Pages
//   if (cleanPath === "/schedule") {
//     const title = "منشئ الجدول الدراسي التفاعلي لطلاب أكاديمية الشروق | CIC Cloud";
//     const description =
//       "أنشئ جدولك الدراسي الجامعي بسهولة (محاضرات وسكاشن كل المجموعات)، خصّصه، وصدّره كصورة عالية الجودة — أداة مجانية لطلاب حاسبات أكاديمية الشروق على CIC Cloud.";
//     const breadcrumbs = [
//       { name: "الرئيسية", href: "/" },
//       { name: "منشئ الجدول الدراسي", href: "/schedule" },
//     ];
//     return {
//       status: 200,
//       title,
//       description,
//       keywords: "جدول المحاضرات, منشئ الجدول الدراسي, جدول أكاديمية الشروق, حاسبات ومعلومات, CIC Cloud",
//       canonical: `${SITE_ORIGIN}/schedule`,
//       robots: "index, follow",
//       ogType: "website",
//       jsonLd: [
//         {
//           "@context": "https://schema.org",
//           "@type": "WebApplication",
//           name: "منشئ الجدول الدراسي — CIC Cloud",
//           applicationCategory: "EducationalApplication",
//           operatingSystem: "Web",
//           url: `${SITE_ORIGIN}/schedule`,
//           description,
//         },
//         makeBreadcrumbLd(breadcrumbs),
//       ],
//       h1: "منشئ الجدول الدراسي — CIC Cloud",
//       leadText: description,
//       breadcrumbs,
//       links: CORE_NAV_LINKS,
//     };
//   }
//
//   if (cleanPath === "/calendar") {
//     const title = "التقويم الأكاديمي ومواعيد التسليمات والامتحانات | CIC Cloud";
//     const description =
//       "تابع مواعيد تسليم التكليفات، الكويزات، والامتحانات لكل الفرق الدراسية على تقويم منصة CIC Cloud التفاعلي.";
//     const breadcrumbs = [
//       { name: "الرئيسية", href: "/" },
//       { name: "التقويم الأكاديمي", href: "/calendar" },
//     ];
//     return {
//       status: 200,
//       title,
//       description,
//       keywords: "التقويم الأكاديمي, مواعيد التسليمات, تكليفات حاسبات الشروق, CIC Cloud",
//       canonical: `${SITE_ORIGIN}/calendar`,
//       robots: "index, follow",
//       ogType: "website",
//       jsonLd: [makeBreadcrumbLd(breadcrumbs)],
//       h1: "التقويم الأكاديمي ومواعيد التسليمات",
//       leadText: description,
//       breadcrumbs,
//       links: CORE_NAV_LINKS,
//     };
//   }
//
//   if (cleanPath === "/links") {
//     const title = "روابط أكاديمية وتعليمية مهمة لطلاب حاسبات الشروق | CIC Cloud";
//     const description =
//       "دليل الروابط الرسمية والمصادر التعليمية المهمة لطلاب أكاديمية الشروق وعلوم الحاسب: بوابة شروق نت، الخطة الزمنية، Moodle، والمراجع الدراسية.";
//     const breadcrumbs = [
//       { name: "الرئيسية", href: "/" },
//       { name: "روابط مهمة", href: "/links" },
//     ];
//     return {
//       status: 200,
//       title,
//       description,
//       keywords: "روابط أكاديمية الشروق, شروق نت, Moodle الشروق, روابط طلاب حاسبات, CIC Cloud",
//       canonical: `${SITE_ORIGIN}/links`,
//       robots: "index, follow",
//       ogType: "website",
//       jsonLd: [makeBreadcrumbLd(breadcrumbs)],
//       h1: "روابط أكاديمية ومصادر مهمة",
//       leadText: description,
//       breadcrumbs,
//       links: CORE_NAV_LINKS,
//     };
//   }
//
//   if (cleanPath === "/bachelor-tech") {
//     const title = "الصف الثاني بكالوريا تكنولوجيا المعلومات — دروس وملخصات | CIC Cloud";
//     const description =
//       "مناهج، شروحات، وملفات الصف الثاني بكالوريا تكنولوجيا المعلومات على منصة CIC Cloud التعليمية.";
//     const breadcrumbs = [
//       { name: "الرئيسية", href: "/" },
//       { name: "الصف الثاني بكالوريا تكنولوجيا", href: "/bachelor-tech" },
//     ];
//     return {
//       status: 200,
//       title,
//       description,
//       keywords: "الصف الثاني بكالوريا تكنولوجيا, برمجة بكالوريا, CIC Cloud",
//       canonical: `${SITE_ORIGIN}/bachelor-tech`,
//       robots: "index, follow",
//       ogType: "website",
//       jsonLd: [makeBreadcrumbLd(breadcrumbs)],
//       h1: "الصف الثاني بكالوريا تكنولوجيا",
//       leadText: description,
//       breadcrumbs,
//       links: CORE_NAV_LINKS,
//     };
//   }
//
//   // 8) Legacy UUID course URL `/course/:id` -> canonical points to clean slug URL
//   if (parts[0] === "course" && parts.length === 2) {
//     const course = courses.find((c) => c.id === parts[1]);
//     if (course) {
//       return buildCourseSeoMeta(course, courses, edgeCoursePath(course, courses));
//     }
//     // If D1 wasn't available / course list empty, allow client to resolve without hard-404ing
//     if (courses.length === 0) {
//       return {
//         status: 200,
//         title: "المقرر الدراسي | CIC Cloud",
//         description: "محاضرات وسكاشن وملخصات المقرر الدراسي على منصة CIC Cloud.",
//         keywords: "محاضرات, سكاشن, CIC Cloud",
//         canonical: `${SITE_ORIGIN}${cleanPath}`,
//         robots: "index, follow",
//         ogType: "website",
//         jsonLd: [],
//         h1: "المقرر الدراسي — CIC Cloud",
//         leadText: "جاري تحميل محتوى المقرر والمحاضرات والسكاشن.",
//         breadcrumbs: [{ name: "الرئيسية", href: "/" }],
//         links: CORE_NAV_LINKS.slice(0, 8),
//       };
//     }
//   }
//
//   // 9) Clean slug course routes `/:yearId/:semesterId/:courseSlug[/:categorySlug]`
//   if (
//     (parts.length === 3 || parts.length === 4) &&
//     parts[0] in VALID_YEARS &&
//     (parts[1] === "1" || parts[1] === "2")
//   ) {
//     const course = edgeFindCourseBySlug(courses, parts[0], parts[1], parts[2]);
//     if (course) {
//       const canonicalPath = edgeCoursePath(course, courses);
//       const categorySlug = parts[3] ? decodeURIComponentSafe(parts[3]) : undefined;
//       return buildCourseSeoMeta(course, courses, canonicalPath, categorySlug);
//     }
//     // If DB returned empty unexpectedly, avoid false 404
//     if (courses.length === 0) {
//       const prettyName = decodeURIComponentSafe(parts[2]).replace(/-/g, " ");
//       return {
//         status: 200,
//         title: `${prettyName} | CIC Cloud`,
//         description: `محاضرات وسكاشن وملخصات مادة ${prettyName} على منصة CIC Cloud التعليمية.`,
//         keywords: `${prettyName}, محاضرات, سكاشن, CIC Cloud`,
//         canonical: `${SITE_ORIGIN}${cleanPath}`,
//         robots: "index, follow",
//         ogType: "website",
//         jsonLd: [],
//         h1: prettyName,
//         leadText: `محاضرات وسكاشن وملخصات مادة ${prettyName}.`,
//         breadcrumbs: [{ name: "الرئيسية", href: "/" }],
//         links: CORE_NAV_LINKS.slice(0, 8),
//       };
//     }
//   }
//
//   // 10) Unknown route -> True HTTP 404 (prevents Soft-404 SEO penalty!)
//   return {
//     status: 404,
//     title: "الصفحة غير موجودة (404) | CIC Cloud",
//     description: "الصفحة المطلوبة غير موجودة على منصة CIC Cloud. تصفح المقررات الدراسية ومسارات التعلم التفاعلية من الرئيسية.",
//     keywords: "CIC Cloud 404",
//     canonical: `${SITE_ORIGIN}/`,
//     robots: "noindex, nofollow",
//     xRobotsTag: "noindex, nofollow",
//     ogType: "website",
//     jsonLd: [],
//     h1: "404 — الصفحة غير موجودة",
//     leadText: "الرابط الذي تبحث عنه غير موجود أو تم نقله. يمكنك الانتقال إلى الصفحة الرئيسية أو أحد مسارات التعلم التفاعلية.",
//     breadcrumbs: [{ name: "الرئيسية", href: "/" }],
//     links: CORE_NAV_LINKS.slice(0, 8),
//   };
// }
//
// function decodeURIComponentSafe(s: string): string {
//   try {
//     return decodeURIComponent(s);
//   } catch {
//     return s;
//   }
// }
//
// function buildCourseSeoMeta(
//   course: EdgeCourseRow,
//   allCourses: EdgeCourseRow[],
//   canonicalPath: string,
//   categorySlug?: string
// ): EdgeSeoMeta {
//   const yearId = course.academic_year || "1";
//   const semId = course.semester || "1";
//   const yInfo = VALID_YEARS[yearId] || VALID_YEARS["1"];
//   const semLabel = semId === "1" ? "الترم الأول" : "الترم الثاني";
//   const codeSuffix = course.code ? ` (${course.code})` : "";
//   const catSuffix = categorySlug ? ` — ${categorySlug}` : "";
//   const title = `${course.name}${codeSuffix}${catSuffix} — ${yInfo.ar} | CIC Cloud`;
//   const description =
//     course.description_ar?.trim() ||
//     course.description?.trim() ||
//     `محاضرات، سكاشن، شيتات، ملخصات ومراجعات مادة ${course.name}${codeSuffix} (${yInfo.ar} — ${semLabel}) مع شرح تفاعلي بالذكاء الاصطناعي على منصة CIC Cloud.`;
//
//   const breadcrumbs = [
//     { name: "الرئيسية", href: "/" },
//     { name: yInfo.ar, href: `/year/${yearId}/courses` },
//     { name: `${course.name}${codeSuffix}`, href: canonicalPath },
//   ];
//
//   const courseLd = {
//     "@context": "https://schema.org",
//     "@type": "Course",
//     name: course.name,
//     courseCode: course.code || undefined,
//     description,
//     inLanguage: ["ar", "en"],
//     isAccessibleForFree: true,
//     url: `${SITE_ORIGIN}${canonicalPath}`,
//     provider: {
//       "@type": "EducationalOrganization",
//       name: SITE_NAME,
//       url: `${SITE_ORIGIN}/`,
//     },
//   };
//
//   const siblingCourses = allCourses
//     .filter((c) => (c.academic_year || "1") === yearId && c.id !== course.id)
//     .slice(0, 10)
//     .map((c) => ({
//       label: c.code ? `${c.name} (${c.code})` : c.name,
//       href: edgeCoursePath(c, allCourses),
//     }));
//
//   return {
//     status: 200,
//     title,
//     description,
//     keywords: `${course.name}, ${course.code || ""}, محاضرات ${course.name}, سكاشن ${course.name}, ${yInfo.ar}, أكاديمية الشروق, CIC Cloud`
//       .replace(/,\s*,/g, ",")
//       .trim(),
//     canonical: `${SITE_ORIGIN}${canonicalPath}`,
//     robots: "index, follow, max-image-preview:large, max-snippet:-1",
//     ogType: "website",
//     jsonLd: [courseLd, makeBreadcrumbLd(breadcrumbs)],
//     h1: `${course.name}${codeSuffix}`,
//     leadText: description,
//     breadcrumbs,
//     links: [...siblingCourses, ...CORE_NAV_LINKS.slice(0, 6)],
//   };
// }
//
// // ---- HTML Edge Rewriter ----
//
// function buildPreHydrationShell(meta: EdgeSeoMeta): string {
//   const navItems = meta.links
//     .slice(0, 18)
//     .map(
//       (l) =>
//         `<a href="${escapeHtml(l.href)}" style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(148,163,184,0.12);color:#e2e8f0;text-decoration:none;font-size:13px;border:1px solid rgba(148,163,184,0.2)">${escapeHtml(l.label)}</a>`
//     )
//     .join("");
//
//   return `<main id="cic-ssr-shell" dir="rtl" lang="ar" style="min-height:100vh;background:#0d1117;color:#e6edf3;font-family:'Cairo',system-ui,-apple-system,sans-serif;padding:5.5rem 1.25rem 3rem;max-width:56rem;margin:0 auto;line-height:1.7"><h1 style="font-size:1.75rem;font-weight:700;margin:0 0 0.75rem;color:#f8fafc">${escapeHtml(meta.h1)}</h1><p style="font-size:0.95rem;color:#94a3b8;margin:0 0 1.5rem">${escapeHtml(meta.leadText)}</p><nav aria-label="التنقل الرئيسي" style="display:flex;flex-wrap:wrap;gap:8px">${navItems}</nav></main>`;
// }
//
// export function injectEdgeSeoIntoHtml(html: string, meta: EdgeSeoMeta): string {
//   const safeTitle = escapeHtml(meta.title);
//   const safeDesc = escapeHtml(meta.description);
//   const safeKeywords = escapeHtml(meta.keywords);
//   const safeCanonical = escapeHtml(meta.canonical);
//   const safeRobots = escapeHtml(meta.robots);
//
//   const headBlock = [
//     `<title>${safeTitle}</title>`,
//     `<meta name="description" content="${safeDesc}" />`,
//     `<meta name="keywords" content="${safeKeywords}" />`,
//     `<meta name="robots" content="${safeRobots}" />`,
//     `<link rel="canonical" href="${safeCanonical}" />`,
//     `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
//     `<meta property="og:locale" content="ar_EG" />`,
//     `<meta property="og:locale:alternate" content="en_US" />`,
//     `<meta property="og:type" content="${meta.ogType}" />`,
//     `<meta property="og:url" content="${safeCanonical}" />`,
//     `<meta property="og:title" content="${safeTitle}" />`,
//     `<meta property="og:description" content="${safeDesc}" />`,
//     `<meta property="og:image" content="${OG_IMAGE_URL}" />`,
//     `<meta property="og:image:type" content="image/png" />`,
//     `<meta property="og:image:width" content="1200" />`,
//     `<meta property="og:image:height" content="630" />`,
//     `<meta property="og:image:alt" content="${safeTitle}" />`,
//     `<meta name="twitter:card" content="summary_large_image" />`,
//     `<meta name="twitter:title" content="${safeTitle}" />`,
//     `<meta name="twitter:description" content="${safeDesc}" />`,
//     `<meta name="twitter:image" content="${OG_IMAGE_URL}" />`,
//     meta.jsonLd.length > 0
//       ? `<script id="cic-jsonld" type="application/ld+json">${JSON.stringify(
//           meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd
//         ).replace(/<\//g, "<\\/")}</script>`
//       : "",
//   ]
//     .filter(Boolean)
//     .join("\n    ");
//
//   // Strip existing managed SEO tags from index.html so there are never duplicate tags
//   let out = html
//     .replace(/<title>[\s\S]*?<\/title>/i, "")
//     .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, "")
//     .replace(/<meta\s+name=["'](?:description|keywords|robots|twitter:[^"']+)["'][^>]*>/gi, "")
//     .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, "")
//     .replace(/<script\s+id=["']cic-jsonld["'][^>]*>[\s\S]*?<\/script>/gi, "");
//
//   // Inject clean, deduplicated SEO block right before </head>
//   out = out.replace(/<\/head>/i, `    ${headBlock}\n  </head>`);
//
//   // Inject visible, dark-themed semantic pre-hydration HTML inside <div id="root"></div>
//   out = out.replace(/<div\s+id=["']root["']\s*><\/div>/i, `<div id="root">${buildPreHydrationShell(meta)}</div>`);
//
//   return out;
// }
//
// // ---- Dynamic `/sitemap.xml`, `/robots.txt`, and `/llms.txt` ----
//
// export function buildRobotsTxt(): string {
//   return [
//     "# CIC Cloud — robots.txt",
//     "User-agent: Googlebot",
//     "Allow: /",
//     "Disallow: /admin",
//     "Disallow: /login",
//     "Disallow: /api/",
//     "Disallow: /pdfjs-viewer/",
//     "",
//     "User-agent: Bingbot",
//     "Allow: /",
//     "Disallow: /admin",
//     "Disallow: /login",
//     "Disallow: /api/",
//     "Disallow: /pdfjs-viewer/",
//     "",
//     "User-agent: OAI-SearchBot",
//     "Allow: /",
//     "Disallow: /admin",
//     "Disallow: /login",
//     "Disallow: /api/",
//     "",
//     "User-agent: ChatGPT-User",
//     "Allow: /",
//     "Disallow: /admin",
//     "Disallow: /login",
//     "Disallow: /api/",
//     "",
//     "User-agent: PerplexityBot",
//     "Allow: /",
//     "Disallow: /admin",
//     "Disallow: /login",
//     "Disallow: /api/",
//     "",
//     "User-agent: *",
//     "Allow: /",
//     "Disallow: /admin",
//     "Disallow: /login",
//     "Disallow: /api/",
//     "Disallow: /pdfjs-viewer/",
//     "",
//     `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
//     `Host: ${SITE_ORIGIN}`,
//     "",
//   ].join("\n");
// }
//
// export function buildSitemapXml(courses: EdgeCourseRow[] = []): string {
//   const today = new Date().toISOString().slice(0, 10);
//   const seen = new Set<string>();
//   const entries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [];
//
//   const pushUrl = (path: string, priority: string, changefreq: string, lastmod = today) => {
//     const clean = path.startsWith("/") ? path : `/${path}`;
//     const loc = `${SITE_ORIGIN}${clean}`;
//     if (seen.has(loc)) return;
//     seen.add(loc);
//     entries.push({ loc, lastmod, changefreq, priority });
//   };
//
//   // Core homepage & hubs
//   pushUrl("/", "1.0", "daily");
//   pushUrl("/learn/c", "0.95", "weekly");
//   pushUrl("/learn/csharp", "0.95", "weekly");
//   pushUrl("/learn/assembly", "0.95", "weekly");
//   pushUrl("/learn/file-processing", "0.95", "weekly");
//   pushUrl("/learn/physics-lab", "0.95", "weekly");
//
//   // Physics Lab experiments
//   for (const exp of PHYSICS_EXPERIMENTS) {
//     pushUrl(`/learn/physics-lab/${exp.id}`, "0.9", "monthly");
//   }
//
//   // All 234 interactive lessons across C, C#, 8086 Assembly, File Processing
//   for (const trackKey of Object.keys(SEO_LEARN_LESSONS) as SeoLearnTrackKey[]) {
//     for (const lesson of SEO_LEARN_LESSONS[trackKey]) {
//       pushUrl(`/learn/${trackKey}/${lesson.id}`, "0.85", "monthly");
//     }
//   }
//
//   // Academic years & student tools
//   for (const y of ["1", "2", "3", "4"]) {
//     pushUrl(`/year/${y}/departments`, "0.8", "weekly");
//     pushUrl(`/year/${y}/courses`, "0.85", "weekly");
//   }
//   pushUrl("/schedule", "0.8", "weekly");
//   pushUrl("/calendar", "0.75", "daily");
//   pushUrl("/links", "0.75", "weekly");
//   pushUrl("/bachelor-tech", "0.75", "weekly");
//
//   // All live public courses from D1
//   for (const c of courses) {
//     if (!c.name) continue;
//     const lastmod =
//       c.created_at && /^\d{4}-\d{2}-\d{2}/.test(c.created_at) ? c.created_at.slice(0, 10) : today;
//     const rawPath = edgeCoursePath(c, courses);
//     // Percent-encode Arabic/UTF-8 path segments per RFC 3986 for strict XML sitemap validators
//     const encodedPath = rawPath
//       .split("/")
//       .map((seg) => (seg ? encodeURIComponent(seg) : ""))
//       .join("/");
//     pushUrl(encodedPath, "0.75", "weekly", lastmod);
//   }
//
//   const body = entries
//     .map(
//       (e) =>
//         `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
//     )
//     .join("\n");
//
//   return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
// }
//
// export function buildLlmsTxt(courses: EdgeCourseRow[] = []): string {
//   const courseLines = courses
//     .slice(0, 60)
//     .map((c) => {
//       const code = c.code ? ` (${c.code})` : "";
//       const encodedPath = edgeCoursePath(c, courses)
//         .split("/")
//         .map((seg) => (seg ? encodeURIComponent(seg) : ""))
//         .join("/");
//       return `- [${c.name}${code}](${SITE_ORIGIN}${encodedPath}) — Year ${c.academic_year || "1"}, Term ${c.semester || "1"}`;
//     })
//     .join("\n");
//
//   return `# CIC Cloud — CA Interactive Cloud
//
// > Bilingual (Arabic & English) interactive learning platform and lecture archive for Computer Science & Information Technology students at Shorouk Academy (أكاديمية الشروق) and Arabic CS learners worldwide.
//
// - Canonical Website: ${SITE_ORIGIN}/
// - Sitemap: ${SITE_ORIGIN}/sitemap.xml
//
// ## Interactive Learning Labs (Free, In-Browser Compilers & Simulators)
// - [Interactive C Programming (CS 141 — 55 lessons)](${SITE_ORIGIN}/learn/c): Arabic & English lessons, interactive in-browser C runner, step-by-step code breakdown, and exercises.
// - [Interactive C# & OOP (CS 210 — 137 lessons)](${SITE_ORIGIN}/learn/csharp): Complete C# syntax and Object-Oriented Programming curriculum with live C# runner and quizzes.
// - [8086 Assembly & Computer Organization (CS 220 — 24 lessons)](${SITE_ORIGIN}/learn/assembly): Registers, addressing modes, interrupts, and an interactive in-browser 8086 emulator.
// - [File Processing (CS 221 — 18 lessons)](${SITE_ORIGIN}/learn/file-processing): FileStream, sequential/random access, primary indexing, and live simulator.
// - [Physics Practical Lab (BS 121 — 4 experiments)](${SITE_ORIGIN}/learn/physics-lab): Virtual circuit builder, graph slope calculator, viva bank, and 4 practical exam models (Voltmeter Rv, Meter Bridge, Galvanometer Sensitivity, Ohm's Law).
//
// ## Student Tools
// - [Interactive Schedule Builder](${SITE_ORIGIN}/schedule)
// - [Academic Calendar & Deadlines](${SITE_ORIGIN}/calendar)
// - [Official Shorouk Academy & Study Links](${SITE_ORIGIN}/links)
// - [Bachelor Tech Track](${SITE_ORIGIN}/bachelor-tech)
//
// ## Academic Years
// - [First Year Courses](${SITE_ORIGIN}/year/1/courses)
// - [Second Year Courses](${SITE_ORIGIN}/year/2/courses)
// - [Third Year Courses](${SITE_ORIGIN}/year/3/courses)
// - [Fourth Year Courses](${SITE_ORIGIN}/year/4/courses)
//
// ${courseLines ? `## Live Courses\n${courseLines}\n` : ""}`;
// }
//