// import { useEffect } from "react";
// import { useLocation } from "react-router-dom";
// import { useI18n, type Lang } from "@/lib/i18n";
//
// export const SITE_ORIGIN = "https://cic-cloud.com";
// export const SITE_NAME = "CIC Cloud — CA Interactive Cloud";
// export const OG_IMAGE_URL = `${SITE_ORIGIN}/og-image.png`;
// export const LOGO_IMAGE_URL = `${SITE_ORIGIN}/logo.png`;
//
// export interface SeoConfig {
//   title: string;
//   description: string;
//   keywords?: string;
//   canonicalPath?: string;
//   robots?: string;
//   ogType?: "website" | "article";
//   jsonLd?: Record<string, unknown> | Record<string, unknown>[];
// }
//
// export function isCrawlerUserAgent(): boolean {
//   if (typeof navigator === "undefined") return false;
//   return /googlebot|google-extended|bingbot|slurp|duckduckbot|baiduspider|yandex|facebot|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|applebot|oai-searchbot|chatgpt-user|gptbot|perplexitybot|claudebot|lighthouse|pagespeed|chrome-lighthouse/i.test(
//     navigator.userAgent || ""
//   );
// }
//
// function upsertMeta(selector: string, attrName: "name" | "property", attrValue: string, content: string) {
//   if (typeof document === "undefined") return;
//   let el = document.head.querySelector<HTMLMetaElement>(selector);
//   if (!el) {
//     el = document.createElement("meta");
//     el.setAttribute(attrName, attrValue);
//     document.head.appendChild(el);
//   }
//   if (el.getAttribute("content") !== content) {
//     el.setAttribute("content", content);
//   }
// }
//
// function upsertCanonical(href: string) {
//   if (typeof document === "undefined") return;
//   let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
//   if (!link) {
//     link = document.createElement("link");
//     link.setAttribute("rel", "canonical");
//     document.head.appendChild(link);
//   }
//   if (link.getAttribute("href") !== href) {
//     link.setAttribute("href", href);
//   }
// }
//
// function upsertJsonLd(data?: Record<string, unknown> | Record<string, unknown>[]) {
//   if (typeof document === "undefined") return;
//   const existing = document.getElementById("cic-jsonld");
//   if (!data || (Array.isArray(data) && data.length === 0)) {
//     existing?.remove();
//     return;
//   }
//   const payload = Array.isArray(data) && data.length === 1 ? data[0] : data;
//   const serialized = JSON.stringify(payload);
//   if (existing) {
//     if (existing.textContent !== serialized) existing.textContent = serialized;
//     return;
//   }
//   const script = document.createElement("script");
//   script.id = "cic-jsonld";
//   script.type = "application/ld+json";
//   script.textContent = serialized;
//   document.head.appendChild(script);
// }
//
// export function applySeo(config: SeoConfig, lang: Lang = "ar") {
//   if (typeof document === "undefined") return;
//
//   const cleanPath =
//     config.canonicalPath !== undefined
//       ? config.canonicalPath.length > 1
//         ? config.canonicalPath.replace(/\/+$/, "")
//         : "/"
//       : typeof window !== "undefined"
//         ? window.location.pathname.length > 1
//           ? window.location.pathname.replace(/\/+$/, "")
//           : "/"
//         : "/";
//
//   const canonical = cleanPath.startsWith("http")
//     ? cleanPath
//     : `${SITE_ORIGIN}${cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`}`;
//
//   const robots = config.robots || "index, follow, max-image-preview:large, max-snippet:-1";
//   const ogType = config.ogType || "website";
//
//   if (document.title !== config.title) {
//     document.title = config.title;
//   }
//
//   upsertCanonical(canonical);
//   upsertMeta('meta[name="description"]', "name", "description", config.description);
//   if (config.keywords) {
//     upsertMeta('meta[name="keywords"]', "name", "keywords", config.keywords);
//   }
//   upsertMeta('meta[name="robots"]', "name", "robots", robots);
//
//   upsertMeta('meta[property="og:site_name"]', "property", "og:site_name", SITE_NAME);
//   upsertMeta('meta[property="og:locale"]', "property", "og:locale", lang === "ar" ? "ar_EG" : "en_US");
//   upsertMeta('meta[property="og:type"]', "property", "og:type", ogType);
//   upsertMeta('meta[property="og:url"]', "property", "og:url", canonical);
//   upsertMeta('meta[property="og:title"]', "property", "og:title", config.title);
//   upsertMeta('meta[property="og:description"]', "property", "og:description", config.description);
//   upsertMeta('meta[property="og:image"]', "property", "og:image", OG_IMAGE_URL);
//   upsertMeta('meta[property="og:image:alt"]', "property", "og:image:alt", config.title);
//
//   upsertMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
//   upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", config.title);
//   upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", config.description);
//   upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", OG_IMAGE_URL);
//
//   if (config.jsonLd !== undefined) {
//     upsertJsonLd(config.jsonLd);
//   }
// }
//
// export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>): Record<string, unknown> {
//   return {
//     "@context": "https://schema.org",
//     "@type": "BreadcrumbList",
//     itemListElement: items.map((item, idx) => ({
//       "@type": "ListItem",
//       position: idx + 1,
//       name: item.name,
//       item: item.path.startsWith("http")
//         ? item.path
//         : `${SITE_ORIGIN}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
//     })),
//   };
// }
//
// /**
//  * Page-level SEO hook. Pass `null` while async data is still loading so the
//  * Edge-rendered or route-level defaults remain intact until ready.
//  */
// export function useSeo(config: SeoConfig | null, deps: readonly unknown[] = []) {
//   const { lang } = useI18n();
//   useEffect(() => {
//     if (!config) return;
//     applySeo(config, lang);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [lang, ...deps]);
// }
//
// const YEAR_LABELS: Record<string, { ar: string; en: string }> = {
//   "1": { ar: "الفرقة الأولى", en: "First Year" },
//   "2": { ar: "الفرقة الثانية", en: "Second Year" },
//   "3": { ar: "الفرقة الثالثة", en: "Third Year" },
//   "4": { ar: "الفرقة الرابعة", en: "Fourth Year" },
//   "2b": { ar: "الصف الثاني بكالوريا تكنولوجيا", en: "Bachelor Tech Track" },
// };
//
// function getRouteDefaultSeo(pathname: string, lang: Lang): SeoConfig | null {
//   const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
//   const parts = clean.split("/").filter(Boolean);
//
//   if (clean === "/admin" || clean.startsWith("/admin/")) {
//     return {
//       title: lang === "ar" ? "لوحة التحكم | CIC Cloud" : "Admin Dashboard | CIC Cloud",
//       description: "CIC Cloud Admin Panel.",
//       canonicalPath: "/admin",
//       robots: "noindex, nofollow, noarchive",
//       jsonLd: [],
//     };
//   }
//
//   if (clean === "/login") {
//     return {
//       title: lang === "ar" ? "تسجيل الدخول | CIC Cloud" : "Login | CIC Cloud",
//       description: "CIC Cloud Admin Sign In.",
//       canonicalPath: "/login",
//       robots: "noindex, nofollow, noarchive",
//       jsonLd: [],
//     };
//   }
//
//   if (clean === "/") {
//     const desc =
//       lang === "ar"
//         ? "منصة CIC (CA Interactive Cloud) التعليمية: محاضرات وسكاشن وملخصات جميع فرق حاسبات ومعلومات أكاديمية الشروق، مع 5 مختبرات تفاعلية مجانية لتعلم لغة C و C# و 8086 Assembly و File Processing ومعمل الفيزياء العملي."
//         : "CIC (CA Interactive Cloud) — Bilingual Computer Science learning platform for Shorouk Academy & Arabic CS learners: lectures, sections, AI study tools, and 5 free interactive labs (C, C#, 8086 Assembly, File Processing, Physics Practical Lab).";
//     return {
//       title:
//         lang === "ar"
//           ? "CIC Cloud — منصة التعلم التفاعلية والمحاضرات لطلاب علوم الحاسب (أكاديمية الشروق)"
//           : "CIC Cloud — Interactive CS Learning Platform & Lecture Archive",
//       description: desc,
//       keywords:
//         "CIC Cloud, CA Interactive Cloud, أكاديمية الشروق حاسبات ومعلومات, محاضرات علوم حاسب, تعلم لغة C, تعلم C#, شرح 8086 Assembly, معمل الفيزياء BS 121, File Processing CS 221",
//       canonicalPath: "/",
//       jsonLd: [
//         {
//           "@context": "https://schema.org",
//           "@type": "WebSite",
//           name: SITE_NAME,
//           alternateName: ["CIC", "CIC Cloud", "CA Interactive Cloud"],
//           url: `${SITE_ORIGIN}/`,
//           inLanguage: ["ar", "en"],
//           description: desc,
//         },
//         {
//           "@context": "https://schema.org",
//           "@type": "EducationalOrganization",
//           name: SITE_NAME,
//           url: `${SITE_ORIGIN}/`,
//           logo: LOGO_IMAGE_URL,
//           description: desc,
//         },
//       ],
//     };
//   }
//
//   if (parts[0] === "year" && parts.length === 3 && parts[1] in YEAR_LABELS) {
//     const y = YEAR_LABELS[parts[1]];
//     const sec = parts[2];
//     const secAr = sec === "departments" ? "الأقسام" : sec === "semesters" ? "الفصول الدراسية" : "المقررات الدراسية";
//     const secEn = sec === "departments" ? "Departments" : sec === "semesters" ? "Semesters" : "Courses";
//     const title =
//       lang === "ar" ? `${secAr} — ${y.ar} | CIC Cloud` : `${secEn} — ${y.en} | CIC Cloud`;
//     const description =
//       lang === "ar"
//         ? `تصفح ${secAr} ومحاضرات وسكاشن وملخصات ${y.ar} حاسبات ومعلومات على منصة CIC Cloud.`
//         : `Browse ${secEn.toLowerCase()}, lectures, sections, and study resources for ${y.en} Computer Science on CIC Cloud.`;
//     return {
//       title,
//       description,
//       canonicalPath: clean,
//       jsonLd: [
//         {
//           "@context": "https://schema.org",
//           "@type": "CollectionPage",
//           name: title,
//           description,
//           url: `${SITE_ORIGIN}${clean}`,
//         },
//         buildBreadcrumbJsonLd([
//           { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
//           { name: lang === "ar" ? `${y.ar} — ${secAr}` : `${y.en} — ${secEn}`, path: clean },
//         ]),
//       ],
//     };
//   }
//
//   if (clean === "/schedule") {
//     const title =
//       lang === "ar"
//         ? "منشئ الجدول الدراسي التفاعلي لطلاب أكاديمية الشروق | CIC Cloud"
//         : "Interactive University Schedule Builder | CIC Cloud";
//     const description =
//       lang === "ar"
//         ? "أنشئ جدولك الدراسي الجامعي بسهولة، خصّصه لمجموعتك وسكشنك، وصدّره كصورة عالية الجودة — أداة مجانية على منصة CIC Cloud."
//         : "Build, customize, and export your university lecture & section schedule as a crisp image on CIC Cloud.";
//     return {
//       title,
//       description,
//       canonicalPath: "/schedule",
//       jsonLd: [
//         {
//           "@context": "https://schema.org",
//           "@type": "WebApplication",
//           name: title,
//           applicationCategory: "EducationalApplication",
//           operatingSystem: "Web",
//           url: `${SITE_ORIGIN}/schedule`,
//           description,
//         },
//         buildBreadcrumbJsonLd([
//           { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
//           { name: lang === "ar" ? "منشئ الجدول" : "Schedule Builder", path: "/schedule" },
//         ]),
//       ],
//     };
//   }
//
//   if (clean === "/calendar") {
//     return {
//       title:
//         lang === "ar"
//           ? "التقويم الأكاديمي ومواعيد التسليمات والامتحانات | CIC Cloud"
//           : "Academic Calendar & Deadlines | CIC Cloud",
//       description:
//         lang === "ar"
//           ? "تابع مواعيد تسليم التكليفات والكويزات والامتحانات لكل الفرق الدراسية على تقويم منصة CIC Cloud."
//           : "Track assignment deadlines, quizzes, and exam dates across all academic years on CIC Cloud.",
//       canonicalPath: "/calendar",
//       jsonLd: [
//         buildBreadcrumbJsonLd([
//           { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
//           { name: lang === "ar" ? "التقويم الأكاديمي" : "Calendar", path: "/calendar" },
//         ]),
//       ],
//     };
//   }
//
//   if (clean === "/links") {
//     return {
//       title:
//         lang === "ar"
//           ? "روابط أكاديمية وتعليمية مهمة لطلاب حاسبات الشروق | CIC Cloud"
//           : "Important Academic & Study Links | CIC Cloud",
//       description:
//         lang === "ar"
//           ? "دليل الروابط الرسمية والمصادر التعليمية المهمة لطلاب أكاديمية الشروق وعلوم الحاسب: شروق نت، الخطة الزمنية، Moodle والمراجع."
//           : "Official Shorouk Academy portals, Moodle links, and curated Computer Science study resources on CIC Cloud.",
//       canonicalPath: "/links",
//       jsonLd: [
//         buildBreadcrumbJsonLd([
//           { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
//           { name: lang === "ar" ? "روابط مهمة" : "Important Links", path: "/links" },
//         ]),
//       ],
//     };
//   }
//
//   if (clean === "/bachelor-tech") {
//     return {
//       title:
//         lang === "ar"
//           ? "الصف الثاني بكالوريا تكنولوجيا المعلومات — دروس وملخصات | CIC Cloud"
//           : "Bachelor Tech Track — Study Materials | CIC Cloud",
//       description:
//         lang === "ar"
//           ? "مناهج وشروحات وملفات الصف الثاني بكالوريا تكنولوجيا المعلومات على منصة CIC Cloud."
//           : "Lessons, summaries, and interactive materials for the Bachelor Tech track on CIC Cloud.",
//       canonicalPath: "/bachelor-tech",
//       jsonLd: [
//         buildBreadcrumbJsonLd([
//           { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
//           { name: lang === "ar" ? "بكالوريا تكنولوجيا" : "Bachelor Tech", path: "/bachelor-tech" },
//         ]),
//       ],
//     };
//   }
//
//   // Dynamic routes (/learn/*, /course/*, /:y/:s/:slug) are managed by their own page-level `useSeo` hooks
//   // (and already have full Edge-rendered metadata on initial load).
//   if (
//     clean.startsWith("/learn") ||
//     clean.startsWith("/course/") ||
//     ((parts.length === 3 || parts.length === 4) &&
//       parts[0] in YEAR_LABELS &&
//       (parts[1] === "1" || parts[1] === "2"))
//   ) {
//     return null;
//   }
//
//   // Fallback 404 route
//   return {
//     title: lang === "ar" ? "الصفحة غير موجودة (404) | CIC Cloud" : "Page Not Found (404) | CIC Cloud",
//     description:
//       lang === "ar"
//         ? "الصفحة المطلوبة غير موجودة على منصة CIC Cloud."
//         : "The requested page could not be found on CIC Cloud.",
//     canonicalPath: "/",
//     robots: "noindex, nofollow",
//     jsonLd: [],
//   };
// }
//
// /**
//  * Mounted once inside <BrowserRouter> to keep <head> SEO tags in sync on client-side navigations.
//  */
// export function RouteSeoSync() {
//   const { pathname } = useLocation();
//   const { lang } = useI18n();
//
//   useEffect(() => {
//     const meta = getRouteDefaultSeo(pathname, lang);
//     if (meta) {
//       applySeo(meta, lang);
//     }
//   }, [pathname, lang]);
//
//   return null;
// }
//