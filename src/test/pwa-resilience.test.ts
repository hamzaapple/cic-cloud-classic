// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import fs from "node:fs";
// import path from "node:path";
// import { isChunkOrMimeLoadError } from "@/lib/pwa-recovery";
//
// describe("PWA Service Worker Resilience & Stale-Cache Self-Healing", () => {
//   it("detects Vite/browser stale chunk & MIME errors without false positives", () => {
//     expect(isChunkOrMimeLoadError(new Error("Failed to fetch dynamically imported module: /assets/LearnCPage-abc.js"))).toBe(true);
//     expect(isChunkOrMimeLoadError(new Error("Importing a module script failed."))).toBe(true);
//     expect(isChunkOrMimeLoadError(new Error("Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of text/html"))).toBe(true);
//     expect(isChunkOrMimeLoadError(new Error("Normal application error"))).toBe(false);
//   });
//
//   it("uses Network-First navigation, anti-HTML poisoning, and preserves offline materials in sw-push.js", () => {
//     const sw = fs.readFileSync(path.resolve("src/sw-push.js"), "utf8");
//     expect(sw).toContain("handleNavigationRequest");
//     expect(sw).toContain("cache: 'no-cache'");
//     expect(sw).toContain("ct.includes('text/html')");
//     expect(sw).toContain("path === '/api/db/departments'");
//     expect(sw).toContain("OFFLINE_MATERIALS_CACHE = 'cic-offline-materials-v2'");
//     expect(sw).not.toContain("createHandlerBoundToURL");
//   });
//
//   it("registers /sw-push.js with updateViaCache: none and guards controllerchange reload in main.tsx", () => {
//     const main = fs.readFileSync(path.resolve("src/main.tsx"), "utf8");
//     expect(main).toContain('updateViaCache: "none"');
//     expect(main).toContain("hadInitialController");
//     expect(main).toContain("vite:preloadError");
//   });
//
//   it("serves self-destructing legacy /sw.js & /service-worker.js rescue script and one-time Clear-Site-Data header from worker.ts", () => {
//     const worker = fs.readFileSync(path.resolve("src/worker.ts"), "utf8");
//     expect(worker).toContain('url.pathname === "/sw.js"');
//     expect(worker).toContain('url.pathname === "/service-worker.js"');
//     expect(worker).toContain("application/javascript");
//     expect(worker).toContain("self.registration.unregister()");
//     expect(worker).toContain('headers.set("Clear-Site-Data", \'"cache"\')');
//     expect(worker).toContain("cic_cv=3");
//   });
//
//   it("purges any unknown legacy CacheStorage bucket via strict v3 allowlist while preserving offline PDFs", () => {
//     const sw = fs.readFileSync(path.resolve("src/sw-push.js"), "utf8");
//     expect(sw).toContain("ACTIVE_CACHES_TO_KEEP");
//     expect(sw).toContain("isLegacyCacheName");
//     expect(sw).toContain("FORCE_CACHE_CLEAR");
//     // Ensure extensionless HTML pages like /pdfjs-viewer/web/viewer are NOT falsely flagged as non-HTML assets
//     expect(sw).toContain("NON_HTML_ASSET_EXT_RE");
//   });
// });
//