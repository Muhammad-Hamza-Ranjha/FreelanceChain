import { WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";

export function WalletConnectButton() {
  return (
    <Button variant="secondary">
      <WalletCards className="h-4 w-4" />
      Connect Wallet
    </Button>
  );
}
