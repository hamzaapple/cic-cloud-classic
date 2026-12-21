// import { Moon, Sun } from "lucide-react";
// import { useTheme } from "@/hooks/use-theme";
// import { playClickSfx } from "@/hooks/use-sfx";
//
// const ThemeToggle = () => {
//   const { theme, toggle } = useTheme();
//
//   return (
//     <button
//       type="button"
//       onClick={() => {
//         playClickSfx();
//         toggle();
//       }}
//       className="inline-flex items-center justify-center w-8 h-8 rounded-[3px] text-white/80 hover:text-[#33afe1] hover:bg-white/10 transition-colors duration-200 cursor-pointer"
//       aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
//       title={theme === "dark" ? "الوضع النهاري" : "الوضع الداكن"}
//     >
//       {theme === "dark" ? (
//         <Sun className="w-4 h-4 text-[#33afe1]" />
//       ) : (
//         <Moon className="w-4 h-4" />
//       )}
//     </button>
//   );
// };
//
// export default ThemeToggle;
//