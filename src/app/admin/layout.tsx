import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav, AdminNavView } from "@/components/admin/AdminNav";
import { LiveOrders } from "@/components/admin/LiveOrders";
import { getMe } from "@/lib/admin/me";
import { getBadges } from "@/lib/admin/stats";

export const metadata: Metadata = { title: { template: "%s — নান্দনিক অ্যাডমিন", default: "অ্যাডমিন — নান্দনিক" }, robots: { index: false, follow: false } };

async function Nav() {
  const [badges, me] = await Promise.all([getBadges(), getMe()]);
  return (
    <>
      <AdminNav {...badges} me={me} />
      <LiveOrders />
    </>
  );
}

/** The frame only. Each page checks for an admin itself: a layout is not rendered again on every visit. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="bg-surface min-h-screen flex-1 print:bg-white">
      <Suspense fallback={<AdminNavView pathname={null} counts={{ pending: 0, unread: 0, reviews: 0 }} />}>
        <Nav />
      </Suspense>
      <main className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:ml-60 lg:px-8 lg:pb-10 print:m-0 print:max-w-none print:p-0">{children}</main>
    </div>
  );
}
