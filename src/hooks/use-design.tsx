// import React, { createContext, useContext, useEffect } from "react";
// import { syncThemeColorMeta } from "@/hooks/use-theme";
//
// export type DesignMode = "classic" | "apple";
//
// interface DesignContextValue {
//   design: DesignMode;
//   isApple: boolean;
//   isClassic: boolean;
//   isTransitioning: boolean;
//   transitionTarget: DesignMode | null;
//   transitionId: number;
//   switchDesign: (next: DesignMode, opts?: { instant?: boolean }) => void;
//   compareOpen: boolean;
//   setCompareOpen: (open: boolean) => void;
//   compareInitialTab: "compare" | "feedback";
//   openCompare: (tab?: "compare" | "feedback") => void;
//   showSpotlight: boolean;
//   dismissSpotlight: () => void;
//   showPostTryPrompt: boolean;
//   dismissPostTryPrompt: () => void;
// }
//
// const DesignContext = createContext<DesignContextValue | null>(null);
//
// const NOOP = () => undefined;
//
// export const DesignProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   useEffect(() => {
//     document.documentElement.dataset.design = "classic";
//     const isDark = document.documentElement.classList.contains("dark");
//     syncThemeColorMeta(isDark ? "dark" : "light");
//   }, []);
//
//   return (
//     <DesignContext.Provider
//       value={{
//         design: "classic",
//         isApple: false,
//         isClassic: true,
//         isTransitioning: false,
//         transitionTarget: null,
//         transitionId: 0,
//         switchDesign: NOOP,
//         compareOpen: false,
//         setCompareOpen: NOOP,
//         compareInitialTab: "compare",
//         openCompare: NOOP,
//         showSpotlight: false,
//         dismissSpotlight: NOOP,
//         showPostTryPrompt: false,
//         dismissPostTryPrompt: NOOP,
//       }}
//     >
//       {children}
//     </DesignContext.Provider>
//   );
// };
//
// export function useDesign() {
//   const ctx = useContext(DesignContext);
//   if (!ctx) {
//     throw new Error("useDesign must be used within DesignProvider");
//   }
//   return ctx;
// }
//