import type { Metadata } from "next";
import { Hind_Siliguri, Poppins } from "next/font/google";
import "react-loading-skeleton/dist/skeleton.css";
import { Suspense } from "react";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileBottomNav, MobileBottomNavFallback } from "@/components/layout/MobileBottomNav";
import { Providers } from "@/components/layout/Providers";
import { TopStrip } from "@/components/layout/TopStrip";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Nandonik — সব দরকারি পণ্য এক ঠিকানায়",
  description: "আতর, ছাতা, রিচার্জেবল মিনি ফ্যান — প্রিমিয়াম কোয়ালিটি ও সাশ্রয়ী মূল্যে। দেশজুড়ে ক্যাশ অন ডেলিভারি।",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white">
        <Providers>
          <TopStrip />
          <Header />
          <main className="flex flex-1 flex-col pb-20 md:pb-0">{children}</main>
          <Footer />
          <Suspense fallback={<MobileBottomNavFallback />}>
            <MobileBottomNav />
          </Suspense>
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
