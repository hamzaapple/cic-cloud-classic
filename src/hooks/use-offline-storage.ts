// import { useCallback, useSyncExternalStore } from "react";
// import { extractR2Key, toR2ViewUrl } from "@/lib/r2";
//
// const CACHE_NAME = "cic-offline-materials-v2";
//
// export interface CachedItem {
//   url: string;
//   size: number;
//   canonicalKey: string;
// }
//
// interface OfflineSnapshot {
//   cachedItems: CachedItem[];
//   totalSize: number;
//   keyMap: Map<string, CachedItem>;
// }
//
// const isSupported = typeof window !== "undefined" && "caches" in window;
//
// /**
//  * Normalizes raw R2 URLs (`https://pub-...r2.dev/foo.pdf`) and same-origin Worker
//  * URLs (`/api/r2/view?key=foo.pdf`) to the exact same canonical key so SW-cached
//  * files and manually saved offline files always resolve cleanly.
//  */
// export function canonicalOfflineKey(url: string): string {
//   const r2Key = extractR2Key(url);
//   if (r2Key) return `r2:${r2Key}`;
//   try {
//     const u = new URL(url, typeof window !== "undefined" ? window.location.origin : "https://cic-cloud.com");
//     return `${u.origin}${u.pathname}`;
//   } catch {
//     return url.split("?")[0];
//   }
// }
//
// // ─── Single Shared Store (eliminates 60× redundant Cache Storage scans!) ───
// let snapshot: OfflineSnapshot = {
//   cachedItems: [],
//   totalSize: 0,
//   keyMap: new Map(),
// };
// const listeners = new Set<() => void>();
// let initialized = false;
// let inflightRefresh: Promise<void> | null = null;
//
// function emitChange() {
//   for (const l of listeners) l();
// }
//
// async function refreshSharedCache(): Promise<void> {
//   if (!isSupported) return;
//   if (inflightRefresh) return inflightRefresh;
//
//   inflightRefresh = (async () => {
//     try {
//       const cache = await caches.open(CACHE_NAME);
//       const requests = await cache.keys();
//
//       const entries = await Promise.all(
//         requests.map(async (req) => {
//           const res = await cache.match(req);
//           if (!res) return null;
//           const cl = parseInt(res.headers.get("content-length") || "0", 10);
//           let size = Number.isFinite(cl) && cl > 0 ? cl : 0;
//           if (!size) {
//             try {
//               const blob = await res.blob();
//               size = blob.size;
//             } catch {
//               size = 0;
//             }
//           }
//           return {
//             url: req.url,
//             size,
//             canonicalKey: canonicalOfflineKey(req.url),
//           } as CachedItem;
//         })
//       );
//
//       // Deduplicate by canonicalKey (keeping the entry with known size)
//       const dedupMap = new Map<string, CachedItem>();
//       for (const item of entries) {
//         if (!item) continue;
//         const existing = dedupMap.get(item.canonicalKey);
//         if (!existing || item.size > existing.size) {
//           dedupMap.set(item.canonicalKey, item);
//         }
//       }
//
//       const items = Array.from(dedupMap.values());
//       const totalBytes = items.reduce((sum, it) => sum + it.size, 0);
//
//       snapshot = {
//         cachedItems: items,
//         totalSize: totalBytes,
//         keyMap: dedupMap,
//       };
//       emitChange();
//     } catch (err) {
//       console.error("Failed to read offline cache:", err);
//     } finally {
//       inflightRefresh = null;
//     }
//   })();
//
//   return inflightRefresh;
// }
//
// function subscribe(listener: () => void): () => void {
//   listeners.add(listener);
//   if (!initialized && isSupported) {
//     initialized = true;
//     refreshSharedCache();
//     window.addEventListener("cic-offline-updated", () => {
//       refreshSharedCache();
//     });
//   }
//   return () => {
//     listeners.delete(listener);
//   };
// }
//
// function getSnapshot(): OfflineSnapshot {
//   return snapshot;
// }
//
// export function formatOfflineSize(bytes: number): string {
//   if (bytes === 0) return "0 B";
//   const k = 1024;
//   const sizes = ["B", "KB", "MB", "GB"];
//   const i = Math.floor(Math.log(bytes) / Math.log(k));
//   return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
// }
//
// export function useOfflineStorage() {
//   const { cachedItems, totalSize, keyMap } = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
//
//   const isCached = useCallback(
//     (url: string) => {
//       if (!url) return false;
//       return keyMap.has(canonicalOfflineKey(url));
//     },
//     [keyMap]
//   );
//
//   const saveToOffline = useCallback(
//     async (url: string, onProgress?: (pct: number) => void, signal?: AbortSignal) => {
//       if (!isSupported) return false;
//       try {
//         const fetchUrl = toR2ViewUrl(url);
//         const response = await fetch(fetchUrl, { mode: "cors", signal });
//         if (!response.ok) throw new Error("Fetch failed");
//
//         const contentLength = response.headers.get("content-length");
//         const total = contentLength ? parseInt(contentLength, 10) : 0;
//
//         let loaded = 0;
//         const res = new Response(
//           new ReadableStream({
//             async start(controller) {
//               const reader = response.body?.getReader();
//               if (!reader) {
//                 controller.close();
//                 return;
//               }
//               while (true) {
//                 if (signal?.aborted) {
//                   controller.error(new Error("Aborted"));
//                   break;
//                 }
//                 const { done, value } = await reader.read();
//                 if (done) break;
//                 loaded += value.length;
//                 if (total && onProgress) {
//                   onProgress(Math.round((loaded / total) * 100));
//                 }
//                 controller.enqueue(value);
//               }
//               controller.close();
//             },
//           }),
//           {
//             headers: response.headers,
//             status: response.status,
//             statusText: response.statusText,
//           }
//         );
//
//         const cache = await caches.open(CACHE_NAME);
//         // Store under the same-origin /api/r2/view?key=... URL so SW RangeRequestsPlugin + offline viewer share the exact cache entry!
//         await cache.put(fetchUrl, res);
//         await refreshSharedCache();
//         return true;
//       } catch (err: any) {
//         if (err?.name === "AbortError") {
//           return false;
//         }
//         console.error("Failed to cache:", err);
//         return false;
//       }
//     },
//     []
//   );
//
//   const removeFromOffline = useCallback(async (url: string) => {
//     if (!isSupported) return false;
//     try {
//       const cache = await caches.open(CACHE_NAME);
//       const targetKey = canonicalOfflineKey(url);
//       const keys = await cache.keys();
//       let deletedAny = false;
//       for (const req of keys) {
//         if (req.url === url || canonicalOfflineKey(req.url) === targetKey) {
//           const ok = await cache.delete(req);
//           if (ok) deletedAny = true;
//         }
//       }
//       if (deletedAny) {
//         await refreshSharedCache();
//       }
//       return deletedAny;
//     } catch (err) {
//       console.error("Failed to delete from cache:", err);
//       return false;
//     }
//   }, []);
//
//   const getCachedUrl = useCallback(async (url: string) => {
//     if (!isSupported || !url) return null;
//     try {
//       const cache = await caches.open(CACHE_NAME);
//       const candidates = [toR2ViewUrl(url), url];
//       let match: Response | undefined;
//       let matchedKey: Request | string | undefined;
//
//       for (const c of candidates) {
//         match = await cache.match(c);
//         if (match) {
//           matchedKey = c;
//           break;
//         }
//       }
//
//       if (!match) {
//         const targetKey = canonicalOfflineKey(url);
//         const existing = snapshot.keyMap.get(targetKey);
//         if (existing) {
//           match = await cache.match(existing.url);
//           matchedKey = existing.url;
//         }
//       }
//
//       if (match) {
//         const blob = await match.blob();
//         if (blob.size < 1024) {
//           console.warn("Cached file is suspiciously small or corrupted, removing:", url);
//           if (matchedKey) await cache.delete(matchedKey);
//           refreshSharedCache();
//           return null;
//         }
//         return URL.createObjectURL(blob);
//       }
//     } catch (err) {
//       console.error("Failed to get cached url:", err);
//     }
//     return null;
//   }, []);
//
//   const saveMultipleToOffline = useCallback(
//     async (
//       urls: string[],
//       onProgress?: (completed: number, total: number, currentFilePct: number) => void,
//       signal?: AbortSignal
//     ) => {
//       if (!isSupported) return false;
//       let successCount = 0;
//       const total = urls.length;
//       for (let i = 0; i < total; i++) {
//         if (signal?.aborted) return false;
//         const url = urls[i];
//         let ok = true;
//         if (!snapshot.keyMap.has(canonicalOfflineKey(url))) {
//           ok = await saveToOffline(
//             url,
//             (pct) => {
//               if (onProgress) onProgress(successCount, total, pct);
//             },
//             signal
//           );
//         }
//         if (signal?.aborted) return false;
//         if (ok) successCount++;
//         if (onProgress) {
//           onProgress(successCount, total, 100);
//         }
//       }
//       return successCount > 0 && successCount === total;
//     },
//     [saveToOffline]
//   );
//
//   const clearAllOffline = useCallback(async () => {
//     if (!isSupported) return false;
//     try {
//       const cache = await caches.open(CACHE_NAME);
//       const keys = await cache.keys();
//       await Promise.all(keys.map((k) => cache.delete(k)));
//       await refreshSharedCache();
//       return true;
//     } catch (err) {
//       console.error("Failed to clear cache:", err);
//       return false;
//     }
//   }, []);
//
//   return {
//     cachedItems,
//     totalSize,
//     formatSize: formatOfflineSize,
//     saveToOffline,
//     saveMultipleToOffline,
//     removeFromOffline,
//     clearAllOffline,
//     refreshCacheInfo: refreshSharedCache,
//     isCached,
//     getCachedUrl,
//     isSupported,
//   };
// }
//