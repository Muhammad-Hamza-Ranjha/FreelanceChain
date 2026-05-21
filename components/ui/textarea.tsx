import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        "min-h-32 w-full rounded-md border border-white/10 bg-white/[0.06] px-3 py-3 text-sm text-white",
        "placeholder:text-slate-500 focus:border-[#3B82F6] focus:bg-white/[0.08] focus:outline-none",
        className,
      )}
      {...props}
    />
  );
}
