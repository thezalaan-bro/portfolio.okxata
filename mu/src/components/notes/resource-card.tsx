import Link from "next/link";
import { FileText, Download, Eye, User } from "lucide-react";
import { Badge, DemoBadge } from "@/components/ui";
import { formatBytes, timeAgo } from "@/lib/utils";
import type { ResourceRow } from "@/lib/services/resources";
import { BookmarkButton } from "@/components/notes/bookmark-button";

export function ResourceCard({ row, bookmarked }: { row: ResourceRow; bookmarked?: boolean }) {
  const r = row.resource;
  return (
    <article className="card card-hover flex flex-col p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary dark:bg-primary/15"><FileText className="h-5 w-5" /></div>
        <div className="flex items-center gap-1">
          {r.isDemo && <DemoBadge />}
          <BookmarkButton targetType="resource" targetId={r.id} initial={bookmarked} />
        </div>
      </div>
      <Link href={`/notes/${r.slug}`} className="mt-3 font-semibold leading-snug hover:text-primary line-clamp-2">{r.title}</Link>
      <p className="mt-1 text-xs muted line-clamp-1">{row.subject?.name ?? "General"}{row.semester ? ` · Semester ${row.semester.number}` : ""}{row.university ? ` · ${row.university.shortName}` : ""}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {row.category && <Badge tone="blue">{row.category.name}</Badge>}
        {r.fileFormat && <Badge>{r.fileFormat.toUpperCase()}</Badge>}
        {r.fileSize ? <Badge>{formatBytes(r.fileSize)}</Badge> : null}
      </div>
      <div className="mt-auto pt-4 flex items-center justify-between text-xs muted">
        <span className="inline-flex items-center gap-1 truncate"><User className="h-3 w-3" />{row.uploader?.displayName ?? "Unknown"} · {timeAgo(r.createdAt)}</span>
        <span className="inline-flex items-center gap-2 shrink-0"><span className="inline-flex items-center gap-0.5"><Eye className="h-3 w-3" />{r.viewCount}</span><span className="inline-flex items-center gap-0.5"><Download className="h-3 w-3" />{r.downloadCount}</span></span>
      </div>
    </article>
  );
}
