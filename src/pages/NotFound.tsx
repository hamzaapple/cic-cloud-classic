// import { useLocation, Link } from "react-router-dom";
// import { useEffect, useState } from "react";
// import { RefreshCw, Home } from "lucide-react";
// import { useI18n } from "@/lib/i18n";
// import { forceRefreshPwaApp } from "@/lib/pwa-recovery";
//
// const NotFound = () => {
//   const location = useLocation();
//   const { t, lang } = useI18n();
//   const [refreshing, setRefreshing] = useState(false);
//
//   useEffect(() => {
//     console.error("404 Error: User attempted to access non-existent route:", location.pathname);
//   }, [location.pathname]);
//
//   const handleForceRefresh = async () => {
//     setRefreshing(true);
//     await forceRefreshPwaApp({ preserveUrl: true });
//   };
//
//   return (
//     <div className="flex min-h-screen items-center justify-center px-4 pt-20 pb-12">
//       <div className="glass-card rounded-2xl p-8 max-w-md w-full text-center space-y-4 border border-border/60">
//         <h1 className="text-5xl font-display font-extrabold text-foreground">404</h1>
//         <p className="text-lg font-medium text-muted-foreground">{t("notfound.message")}</p>
//         <p className="text-xs text-muted-foreground leading-relaxed">
//           {lang === "ar"
//             ? "إذا كان هذا رابطاً جديداً وتستخدم التطبيق المثبّت (PWA)، اضغط تحديث التطبيق لتحميل أحدث نسخة."
//             : "If this is a newly added page on the installed PWA, tap Refresh App to load the latest version."}
//         </p>
//         <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
//           <Link
//             to="/"
//             className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity"
//           >
//             <Home className="w-4 h-4" />
//             <span>{t("notfound.back")}</span>
//           </Link>
//           <button
//             type="button"
//             disabled={refreshing}
//             onClick={handleForceRefresh}
//             className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
//           >
//             <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
//             <span>{lang === "ar" ? "تحديث التطبيق" : "Refresh App"}</span>
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };
//
// export default NotFound;
//