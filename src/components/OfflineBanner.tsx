// import { useState, useEffect, useRef } from "react";
// import { WifiOff, Wifi } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import { useI18n } from "@/lib/i18n";
// import { useDesign } from "@/hooks/use-design";
//
// const OfflineBanner = () => {
//   const [isOffline, setIsOffline] = useState(!navigator.onLine);
//   const [showReconnected, setShowReconnected] = useState(false);
//   const { lang } = useI18n();
//   const { isApple } = useDesign();
//   const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
//
//   useEffect(() => {
//     const handleOffline = () => setIsOffline(true);
//     const handleOnline = () => {
//       setIsOffline(false);
//       setShowReconnected(true);
//       if (timerRef.current) clearTimeout(timerRef.current);
//       timerRef.current = setTimeout(() => setShowReconnected(false), 3000);
//     };
//
//     window.addEventListener("offline", handleOffline);
//     window.addEventListener("online", handleOnline);
//
//     return () => {
//       window.removeEventListener("offline", handleOffline);
//       window.removeEventListener("online", handleOnline);
//       if (timerRef.current) clearTimeout(timerRef.current);
//     };
//   }, []);
//
//   const topOffset = isApple ? "top-14" : "top-16";
//
//   return (
//     <AnimatePresence>
//       {isOffline && (
//         <motion.div
//           key="offline"
//           initial={{ y: -50, opacity: 0 }}
//           animate={{ y: 0, opacity: 1 }}
//           exit={{ y: -50, opacity: 0 }}
//           className={`fixed ${topOffset} left-0 right-0 z-[60] flex items-center justify-center gap-2 py-2.5 px-4 bg-amber-500/95 text-amber-950 text-sm font-medium shadow-lg`}
//         >
//           <WifiOff className="w-4 h-4 shrink-0" />
//           <span>{lang === "ar" ? "أنت غير متصل بالإنترنت — الموقع يعمل من الذاكرة المحلية" : "You're offline — browsing from local cache"}</span>
//         </motion.div>
//       )}
//       {showReconnected && !isOffline && (
//         <motion.div
//           key="reconnected"
//           initial={{ y: -50, opacity: 0 }}
//           animate={{ y: 0, opacity: 1 }}
//           exit={{ y: -50, opacity: 0 }}
//           className={`fixed ${topOffset} left-0 right-0 z-[60] flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-500/95 text-emerald-950 text-sm font-medium shadow-lg`}
//         >
//           <Wifi className="w-4 h-4 shrink-0" />
//           <span>{lang === "ar" ? "تم الاتصال بالإنترنت مجدداً ✓" : "Back online ✓"}</span>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };
//
// export default OfflineBanner;
//