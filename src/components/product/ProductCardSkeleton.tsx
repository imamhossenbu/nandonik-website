"use client";

import Skeleton from "react-loading-skeleton";

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-navy/5" aria-hidden>
      <Skeleton className="block aspect-square" borderRadius={0} />
      <div className="space-y-2 p-3 sm:p-4">
        <Skeleton count={2} height={14} />
        <Skeleton width="45%" height={20} />
        <Skeleton height={36} borderRadius={9999} />
      </div>
    </div>
  );
}
