import { AppShell } from "@/components/AppShell";
import { ProfileSettings } from "@/components/ProfileSettings";

export default function AdminProfilePage() {
  return (
    <AppShell
      role="admin"
      title="Admin Profile"
      description="Manage your admin identity, wallet, and password."
    >
      <ProfileSettings role="admin" />
    </AppShell>
  );
}
