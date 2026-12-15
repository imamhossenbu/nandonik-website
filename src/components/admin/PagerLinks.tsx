"use client";

import { Pagination } from "@/components/ui/Pagination";
import { linkWith, type Params } from "@/lib/admin/link";

/** Apart from Pager, because a server component cannot hand a function to a browser one. */
export const PagerLinks = ({ path, params, page, pages }: { path: string; params: Params; page: number; pages: number }) => <Pagination page={page} pages={pages} href={(n) => linkWith(path, params, { page: n === 1 ? "" : n })} />;
