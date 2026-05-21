import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  Active: "border-[#22C55E]/30 bg-[#22C55E]/12 text-[#86EFAC]",
  Approved: "border-[#22C55E]/30 bg-[#22C55E]/12 text-[#86EFAC]",
  Delivered: "border-[#22C55E]/30 bg-[#22C55E]/12 text-[#86EFAC]",
  Resolved: "border-[#22C55E]/30 bg-[#22C55E]/12 text-[#86EFAC]",
  Draft: "border-slate-400/20 bg-slate-400/10 text-slate-300",
  Locked: "border-slate-400/20 bg-slate-400/10 text-slate-300",
  Paused: "border-amber-400/25 bg-amber-400/12 text-amber-200",
  Pending: "border-amber-400/25 bg-amber-400/12 text-amber-200",
  "Pending Approval": "border-amber-400/25 bg-amber-400/12 text-amber-200",
  "In Progress": "border-[#3B82F6]/35 bg-[#3B82F6]/12 text-blue-200",
  "In Review": "border-[#3B82F6]/35 bg-[#3B82F6]/12 text-blue-200",
  Review: "border-[#3B82F6]/35 bg-[#3B82F6]/12 text-blue-200",
  Revision: "border-violet-400/25 bg-violet-400/12 text-violet-200",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <Badge className={cn(styles[status] ?? styles.Draft, className)}>
      {status}
    </Badge>
  );
}
