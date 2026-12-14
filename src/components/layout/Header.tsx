import { Suspense } from "react";
import { HeaderActions } from "./HeaderActions";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NavLinks, NavLinksView } from "./NavLinks";
import { SearchBar } from "./SearchBar";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-navy/5 bg-white/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6 md:h-18">
        <MobileMenu />
        <Logo />
        <Suspense fallback={<NavLinksView pathname={null} />}>
          <NavLinks />
        </Suspense>
        <SearchBar className="mx-auto hidden max-w-md md:block" />
        <div className="ml-auto md:ml-0">
          <HeaderActions />
        </div>
      </div>
    </header>
  );
}
