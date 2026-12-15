import { cn } from "@/lib/utils/cn";
import { ClickRow } from "./ClickRow";

export interface Column<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
}

interface Props<T> {
  /** What the list holds, for screen readers. */
  label: string;
  rows: T[];
  rowKey: (row: T) => string;
  columns: Column<T>[];
  /** The same row on a phone. */
  card: (row: T) => React.ReactNode;
  empty: React.ReactNode;
  /** Where a row leads; the whole row then opens it. */
  href?: (row: T) => string;
}

const delay = (i: number) => ({ animationDelay: `${Math.min(i, 12) * 22}ms` });

/** A table from tablet width up, cards on phones. */
export function DataList<T>({ label, rows, rowKey, columns, card, empty, href }: Props<T>) {
  if (rows.length === 0) return <div className="text-muted px-4 py-12 text-center text-sm">{empty}</div>;
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table aria-label={label} className="w-full text-left text-sm">
          <thead>
            <tr className="text-muted border-b border-black/8">
              {columns.map((c) => <th key={c.header} scope="col" className={cn("px-3 py-3 font-medium whitespace-nowrap first:pl-5 last:pr-5", c.className)}>{c.header}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <ClickRow as="tr" href={href?.(r)} key={rowKey(r)} style={delay(i)} className="animate-row group/row border-b border-black/5 transition-colors last:border-0 hover:bg-surface/70">
                {columns.map((c) => <td key={c.header} className={cn("px-3 py-3 align-middle first:pl-5 last:pr-5", c.className)}>{c.cell(r)}</td>)}
              </ClickRow>
            ))}
          </tbody>
        </table>
      </div>
      <ul aria-label={label} className="divide-y divide-black/5 md:hidden">
        {rows.map((r, i) => <ClickRow as="li" href={href?.(r)} key={rowKey(r)} style={delay(i)} className="animate-row active:bg-surface p-4 transition-colors">{card(r)}</ClickRow>)}
      </ul>
    </>
  );
}
