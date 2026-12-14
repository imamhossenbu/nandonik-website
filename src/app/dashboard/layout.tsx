import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardNav, DashboardNavView } from "@/components/dashboard/DashboardNav";
import { HelpCard, ProfileCard } from "@/components/dashboard/DashboardSidebar";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: { template: "%s — আমার ড্যাশবোর্ড | নান্দনিক", default: "আমার ড্যাশবোর্ড — নান্দনিক" } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-[linear-gradient(180deg,#fbf6ec_0%,#ffffff_420px)]">
      <Container className="py-6 sm:py-10">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[272px_1fr] lg:gap-8">
          <aside className="min-w-0 space-y-4 lg:sticky lg:top-28 lg:self-start">
            <ProfileCard />
            <div className="lg:rounded-2xl lg:bg-white lg:p-2 lg:ring-1 lg:ring-navy/8">
              <Suspense fallback={<DashboardNavView pathname={null} />}>
                <DashboardNav />
              </Suspense>
            </div>
            <HelpCard />
          </aside>
          <main className="min-w-0">{children}</main>
        </div>
      </Container>
    </div>
  );
}
