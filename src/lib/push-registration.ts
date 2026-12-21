// import { getWorkerApiBase } from "@/lib/r2";
//
// const apiBase = () => getWorkerApiBase();
// const VAPID_CACHE_KEY = "cic_vapid_pub_v1";
// const PUSH_SYNC_FINGERPRINT_KEY = "cic_push_sync_fp_v1";
// const PUSH_SYNC_TTL_MS = 24 * 60 * 60 * 1000; // Re-confirm with D1 at most once per 24h unless prefs change
//
// let memVapidKey: string | null = null;
// let inflightVapidPromise: Promise<string> | null = null;
//
// /**
//  * Fetches & caches the active VAPID public key from our Cloudflare Worker (/api/push/vapid-public-key).
//  * Deduplicates concurrent callers and caches in sessionStorage so it fires at most ONCE per session!
//  */
// export async function getVapidPublicKey(): Promise<string> {
//   if (memVapidKey) return memVapidKey;
//   try {
//     const cached = sessionStorage.getItem(VAPID_CACHE_KEY);
//     if (cached && cached.length >= 60) {
//       memVapidKey = cached;
//       return cached;
//     }
//   } catch {}
//
//   if (!inflightVapidPromise) {
//     inflightVapidPromise = (async () => {
//       const res = await fetch(`${apiBase()}/api/push/vapid-public-key`, { method: "GET" });
//       const data = await res.json().catch(() => null);
//       if (!res.ok || !data?.publicKey) {
//         throw new Error(data?.error || "Missing VAPID public key");
//       }
//       const key = String(data.publicKey);
//       memVapidKey = key;
//       try {
//         sessionStorage.setItem(VAPID_CACHE_KEY, key);
//       } catch {}
//       return key;
//     })().finally(() => {
//       inflightVapidPromise = null;
//     });
//   }
//   return inflightVapidPromise;
// }
//
// export function urlBase64ToUint8Array(base64String: string) {
//   const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
//   const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
//   const rawData = window.atob(base64);
//   const out = new Uint8Array(rawData.length);
//   for (let i = 0; i < rawData.length; ++i) out[i] = rawData.charCodeAt(i);
//   return out;
// }
//
// export function getSavedDepartment(): string {
//   try {
//     const deptContext = localStorage.getItem("cic_dept_context");
//     if (deptContext === "cs" || deptContext === "ai_cyber" || deptContext === "bachelor") return deptContext;
//     const pushDept = localStorage.getItem("cic_push_dept");
//     if (pushDept === "bachelor") return "bachelor";
//     return deptContext || pushDept || "all";
//   } catch {
//     return "all";
//   }
// }
//
// export function getSavedYear(): string {
//   try {
//     return localStorage.getItem("cic_year") || "1";
//   } catch {
//     return "1";
//   }
// }
//
// /**
//  * Saves or updates this device's Web Push subscription directly in Cloudflare D1 (/api/push/subscribe).
//  * Skips redundant network writes when endpoint + department + academicYear are unchanged within 24h.
//  */
// export async function registerPushSubscription(
//   subscription: PushSubscription,
//   department?: string | null,
//   academicYear?: string | null,
//   force = false
// ) {
//   const json = subscription.toJSON();
//   const finalDept = department || getSavedDepartment();
//   const finalYear = academicYear ?? getSavedYear();
//   const fingerprint = `${subscription.endpoint}|${finalDept}|${finalYear}|${json.keys?.p256dh || ""}`;
//
//   if (!force) {
//     try {
//       const raw = localStorage.getItem(PUSH_SYNC_FINGERPRINT_KEY);
//       if (raw) {
//         const parsed = JSON.parse(raw) as { fp?: string; ts?: number };
//         if (parsed.fp === fingerprint && parsed.ts && Date.now() - parsed.ts < PUSH_SYNC_TTL_MS) {
//           return; // Already synced with identical preferences!
//         }
//       }
//     } catch {}
//   }
//
//   const res = await fetch(`${apiBase()}/api/push/subscribe`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       endpoint: subscription.endpoint,
//       p256dh: json.keys?.p256dh || "",
//       auth: json.keys?.auth || "",
//       user_agent: navigator.userAgent,
//       department: finalDept,
//       academic_year: finalYear,
//     }),
//   });
//
//   if (!res.ok) {
//     const err = await res.json().catch(() => null);
//     throw new Error(err?.error || `Failed to save push subscription (${res.status})`);
//   }
//
//   try {
//     localStorage.setItem(PUSH_SYNC_FINGERPRINT_KEY, JSON.stringify({ fp: fingerprint, ts: Date.now() }));
//   } catch {}
// }
//
// /**
//  * Sync both academic year and department to the push subscription in Cloudflare D1.
//  */
// export async function syncPushPreferences(department?: string | null, academicYear?: string | null) {
//   try {
//     if (department) {
//       localStorage.setItem("cic_push_dept", department);
//       if (department === "cs" || department === "ai_cyber" || department === "bachelor") {
//         localStorage.setItem("cic_dept_context", department);
//       }
//     }
//     if (academicYear) {
//       localStorage.setItem("cic_year", academicYear);
//     }
//     if (!("serviceWorker" in navigator) || !("Notification" in window) || Notification.permission !== "granted") {
//       return;
//     }
//     const reg = await navigator.serviceWorker.ready;
//     const sub = await reg.pushManager.getSubscription();
//     if (sub) {
//       await registerPushSubscription(sub, department || getSavedDepartment(), academicYear || getSavedYear());
//     }
//   } catch (e) {
//     console.warn("[push] failed to sync push preferences", e);
//   }
// }
//
// export async function setPushAudience(department: string) {
//   if (department === "all") {
//     const existing = getSavedDepartment();
//     if (existing === "cs" || existing === "ai_cyber" || existing === "bachelor") {
//       return;
//     }
//   }
//   await syncPushPreferences(department, null);
// }
//
// export async function setPushYear(academicYear: string) {
//   await syncPushPreferences(null, academicYear);
// }
//