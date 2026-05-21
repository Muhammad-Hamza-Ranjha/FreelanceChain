import { AppShell } from "@/components/AppShell";
import { ProfileSettings } from "@/components/ProfileSettings";

export default function FreelancerProfilePage() {
  return (
    <AppShell
      role="freelancer"
      title="Freelancer Profile"
      description="Manage your freelancer identity, wallet, skills, and password."
    >
      <ProfileSettings role="freelancer" />
    </AppShell>
  );
}
