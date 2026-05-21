import { cn } from "@/lib/utils";

function colorForScore(score: number) {
  if (score <= 40) {
    return {
      bar: "bg-[#22C55E]",
      text: "text-[#86EFAC]",
    };
  }

  if (score <= 70) {
    return {
      bar: "bg-amber-400",
      text: "text-amber-200",
    };
  }

  return {
    bar: "bg-red-500",
    text: "text-red-200",
  };
}

export function RiskScoreBar({ score }: { score: number }) {
  const colors = colorForScore(score);

  return (
    <div className="flex min-w-44 items-center gap-3">
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
        <div
          className={cn("h-full rounded-full", colors.bar)}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={cn("w-8 text-right text-sm font-bold", colors.text)}>
        {score}
      </span>
    </div>
  );
}
