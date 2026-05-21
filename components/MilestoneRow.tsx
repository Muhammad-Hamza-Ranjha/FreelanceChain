import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";

type MilestoneRowProps = {
  description: string;
  amount: string;
  deadline: string;
  status: string;
  actions?: boolean;
};

export function MilestoneRow({
  description,
  amount,
  deadline,
  status,
  actions = true,
}: MilestoneRowProps) {
  return (
    <div className="grid gap-4 border-b border-white/10 px-4 py-4 last:border-b-0 lg:grid-cols-[1.5fr_0.6fr_0.8fr_0.7fr_auto] lg:items-center">
      <div>
        <p className="font-semibold text-white">{description}</p>
        <p className="mt-1 text-sm text-slate-500">Escrow release protected</p>
      </div>
      <p className="font-semibold text-slate-200">{amount}</p>
      <p className="text-sm text-slate-300">{deadline}</p>
      <StatusBadge status={status} />
      {actions ? (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="success">
            <CheckCircle2 className="h-4 w-4" />
            Approve
          </Button>
          <Button size="sm" variant="outline">
            <AlertTriangle className="h-4 w-4" />
            Dispute
          </Button>
        </div>
      ) : null}
    </div>
  );
}
