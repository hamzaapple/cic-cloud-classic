// import { Languages, Loader2 } from "lucide-react";
// import { playClickSfx } from "@/hooks/use-sfx";
// import type { CSharpContentLang } from "@/data/csharp-w3-types";
//
// interface ContentLangToggleProps {
//   value: CSharpContentLang;
//   onChange: (lang: CSharpContentLang) => void;
//   loading?: boolean;
//   /** Compact variant for inside emerald headers (light-on-dark glass styling) */
//   inverted?: boolean;
// }
//
// /**
//  * Bilingual content switcher for C# Lessons & Exercises:
//  * - Default: English ("en")
//  * - Optional: Arabic meaning-based explanation ("ar" — ترجمة ومعنى)
//  */
// export function ContentLangToggle({
//   value,
//   onChange,
//   loading = false,
//   inverted = false,
// }: ContentLangToggleProps) {
//   return (
//     <div
//       role="group"
//       aria-label="لغة شرح الدرس والتمارين"
//       className={`inline-flex items-center rounded-full p-0.5 border text-[11px] font-bold transition-colors ${
//         inverted
//           ? "bg-black/20 border-white/25 text-white"
//           : "bg-secondary/80 border-border/70 text-foreground"
//       }`}
//     >
//       <button
//         type="button"
//         onClick={() => {
//           if (value === "en") return;
//           playClickSfx();
//           onChange("en");
//         }}
//         aria-pressed={value === "en"}
//         className={`px-2.5 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
//           value === "en"
//             ? inverted
//               ? "bg-white text-blue-600 dark:text-blue-400 shadow-sm"
//               : "bg-background text-foreground shadow-sm"
//             : inverted
//               ? "text-white/85 hover:text-white"
//               : "text-muted-foreground hover:text-foreground"
//         }`}
//       >
//         <span dir="ltr">English</span>
//       </button>
//
//       <button
//         type="button"
//         onClick={() => {
//           if (value === "ar") return;
//           playClickSfx();
//           onChange("ar");
//         }}
//         aria-pressed={value === "ar"}
//         className={`px-2.5 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
//           value === "ar"
//             ? inverted
//               ? "bg-white text-blue-600 dark:text-blue-400 shadow-sm"
//               : "bg-blue-600 text-white shadow-sm"
//             : inverted
//               ? "text-white/85 hover:text-white"
//               : "text-muted-foreground hover:text-foreground"
//         }`}
//       >
//         {loading && value === "ar" ? (
//           <Loader2 className="w-3 h-3 animate-spin shrink-0" />
//         ) : (
//           <Languages className="w-3 h-3 shrink-0" />
//         )}
//         <span>عربي (ترجمة ومعنى)</span>
//       </button>
//     </div>
//   );
// }
//