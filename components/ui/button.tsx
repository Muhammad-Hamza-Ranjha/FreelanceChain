import * as React from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-[#3B82F6] text-white hover:bg-[#2563EB] shadow-[0_16px_40px_rgba(59,130,246,0.22)]",
  secondary:
    "bg-white/10 text-white hover:bg-white/15 border border-white/10",
  outline:
    "border border-white/15 bg-transparent text-white hover:bg-white/10",
  ghost: "bg-transparent text-slate-200 hover:bg-white/10",
  success:
    "bg-[#22C55E] text-[#052e16] hover:bg-[#16A34A] shadow-[0_16px_40px_rgba(34,197,94,0.18)]",
  danger: "bg-red-500 text-white hover:bg-red-600",
};

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-base",
  icon: "h-10 w-10 p-0",
};

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition",
    "motion-button",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, className })}
      {...props}
    />
  );
}
