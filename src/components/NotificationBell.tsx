// import { useEffect, useState } from "react";
// import { Bell, BellOff, BellRing } from "lucide-react";
// import { toast } from "@/hooks/use-toast";
// import { useI18n } from "@/lib/i18n";
// import { getVapidPublicKey, registerPushSubscription, urlBase64ToUint8Array } from "@/lib/push-registration";
// import { playClickSfx } from "@/hooks/use-sfx";
//
// const NotificationBell = () => {
//   const { lang } = useI18n();
//   const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
//   const [busy, setBusy] = useState(false);
//
//   useEffect(() => {
//     if (!("Notification" in window) || !("serviceWorker" in navigator)) {
//       setPermission("unsupported");
//       return;
//     }
//     setPermission(Notification.permission);
//   }, []);
//
//   const handleClick = async () => {
//     playClickSfx();
//     if (permission === "unsupported") {
//       toast({
//         title: lang === "ar" ? "غير مدعوم" : "Unsupported",
//         description:
//           lang === "ar"
//             ? "متصفحك لا يدعم الإشعارات. ثبّت التطبيق كـ PWA أولاً."
//             : "Your browser doesn't support notifications. Install the PWA first.",
//         variant: "destructive",
//       });
//       return;
//     }
//
//     if (permission === "denied") {
//       toast({
//         title: lang === "ar" ? "الإشعارات محظورة" : "Notifications blocked",
//         description:
//           lang === "ar"
//             ? "افتح إعدادات المتصفح واسمح للإشعارات لهذا الموقع."
//             : "Open your browser settings and allow notifications for this site.",
//         variant: "destructive",
//       });
//       return;
//     }
//
//     if (permission === "granted") {
//       toast({
//         title: lang === "ar" ? "الإشعارات مفعلة بالفعل" : "Already enabled",
//         description:
//           lang === "ar"
//             ? "أنت تتلقى التنبيهات بنجاح. لإيقافها، قم بتغيير إعدادات المتصفح."
//             : "You are already receiving alerts.",
//       });
//       return;
//     }
//
//     setBusy(true);
//     try {
//       const perm = await Notification.requestPermission();
//       setPermission(perm);
//       if (perm !== "granted") {
//         setBusy(false);
//         return;
//       }
//
//       const registration = await navigator.serviceWorker.ready;
//       let subscription = await registration.pushManager.getSubscription();
//       if (subscription) {
//         await subscription.unsubscribe().catch(() => undefined);
//       }
//       const vapidPublicKey = await getVapidPublicKey();
//       subscription = await registration.pushManager.subscribe({
//         userVisibleOnly: true,
//         applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
//       });
//
//       await registerPushSubscription(subscription);
//
//       toast({
//         title: lang === "ar" ? "تم تفعيل الإشعارات ✓" : "Notifications enabled ✓",
//         description: lang === "ar" ? "هتوصلك التنبيهات الجديدة." : "You'll receive new alerts.",
//       });
//     } catch (err) {
//       console.error("Notification subscribe error:", err);
//       toast({
//         title: lang === "ar" ? "فشل التفعيل" : "Failed",
//         variant: "destructive",
//       });
//     } finally {
//       setBusy(false);
//     }
//   };
//
//   const Icon = permission === "granted" ? BellRing : permission === "denied" ? BellOff : Bell;
//   const tooltip =
//     lang === "ar"
//       ? permission === "granted"
//         ? "الإشعارات مفعّلة"
//         : "تفعيل الإشعارات"
//       : permission === "granted"
//         ? "Notifications on"
//         : "Enable notifications";
//
//   return (
//     <div className="relative group">
//       <button
//         type="button"
//         onClick={handleClick}
//         disabled={busy}
//         className={`inline-flex items-center justify-center w-8 h-8 rounded-[3px] transition-colors duration-200 cursor-pointer hover:bg-white/10 ${
//           permission === "granted" ? "text-[#33afe1]" : "text-white/80 hover:text-[#33afe1]"
//         }`}
//         aria-label={tooltip}
//         title={tooltip}
//       >
//         <Icon className="w-4 h-4" />
//       </button>
//     </div>
//   );
// };
//
// export default NotificationBell;
//