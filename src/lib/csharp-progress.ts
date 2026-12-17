/**
 * Ultra-lightweight (<1 KB) C# Academy progress helper for CoursePage banner.
 * Keeps the heavy curriculum data (csharp-curriculum-part1/2.ts) out of the main bundle!
 */

export const CSHARP_PROGRESS_STORAGE_KEY = "cic_csharp_progress_v1";
export const CSHARP_W3_LESSONS_TOTAL = 137;

export function loadCSharpCompletedIds(): string[] {
  try {
    const raw = localStorage.getItem(CSHARP_PROGRESS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function saveCSharpCompletedIds(ids: string[]): void {
  try {
    localStorage.setItem(CSHARP_PROGRESS_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {}
}
