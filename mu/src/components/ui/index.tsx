import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

/* ---------- Button ---------- */
type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger" | "success";
type Size = "sm" | "md" | "lg" | "icon";
const variants: Record<Variant, string> = {
  primary: "bg-primary text-white hover:bg-primary-dark shadow-sm",
  secondary: "bg-navy text-white hover:bg-navy/90 dark:bg-slate-700 dark:hover:bg-slate-600",
  outline: "border border-[var(--line)] bg-[var(--surface)] hover:bg-slate-50 dark:hover:bg-slate-800 text-[var(--ink)]",
  ghost: "hover:bg-slate-100 dark:hover:bg-slate-800 text-[var(--ink)]",
  danger: "bg-red-600 text-white hover:bg-red-700",
  success: "bg-emerald-600 text-white hover:bg-emerald-700",
};
const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
  icon: "h-9 w-9 p-0",
};
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}
export function Button({ className, variant = "primary", size = "md", loading, children, disabled, ...props }: ButtonProps) {
  return (
    <button
      className={cn("inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-60 disabled:pointer-events-none", variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
export function ButtonLink({ href, className, variant = "primary", size = "md", children, ...props }: { href: string; variant?: Variant; size?: Size; className?: string; children: React.ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={cn("inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50", variants[variant], sizes[size], className)} {...props}>
      {children}
    </Link>
  );
}

/* ---------- Badge ---------- */
type Tone = "blue" | "gray" | "green" | "amber" | "red" | "navy" | "purple";
const tones: Record<Tone, string> = {
  blue: "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30",
  gray: "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
  amber: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
  red: "bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30",
  navy: "bg-navy text-white ring-navy",
  purple: "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30",
};
export function Badge({ tone = "gray", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset whitespace-nowrap", tones[tone], className)}>{children}</span>;
}
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, Tone> = { approved: "green", pending: "amber", rejected: "red", published: "green", draft: "gray", open: "amber", reviewed: "blue", dismissed: "gray", actioned: "green" };
  return <Badge tone={map[status] ?? "gray"}>{status.replace(/_/g, " ")}</Badge>;
}
export function DemoBadge() {
  return <Badge tone="purple" className="uppercase tracking-wide">Demo data</Badge>;
}

/* ---------- Card ---------- */
export function Card({ className, children, hover }: { className?: string; children: React.ReactNode; hover?: boolean }) {
  return <div className={cn("card", hover && "card-hover", className)}>{children}</div>;
}
export function CardHeader({ title, description, action, className }: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 p-5 pb-0", className)}>
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        {description && <p className="text-sm muted mt-0.5">{description}</p>}
      </div>
      {action}
    </div>
  );
}
export const CardBody = ({ className, children }: { className?: string; children: React.ReactNode }) => <div className={cn("p-5", className)}>{children}</div>;

/* ---------- Inputs ---------- */
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn("input", className)} {...props} />;
});
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn("input min-h-[100px]", className)} {...props} />;
});
export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...props }, ref) {
  return (
    <select ref={ref} className={cn("input appearance-none bg-no-repeat bg-[right_0.6rem_center] pr-8", className)} style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'><path d='m6 9 6 6 6-6'/></svg>\")" }} {...props}>
      {children}
    </select>
  );
});
export function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor?: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {hint && !error && <p className="text-xs muted mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-600 mt-1" role="alert">{error}</p>}
    </div>
  );
}

/* ---------- Alerts / Empty ---------- */
export function Alert({ tone = "blue", title, children, className }: { tone?: "blue" | "amber" | "red" | "green"; title?: string; children?: React.ReactNode; className?: string }) {
  const t = { blue: "border-blue-200 bg-blue-50 text-blue-900 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-200", amber: "border-amber-200 bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-200", red: "border-red-200 bg-red-50 text-red-900 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-200", green: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-200" }[tone];
  return (
    <div role="status" className={cn("rounded-lg border px-4 py-3 text-sm", t, className)}>
      {title && <p className="font-semibold mb-0.5">{title}</p>}
      {children}
    </div>
  );
}
export function EmptyState({ icon: Icon, title, description, action }: { icon?: React.ComponentType<{ className?: string }>; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center text-center px-6 py-14">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-primary dark:bg-primary/15">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
export function PageHeader({ title, description, eyebrow, action }: { title: string; description?: string; eyebrow?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
      <div>
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">{eyebrow}</p>}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-2 text-sm sm:text-base muted max-w-2xl">{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}
export function Stat({ label, value, icon: Icon, hint }: { label: string; value: React.ReactNode; icon?: React.ComponentType<{ className?: string }>; hint?: string }) {
  return (
    <div className="card p-5 flex items-start justify-between">
      <div>
        <p className="text-xs font-medium muted uppercase tracking-wide">{label}</p>
        <p className="mt-1 text-2xl font-bold">{value}</p>
        {hint && <p className="text-xs muted mt-1">{hint}</p>}
      </div>
      {Icon && <div className="rounded-lg bg-primary-light dark:bg-primary/15 p-2 text-primary"><Icon className="h-5 w-5" /></div>}
    </div>
  );
}
export function Pagination({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (p: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="flex items-center justify-center gap-2 mt-8" aria-label="Pagination">
      <ButtonLink href={hrefFor(Math.max(1, page - 1))} variant="outline" size="sm" aria-disabled={page <= 1} className={page <= 1 ? "pointer-events-none opacity-50" : ""}>Previous</ButtonLink>
      <span className="text-sm muted px-2">Page {page} of {totalPages}</span>
      <ButtonLink href={hrefFor(Math.min(totalPages, page + 1))} variant="outline" size="sm" className={page >= totalPages ? "pointer-events-none opacity-50" : ""}>Next</ButtonLink>
    </nav>
  );
}
