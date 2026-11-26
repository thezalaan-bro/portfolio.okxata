import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, FileText, Calendar, User } from "lucide-react";
import { Alert, Badge, ButtonLink, DemoBadge } from "@/components/ui";
import { getResourceBySlug, relatedResources } from "@/lib/services/resources";
import { ResourceCard } from "@/components/notes/resource-card";
import { PdfViewer } from "@/components/notes/pdf-viewer";
import { BookmarkButton } from "@/components/notes/bookmark-button";
import { ReportButton } from "@/components/notes/report-button";
import { ViewTracker } from "@/components/notes/view-tracker";
import { AiActionMenu } from "@/components/ai/ai-actions";
import { formatBytes, formatDate } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth/session";
import { isBookmarked } from "@/lib/services/bookmarks";
import { isAdmin } from "@/lib/permissions";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = await getResourceBySlug((await params).slug);
  return { title: r?.resource.title ?? "Resource", description: r?.resource.description ?? undefined };
}

export default async function ResourcePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const row = await getResourceBySlug(slug);
  const user = await getCurrentUser();
  if (!row) notFound();
  const r = row.resource;
  const visible = (r.status === "approved" && r.isPublished) || (user && (user.id === r.uploadedBy || isAdmin(user.role)));
  if (!visible) notFound();
  const [related, bm] = await Promise.all([relatedResources(r.subjectId, r.id), isBookmarked(user?.id, "resource", r.id)]);
  const fileHref = r.fileKey ? `/api/files/${r.fileKey}?resource=${r.id}` : null;

  return (
    <div className="container-x py-8">
      <ViewTracker targetType="resource" targetId={r.id} />
      <nav className="text-xs muted mb-4" aria-label="Breadcrumb"><Link href="/notes" className="hover:text-primary">Notes</Link>{row.subject && <> / {row.subject.name}</>}</nav>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">{row.category && <Badge tone="blue">{row.category.name}</Badge>}{r.isDemo && <DemoBadge />}{r.status !== "approved" && <Badge tone="amber">{r.status} — only visible to you and moderators</Badge>}</div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{r.title}</h1>
            <p className="text-sm muted mt-2">{row.university?.name}{row.branch ? ` · ${row.branch.name}` : ""}{row.semester ? ` · ${row.semester.name}` : ""}{row.subject ? ` · ${row.subject.name}` : ""}</p>
          </div>
          {r.description && <p className="prose-md muted">{r.description}</p>}
          {fileHref ? (
            r.fileFormat === "pdf" ? <PdfViewer src={fileHref} title={r.fileName ?? r.title} downloadHref={`${fileHref}&download=1`} /> : (
              <div className="card p-6 text-center"><FileText className="h-8 w-8 mx-auto text-primary" /><p className="mt-2 text-sm">Preview is available for PDF files only. Download the {r.fileFormat?.toUpperCase()} file to view it.</p><ButtonLink href={`${fileHref}&download=1`} className="mt-4"><Download className="h-4 w-4" />Download</ButtonLink></div>
            )
          ) : (
            <Alert tone="amber" title="No file attached">{r.isDemo ? "This is a demo record created by the seed script to illustrate the layout. Real resources include a reviewed PDF." : "The file for this resource is missing. Please report it so moderators can fix it."}</Alert>
          )}
          {r.tags.length > 0 && <div className="flex flex-wrap gap-1.5">{r.tags.map((t) => <Badge key={t}>#{t}</Badge>)}</div>}
        </div>
        <aside className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center gap-2">{fileHref && <ButtonLink href={`${fileHref}&download=1`} className="flex-1"><Download className="h-4 w-4" />Download</ButtonLink>}<BookmarkButton targetType="resource" targetId={r.id} initial={bm} label className="border border-[var(--line)] h-10 px-3" /></div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs muted">Format</dt><dd className="font-medium uppercase">{r.fileFormat ?? "—"}</dd></div>
              <div><dt className="text-xs muted">Size</dt><dd className="font-medium">{formatBytes(r.fileSize)}</dd></div>
              <div><dt className="text-xs muted">Views</dt><dd className="font-medium">{r.viewCount}</dd></div>
              <div><dt className="text-xs muted">Downloads</dt><dd className="font-medium">{r.downloadCount}</dd></div>
              <div className="col-span-2"><dt className="text-xs muted inline-flex items-center gap-1"><User className="h-3 w-3" />Uploaded by</dt><dd className="font-medium">{row.uploader?.displayName ?? "Unknown"}</dd></div>
              <div className="col-span-2"><dt className="text-xs muted inline-flex items-center gap-1"><Calendar className="h-3 w-3" />Date</dt><dd className="font-medium">{formatDate(r.createdAt)}</dd></div>
            </dl>
            <div className="mt-3 border-t border-[var(--line)] pt-3"><ReportButton targetType="resource" targetId={r.id} /></div>
          </div>
          <AiActionMenu title={r.title} subject={row.subject?.name} />
        </aside>
      </div>
      {related.length > 0 && (
        <section className="mt-12"><h2 className="font-semibold text-lg mb-4">Related materials</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{related.map((x) => <ResourceCard key={x.resource.id} row={x} />)}</div></section>
      )}
    </div>
  );
}
