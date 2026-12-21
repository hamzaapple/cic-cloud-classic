// import { createRoot } from "react-dom/client";
// import App from "./App.tsx";
// import "./index.css";
// import { isChunkOrMimeLoadError, runOneTimeCacheMigration, triggerGuardedChunkRecovery } from "./lib/pwa-recovery";
//
// // Run one-time silent cache migration for all returning users (preserves offline PDFs & user progress)
// void runOneTimeCacheMigration();
//
// // Auto-recover cleanly if a stale PWA tab attempts to load a replaced Vite chunk
// window.addEventListener("vite:preloadError", (event) => {
//   event.preventDefault();
//   triggerGuardedChunkRecovery();
// });
//
// window.addEventListener("unhandledrejection", (event) => {
//   if (isChunkOrMimeLoadError(event.reason)) {
//     event.preventDefault();
//     triggerGuardedChunkRecovery();
//   }
// });
//
// createRoot(document.getElementById("root")!).render(<App />);
//
// // Service Worker: only /sw-push.js on canonical host (cic-cloud.com or localhost).
// // On any alias host (e.g. www.cic-cloud.com), unregister SWs and bounce to https://cic-cloud.com.
// if ("serviceWorker" in navigator) {
//   // Capture whether a SW ALREADY controlled this page before registration (prevents reload on first claim!)
//   const hadInitialController = Boolean(navigator.serviceWorker.controller);
//
//   (async () => {
//     try {
//       const host = window.location.hostname;
//       const isCanonicalOrLocal =
//         host === "cic-cloud.com" || host === "localhost" || host === "127.0.0.1";
//
//       if (!isCanonicalOrLocal) {
//         const regs = await navigator.serviceWorker.getRegistrations();
//         await Promise.all(regs.map((r) => r.unregister().catch(() => undefined)));
//         window.location.replace(
//           "https://cic-cloud.com" + window.location.pathname + window.location.search + window.location.hash
//         );
//         return;
//       }
//
//       // 1) Unregister any legacy service workers (e.g. old /sw.js) that aren't /sw-push.js
//       const regs = await navigator.serviceWorker.getRegistrations();
//       for (const reg of regs) {
//         const url = reg.active?.scriptURL || reg.installing?.scriptURL || reg.waiting?.scriptURL || "";
//         if (url && !url.endsWith("/sw-push.js")) {
//           console.log("[SW] Unregistering legacy SW:", url);
//           await reg.unregister().catch(() => undefined);
//         }
//       }
//
//       // 2) Register our push-capable SW with updateViaCache: "none" so Android PWAs ALWAYS check fresh SW!
//       const reg = await navigator.serviceWorker.register("/sw-push.js", {
//         scope: "/",
//         updateViaCache: "none",
//       });
//       reg.update().catch(() => undefined);
//
//       // Check for SW updates when user returns to the PWA after >5 minutes
//       let lastUpdateCheck = Date.now();
//       document.addEventListener("visibilitychange", () => {
//         if (document.visibilityState === "visible" && Date.now() - lastUpdateCheck > 5 * 60 * 1000) {
//           lastUpdateCheck = Date.now();
//           reg.update().catch(() => undefined);
//         }
//       });
//
//       // Activate waiting SW immediately
//       if (reg.waiting) {
//         reg.waiting.postMessage({ type: "SKIP_WAITING" });
//       }
//
//       reg.addEventListener("updatefound", () => {
//         const newWorker = reg.installing;
//         if (newWorker) {
//           newWorker.addEventListener("statechange", () => {
//             if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
//               newWorker.postMessage({ type: "SKIP_WAITING" });
//             }
//           });
//         }
//       });
//
//       // 3) Ensure push subscription is valid on student pages (skip /login & /admin)
//       const path = window.location.pathname;
//       if (!path.startsWith("/admin") && path !== "/login") {
//         const { ensurePushSubscription } = await import("./lib/push-resubscribe");
//         ensurePushSubscription({ silent: true });
//       }
//     } catch (err) {
//       console.warn("[SW] Setup failed:", err);
//     }
//   })();
//
//   // Safe reload when an EXISTING Service Worker upgrades to a newer version:
//   // - Never reload on first-ever SW claim (prevents ERR_CONNECTION_ABORTED mid-boot!)
//   // - Wait until document is loaded before reloading (never abort in-flight requests!)
//   // - Guarded with a 20s cooldown in sessionStorage (zero reload loops!)
//   let refreshing = false;
//   navigator.serviceWorker.addEventListener("controllerchange", () => {
//     if (!hadInitialController || refreshing || !navigator.onLine) return;
//     const path = window.location.pathname;
//     const activeTag = document.activeElement?.tagName;
//     const isEditing = activeTag === "INPUT" || activeTag === "TEXTAREA" || path.startsWith("/admin");
//     if (isEditing) return;
//
//     try {
//       const last = Number(sessionStorage.getItem("cic_sw_controller_reload_ts") || "0");
//       if (Date.now() - last < 20_000) return;
//       sessionStorage.setItem("cic_sw_controller_reload_ts", String(Date.now()));
//     } catch {}
//
//     refreshing = true;
//     const doReload = () => window.location.reload();
//     if (document.readyState === "complete") {
//       setTimeout(doReload, 150);
//     } else {
//       window.addEventListener("load", () => setTimeout(doReload, 150), { once: true });
//     }
//   });
//
//   navigator.serviceWorker.addEventListener("message", async (event) => {
//     if (event.data?.type === "PUSH_SUBSCRIPTION_CHANGED") {
//       const { ensurePushSubscription } = await import("./lib/push-resubscribe");
//       ensurePushSubscription({ silent: true });
//     }
//   });
// }
//