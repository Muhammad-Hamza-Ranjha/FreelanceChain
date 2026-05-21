import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ContractStepWizardProps = {
  currentStep: number;
};

const steps = ["Contract details", "Milestones", "Escrow funding"];

export function ContractStepWizard({ currentStep }: ContractStepWizardProps) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {steps.map((step, index) => {
        const number = index + 1;
        const complete = number < currentStep;
        const active = number === currentStep;

        return (
          <div
            key={step}
            className={cn(
              "flex items-center gap-3 rounded-lg border p-4",
              active
                ? "border-[#3B82F6]/60 bg-[#3B82F6]/10"
                : "border-white/10 bg-white/[0.05]",
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold",
                complete
                  ? "bg-[#22C55E] text-[#052e16]"
                  : active
                    ? "bg-[#3B82F6] text-white"
                    : "bg-white/10 text-slate-300",
              )}
            >
              {complete ? <CheckCircle2 className="h-5 w-5" /> : number}
            </span>
            <div>
              <p className="text-sm text-slate-400">Step {number}</p>
              <p className="font-semibold text-white">{step}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
