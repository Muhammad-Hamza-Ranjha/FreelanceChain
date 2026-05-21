import { AppShell } from "@/components/AppShell";
import { ProfileSettings } from "@/components/ProfileSettings";

export default function ClientProfilePage() {
  return (
    <AppShell
      role="client"
      title="Client Profile"
      description="Manage your client identity, wallet, and password."
    >
      <ProfileSettings role="client" />
    </AppShell>
  );
}
