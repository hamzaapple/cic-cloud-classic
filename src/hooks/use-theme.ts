// import { useEffect, useState } from "react";
//
// const CLASSIC_LIGHT_META = "#323232";
// const CLASSIC_DARK_META = "#1a1a1a";
//
// function getInitialTheme(): "light" | "dark" {
//   if (typeof window === "undefined") return "light";
//   try {
//     const saved = localStorage.getItem("cic_classic_theme");
//     if (saved === "light" || saved === "dark") return saved;
//   } catch {
//     /* ignore */
//   }
//   // Pre-AI Classic daylight mode by default (crisp white & #f7f7f7 alternating bands)
//   return "light";
// }
//
// export function syncThemeColorMeta(theme: "light" | "dark") {
//   const meta = document.querySelector('meta[name="theme-color"]');
//   if (meta) {
//     meta.setAttribute("content", theme === "dark" ? CLASSIC_DARK_META : CLASSIC_LIGHT_META);
//   }
// }
//
// export function useTheme() {
//   const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);
//
//   useEffect(() => {
//     const root = document.documentElement;
//     root.classList.remove("light", "dark");
//     root.classList.add(theme);
//     try {
//       localStorage.setItem("cic_classic_theme", theme);
//     } catch {
//       /* ignore */
//     }
//     syncThemeColorMeta(theme);
//   }, [theme]);
//
//   const toggle = () => {
//     setTheme((prev) => (prev === "dark" ? "light" : "dark"));
//   };
//
//   return {
//     theme,
//     toggle,
//     setTheme,
//   };
// }
//