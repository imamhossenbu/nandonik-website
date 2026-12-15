import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { Bone, Line, Loading, times, uneven } from "@/components/ui/Bone";
import { fieldCls } from "@/components/ui/field";
import { PER_PAGE } from "@/lib/admin/search";
import { cn } from "@/lib/utils/cn";
import { AdminPage, panel, Panel } from "./AdminPage";
import { DataList, type Column } from "./DataList";

/* The parts every admin skeleton is made of. What is the same for everybody (names, labels, table heads) is really there; only data is a bone. */

export const Square = ({ className }: { className?: string }) => <Bone className={cn("h-11 w-11 shrink-0 rounded-lg", className)} />;
export const Pill = ({ className }: { className?: string }) => <Bone className={cn("inline-block h-5 w-20 rounded-full align-middle", className)} />;
/** A small button such as "বিস্তারিত". */
export const Tool = ({ className }: { className?: string }) => <Bone className={cn("h-7 w-24 rounded-lg", className)} />;
export const Tools = ({ n }: { n: number }) => <span className="flex shrink-0 gap-4 p-2">{times(n).map((i) => <Bone key={i} className="h-4 w-4 rounded" />)}</span>;

export function Tabs({ tabs }: { tabs: readonly string[] }) {
  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div className="flex w-max gap-1 rounded-2xl bg-white p-1 ring-1 ring-black/5">
        {tabs.map((t, i) => <span key={t} className={cn("rounded-xl px-4 py-2 text-sm whitespace-nowrap", i === 0 ? "bg-cta font-semibold text-white" : "text-muted")}>{t}<span className={cn("ml-1.5 inline-block h-2.5 w-3 rounded-sm", i === 0 ? "bg-white/30" : "bg-black/8")} /></span>)}
      </div>
    </div>
  );
}

/** `boxes`: what the menus beside the search say before anything is chosen; "date" is the date menu. */
export function Filters({ search, boxes = [], more }: { search: string; boxes?: string[]; more?: boolean }) {
  const box = "border-navy/15 flex h-11 items-center gap-2.5 rounded-xl border bg-white px-3.5 text-sm";
  return (
    <div className="border-b border-black/5 p-4 sm:px-5">
      <div className="flex flex-wrap gap-2.5">
        <div className="relative w-full sm:w-auto sm:min-w-56 sm:flex-1"><Search className="text-muted absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2" /><span className={cn(fieldCls, "flex h-11 items-center py-0 pl-11 text-gray-400")}>{search}</span></div>
        {boxes.map((b) => (b === "date"
          ? <span key={b} className={cn(box, "text-muted min-w-44 flex-1 sm:flex-none")}><CalendarDays className="h-4.5 w-4.5 text-gray-500" /><span className="flex-1">সব তারিখ</span><ChevronDown className="h-4 w-4 text-gray-500" /></span>
          : <span key={b} className={cn(box, "text-navy min-w-40 flex-1 pl-4 sm:w-48 sm:flex-none")}><span className="flex-1">{b}</span><ChevronDown className="h-4.5 w-4.5 text-gray-500" /></span>))}
        {more && <span className={cn(box, "text-ink gap-2 px-4 font-medium")}><SlidersHorizontal className="h-4 w-4" /> ফিল্টার</span>}
      </div>
    </div>
  );
}

const Pager = () => (
  <div className="flex flex-col items-center justify-between gap-3 border-t border-black/5 px-4 py-3 sm:flex-row sm:px-5">
    <Line w="w-44" />
    <div className="flex gap-1 sm:gap-1.5">{times(5).map((i) => <span key={i} className="text-muted/50 grid h-9 w-9 place-items-center rounded-xl ring-1 ring-black/10 sm:h-10 sm:w-10">{i === 0 ? <ChevronLeft className="h-4 w-4" /> : i === 4 ? <ChevronRight className="h-4 w-4" /> : <Bone className="w-2.5" />}</span>)}</div>
  </div>
);

export type BoneColumn = Omit<Column<number>, "cell"> & { cell: (i: number) => React.ReactNode };

/** The same table the data comes in, with the same heads, so the columns are where they will be. */
export function Rows({ columns, card, rows = PER_PAGE }: { columns: BoneColumn[]; card: (i: number) => React.ReactNode; rows?: number }) {
  return <DataList label="লোড হচ্ছে" rows={times(rows)} rowKey={String} columns={columns} card={card} empty={null} />;
}

/** Picture, name and a small line under it. */
export const Named = ({ i, size = "h-11 w-11", under = "w-24", text }: { i: number; size?: string; under?: string | null; text?: string }) => (
  <span className="flex min-w-0 items-center gap-3"><Square className={size} /><span className="min-w-0"><Line w={uneven(i)} className={text} />{under && <Line w={under} className="text-xs" />}</span></span>
);
export const Two = ({ i, under = "w-20", right }: { i: number; under?: string; right?: boolean }) => <span className={cn("block", right && "flex flex-col items-end")}><Line w={uneven(i)} /><Line w={under} className="text-xs" /></span>;
/** A number or price at the right edge of its column. */
export const Right = ({ w = "w-14" }: { w?: string }) => <Line w={w} className="justify-end" />;

export function Stat({ label, icon: Icon }: { label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }) {
  return (
    <div className={cn(panel, "p-4 sm:p-5")}>
      <div className="flex items-center justify-between gap-2"><p className="text-muted text-sm">{label}</p><Icon className="text-muted/60 h-5 w-5" strokeWidth={1.8} /></div>
      <Line w="h-6 w-24" className="mt-1.5 text-2xl sm:text-[28px]" />
      <Line w="h-2.5 w-28 max-w-full" className="mt-1 text-xs" />
    </div>
  );
}

/** A form field: its name, and the empty box. `value` false for a box that starts empty. */
export function Field({ label, box = "h-12", hint, value = true }: { label: string; box?: string; hint?: boolean; value?: boolean }) {
  return (
    <div className="space-y-1.5">
      <p className="text-navy text-sm font-semibold">{label}</p>
      <div className={cn("border-navy/15 rounded-xl border bg-white px-4 py-4", box)}>{value && <Bone className="w-2/5" />}</div>
      {hint && <Line w="h-2.5 w-3/5" className="text-xs" />}
    </div>
  );
}
export const SwitchRow = ({ label, hint }: { label: string; hint?: boolean }) => (
  <div className="flex items-start justify-between gap-4 py-2"><span className="flex-1"><span className="text-ink block text-[15px] font-medium">{label}</span>{hint && <Line w="h-2.5 w-4/5" className="text-xs" />}</span><Bone className="mt-0.5 h-6 w-11 rounded-full" /></div>
);
/** A button that does nothing yet. */
export const Button = ({ className }: { className?: string }) => <Bone className={cn("h-11 w-32 rounded-xl", className)} />;

interface PageProps {
  title: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
  /** The grey line under the title. */
  about?: React.ReactNode;
  children: React.ReactNode;
}
export function Page({ about, children, ...page }: PageProps) {
  return <Loading><AdminPage {...page}>{about && <div className="text-muted -mt-3 text-sm">{about}</div>}{children}</AdminPage></Loading>;
}

/** A page that is one list: tabs, filters, rows, page numbers. */
export function ListPage({ tabs, filters, before, children, ...page }: PageProps & { tabs?: readonly string[]; filters?: React.ComponentProps<typeof Filters>; before?: React.ReactNode }) {
  return <Page {...page}>{before}{tabs && <Tabs tabs={tabs} />}<section className={panel}>{filters && <Filters {...filters} />}{children}<Pager /></section></Page>;
}

export { Panel, panel };
