import { CheckCircle2, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type PricingTierCardProps = {
  name: string;
  price?: string;
  delivery?: string;
  description?: string;
  features?: string[];
  editable?: boolean;
  highlighted?: boolean;
  onHire?: () => void;
};

export function PricingTierCard({
  name,
  price,
  delivery,
  description,
  features = [],
  editable = false,
  highlighted = false,
  onHire,
}: PricingTierCardProps) {
  return (
    <Card
      className={cn(
        "h-full",
        highlighted && "border-[#3B82F6]/60 bg-[#3B82F6]/10",
      )}
    >
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {name}
          {highlighted ? (
            <span className="rounded-md bg-[#3B82F6] px-2 py-1 text-xs font-bold text-white">
              Popular
            </span>
          ) : null}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {editable ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`${name}-price`}>Price</Label>
              <Input id={`${name}-price`} name={`${name}-price`} placeholder="0.50 ETH" />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${name}-days`}>Delivery days</Label>
              <Input id={`${name}-days`} name={`${name}-days`} type="number" placeholder="5" />
            </div>
          </div>
        ) : (
          <>
            <div>
              <p className="text-3xl font-bold text-white">{price}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                <Clock3 className="h-4 w-4 text-[#3B82F6]" />
                {delivery}
              </p>
            </div>
            {description ? (
              <p className="text-sm leading-6 text-slate-300">{description}</p>
            ) : null}
            <div className="space-y-2">
              {features.map((feature) => (
                <div key={feature} className="flex items-center gap-2 text-sm text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                  {feature}
                </div>
              ))}
            </div>
            <Button className="w-full" variant={highlighted ? "success" : "primary"} onClick={onHire}>
              Hire Now
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
