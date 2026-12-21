// import { useState, useMemo } from "react";
// import {
//   HardDrive,
//   Search,
//   Trash2,
//   PlusCircle,
//   RotateCcw,
//   Shrink,
//   FileCode2,
//   CheckCircle2,
//   XCircle,
//   SkipBack,
//   SkipForward,
//   Play,
//   Database,
//   ArrowDown,
//   ArrowUp,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { toast } from "sonner";
// import { playClickSfx } from "@/hooks/use-sfx";
// import {
//   type CSharpFileMode,
//   type PrimaryIndexState,
//   evaluateFileMode,
//   mapSequentialRecords,
//   logicalDeleteById,
//   squeezeSequentialFile,
//   insertIndexedRecord,
//   searchPrimaryIndex,
//   deleteIndexedRecord,
//   buildFixedIndexFileText,
// } from "@/lib/file-processing-sim";
//
// interface FileProcessingSimulatorProps {
//   isAr: boolean;
//   initialTab?: "filemode" | "sequential" | "index";
// }
//
// const INITIAL_BANK_LINES = [
//   "101,Ahmed,Ali,5000",
//   "105,Salma,Tarek,9200",
//   "108,Youssef,Adel,4100",
// ];
//
// function createInitialIndexState(): PrimaryIndexState {
//   let state: PrimaryIndexState = { dataLines: [], entries: [] };
//   state = insertIndexedRecord(state, 50, "Ahmed", "Ali", 5000).nextState;
//   state = insertIndexedRecord(state, 20, "Salma", "Tarek", 9200).nextState;
//   state = insertIndexedRecord(state, 35, "Omar", "Hassan", 3700).nextState;
//   return state;
// }
//
// const ALL_FILE_MODES: CSharpFileMode[] = [
//   "Append",
//   "Create",
//   "CreateNew",
//   "Open",
//   "OpenOrCreate",
//   "Truncate",
// ];
//
// /**
//  * Interactive Virtual Disk & FileStream Simulator covering CS 221 Labs 4–8:
//  *   1. FileMode & FileAccess Matrix Tester (Lab 4)
//  *   2. Sequential Bank Form + Byte Offset (+2 CRLF) + Logical Delete (*) + Squeeze (Labs 5–7)
//  *   3. Primary Index File (test.txt + sorted keys[]/locs[] Shift Down/Up + fixed_length 10 index_test.txt) (Lab 8)
//  */
// export function FileProcessingSimulator({
//   isAr,
//   initialTab = "sequential",
// }: FileProcessingSimulatorProps) {
//   const [tab, setTab] = useState<"filemode" | "sequential" | "index">(initialTab);
//
//   // --- Tab 1: FileMode Tester ---
//   const [selectedMode, setSelectedMode] = useState<CSharpFileMode>("OpenOrCreate");
//   const [simFileExists, setSimFileExists] = useState<boolean>(true);
//   const modeOutcome = useMemo(
//     () => evaluateFileMode(selectedMode, simFileExists),
//     [selectedMode, simFileExists]
//   );
//
//   // --- Tab 2: Sequential Bank Form (Labs 5–7) ---
//   const [bankLines, setBankLines] = useState<string[]>(INITIAL_BANK_LINES);
//   const [cursorRow, setCursorRow] = useState<number>(0); // 0..bankLines.length (bankLines.length = EOF)
//   const [seqId, setSeqId] = useState("112");
//   const [seqFirst, setSeqFirst] = useState("Mona");
//   const [seqSecond, setSeqSecond] = useState("Khaled");
//   const [seqBal, setSeqBal] = useState("6400");
//   const [seqLog, setSeqLog] = useState<string>(
//     "File opened: FileMode.OpenOrCreate, FileAccess.ReadWrite (Position = 0)"
//   );
//   const [squeezedPreview, setSqueezedPreview] = useState<string[] | null>(null);
//
//   const mappedSeq = useMemo(() => mapSequentialRecords(bankLines), [bankLines]);
//   const currentBytePos =
//     cursorRow >= mappedSeq.records.length
//       ? mappedSeq.totalBytes
//       : mappedSeq.records[cursorRow].startByte;
//
//   // --- Tab 3: Primary Index File (Lab 8) ---
//   const [idxState, setIdxState] = useState<PrimaryIndexState>(() => createInitialIndexState());
//   const [idxId, setIdxId] = useState("10");
//   const [idxFirst, setIdxFirst] = useState("Nour");
//   const [idxSecond, setIdxSecond] = useState("Saeed");
//   const [idxBal, setIdxBal] = useState("7500");
//   const [highlightedByteLoc, setHighlightedByteLoc] = useState<number | null>(null);
//   const [idxLog, setIdxLog] = useState<string>(
//     "Loaded 3 records in test.txt (inserted out of order: 50, 20, 35) — keys[] stays sorted!"
//   );
//
//   const mappedIdxData = useMemo(() => mapSequentialRecords(idxState.dataLines), [idxState.dataLines]);
//   const fixedIndexText = useMemo(() => buildFixedIndexFileText(idxState.entries, 10, 10), [idxState.entries]);
//
//   return (
//     <div className="glass-card rounded-2xl overflow-hidden border border-blue-600/35 shadow-lg">
//       {/* Header + Sub-tabs */}
//       <div className="bg-gradient-to-l from-blue-600 to-indigo-600 text-white px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
//         <div className="flex items-center gap-2.5">
//           <span className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
//             <HardDrive className="w-4 h-4" />
//           </span>
//           <div>
//             <div className="font-bold text-sm sm:text-base">
//               {isAr
//                 ? "محاكي FileStream والـ Primary Index الحيّ (سكاشن 4 – 8)"
//                 : "Live FileStream, Byte-Offset & Primary Index Simulator (Labs 4–8)"}
//             </div>
//             <div className="text-[11px] text-blue-50/90">
//               {isAr
//                 ? "شوف البايتات الحقيقية (+2 CRLF) والمؤشر وحذف النجمة (*) والـ Squeeze ومصفوفة الفهرس لحظياً!"
//                 : "Inspect real byte offsets (+2 CRLF), Seek cursor, '*' Logical Delete, Squeeze & Lab 8 Sorted Index live!"}
//             </div>
//           </div>
//         </div>
//
//         <div className="inline-flex flex-wrap rounded-xl bg-black/20 p-1 gap-1">
//           {[
//             { id: "filemode" as const, ar: "1. أوضاع FileMode (Lab 4)", en: "1. FileMode (Lab 4)" },
//             { id: "sequential" as const, ar: "2. بنك Seek و Delete/Squeeze (Lab 5–7)", en: "2. Seek/Delete/Squeeze (5–7)" },
//             { id: "index" as const, ar: "3. ملف الفهرس Primary Index (Lab 8)", en: "3. Primary Index (Lab 8)" },
//           ].map((t) => (
//             <button
//               key={t.id}
//               type="button"
//               onClick={() => {
//                 playClickSfx();
//                 setTab(t.id);
//               }}
//               className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
//                 tab === t.id ? "bg-white text-blue-600 dark:text-blue-400 shadow-sm" : "text-white/90 hover:bg-white/15"
//               }`}
//             >
//               {isAr ? t.ar : t.en}
//             </button>
//           ))}
//         </div>
//       </div>
//
//       {/* ==================== TAB 1: FILEMODE TESTER (LAB 4) ==================== */}
//       {tab === "filemode" && (
//         <div className="p-4 sm:p-5 space-y-4">
//           <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//             <div className="lg:col-span-6 space-y-3 rounded-xl bg-secondary/40 border border-border/70 p-4">
//               <div className="text-xs font-bold">
//                 {isAr ? "1. اختر وضع الفتح (FileMode):" : "1. Pick a FileMode:"}
//               </div>
//               <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" dir="ltr">
//                 {ALL_FILE_MODES.map((m) => (
//                   <button
//                     key={m}
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       setSelectedMode(m);
//                     }}
//                     className={`px-3 py-2 rounded-xl font-mono text-xs font-bold border transition-all cursor-pointer ${
//                       selectedMode === m
//                         ? "bg-blue-600 text-white border-blue-600 shadow-sm"
//                         : "bg-background border-border hover:border-blue-600"
//                     }`}
//                   >
//                     FileMode.{m}
//                   </button>
//                 ))}
//               </div>
//
//               <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-2">
//                 <span className="text-xs font-bold">
//                   {isAr ? "2. هل الملف موجود على القرص؟" : "2. Does the file already exist on disk?"}
//                 </span>
//                 <div className="inline-flex rounded-lg bg-background p-0.5 border border-border">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       setSimFileExists(true);
//                     }}
//                     className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
//                       simFileExists ? "bg-emerald-600 text-white" : "text-muted-foreground"
//                     }`}
//                   >
//                     Exists = true
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => {
//                       playClickSfx();
//                       setSimFileExists(false);
//                     }}
//                     className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
//                       !simFileExists ? "bg-amber-600 text-white" : "text-muted-foreground"
//                     }`}
//                   >
//                     Exists = false
//                   </button>
//                 </div>
//               </div>
//             </div>
//
//             <div className="lg:col-span-6 space-y-3">
//               <div
//                 className={`rounded-xl p-4 border space-y-2 ${
//                   modeOutcome.ok
//                     ? "bg-emerald-500/10 border-blue-500/30"
//                     : "bg-rose-500/10 border-rose-500/40"
//                 }`}
//               >
//                 <div className="flex items-center gap-2 font-bold text-sm">
//                   {modeOutcome.ok ? (
//                     <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
//                   ) : (
//                     <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
//                   )}
//                   <span className={modeOutcome.ok ? "text-emerald-700 dark:text-sky-300" : "text-rose-600 dark:text-rose-300"}>
//                     {modeOutcome.ok
//                       ? isAr
//                         ? "نجح فتح الملف بدون أخطاء ✓"
//                         : "FileStream Opened Successfully ✓"
//                       : isAr
//                         ? "يرمي Exception (خطأ تشغيل)!"
//                         : "Throws Runtime Exception!"}
//                   </span>
//                 </div>
//                 <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
//                   {isAr ? modeOutcome.actionAr : modeOutcome.actionEn}
//                 </p>
//                 <div className="text-[11px] font-semibold text-muted-foreground pt-1 border-t border-border/50">
//                   {isAr ? modeOutcome.resultingSizeNoteAr : modeOutcome.resultingSizeNoteEn}
//                 </div>
//               </div>
//
//               <pre
//                 dir="ltr"
//                 className="rounded-xl bg-[#0d1117] text-sky-300 p-3.5 text-xs font-mono border border-slate-700/80 overflow-x-auto"
//               >
// {`// C# Lab 4 Constructor
// FileStream myFile = new FileStream(
//     "data.txt",
//     FileMode.${selectedMode},
//     FileAccess.${selectedMode === "Open" ? "Read" : selectedMode === "OpenOrCreate" ? "ReadWrite" : "Write"}
// );`}
//               </pre>
//             </div>
//           </div>
//         </div>
//       )}
//
//       {/* ==================== TAB 2: SEQUENTIAL BANK FORM + BYTE MAP (LABS 5–7) ==================== */}
//       {tab === "sequential" && (
//         <div className="p-4 sm:p-5 space-y-4">
//           <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
//             {/* Simulated Windows Form (Labs 5, 6, 7) */}
//             <div className="lg:col-span-5 rounded-xl bg-secondary/40 border border-border/70 p-4 space-y-3">
//               <div className="flex items-center justify-between border-b border-border/60 pb-2">
//                 <span className="text-xs font-bold flex items-center gap-1.5">
//                   <FileCode2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//                   Bank Form (WinForms — Labs 5–7)
//                 </span>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     playClickSfx();
//                     setBankLines(INITIAL_BANK_LINES);
//                     setCursorRow(0);
//                     setSqueezedPreview(null);
//                     setSeqLog("Reset Bank file to 3 initial records (Position = 0).");
//                   }}
//                   className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1 cursor-pointer"
//                 >
//                   <RotateCcw className="w-3 h-3" />
//                   إعادة
//                 </button>
//               </div>
//
//               <div className="grid grid-cols-2 gap-2" dir="ltr">
//                 <div>
//                   <label className="text-[10px] font-bold text-muted-foreground block mb-0.5">acc_Id</label>
//                   <input
//                     value={seqId}
//                     onChange={(e) => setSeqId(e.target.value)}
//                     className="w-full h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-mono"
//                   />
//                 </div>
//                 <div>
//                   <label className="text-[10px] font-bold text-muted-foreground block mb-0.5">balance</label>
//                   <input
//                     value={seqBal}
//                     onChange={(e) => setSeqBal(e.target.value)}
//                     className="w-full h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-mono"
//                   />
//                 </div>
//                 <div>
//                   <label className="text-[10px] font-bold text-muted-foreground block mb-0.5">fName</label>
//                   <input
//                     value={seqFirst}
//                     onChange={(e) => setSeqFirst(e.target.value)}
//                     className="w-full h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-mono"
//                   />
//                 </div>
//                 <div>
//                   <label className="text-[10px] font-bold text-muted-foreground block mb-0.5">sName</label>
//                   <input
//                     value={seqSecond}
//                     onChange={(e) => setSeqSecond(e.target.value)}
//                     className="w-full h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-mono"
//                   />
//                 </div>
//               </div>
//
//               {/* Action Buttons mirroring Lab 6 & Lab 7 */}
//               <div className="flex flex-wrap gap-1.5 pt-1">
//                 <Button
//                   size="sm"
//                   onClick={() => {
//                     playClickSfx();
//                     if (!seqId.trim() || !seqFirst.trim()) {
//                       toast.error("أدخل رقم الحساب والاسم الأول");
//                       return;
//                     }
//                     const rec = `${seqId.trim()},${seqFirst.trim()},${seqSecond.trim() || "-"},${seqBal.trim() || "0"}`;
//                     const endPos = mappedSeq.totalBytes;
//                     setBankLines((prev) => [...prev, rec]);
//                     setCursorRow(bankLines.length + 1);
//                     setSeqLog(`Seek(0, End) [byte ${endPos}] -> WriteLine("${rec}") + Flush()`);
//                     toast.success("Record saved at End of File!");
//                   }}
//                   className="h-8 text-xs gap-1 bg-blue-600 hover:bg-blue-700 text-white"
//                 >
//                   <PlusCircle className="w-3.5 h-3.5" />
//                   Insert
//                 </Button>
//
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={() => {
//                     playClickSfx();
//                     if (cursorRow >= bankLines.length) {
//                       toast.info("MessageBox: No more record (ReadLine() returned null)");
//                       setSeqLog("ReadLine() -> null (Reached End of File!)");
//                       return;
//                     }
//                     const rec = mappedSeq.records[cursorRow];
//                     setSeqId(rec.fields[0] || "");
//                     setSeqFirst(rec.fields[1] || "");
//                     setSeqSecond(rec.fields[2] || "");
//                     setSeqBal(rec.fields[3] || "");
//                     setCursorRow((c) => c + 1);
//                     setSeqLog(
//                       `ReadLine() from byte ${rec.startByte} -> "${rec.line}" (next Position = ${rec.startByte + rec.byteLength})`
//                     );
//                   }}
//                   className="h-8 text-xs gap-1"
//                 >
//                   <Play className="w-3 h-3 fill-current" />
//                   Read Next
//                 </Button>
//
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={() => {
//                     playClickSfx();
//                     setCursorRow(0);
//                     setSeqLog("myFile.Seek(0, SeekOrigin.Begin) -> Position = 0");
//                   }}
//                   className="h-8 text-xs gap-1"
//                 >
//                   <SkipBack className="w-3 h-3" />
//                   Seek Begin
//                 </Button>
//
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={() => {
//                     playClickSfx();
//                     setCursorRow(bankLines.length);
//                     setSeqLog(`myFile.Seek(0, SeekOrigin.End) -> Position = ${mappedSeq.totalBytes}`);
//                   }}
//                   className="h-8 text-xs gap-1"
//                 >
//                   <SkipForward className="w-3 h-3" />
//                   Seek End
//                 </Button>
//
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={() => {
//                     playClickSfx();
//                     const foundIdx = mappedSeq.records.findIndex(
//                       (r) => !r.isDeleted && r.fields[0] === seqId.trim()
//                     );
//                     if (foundIdx === -1) {
//                       toast.error(`MessageBox: Not found (ID = ${seqId})`);
//                       setSeqLog(`Sequential Search scanned all ${bankLines.length} lines -> Not found!`);
//                     } else {
//                       const rec = mappedSeq.records[foundIdx];
//                       setSeqFirst(rec.fields[1] || "");
//                       setSeqSecond(rec.fields[2] || "");
//                       setSeqBal(rec.fields[3] || "");
//                       setCursorRow(foundIdx + 1);
//                       setSeqLog(`Found ID=${seqId} at line ${foundIdx} (byte offset ${rec.startByte})!`);
//                       toast.success("MessageBox: Found!");
//                     }
//                   }}
//                   className="h-8 text-xs gap-1"
//                 >
//                   <Search className="w-3 h-3" />
//                   Search ID
//                 </Button>
//
//                 <Button
//                   size="sm"
//                   variant="destructive"
//                   onClick={() => {
//                     playClickSfx();
//                     const res = logicalDeleteById(bankLines, seqId);
//                     if (!res.found) {
//                       toast.error(`لم يتم العثور على رقم الحساب ${seqId} لحذفه`);
//                       return;
//                     }
//                     setBankLines(res.nextLines);
//                     setSeqLog(
//                       `Logical Delete: Seek(${res.byteOffset}, SeekOrigin.Begin) -> sw.Write("*") + Flush()`
//                     );
//                     toast.warning(`تم تعليم السجل ${seqId} بعلامة '*' عند البايت ${res.byteOffset}!`);
//                   }}
//                   className="h-8 text-xs gap-1"
//                 >
//                   <Trash2 className="w-3 h-3" />
//                   Delete (*)
//                 </Button>
//
//                 <Button
//                   size="sm"
//                   onClick={() => {
//                     playClickSfx();
//                     const sq = squeezeSequentialFile(bankLines);
//                     setSqueezedPreview(sq.squeezedLines);
//                     setBankLines(sq.squeezedLines);
//                     setCursorRow(0);
//                     setSeqLog(
//                       `Squeeze.txt created! Removed ${sq.removedCount} '*' record(s), freed ${sq.bytesFreed} bytes.`
//                     );
//                     toast.success(`تم إنشاء Squeeze.txt وحذف ${sq.removedCount} سجل ميت وتوفير ${sq.bytesFreed} بايت!`);
//                   }}
//                   className="h-8 text-xs gap-1 bg-amber-600 hover:bg-amber-700 text-white"
//                 >
//                   <Shrink className="w-3 h-3" />
//                   Squeeze
//                 </Button>
//               </div>
//
//               {/* Lab 5 Counters Strip */}
//               <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/60 text-center" dir="ltr">
//                 <div className="rounded-lg bg-background p-2 border border-border/60">
//                   <div className="text-[10px] text-muted-foreground">CharCount</div>
//                   <div className="font-mono font-bold text-xs text-foreground">{mappedSeq.charCount}</div>
//                 </div>
//                 <div className="rounded-lg bg-background p-2 border border-border/60">
//                   <div className="text-[10px] text-muted-foreground">WordCount</div>
//                   <div className="font-mono font-bold text-xs text-foreground">{mappedSeq.wordCount}</div>
//                 </div>
//                 <div className="rounded-lg bg-background p-2 border border-border/60">
//                   <div className="text-[10px] text-muted-foreground">LineCount</div>
//                   <div className="font-mono font-bold text-xs text-foreground">{mappedSeq.lineCount}</div>
//                 </div>
//               </div>
//             </div>
//
//             {/* Live Disk File Byte-Offset Visualizer */}
//             <div className="lg:col-span-7 space-y-3">
//               <div className="rounded-xl bg-[#0d1117] border border-slate-700/80 overflow-hidden" dir="ltr">
//                 <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
//                   <span className="text-slate-200 font-bold">Sec6.txt — Live Byte-Offset Map (+2 for \r\n)</span>
//                   <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[11px]">
//                     Position = {currentBytePos} / {mappedSeq.totalBytes} bytes
//                   </span>
//                 </div>
//                 <div className="p-3 space-y-1.5 font-mono text-xs">
//                   {mappedSeq.records.map((rec, idx) => {
//                     const isAtCursor = idx === cursorRow;
//                     return (
//                       <div
//                         key={idx}
//                         className={`flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-lg border transition-all ${
//                           rec.isDeleted
//                             ? "bg-rose-950/40 border-rose-500/40 text-rose-300"
//                             : isAtCursor
//                               ? "bg-emerald-500/15 border-emerald-400/70 text-sky-200"
//                               : "bg-slate-900/70 border-slate-800 text-slate-200"
//                         }`}
//                       >
//                         <div className="flex items-center gap-2">
//                           <span className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 text-[10px] font-bold">
//                             byte {rec.startByte}
//                           </span>
//                           <span>
//                             {rec.isDeleted ? (
//                               <>
//                                 <span className="px-1 rounded bg-rose-600 text-white font-bold">*</span>
//                                 <span className="line-through opacity-75">{rec.line.slice(1)}</span>
//                               </>
//                             ) : (
//                               rec.line
//                             )}
//                           </span>
//                           <span className="text-slate-500 text-[10px]">\r\n</span>
//                         </div>
//                         <span className="text-[10px] text-slate-400">
//                           len={rec.line.length} + 2 = {rec.byteLength}B
//                           {isAtCursor ? " ◀ Cursor" : ""}
//                         </span>
//                       </div>
//                     );
//                   })}
//                   {cursorRow >= mappedSeq.records.length && (
//                     <div className="text-[11px] text-cyan-300 px-2 pt-1">
//                       ◀ Cursor at EOF (byte {mappedSeq.totalBytes})
//                     </div>
//                   )}
//                 </div>
//               </div>
//
//               {/* Operation Console Log */}
//               <div
//                 dir="ltr"
//                 className="rounded-xl bg-slate-900 text-sky-300 px-3.5 py-2.5 text-xs font-mono border border-slate-700/80"
//               >
//                 &gt; {seqLog}
//               </div>
//
//               {squeezedPreview && (
//                 <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-xs">
//                   <span className="font-bold text-amber-700 dark:text-amber-300">
//                     Squeeze.txt ({squeezedPreview.length} active records):{" "}
//                   </span>
//                   <span dir="ltr" className="font-mono text-muted-foreground">
//                     {squeezedPreview.join("  |  ") || "(empty)"}
//                   </span>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//
//       {/* ==================== TAB 3: PRIMARY INDEX FILE SIMULATOR (LAB 8) ==================== */}
//       {tab === "index" && (
//         <div className="p-4 sm:p-5 space-y-4">
//           {/* Controls bar */}
//           <div className="rounded-xl bg-secondary/40 border border-border/70 p-4 space-y-3">
//             <div className="flex flex-wrap items-center justify-between gap-2">
//               <span className="text-xs font-bold flex items-center gap-1.5">
//                 <Database className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//                 {isAr
//                   ? "سكشن 8: أدخل رقم حساب (بأي ترتيب!) وشوف Shift Down والبحث المباشر والـ Shift Up:"
//                   : "Lab 8: Insert out-of-order Account IDs and watch Shift Down, O(1) Seek & Shift Up:"}
//               </span>
//               <button
//                 type="button"
//                 onClick={() => {
//                   playClickSfx();
//                   setIdxState(createInitialIndexState());
//                   setHighlightedByteLoc(null);
//                   setIdxLog("Reset Data File (test.txt) & Index File (index_test.txt).");
//                 }}
//                 className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1 cursor-pointer"
//               >
//                 <RotateCcw className="w-3 h-3" />
//                 إعادة
//               </button>
//             </div>
//
//             <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" dir="ltr">
//               <input
//                 type="number"
//                 value={idxId}
//                 onChange={(e) => setIdxId(e.target.value)}
//                 placeholder="acc_Id (int)"
//                 className="h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-mono"
//               />
//               <input
//                 value={idxFirst}
//                 onChange={(e) => setIdxFirst(e.target.value)}
//                 placeholder="fName"
//                 className="h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-mono"
//               />
//               <input
//                 value={idxSecond}
//                 onChange={(e) => setIdxSecond(e.target.value)}
//                 placeholder="sName"
//                 className="h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-mono"
//               />
//               <input
//                 type="number"
//                 value={idxBal}
//                 onChange={(e) => setIdxBal(e.target.value)}
//                 placeholder="balance"
//                 className="h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-mono"
//               />
//             </div>
//
//             <div className="flex flex-wrap gap-2">
//               <Button
//                 size="sm"
//                 onClick={() => {
//                   playClickSfx();
//                   const k = parseInt(idxId, 10);
//                   if (Number.isNaN(k)) {
//                     toast.error("أدخل رقم حساب صحيح (int)");
//                     return;
//                   }
//                   if (searchPrimaryIndex(idxState.entries, k) !== -1) {
//                     toast.error(`المفتاح ${k} موجود بالفعل في الفهرس!`);
//                     return;
//                   }
//                   const res = insertIndexedRecord(
//                     idxState,
//                     k,
//                     idxFirst.trim() || "User",
//                     idxSecond.trim() || "CIC",
//                     parseInt(idxBal, 10) || 0
//                   );
//                   setIdxState(res.nextState);
//                   setHighlightedByteLoc(res.loc);
//                   setIdxLog(
//                     `Insert key=${k} at byte loc=${res.loc} -> Shift Down ${res.shiftedCount} item(s) to place at keys[${res.insertAtIndex}]!`
//                   );
//                   toast.success(`تم الإدراج عند byte ${res.loc} مع Shift Down لـ ${res.shiftedCount} عنصر!`);
//                 }}
//                 className="h-8 text-xs gap-1 bg-blue-600 hover:bg-blue-700 text-white"
//               >
//                 <ArrowDown className="w-3.5 h-3.5" />
//                 Insert (Shift Down)
//               </Button>
//
//               <Button
//                 size="sm"
//                 variant="outline"
//                 onClick={() => {
//                   playClickSfx();
//                   const k = parseInt(idxId, 10);
//                   const loc = searchPrimaryIndex(idxState.entries, k);
//                   if (loc === -1) {
//                     setHighlightedByteLoc(null);
//                     setIdxLog(`search_primary_index(${k}) -> -1 (MessageBox: not found)`);
//                     toast.error("not found (-1)");
//                     return;
//                   }
//                   setHighlightedByteLoc(loc);
//                   const rec = mappedIdxData.records.find((r) => r.startByte === loc);
//                   if (rec) {
//                     setIdxFirst(rec.fields[1] || "");
//                     setIdxSecond(rec.fields[2] || "");
//                     setIdxBal(rec.fields[3] || "");
//                   }
//                   setIdxLog(
//                     `search_primary_index(${k}) -> loc=${loc} => DIRECT myFile.Seek(${loc}, SeekOrigin.Begin)!`
//                   );
//                   toast.success(`قفز مباشر للبايت ${loc}!`);
//                 }}
//                 className="h-8 text-xs gap-1"
//               >
//                 <Search className="w-3.5 h-3.5" />
//                 Search by Index
//               </Button>
//
//               <Button
//                 size="sm"
//                 variant="destructive"
//                 onClick={() => {
//                   playClickSfx();
//                   const k = parseInt(idxId, 10);
//                   const res = deleteIndexedRecord(idxState, k);
//                   if (!res.found) {
//                     toast.error(`المفتاح ${k} غير موجود في الفهرس`);
//                     return;
//                   }
//                   setIdxState(res.nextState);
//                   setHighlightedByteLoc(res.loc);
//                   setIdxLog(
//                     `Delete key=${k}: Seek(${res.loc}, Begin) -> Write('*') + Shift Up ${res.shiftedUpCount} item(s) & n_rec--!`
//                   );
//                   toast.warning(`تم حذف المفتاح ${k} (علامة '*' عند البايت ${res.loc} + Shift Up)!`);
//                 }}
//                 className="h-8 text-xs gap-1"
//               >
//                 <ArrowUp className="w-3.5 h-3.5" />
//                 Delete (Shift Up)
//               </Button>
//             </div>
//           </div>
//
//           {/* 3-Column Visual Synchronization: Data File | Sorted Arrays | Fixed-Length index_test.txt */}
//           <div className="grid grid-cols-1 lg:grid-cols-12 gap-3" dir="ltr">
//             <div className="lg:col-span-5 rounded-xl bg-[#0d1117] border border-slate-700/80 overflow-hidden">
//               <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 text-[11px] font-mono font-bold text-slate-200">
//                 Data File: test.txt (Unsorted — Arrival Order)
//               </div>
//               <div className="p-2.5 space-y-1.5 font-mono text-xs">
//                 {mappedIdxData.records.map((rec, i) => {
//                   const isHit = highlightedByteLoc === rec.startByte;
//                   return (
//                     <div
//                       key={i}
//                       className={`px-2 py-1.5 rounded-lg border flex items-center justify-between gap-2 ${
//                         rec.isDeleted
//                           ? "bg-rose-950/40 border-rose-500/40 text-rose-300"
//                           : isHit
//                             ? "bg-emerald-500/20 border-emerald-400 text-sky-200 font-bold"
//                             : "bg-slate-900/70 border-slate-800 text-slate-200"
//                       }`}
//                     >
//                       <span>
//                         <span className="text-amber-300 me-1.5">@{rec.startByte}</span>
//                         {rec.line}
//                       </span>
//                       {isHit && !rec.isDeleted && <span className="text-[10px] text-sky-300">◀ Seek Hit!</span>}
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//
//             <div className="lg:col-span-3 rounded-xl bg-[#0d1117] border border-slate-700/80 overflow-hidden">
//               <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 text-[11px] font-mono font-bold text-sky-300">
//                 Sorted Arrays (n_rec = {idxState.entries.length})
//               </div>
//               <table className="w-full text-xs font-mono text-center">
//                 <thead className="bg-slate-900/60 text-slate-400">
//                   <tr>
//                     <th className="py-1.5">i</th>
//                     <th className="py-1.5">keys[i]</th>
//                     <th className="py-1.5">locs[i]</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-slate-800 text-slate-200">
//                   {idxState.entries.map((entry, idx) => (
//                     <tr
//                       key={entry.key}
//                       className={highlightedByteLoc === entry.loc ? "bg-emerald-500/20 text-sky-200 font-bold" : ""}
//                     >
//                       <td className="py-1.5 text-slate-500">{idx}</td>
//                       <td className="py-1.5 text-sky-300 font-bold">{entry.key}</td>
//                       <td className="py-1.5 text-amber-300">{entry.loc}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//
//             <div className="lg:col-span-4 rounded-xl bg-[#0d1117] border border-slate-700/80 overflow-hidden">
//               <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 text-[11px] font-mono font-bold text-fuchsia-300">
//                 index_test.txt (fixed_length 10 + 10)
//               </div>
//               <pre className="p-2.5 text-[11px] font-mono text-sky-300 whitespace-pre overflow-x-auto leading-relaxed">
//                 {fixedIndexText
//                   ? fixedIndexText
//                       .split("\n")
//                       .map((row) => `[${row.slice(0, 10)}|${row.slice(10)}]`)
//                       .join("\n")
//                   : "(empty index file)"}
//               </pre>
//             </div>
//           </div>
//
//           <div
//             dir="ltr"
//             className="rounded-xl bg-slate-900 text-sky-300 px-3.5 py-2.5 text-xs font-mono border border-slate-700/80"
//           >
//             &gt; {idxLog}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
//