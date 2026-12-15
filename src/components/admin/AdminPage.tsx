import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const panel = "rounded-2xl bg-white ring-1 ring-black/5";

/** Title row and spacing shared by every admin page. */
export function AdminPage({ title, back, actions, children }: { title: React.ReactNode; back?: { href: string; label: string }; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="stagger space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          {back && <Link href={back.href} className="text-muted hover:text-ink mb-1 flex items-center gap-1 text-sm"><ArrowLeft className="h-4 w-4" /> {back.label}</Link>}
          <h1 className="text-ink text-2xl font-bold">{title}</h1>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

export function Panel({ title, action, className, children }: { title?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn(panel, "p-4 sm:p-5", className)}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-ink font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-5">
      <div className="h-8 w-48 rounded-lg bg-black/5" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className={cn(panel, "h-28")} />)}</div>
      <div className={cn(panel, "h-80")} />
    </div>
  );
}
