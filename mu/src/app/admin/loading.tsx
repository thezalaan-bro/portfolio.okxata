import { Skeleton } from "@/components/ui";
export default function Loading() {
  return <div className="container-x py-10"><Skeleton className="h-8 w-64 mb-3" /><Skeleton className="h-4 w-96 mb-8" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-44" />)}</div></div>;
}
