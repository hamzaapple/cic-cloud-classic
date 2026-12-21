// // @vitest-environment node
// import { describe, expect, it } from "vitest";
// import fs from "node:fs";
// import path from "node:path";
// import {
//   OG_IMAGE_URL,
//   SITE_ORIGIN,
//   buildLlmsTxt,
//   buildRobotsTxt,
//   buildSitemapXml,
//   injectEdgeSeoIntoHtml,
//   isSearchCrawler,
//   resolveEdgeSeo,
//   type EdgeCourseRow,
// } from "../seo-worker";
// import { SEO_LEARN_LESSONS } from "../data/seo-catalog";
// import { PHYSICS_EXPERIMENTS } from "../data/physics-lab-data";
//
// const SAMPLE_COURSES: EdgeCourseRow[] = [
//   {
//     id: "44fef7f7-f0a1-49af-b861-2407d3c9a6bd",
//     name: "Physics",
//     code: "BS 121",
//     academic_year: "1",
//     semester: "1",
//     created_at: "2026-10-01 12:00:00",
//   },
//   {
//     id: "68155301-ee41-4c67-b46e-6c1039221a97",
//     name: "التصميم المنطقي",
//     code: "CS 111",
//     academic_year: "1",
//     semester: "2",
//     created_at: "2026-10-02 12:00:00",
//   },
// ];
//
// describe("Edge SEO Engine (src/seo-worker.ts)", () => {
//   it("resolves homepage metadata with WebSite, Organization, and ItemList JSON-LD", () => {
//     const meta = resolveEdgeSeo("/", SAMPLE_COURSES);
//     expect(meta.status).toBe(200);
//     expect(meta.canonical).toBe(`${SITE_ORIGIN}/`);
//     expect(meta.robots).toContain("index, follow");
//     expect(meta.jsonLd.some((d) => d["@type"] === "WebSite")).toBe(true);
//     expect(meta.jsonLd.some((d) => d["@type"] === "EducationalOrganization")).toBe(true);
//     expect(meta.jsonLd.some((d) => d["@type"] === "ItemList")).toBe(true);
//   });
//
//   it("resolves interactive lesson routes and consolidates aliases to canonical lesson URLs", () => {
//     const syntax = resolveEdgeSeo("/learn/c/syntax");
//     expect(syntax.status).toBe(200);
//     expect(syntax.canonical).toBe(`${SITE_ORIGIN}/learn/c/syntax`);
//     expect(syntax.ogType).toBe("article");
//     expect(syntax.title).toContain("C Syntax");
//     expect(syntax.jsonLd.some((d) => d["@type"] === "LearningResource")).toBe(true);
//
//     const alias = resolveEdgeSeo("/learn/c/sec6-7-labs");
//     expect(alias.status).toBe(200);
//     expect(alias.canonical).toBe(`${SITE_ORIGIN}/learn/c/section-6-7-labs`);
//
//     const csharp = resolveEdgeSeo("/learn/csharp/oop");
//     expect(csharp.status).toBe(200);
//     expect(csharp.canonical).toBe(`${SITE_ORIGIN}/learn/csharp/oop`);
//
//     const asm = resolveEdgeSeo("/learn/assembly/coa-intro");
//     expect(asm.status).toBe(200);
//     expect(asm.canonical).toBe(`${SITE_ORIGIN}/learn/assembly/coa-intro`);
//
//     const fp = resolveEdgeSeo("/learn/file-processing/fp-intro");
//     expect(fp.status).toBe(200);
//     expect(fp.canonical).toBe(`${SITE_ORIGIN}/learn/file-processing/fp-intro`);
//   });
//
//   it("adds FAQPage structured data for Physics Practical Lab experiments", () => {
//     const meta = resolveEdgeSeo("/learn/physics-lab/voltmeter-rv");
//     expect(meta.status).toBe(200);
//     expect(meta.canonical).toBe(`${SITE_ORIGIN}/learn/physics-lab/voltmeter-rv`);
//     expect(meta.jsonLd.some((d) => d["@type"] === "FAQPage")).toBe(true);
//     expect(meta.jsonLd.some((d) => d["@type"] === "BreadcrumbList")).toBe(true);
//   });
//
//   it("resolves dedicated self-test exam sub-links for both C and Physics with HTTP 200", () => {
//     const cExams = resolveEdgeSeo("/learn/c/exams");
//     expect(cExams.status).toBe(200);
//     expect(cExams.canonical).toBe(`${SITE_ORIGIN}/learn/c/exams`);
//     expect(cExams.jsonLd.some((d) => d["@type"] === "Quiz")).toBe(true);
//
//     const cFactorial = resolveEdgeSeo("/learn/c/exams/model-factorial");
//     expect(cFactorial.status).toBe(200);
//     expect(cFactorial.canonical).toBe(`${SITE_ORIGIN}/learn/c/exams/model-factorial`);
//
//     const cBad = resolveEdgeSeo("/learn/c/exams/nonexistent-model");
//     expect(cBad.status).toBe(404);
//
//     const phyExams = resolveEdgeSeo("/learn/physics-lab/exams");
//     expect(phyExams.status).toBe(200);
//     expect(phyExams.canonical).toBe(`${SITE_ORIGIN}/learn/physics-lab/exams`);
//
//     const phyRv = resolveEdgeSeo("/learn/physics-lab/exams/voltmeter-rv");
//     expect(phyRv.status).toBe(200);
//     expect(phyRv.canonical).toBe(`${SITE_ORIGIN}/learn/physics-lab/exams/voltmeter-rv`);
//   });
//
//   it("resolves live D1 course routes and canonicalizes legacy /course/:id URLs to clean slug paths", () => {
//     const slugCourse = resolveEdgeSeo("/1/1/physics", SAMPLE_COURSES);
//     expect(slugCourse.status).toBe(200);
//     expect(slugCourse.title).toContain("Physics");
//     expect(slugCourse.title).toContain("BS 121");
//     expect(slugCourse.canonical).toBe(`${SITE_ORIGIN}/1/1/physics`);
//     expect(slugCourse.jsonLd.some((d) => d["@type"] === "Course")).toBe(true);
//
//     const uuidCourse = resolveEdgeSeo(`/course/${SAMPLE_COURSES[0].id}`, SAMPLE_COURSES);
//     expect(uuidCourse.status).toBe(200);
//     expect(uuidCourse.canonical).toBe(`${SITE_ORIGIN}/1/1/physics`);
//   });
//
//   it("marks /admin and /login as noindex and returns true HTTP 404 for unknown routes", () => {
//     for (const p of ["/admin", "/login"]) {
//       const m = resolveEdgeSeo(p, SAMPLE_COURSES);
//       expect(m.status).toBe(200);
//       expect(m.robots).toContain("noindex");
//       expect(m.xRobotsTag).toContain("noindex");
//     }
//
//     const notFound = resolveEdgeSeo("/definitely-non-existent-route-xyz", SAMPLE_COURSES);
//     expect(notFound.status).toBe(404);
//     expect(notFound.robots).toContain("noindex");
//     expect(notFound.xRobotsTag).toContain("noindex");
//
//     const unknownLesson = resolveEdgeSeo("/learn/c/nonexistent-lesson-999");
//     expect(unknownLesson.status).toBe(404);
//   });
//
//   it("injects deduplicated SEO tags, JSON-LD, and semantic SSR shell into real index.html", () => {
//     const indexHtml = fs.readFileSync(path.resolve(__dirname, "../../index.html"), "utf8");
//     const meta = resolveEdgeSeo("/learn/c/syntax");
//     const rewritten = injectEdgeSeoIntoHtml(indexHtml, meta);
//
//     expect((rewritten.match(/<title>/gi) || []).length).toBe(1);
//     expect((rewritten.match(/rel="canonical"/gi) || []).length).toBe(1);
//     expect((rewritten.match(/name="description"/gi) || []).length).toBe(1);
//     expect(rewritten).toContain(`<link rel="canonical" href="${SITE_ORIGIN}/learn/c/syntax" />`);
//     expect(rewritten).toContain(`content="${OG_IMAGE_URL}"`);
//     expect(rewritten).toContain('id="cic-ssr-shell"');
//     expect(rewritten).toContain('id="cic-jsonld"');
//
//     // Ensure embedded JSON-LD is valid JSON
//     const ldMatch = rewritten.match(/<script id="cic-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
//     expect(ldMatch).toBeTruthy();
//     expect(() => JSON.parse(ldMatch![1])).not.toThrow();
//   });
//
//   it("generates complete /sitemap.xml with all interactive lessons, physics experiments, and D1 courses", () => {
//     const xml = buildSitemapXml(SAMPLE_COURSES);
//     expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
//     expect(xml).toContain(`<loc>${SITE_ORIGIN}/</loc>`);
//     expect(xml).toContain(`<loc>${SITE_ORIGIN}/learn/c</loc>`);
//     expect(xml).toContain(`<loc>${SITE_ORIGIN}/learn/csharp/oop</loc>`);
//     expect(xml).toContain(`<loc>${SITE_ORIGIN}/learn/physics-lab/voltmeter-rv</loc>`);
//     expect(xml).toContain(`<loc>${SITE_ORIGIN}/1/1/physics</loc>`);
//     // Arabic course slug must be percent-encoded for strict XML sitemaps
//     expect(xml).toContain(`<loc>${SITE_ORIGIN}/1/2/${encodeURIComponent("التصميم-المنطقي")}</loc>`);
//
//     const totalInteractive =
//       Object.values(SEO_LEARN_LESSONS).reduce((sum, list) => sum + list.length, 0) +
//       PHYSICS_EXPERIMENTS.length;
//     const locCount = (xml.match(/<loc>/g) || []).length;
//     expect(locCount).toBeGreaterThanOrEqual(totalInteractive + 15);
//   });
//
//   it("generates valid /robots.txt, /llms.txt, and identifies crawlers accurately", () => {
//     const robots = buildRobotsTxt();
//     expect(robots).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);
//     expect(robots).toContain("Disallow: /admin");
//     expect(robots).toContain("Disallow: /pdfjs-viewer/");
//
//     const llms = buildLlmsTxt(SAMPLE_COURSES);
//     expect(llms).toContain("# CIC Cloud");
//     expect(llms).toContain(`${SITE_ORIGIN}/learn/c`);
//     expect(llms).toContain(`${SITE_ORIGIN}/learn/physics-lab`);
//
//     expect(isSearchCrawler("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(true);
//     expect(isSearchCrawler("Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot")).toBe(true);
//     expect(isSearchCrawler("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1")).toBe(false);
//   });
// });
//