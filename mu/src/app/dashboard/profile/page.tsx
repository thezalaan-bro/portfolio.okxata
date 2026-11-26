import { PageHeader } from "@/components/ui";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireUser } from "@/lib/auth/session";
import { listBranches, listUniversities } from "@/lib/services/academic";
import { formatDate } from "@/lib/utils";
export default async function ProfilePage() {
  const user = await requireUser();
  const [unis, branches] = await Promise.all([listUniversities(), listBranches()]);
  return (
    <div>
      <PageHeader title="Profile & settings" description={`Member since ${formatDate(user.createdAt)} · Role: ${user.role.replace("_", " ")}`} />
      <ProfileForm user={{ displayName: user.displayName, bio: user.bio ?? "", universityId: user.universityId ?? "", branchId: user.branchId ?? "", semesterNumber: user.semesterNumber ?? "", email: user.email, avatarUrl: user.avatarUrl }} universities={unis.map((u) => ({ id: u.id, name: u.name }))} branches={branches.map((b) => ({ id: b.id, name: b.name }))} />
    </div>
  );
}
