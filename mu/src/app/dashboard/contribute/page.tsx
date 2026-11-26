import { PageHeader } from "@/components/ui";
import { ContributeForm } from "@/components/dashboard/contribute-form";
import { listBranches, listCategories, listUniversities } from "@/lib/services/academic";
import { requireUser } from "@/lib/auth/session";
export default async function ContributePage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const user = await requireUser();
  const { kind } = await searchParams;
  const [unis, branches, cats] = await Promise.all([listUniversities(), listBranches(), listCategories()]);
  return (
    <div>
      <PageHeader title="Contribute a resource" description="Share notes or past question papers with the community. Every upload is reviewed by a moderator before it is published." />
      <ContributeForm kind={kind === "past_question" ? "past_question" : "resource"} universities={unis.map((u) => ({ id: u.id, name: u.name }))} branches={branches.map((b) => ({ id: b.id, name: b.name }))} categories={cats.map((c) => ({ id: c.id, name: c.name }))} defaults={{ universityId: user.universityId ?? "", branchId: user.branchId ?? "" }} />
    </div>
  );
}
