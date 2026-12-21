// /**
//  * Pure, deterministic C# File Processing Simulation Engine (Labs 4–8 of CS 221 / CS 211).
//  * Mirrors the exact Windows CRLF (+2 bytes), Logical Delete ('*'), Squeeze.txt,
//  * and Lab 8 Sorted Primary Index (keys[], locs[], Shift Down, Shift Up, fixed_length(10)) algorithms.
//  */
//
// export type CSharpFileMode =
//   | "Append"
//   | "Create"
//   | "CreateNew"
//   | "Open"
//   | "OpenOrCreate"
//   | "Truncate";
//
// export interface FileModeOutcome {
//   ok: boolean;
//   actionEn: string;
//   actionAr: string;
//   resultingSizeNoteEn: string;
//   resultingSizeNoteAr: string;
// }
//
// export function evaluateFileMode(mode: CSharpFileMode, fileExists: boolean): FileModeOutcome {
//   switch (mode) {
//     case "Append":
//       return fileExists
//         ? {
//             ok: true,
//             actionEn: "Opens existing file and positions cursor at EOF (End) to append new data.",
//             actionAr: "يفتح الملف الموجود ويضع المؤشر في نهايته لإضافة البيانات الجديدة دون مسح القديم.",
//             resultingSizeNoteEn: "Old content preserved + new bytes appended",
//             resultingSizeNoteAr: "المحتوى القديم محفوظ + إضافة الجديد في النهاية",
//           }
//         : {
//             ok: true,
//             actionEn: "File not found → creates a brand-new file and writes to it.",
//             actionAr: "الملف غير موجود ← ينشئ ملفاً جديداً ويكتب فيه.",
//             resultingSizeNoteEn: "New file created",
//             resultingSizeNoteAr: "تم إنشاء ملف جديد",
//           };
//     case "Create":
//       return fileExists
//         ? {
//             ok: true,
//             actionEn: "Deletes the existing file and creates a brand-new empty file with the same name!",
//             actionAr: "يمسح الملف القديم تماماً وينشئ ملفاً جديداً فارغاً بنفس الاسم!",
//             resultingSizeNoteEn: "Old data LOST (0 bytes empty file)",
//             resultingSizeNoteAr: "يتم مسح البيانات القديمة (ملف جديد 0 بايت)",
//           }
//         : {
//             ok: true,
//             actionEn: "Creates a new empty file.",
//             actionAr: "ينشئ ملفاً جديداً فارغاً.",
//             resultingSizeNoteEn: "New file created (0 bytes)",
//             resultingSizeNoteAr: "تم إنشاء ملف جديد",
//           };
//     case "CreateNew":
//       return fileExists
//         ? {
//             ok: false,
//             actionEn: "THROWS IOException! CreateNew forbids overwriting an already-existing file.",
//             actionAr: "يرمي خطأ IOException! وضع CreateNew يرفض العمل إذا كان الملف موجوداً مسبقاً.",
//             resultingSizeNoteEn: "Operation aborted (Exception thrown)",
//             resultingSizeNoteAr: "توقف العملية (Exception)",
//           }
//         : {
//             ok: true,
//             actionEn: "Creates a brand-new file safely.",
//             actionAr: "ينشئ ملفاً جديداً بأمان.",
//             resultingSizeNoteEn: "New file created",
//             resultingSizeNoteAr: "تم إنشاء ملف جديد",
//           };
//     case "Open":
//       return fileExists
//         ? {
//             ok: true,
//             actionEn: "Opens the existing file with cursor at byte 0 (preserving all data).",
//             actionAr: "يفتح الملف الموجود والمؤشر عند البايت 0 (مع الحفاظ على كل البيانات).",
//             resultingSizeNoteEn: "Existing content preserved",
//             resultingSizeNoteAr: "البيانات الموجودة محفوظة",
//           }
//         : {
//             ok: false,
//             actionEn: "THROWS FileNotFoundException! Open requires the file to already exist.",
//             actionAr: "يرمي خطأ FileNotFoundException! وضع Open يشترط وجود الملف مسبقاً.",
//             resultingSizeNoteEn: "Operation aborted (Exception thrown)",
//             resultingSizeNoteAr: "توقف العملية (Exception)",
//           };
//     case "OpenOrCreate":
//       return fileExists
//         ? {
//             ok: true,
//             actionEn: "Opens the existing file without erasing its content (used in Labs 6, 7 & 8!).",
//             actionAr: "يفتح الملف الموجود بدون مسح محتواه (الوضع المستخدم في سكاشن 6 و 7 و 8!).",
//             resultingSizeNoteEn: "Existing content preserved",
//             resultingSizeNoteAr: "البيانات الموجودة محفوظة",
//           }
//         : {
//             ok: true,
//             actionEn: "File not found → creates a new file and opens it.",
//             actionAr: "الملف غير موجود ← ينشئ ملفاً جديداً ويفتحه.",
//             resultingSizeNoteEn: "New file created",
//             resultingSizeNoteAr: "تم إنشاء ملف جديد",
//           };
//     case "Truncate":
//       return fileExists
//         ? {
//             ok: true,
//             actionEn: "Keeps the existing file, wipes ALL its content to 0 bytes (used for Rewrite Index in Lab 8!).",
//             actionAr: "يُبقي الملف الموجود لكن يمسح محتواه بالكامل لصفر بايت (يُستخدم في Rewrite Index بسكشن 8!).",
//             resultingSizeNoteEn: "File kept, content wiped to 0 bytes",
//             resultingSizeNoteAr: "الملف باقٍ لكن محتواه 0 بايت",
//           }
//         : {
//             ok: false,
//             actionEn: "THROWS FileNotFoundException! Truncate cannot create a missing file.",
//             actionAr: "يرمي خطأ FileNotFoundException! وضع Truncate لا ينشئ ملفاً غير موجود.",
//             resultingSizeNoteEn: "Operation aborted (Exception thrown)",
//             resultingSizeNoteAr: "توقف العملية (Exception)",
//           };
//   }
// }
//
// export interface OffsetRecord {
//   index: number;
//   line: string;
//   startByte: number;
//   byteLength: number; // line.length + 2 (Windows \r\n)
//   isDeleted: boolean;
//   fields: string[];
// }
//
// /** Exact Lab 7 byte offset calculation: count += line.Length + 2 (CRLF) */
// export function mapSequentialRecords(lines: string[]): {
//   records: OffsetRecord[];
//   totalBytes: number;
//   charCount: number;
//   wordCount: number;
//   lineCount: number;
// } {
//   let count = 0;
//   let charCount = 0;
//   let wordCount = 0;
//   const records: OffsetRecord[] = [];
//
//   for (let i = 0; i < lines.length; i++) {
//     const line = lines[i];
//     const byteLength = line.length + 2; // +2 bytes for Windows \r\n
//     const fields = line.split(",");
//     records.push({
//       index: i,
//       line,
//       startByte: count,
//       byteLength,
//       isDeleted: line.startsWith("*"),
//       fields,
//     });
//     count += byteLength;
//     charCount += line.length;
//     wordCount += fields.length;
//   }
//
//   return {
//     records,
//     totalBytes: count,
//     charCount,
//     wordCount,
//     lineCount: lines.length,
//   };
// }
//
// /** Exact Lab 7 logical delete: Seek(count, SeekOrigin.Begin) & sw.Write("*") */
// export function logicalDeleteById(
//   lines: string[],
//   targetId: string
// ): { found: boolean; byteOffset: number; nextLines: string[] } {
//   let count = 0;
//   const nextLines = [...lines];
//   let found = false;
//   let foundOffset = -1;
//
//   for (let i = 0; i < lines.length; i++) {
//     const line = lines[i];
//     const fields = line.split(",");
//     if (!line.startsWith("*") && fields[0]?.trim() === targetId.trim()) {
//       nextLines[i] = "*" + line.slice(1);
//       found = true;
//       foundOffset = count;
//     }
//     count += line.length + 2;
//   }
//
//   return { found, byteOffset: foundOffset, nextLines };
// }
//
// /** Exact Lab 7 Squeeze: keep only records where line[0] != '*' */
// export function squeezeSequentialFile(lines: string[]): {
//   squeezedLines: string[];
//   removedCount: number;
//   bytesFreed: number;
// } {
//   const before = mapSequentialRecords(lines);
//   const squeezedLines = lines.filter((l) => l.length > 0 && l[0] !== "*");
//   const after = mapSequentialRecords(squeezedLines);
//   return {
//     squeezedLines,
//     removedCount: lines.length - squeezedLines.length,
//     bytesFreed: before.totalBytes - after.totalBytes,
//   };
// }
//
// // ============================================================================
// // LAB 8: PRIMARY INDEX FILE ENGINE (keys[], locs[], Shift Down, Shift Up, fixed_length)
// // ============================================================================
//
// export interface PrimaryIndexEntry {
//   key: number;
//   loc: number;
// }
//
// export interface PrimaryIndexState {
//   dataLines: string[];
//   entries: PrimaryIndexEntry[];
// }
//
// export function formatFixedLength(k: number, len = 10): string {
//   let s = String(k);
//   while (s.length < len) s += " ";
//   return s;
// }
//
// export function buildFixedIndexFileText(entries: PrimaryIndexEntry[], keyLen = 10, locLen = 10): string {
//   return entries
//     .map((e) => `${formatFixedLength(e.key, keyLen)}${formatFixedLength(e.loc, locLen)}`)
//     .join("\n");
// }
//
// /** Lab 8 insert_Click + insert_key (Shift Down) */
// export function insertIndexedRecord(
//   state: PrimaryIndexState,
//   accId: number,
//   fName: string,
//   sName: string,
//   balance: number
// ): {
//   nextState: PrimaryIndexState;
//   loc: number;
//   insertAtIndex: number;
//   shiftedCount: number;
// } {
//   const mapped = mapSequentialRecords(state.dataLines);
//   const loc = mapped.totalBytes; // myFile.Seek(0, SeekOrigin.End); long loc = myFile.Position;
//   const record = `${accId},${fName},${sName},${balance}`;
//   const nextDataLines = [...state.dataLines, record];
//
//   const entries = [...state.entries];
//   let insertIdx = entries.length;
//   for (let i = 0; i < entries.length; i++) {
//     if (accId < entries[i].key) {
//       insertIdx = i;
//       break;
//     }
//   }
//   const shiftedCount = entries.length - insertIdx;
//   entries.splice(insertIdx, 0, { key: accId, loc });
//
//   return {
//     nextState: { dataLines: nextDataLines, entries },
//     loc,
//     insertAtIndex: insertIdx,
//     shiftedCount,
//   };
// }
//
// /** Lab 8 search_primary_index(k) */
// export function searchPrimaryIndex(entries: PrimaryIndexEntry[], key: number): number {
//   for (let i = 0; i < entries.length; i++) {
//     if (entries[i].key === key) return entries[i].loc;
//   }
//   return -1;
// }
//
// /** Lab 8 delete_Click: '*' at byte loc in data file + Shift Up in index arrays */
// export function deleteIndexedRecord(
//   state: PrimaryIndexState,
//   accId: number
// ): {
//   found: boolean;
//   loc: number;
//   shiftedUpCount: number;
//   nextState: PrimaryIndexState;
// } {
//   const loc = searchPrimaryIndex(state.entries, accId);
//   if (loc === -1) {
//     return { found: false, loc: -1, shiftedUpCount: 0, nextState: state };
//   }
//
//   const mapped = mapSequentialRecords(state.dataLines);
//   const nextDataLines = state.dataLines.map((line, i) =>
//     mapped.records[i].startByte === loc ? "*" + line.slice(1) : line
//   );
//
//   const idx = state.entries.findIndex((e) => e.key === accId);
//   const shiftedUpCount = idx >= 0 ? state.entries.length - 1 - idx : 0;
//   const nextEntries = state.entries.filter((e) => e.key !== accId);
//
//   return {
//     found: true,
//     loc,
//     shiftedUpCount,
//     nextState: { dataLines: nextDataLines, entries: nextEntries },
//   };
// }
//