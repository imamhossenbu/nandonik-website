import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { getCategories } from "@/lib/api/categories";

export async function CategoryGrid() {
  const categories = await getCategories();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-6">
      {categories.map((c) => (
        <Link
          key={c.id}
          href={`/category/${c.slug}`}
          className="group bg-brand-gradient relative overflow-hidden rounded-2xl ring-1 ring-gold/20 sm:rounded-3xl"
        >
          <div className="relative aspect-square sm:aspect-[4/3]">
            <Image src={c.image} alt={c.name} fill sizes="(min-width: 640px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/75 via-navy-dark/10 to-transparent" />
          </div>
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3 text-white sm:p-5">
            <span className="text-base font-bold sm:text-2xl">{c.name}</span>
            <span className="bg-gold hidden h-9 w-9 place-items-center rounded-full transition-transform group-hover:translate-x-1 sm:grid">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function CategoryGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-6" aria-hidden>
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="block aspect-square sm:aspect-[4/3]" borderRadius="1.25rem" />
      ))}
    </div>
  );
}
