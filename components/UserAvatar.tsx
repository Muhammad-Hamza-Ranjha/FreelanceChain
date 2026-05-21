import { cn } from "@/lib/utils";

type UserAvatarProps = {
  name: string;
  initials?: string;
  className?: string;
};

export function UserAvatar({ name, initials, className }: UserAvatarProps) {
  const fallback =
    initials ??
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div
      aria-label={name}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15",
        "bg-[#3B82F6] text-sm font-bold text-white",
        className,
      )}
    >
      {fallback}
    </div>
  );
}
