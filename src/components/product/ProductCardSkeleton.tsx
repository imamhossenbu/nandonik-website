"use client";

import Skeleton from "react-loading-skeleton";

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-navy/6" aria-hidden>
      <Skeleton className="block aspect-[4/5]" borderRadius={0} />
      <div className="space-y-2 p-3 sm:p-4">
        <Skeleton width="30%" height={10} />
        <Skeleton count={2} height={14} />
        <Skeleton width="50%" height={20} />
      </div>
    </div>
  );
}
