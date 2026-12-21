// import * as React from "react";
// import { Slot } from "@radix-ui/react-slot";
// import { cva, type VariantProps } from "class-variance-authority";
//
// import { cn } from "@/lib/utils";
// import { playClickSfx } from "@/hooks/use-sfx";
//
// const buttonVariants = cva(
//   "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[3px] text-sm font-bold ring-offset-background transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#33afe1] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
//   {
//     variants: {
//       variant: {
//         default:
//           "bg-[#33afe1] text-white border-2 border-[#33afe1] hover:bg-[#353535] hover:border-[#353535] hover:text-white",
//         destructive:
//           "bg-destructive text-destructive-foreground border-2 border-destructive hover:bg-destructive/90",
//         outline:
//           "border-2 border-[#33afe1] bg-transparent text-[#323232] dark:text-white hover:bg-[#33afe1] hover:text-white",
//         secondary:
//           "bg-[#f2f2f2] dark:bg-[#303030] text-[#363636] dark:text-[#ededed] border border-[#e0e0e0] dark:border-[#404040] hover:bg-[#e5e5e5] dark:hover:bg-[#3a3a3a]",
//         ghost:
//           "hover:bg-[#f2f2f2] dark:hover:bg-[#303030] hover:text-[#33afe1]",
//         link: "text-[#33afe1] underline-offset-4 hover:underline",
//       },
//       size: {
//         default: "h-10 px-5 py-2",
//         sm: "h-9 rounded-[3px] px-3.5 text-xs",
//         lg: "h-11 rounded-[3px] px-7 text-sm",
//         icon: "h-9 w-9 rounded-[3px]",
//       },
//     },
//     defaultVariants: {
//       variant: "default",
//       size: "default",
//     },
//   },
// );
//
// export interface ButtonProps
//   extends React.ButtonHTMLAttributes<HTMLButtonElement>,
//     VariantProps<typeof buttonVariants> {
//   asChild?: boolean;
// }
//
// const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
//   ({ className, variant, size, asChild = false, onClick, ...props }, ref) => {
//     const Comp = asChild ? Slot : "button";
//     const handleClick = React.useCallback(
//       (e: React.MouseEvent<HTMLButtonElement>) => {
//         playClickSfx();
//         onClick?.(e);
//       },
//       [onClick]
//     );
//     return (
//       <Comp
//         className={cn(buttonVariants({ variant, size, className }))}
//         ref={ref}
//         onClick={handleClick}
//         {...props}
//       />
//     );
//   },
// );
// Button.displayName = "Button";
//
// export { Button, buttonVariants };
//