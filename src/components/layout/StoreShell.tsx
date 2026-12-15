import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { getAccount } from "@/lib/api/account";
import { getCatalog, getSettings } from "@/lib/api/catalog";
import { getContent } from "@/lib/api/content";
import { ShopDataProvider } from "@/lib/shop-data";
import { AccountSync } from "@/components/account/AccountSync";
import { CartDrawer } from "./CartDrawer";
import { FloatingChat, FloatingChatFallback } from "./FloatingChat";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileBottomNav, MobileBottomNavFallback } from "./MobileBottomNav";
import { OfferClock } from "./OfferClock";
import { TopStrip } from "./TopStrip";

/** Reads cookies, so it streams in after the page. */
async function Visitor() {
  // Next's own signals (such as "this needs a request") must pass through.
  const account = await getAccount().catch((e) => {
    unstable_rethrow(e);
    console.error("account not loaded:", e);
    return undefined;
  });
  return <AccountSync account={account} />;
}

/** Header, footer, cart and shop data around every customer-facing page. The admin has its own frame. */
export async function StoreShell({ children }: { children: React.ReactNode }) {
  const [{ products, categories, changesAt }, settings, { site }] = await Promise.all([getCatalog(), getSettings(), getContent()]);
  return (
    <ShopDataProvider value={{ products, categories, settings, site }}>
      <OfferClock changesAt={changesAt} />
      <div className="contents print:hidden">
        <TopStrip />
        <Header />
      </div>
      <main className="flex flex-1 flex-col pb-20 lg:pb-0 print:p-0">{children}</main>
      <div className="contents print:hidden">
        <Footer />
        <Suspense fallback={<MobileBottomNavFallback />}>
          <MobileBottomNav />
        </Suspense>
        <Suspense fallback={<FloatingChatFallback />}>
          <FloatingChat />
        </Suspense>
        <CartDrawer />
      </div>
      <Suspense fallback={null}>
        <Visitor />
      </Suspense>
    </ShopDataProvider>
  );
}
