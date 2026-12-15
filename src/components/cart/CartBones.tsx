import { Bone, Line, Loading, times, uneven } from "@/components/ui/Bone";

export function CartBones() {
  return (
    <Loading className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="divide-y divide-navy/5 self-start rounded-2xl bg-white px-4 ring-1 ring-navy/10 sm:px-6">
        {times(2).map((i) => (
          <li key={i} className="flex gap-4 py-5">
            <Bone className="h-24 w-24 shrink-0 rounded-xl" />
            <div className="flex min-w-0 flex-1 flex-col gap-2"><div><Line w={`h-3.5 max-w-full ${uneven(i)}`} className="text-base" /><Line w="w-20" /></div><div className="mt-auto flex items-center justify-between"><Bone className="h-10 w-28 rounded-full" /><Bone className="h-4 w-16" /></div></div>
          </li>
        ))}
      </ul>
      <div className="space-y-3 self-start rounded-2xl bg-white p-6 ring-1 ring-navy/10">
        <div className="text-navy flex items-center justify-between text-lg font-bold">সাবটোটাল<Bone className="h-4 w-16" /></div>
        <div><Line w="w-full" /><Line w="w-1/2" /></div>
        <Bone className="h-13 rounded-xl" /><div className="flex h-11 items-center justify-center"><Bone className="w-36" /></div>
      </div>
    </Loading>
  );
}
