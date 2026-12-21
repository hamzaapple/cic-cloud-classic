// import { useState, useEffect } from "react";
// import { db } from "@/lib/store";
// import { useI18n } from "@/lib/i18n";
// import { useQuery } from "@tanstack/react-query";
// import { ExternalLink, Link2 } from "lucide-react";
// import { normalizeLink } from "@/lib/utils";
//
// const LinksPage = () => {
//   const { t, lang } = useI18n();
//   const isAr = lang === "ar";
//   const [deptContext, setDeptContext] = useState<string | null>(() =>
//     typeof localStorage !== "undefined" ? localStorage.getItem("cic_dept_context") : null
//   );
//
//   useEffect(() => {
//     const onDeptChange = () => setDeptContext(localStorage.getItem("cic_dept_context"));
//     window.addEventListener("cic-dept-change", onDeptChange);
//     return () => window.removeEventListener("cic-dept-change", onDeptChange);
//   }, []);
//
//   const { data: allDepartments = [] } = useQuery({
//     queryKey: ["departments"],
//     queryFn: db.getDepartments,
//   });
//
//   const { data: links = [] } = useQuery({
//     queryKey: ["links"],
//     queryFn: () => db.getLinks(null),
//   });
//
//   const filteredLinks = links.filter((link) => {
//     if (!link.department_id) return true;
//     if (!deptContext || deptContext === "all") return true;
//
//     const linkDept = allDepartments.find((d) => d.id === link.department_id);
//     if (linkDept) {
//       const isCs = linkDept.name_en === "CS";
//       if (deptContext === "cs") return isCs;
//       if (deptContext === "ai_cyber")
//         return linkDept.name_en !== "CS" && linkDept.name_en !== "Bachelor";
//       if (deptContext === "bachelor") return linkDept.name_en === "Bachelor";
//       return true;
//     }
//     return false;
//   });
//
//   return (
//     <div className="flex-1 pt-[62px]">
//       <section className="bg-[#f7f7f7] dark:bg-[#212121] border-b border-border py-10">
//         <div className="classic-container">
//           <span className="classic-tag mb-2">
//             {isAr ? "روابط ومصادر" : "RESOURCES"}
//           </span>
//           <h1 className="text-3xl font-extrabold text-foreground mb-1.5">
//             {t("links.title")}
//           </h1>
//           <p className="text-sm text-muted-foreground">{t("links.subtitle")}</p>
//         </div>
//       </section>
//
//       <section className="py-12 bg-background">
//         <div className="classic-container max-w-4xl">
//           <div className="space-y-3">
//             {filteredLinks.map((link) => {
//               const safeUrl = normalizeLink(link.url);
//               if (!safeUrl) return null;
//               return (
//                 <a
//                   key={link.id}
//                   href={safeUrl}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="classic-card border-s-[4px] border-s-[#33afe1] p-5 flex items-center justify-between gap-4 group"
//                 >
//                   <div className="flex items-center gap-3.5 min-w-0">
//                     <Link2 className="w-5 h-5 text-[#33afe1] shrink-0" />
//                     <div className="min-w-0">
//                       <h3 className="font-bold text-base text-foreground group-hover:text-[#33afe1] transition-colors truncate">
//                         {link.title}
//                       </h3>
//                       {link.title_ar && (
//                         <p className="text-xs text-muted-foreground mt-0.5">{link.title_ar}</p>
//                       )}
//                     </div>
//                   </div>
//                   <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-[#33afe1] transition-colors shrink-0" />
//                 </a>
//               );
//             })}
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// };
//
// export default LinksPage;
//