// import { Link, useLocation } from "react-router-dom";
// import {
//   Calendar,
//   Link2,
//   BookOpen,
//   CalendarDays,
//   Globe,
//   Volume2,
//   VolumeX,
//   Home,
//   HardDrive,
//   GraduationCap,
//   FlaskConical,
//   Menu,
//   X,
//   RefreshCw,
// } from "lucide-react";
// import ThemeToggle from "./ThemeToggle";
// import NotificationBell from "./NotificationBell";
// import { useState, useMemo, useEffect, lazy, Suspense } from "react";
// import { useSfx, playClickSfx } from "@/hooks/use-sfx";
// import { useYear } from "@/hooks/use-year";
// import { useI18n } from "@/lib/i18n";
// import { useOfflineStorage } from "@/hooks/use-offline-storage";
// import { yearLabel } from "@/lib/year-context";
// import { forceRefreshPwaApp } from "@/lib/pwa-recovery";
//
// const OfflineFilesModal = lazy(() =>
//   import("./OfflineFilesModal").then((m) => ({ default: m.OfflineFilesModal }))
// );
//
// const Navbar = () => {
//   const location = useLocation();
//   const [offlineModalOpen, setOfflineModalOpen] = useState(false);
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const { t, lang, setLang } = useI18n();
//   const { muted, toggleMute } = useSfx();
//   const { year } = useYear();
//   const { totalSize, formatSize, isSupported } = useOfflineStorage();
//
//   const isLoginPage = location.pathname === "/login";
//   const isAr = lang === "ar";
//
//   const coursesRoute = useMemo(() => {
//     if (!year) return "/?change=true#academic-years";
//     return ["1", "2"].includes(year) ? `/year/${year}/departments` : `/year/${year}/semesters`;
//   }, [year]);
//
//   const labsRoute = useMemo(() => {
//     return year === "2" ? "/learn/csharp" : "/learn/c";
//   }, [year]);
//
//   const navItems = useMemo(
//     () => [
//       {
//         to: "/?change=true",
//         matchPath: "/",
//         label: t("nav.home") || (isAr ? "الرئيسية" : "Home"),
//         icon: Home,
//         exact: true,
//       },
//       {
//         to: coursesRoute,
//         matchPath: "/year/",
//         label: t("nav.courses"),
//         icon: BookOpen,
//         exact: false,
//       },
//       {
//         to: labsRoute,
//         matchPath: "/learn",
//         label: isAr ? "المختبرات" : "Labs",
//         icon: FlaskConical,
//         exact: false,
//       },
//       {
//         to: "/schedule",
//         matchPath: "/schedule",
//         label: t("nav.schedule"),
//         icon: CalendarDays,
//         exact: false,
//       },
//       {
//         to: "/calendar",
//         matchPath: "/calendar",
//         label: t("nav.calendar"),
//         icon: Calendar,
//         exact: false,
//       },
//       {
//         to: "/links",
//         matchPath: "/links",
//         label: t("nav.links"),
//         icon: Link2,
//         exact: false,
//       },
//     ],
//     [coursesRoute, labsRoute, t, isAr]
//   );
//
//   const isRouteActive = (item: (typeof navItems)[number]) => {
//     if (item.exact) return location.pathname === "/";
//     if (item.matchPath === "/year/") {
//       return (
//         location.pathname.startsWith("/year/") ||
//         location.pathname.startsWith("/course/")
//       );
//     }
//     return location.pathname.startsWith(item.matchPath);
//   };
//
//   const openYearSwitcher = () => {
//     playClickSfx();
//     window.dispatchEvent(new CustomEvent("cic-open-year-picker"));
//   };
//
//   useEffect(() => {
//     setMobileMenuOpen(false);
//   }, [location.pathname, location.search]);
//
//   useEffect(() => {
//     if (!mobileMenuOpen) return;
//     const onKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") setMobileMenuOpen(false);
//     };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [mobileMenuOpen]);
//
//   return (
//     <header className="fixed top-0 inset-x-0 z-50 bg-[#323232] text-white shadow-[0_2px_12px_rgba(0,0,0,0.18)] border-b border-white/[0.06]">
//       <div className="classic-container h-[62px] flex items-center justify-between gap-3">
//         {/* Brand Lockup — clean classic wordmark with signature cyan stroke */}
//         <Link
//           to="/?change=true"
//           onClick={() => {
//             playClickSfx();
//             sessionStorage.setItem("cic_view_all_years", "true");
//           }}
//           className="flex items-center gap-2.5 shrink-0 group"
//         >
//           <img
//             src="/logo.png"
//             alt="CIC Cloud"
//             className="w-8 h-8 object-contain"
//           />
//           <div className="flex items-baseline gap-1.5 leading-none">
//             <span
//               translate="no"
//               className="notranslate font-latin font-extrabold text-[19px] tracking-[0.04em] text-white border-b-[3px] border-[#33afe1] pb-0.5"
//             >
//               CIC
//             </span>
//             <span
//               translate="no"
//               className="notranslate font-latin font-semibold text-[11px] uppercase tracking-[0.14em] text-white/65 hidden sm:inline group-hover:text-[#33afe1] transition-colors"
//             >
//               CLOUD
//             </span>
//           </div>
//         </Link>
//
//         {/* Center Horizontal Classic Nav Links (EpicPen solid bar style) */}
//         {!isLoginPage && (
//           <nav
//             className="hidden lg:flex items-center h-full gap-1"
//             aria-label="Main navigation"
//           >
//             {navItems.map((item) => {
//               const active = isRouteActive(item);
//               return (
//                 <Link
//                   key={item.matchPath}
//                   to={item.to}
//                   onClick={() => {
//                     playClickSfx();
//                     if (item.exact) {
//                       sessionStorage.setItem("cic_view_all_years", "true");
//                     }
//                   }}
//                   className={`relative h-full inline-flex items-center px-3.5 text-[13px] font-bold tracking-[0.02em] transition-colors duration-200 whitespace-nowrap ${
//                     active
//                       ? "text-[#33afe1]"
//                       : "text-white/90 hover:text-[#33afe1]"
//                   }`}
//                 >
//                   <span>{item.label}</span>
//                   {active && (
//                     <span
//                       className="absolute bottom-0 inset-x-3 h-[3px] bg-[#33afe1]"
//                       aria-hidden="true"
//                     />
//                   )}
//                 </Link>
//               );
//             })}
//           </nav>
//         )}
//
//         {/* Right Controls + Signature White Sharp CTA Button */}
//         <div className="flex items-center gap-1.5 shrink-0">
//           {!isLoginPage && isSupported && totalSize > 0 && (
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setOfflineModalOpen(true);
//               }}
//               className="hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[3px] bg-white/10 hover:bg-[#33afe1] text-white text-[11px] font-bold transition-colors duration-200 cursor-pointer"
//               title={isAr ? "الملفات المحفوظة بدون إنترنت" : "Offline downloaded files"}
//             >
//               <HardDrive className="w-3.5 h-3.5 shrink-0" />
//               <span translate="no" className="notranslate font-mono">
//                 {formatSize(totalSize)}
//               </span>
//             </button>
//           )}
//
//           <button
//             type="button"
//             onClick={toggleMute}
//             className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-[3px] text-white/80 hover:text-[#33afe1] hover:bg-white/10 transition-colors duration-200 cursor-pointer"
//             aria-label={
//               isAr ? (muted ? "تشغيل الصوت" : "كتم الصوت") : muted ? "Unmute" : "Mute"
//             }
//             title={
//               isAr ? (muted ? "تشغيل الصوت" : "كتم الصوت") : muted ? "Unmute" : "Mute"
//             }
//           >
//             {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
//           </button>
//
//           <button
//             type="button"
//             translate="no"
//             onClick={() => {
//               playClickSfx();
//               setLang(isAr ? "en" : "ar");
//             }}
//             className="notranslate hidden sm:inline-flex items-center gap-1 h-8 px-2 rounded-[3px] text-white/85 hover:text-[#33afe1] hover:bg-white/10 text-xs font-bold transition-colors duration-200 cursor-pointer"
//             aria-label="Toggle language"
//           >
//             <Globe className="w-3.5 h-3.5" />
//             <span>{isAr ? "EN" : "AR"}</span>
//           </button>
//
//           {!isLoginPage && <NotificationBell />}
//           <ThemeToggle />
//
//           {/* Signature EpicPen solid white 3px CTA button in charcoal bar */}
//           {!isLoginPage && (
//             <button
//               type="button"
//               onClick={openYearSwitcher}
//               className="hidden sm:inline-flex items-center gap-1.5 ms-1 h-9 px-3.5 rounded-[3px] bg-white hover:bg-[#33afe1] text-[#323232] hover:text-white text-xs font-extrabold tracking-[0.02em] transition-colors duration-200 cursor-pointer"
//               title={isAr ? "تغيير الفرقة أو القسم" : "Switch year or department"}
//             >
//               <GraduationCap className="w-3.5 h-3.5 shrink-0" />
//               <span className="truncate max-w-[115px]">
//                 {year ? yearLabel(year, lang) : isAr ? "اختر فرقتك" : "Select Year"}
//               </span>
//             </button>
//           )}
//
//           {/* Mobile Hamburger Button */}
//           {!isLoginPage && (
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setMobileMenuOpen((v) => !v);
//               }}
//               aria-expanded={mobileMenuOpen}
//               aria-label={isAr ? "القائمة" : "Menu"}
//               className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-[3px] bg-white/10 text-white hover:bg-[#33afe1] transition-colors duration-200 cursor-pointer"
//             >
//               {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
//             </button>
//           )}
//         </div>
//       </div>
//
//       {/* Classic Solid Charcoal Mobile Drawer */}
//       {mobileMenuOpen && !isLoginPage && (
//         <div className="lg:hidden bg-[#262626] border-t border-white/10 px-4 py-3 space-y-1 shadow-lg">
//           {navItems.map((item) => {
//             const active = isRouteActive(item);
//             const Icon = item.icon;
//             return (
//               <Link
//                 key={item.matchPath}
//                 to={item.to}
//                 onClick={() => {
//                   playClickSfx();
//                   if (item.exact) {
//                     sessionStorage.setItem("cic_view_all_years", "true");
//                   }
//                   setMobileMenuOpen(false);
//                 }}
//                 className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[3px] text-sm font-bold transition-colors ${
//                   active
//                     ? "bg-[#33afe1] text-white"
//                     : "text-white/85 hover:bg-white/10 hover:text-[#33afe1]"
//                 }`}
//               >
//                 <Icon className="w-4 h-4 shrink-0" />
//                 <span>{item.label}</span>
//               </Link>
//             );
//           })}
//
//           <div className="pt-2 mt-2 border-t border-white/10 space-y-1.5">
//             <button
//               type="button"
//               onClick={() => {
//                 setMobileMenuOpen(false);
//                 openYearSwitcher();
//               }}
//               className="sm:hidden w-full flex items-center justify-between px-3.5 py-2.5 rounded-[3px] text-sm font-bold bg-white text-[#323232] hover:bg-[#33afe1] hover:text-white transition-colors cursor-pointer"
//             >
//               <span className="flex items-center gap-2.5">
//                 <GraduationCap className="w-4 h-4" />
//                 <span>{isAr ? "تغيير الفرقة / القسم" : "Switch Year / Dept"}</span>
//               </span>
//               <span className="text-xs font-extrabold">
//                 {year ? yearLabel(year, lang) : isAr ? "اختر" : "Pick"}
//               </span>
//             </button>
//
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setLang(isAr ? "en" : "ar");
//                 setMobileMenuOpen(false);
//               }}
//               className="sm:hidden w-full flex items-center justify-between px-3.5 py-2.5 rounded-[3px] text-sm font-semibold text-white/85 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
//             >
//               <span className="flex items-center gap-2.5">
//                 <Globe className="w-4 h-4 text-[#33afe1]" />
//                 <span>{isAr ? "تغيير اللغة" : "Language"}</span>
//               </span>
//               <span className="text-xs font-bold text-[#33afe1]">
//                 {isAr ? "English" : "العربية"}
//               </span>
//             </button>
//
//             {isSupported && totalSize > 0 && (
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setMobileMenuOpen(false);
//                   setOfflineModalOpen(true);
//                 }}
//                 className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-[3px] text-sm font-semibold text-[#33afe1] bg-[#33afe1]/10"
//               >
//                 <span className="flex items-center gap-2.5">
//                   <HardDrive className="w-4 h-4" />
//                   {isAr ? "الملفات المحفوظة أوفلاين" : "Offline Files"}
//                 </span>
//                 <span translate="no" className="notranslate font-mono text-xs font-bold">
//                   {formatSize(totalSize)}
//                 </span>
//               </button>
//             )}
//
//             <button
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setMobileMenuOpen(false);
//                 void forceRefreshPwaApp({ preserveUrl: true });
//               }}
//               className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-[3px] text-xs font-semibold text-white/70 hover:text-white bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
//             >
//               <span className="flex items-center gap-2.5">
//                 <RefreshCw className="w-3.5 h-3.5 text-[#33afe1]" />
//                 <span>{isAr ? "تحديث التطبيق ومسح الكاش" : "Update App & Clear Cache"}</span>
//               </span>
//               <span className="text-[11px] text-[#33afe1] font-bold">PWA</span>
//             </button>
//           </div>
//         </div>
//       )}
//
//       {offlineModalOpen && (
//         <Suspense fallback={null}>
//           <OfflineFilesModal open={offlineModalOpen} onOpenChange={setOfflineModalOpen} />
//         </Suspense>
//       )}
//     </header>
//   );
// };
//
// export default Navbar;
//