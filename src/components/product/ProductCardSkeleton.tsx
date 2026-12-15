import { Bone } from "@/components/ui/Bone";

/** The same rows and heights as ProductCard: photo · category · name (2 lines) · price · savings. */
export function ProductCardSkeleton() {
  return (
    <div className="bg-surface flex flex-col overflow-hidden rounded-2xl" aria-hidden>
      <Bone className="aspect-[4/5] h-auto rounded-none" />
      <div className="p-3.5 sm:p-4">
        <div className="flex h-5 items-center justify-between"><Bone className="h-2.5 w-10" /><Bone className="h-4 w-14 rounded-full" /></div>
        <div className="mt-1.5 flex h-[2.75rem] flex-col gap-2 pt-1"><Bone className="h-3.5 w-11/12" /><Bone className="h-3.5 w-3/5" /></div>
        <div className="mt-3 flex h-[1.375rem] items-end gap-2"><Bone className="h-4.5 w-16" /><Bone className="w-10" /></div>
        <div className="mt-2 flex h-4 items-center"><Bone className="h-2.5 w-20" /></div>
      </div>
    </div>
  );
}
