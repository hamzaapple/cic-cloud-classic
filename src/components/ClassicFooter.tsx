// import { Link } from "react-router-dom";
// import { useI18n } from "@/lib/i18n";
// import { playClickSfx } from "@/hooks/use-sfx";
//
// const ClassicFooter = () => {
//   const { lang } = useI18n();
//   const isAr = lang === "ar";
//
//   const footerLinks = [
//     { to: "/?change=true", label: isAr ? "الرئيسية" : "Home" },
//     { to: "/learn/c", label: isAr ? "مختبر C" : "C Lab" },
//     { to: "/learn/c/exams", label: isAr ? "نماذج عملي C" : "C Exams" },
//     { to: "/learn/csharp", label: isAr ? "مختبر C# OOP" : "C# OOP" },
//     { to: "/learn/assembly", label: "8086 Assembly" },
//     { to: "/learn/file-processing", label: "File Processing" },
//     { to: "/learn/physics-lab", label: isAr ? "الفيزياء العملي" : "Physics Lab" },
//     { to: "/learn/physics-lab/exams", label: isAr ? "نماذج الفيزياء" : "Physics Exams" },
//     { to: "/schedule", label: isAr ? "الجدول" : "Schedule" },
//     { to: "/calendar", label: isAr ? "التقويم" : "Calendar" },
//     { to: "/links", label: isAr ? "روابط مهمة" : "Links" },
//   ];
//
//   return (
//     <footer className="bg-[#1a1a1a] text-white/70 border-t border-white/[0.08] mt-auto">
//       <div className="classic-container py-9">
//         <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
//           {/* Monochrome classic wordmark with signature cyan stroke */}
//           <div className="flex items-center gap-3 shrink-0">
//             <img
//               src="/logo.png"
//               alt="CIC Cloud"
//               className="w-8 h-8 object-contain opacity-90"
//             />
//             <div>
//               <div className="flex items-center gap-2">
//                 <span
//                   translate="no"
//                   className="notranslate font-latin font-extrabold text-base tracking-wider text-white border-b-2 border-[#33afe1] pb-0.5"
//                 >
//                   CIC CLOUD
//                 </span>
//                 <span className="text-[10px] font-bold uppercase tracking-[0.1em] px-1.5 py-0.5 rounded-[2px] bg-white/10 text-white/75">
//                   CLASSIC
//                 </span>
//               </div>
//               <p className="text-[11px] text-white/50 mt-1">
//                 {isAr
//                   ? "CA Interactive Cloud — منصة طلاب علوم الحاسب بأكاديمية الشروق"
//                   : "CA Interactive Cloud — Computer Science Learning Portal"}
//               </p>
//             </div>
//           </div>
//
//           {/* Pipe-delimited classic EpicPen footer navigation */}
//           <nav
//             aria-label={isAr ? "روابط التذييل" : "Footer links"}
//             className="flex flex-wrap items-center gap-y-2 text-[11px] font-medium"
//           >
//             {footerLinks.map((item, idx) => (
//               <span key={item.to} className="inline-flex items-center">
//                 {idx > 0 && (
//                   <span className="mx-1.5 text-white/20 select-none" aria-hidden="true">
//                     |
//                   </span>
//                 )}
//                 <Link
//                   to={item.to}
//                   onClick={() => {
//                     playClickSfx();
//                     if (item.to === "/?change=true") {
//                       sessionStorage.setItem("cic_view_all_years", "true");
//                     }
//                   }}
//                   className="text-white/60 hover:text-[#33afe1] transition-colors"
//                 >
//                   {item.label}
//                 </Link>
//               </span>
//             ))}
//           </nav>
//         </div>
//
//         <div className="mt-7 pt-5 border-t border-white/[0.07] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-white/45">
//           <p>
//             ©2026{" "}
//             <span translate="no" className="notranslate text-[#33afe1] font-semibold">
//               CIC Cloud
//             </span>{" "}
//             —{" "}
//             {isAr
//               ? "محتوى مفتوح ومجاني للطلاب • يعمل أونلاين وأوفلاين"
//               : "Open & free student learning archive • Online & offline ready"}
//           </p>
//           <Link
//             to="/bachelor-tech"
//             onClick={() => playClickSfx()}
//             className="text-white/45 hover:text-[#33afe1] transition-colors"
//           >
//             {isAr ? "قسم بكالوريا تكنولوجيا" : "Bachelor Tech Section"}
//           </Link>
//         </div>
//       </div>
//     </footer>
//   );
// };
//
// export default ClassicFooter;
//