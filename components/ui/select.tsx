import * as React from "react";
import { cn } from "@/lib/utils";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-md border border-white/10 bg-[#111C31] px-3 text-sm text-white",
        "focus:border-[#3B82F6] focus:outline-none",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
