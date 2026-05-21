import Link from "next/link";
import { Eye, Pencil, Sparkles, Star, Trash2 } from "lucide-react";
import { buttonClassName, Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { UserAvatar } from "@/components/UserAvatar";
import { cn } from "@/lib/utils";

type GigCardProps = {
  gig: {
    id: string;
    title: string;
    freelancer: string;
    avatar: string;
    rating: number;
    reviews: number;
    price: string;
    status: string;
    category: string;
    delivery: string;
  };
  recommended?: boolean;
  mode?: "marketplace" | "manage";
};

export function GigCard({
  gig,
  recommended = false,
  mode = "marketplace",
}: GigCardProps) {
  return (
    <Card className="group overflow-hidden">
      <div className="relative h-40 overflow-hidden bg-[#111C31]">
        <div className="absolute inset-0 grid grid-cols-5 gap-2 p-4 opacity-90 transition-transform duration-300 group-hover:scale-[1.03]">
          <div className="col-span-3 rounded-md bg-[#3B82F6]/25 transition-colors group-hover:bg-[#3B82F6]/35" />
          <div className="col-span-2 rounded-md bg-[#22C55E]/20 transition-colors group-hover:bg-[#22C55E]/30" />
          <div className="col-span-2 rounded-md bg-white/10" />
          <div className="col-span-3 rounded-md bg-blue-300/15 transition-colors group-hover:bg-blue-300/25" />
          <div className="col-span-5 rounded-md bg-slate-300/10" />
        </div>
        {recommended ? (
          <div className="absolute left-3 top-3 flex items-center gap-1 rounded-md bg-[#22C55E] px-2.5 py-1 text-xs font-bold text-[#052e16] shadow-[0_0_22px_rgba(34,197,94,0.24)]">
            <Sparkles className="h-3.5 w-3.5" />
            AI Recommended
          </div>
        ) : null}
        {mode === "manage" ? (
          <div className="absolute right-3 top-3">
            <StatusBadge status={gig.status} />
          </div>
        ) : null}
      </div>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <UserAvatar name={gig.freelancer} initials={gig.avatar} />
          <div>
            <p className="font-semibold text-white">{gig.freelancer}</p>
            <div className="flex items-center gap-1 text-sm text-amber-200">
              <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
              {gig.rating} <span className="text-slate-500">({gig.reviews})</span>
            </div>
          </div>
        </div>
        <div>
          <p className="text-sm text-[#3B82F6]">{gig.category}</p>
          <h3 className="mt-1 min-h-14 text-lg font-semibold leading-7 text-white">
            {gig.title}
          </h3>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase text-slate-500">Starting at</p>
            <p className="font-bold text-white">{gig.price}</p>
          </div>
          {mode === "marketplace" ? (
            <Link
              href={`/client/marketplace/${gig.id}`}
              className={buttonClassName({ size: "sm", className: "group/view" })}
            >
              <Eye className="h-4 w-4" />
              View
            </Link>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" variant="secondary">
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
              <Button
                size="icon"
                variant="outline"
                className={cn("text-red-200 hover:bg-red-500/10")}
                aria-label="Delete gig"
                title="Delete gig"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
