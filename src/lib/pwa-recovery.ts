/**
 * Safe PWA Cache & Service Worker Self-Healing Utilities.
 * Always preserves `cic-offline-materials-v2` so students never lose downloaded PDFs.
 */

const OFFLINE_MATERIALS_CACHE = "cic-offline-materials-v2";
const STALE_RELOAD_GUARD_KEY = "cic_pwa_stale_reload_ts";

export function isChunkOrMimeLoadError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || "").toLowerCase();
  return (
    msg.includes("failed to fetch dynamically imported module") ||
    msg.includes("importing a module script failed") ||
    msg.includes("error loading dynamically imported module") ||
    msg.includes("loading chunk") ||
    msg.includes("loading css chunk") ||
    msg.includes("expected a javascript-or-wasm module script") ||
    msg.includes("mime type")
  );
}

/**
 * Purges stale app shell/JS/API caches (keeping offline downloaded lectures intact),
 * updates/activates the latest Service Worker, and reloads the page cleanly.
 */
export async function forceRefreshPwaApp(options?: { preserveUrl?: boolean }): Promise<void> {
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k !== OFFLINE_MATERIALS_CACHE)
          .map((k) => caches.delete(k).catch(() => undefined))
      );
    }
  } catch {}

  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const reg of regs) {
        const scriptUrl =
          reg.active?.scriptURL || reg.installing?.scriptURL || reg.waiting?.scriptURL || "";
        if (scriptUrl && !scriptUrl.endsWith("/sw-push.js")) {
          await reg.unregister().catch(() => undefined);
        } else {
          await reg.update().catch(() => undefined);
          if (reg.waiting) {
            reg.waiting.postMessage({ type: "SKIP_WAITING" });
          }
        }
      }
    }
  } catch {}

  if (options?.preserveUrl === false) {
    window.location.replace("/");
  } else {
    window.location.reload();
  }
}

/**
 * Guarded one-time automatic recovery when an old PWA shell tries to import a replaced JS chunk.
 * Uses a 30-second cooldown in sessionStorage so it can NEVER cause an infinite reload loop.
 */
export function triggerGuardedChunkRecovery(): boolean {
  try {
    const last = Number(sessionStorage.getItem(STALE_RELOAD_GUARD_KEY) || "0");
    if (Date.now() - last < 30_000) {
      return false;
    }
    sessionStorage.setItem(STALE_RELOAD_GUARD_KEY, String(Date.now()));
  } catch {}

  void forceRefreshPwaApp({ preserveUrl: true });
  return true;
}
