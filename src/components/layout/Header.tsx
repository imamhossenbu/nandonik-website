import Link from "next/link";
import { CATEGORIES } from "@/data/categories";
import { HeaderActions } from "./HeaderActions";
import { Logo } from "./Logo";
import { SearchBar } from "./SearchBar";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-navy/5 bg-white/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 md:h-18">
        <Logo />
        <nav className="hidden items-center gap-1 text-[15px] font-medium text-navy lg:flex">
          <Link href="/" className="rounded-full px-3 py-2 hover:bg-sky/50">হোম</Link>
          <Link href="/shop" className="rounded-full px-3 py-2 hover:bg-sky/50">শপ</Link>
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="rounded-full px-3 py-2 hover:bg-sky/50">
              {c.name}
            </Link>
          ))}
        </nav>
        <SearchBar className="mx-auto hidden max-w-md md:block" />
        <div className="ml-auto md:ml-0">
          <HeaderActions />
        </div>
      </div>
    </header>
  );
}
