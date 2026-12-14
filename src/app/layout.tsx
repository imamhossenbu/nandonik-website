import type { Metadata } from "next";
import { Anek_Bangla, Inter } from "next/font/google";
import "react-loading-skeleton/dist/skeleton.css";
import { Suspense } from "react";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { FloatingChat, FloatingChatFallback } from "@/components/layout/FloatingChat";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileBottomNav, MobileBottomNavFallback } from "@/components/layout/MobileBottomNav";
import { Providers } from "@/components/layout/Providers";
import { TopStrip } from "@/components/layout/TopStrip";
import "./globals.css";

const anekBangla = Anek_Bangla({
  variable: "--font-anek-bangla",
  subsets: ["bengali"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "নান্দনিক — সব দরকারি পণ্য এক ঠিকানায়",
  description: "আতর, ছাতা, রিচার্জেবল মিনি ফ্যান — প্রিমিয়াম কোয়ালিটি ও সাশ্রয়ী মূল্যে। দেশজুড়ে ক্যাশ অন ডেলিভারি।",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${anekBangla.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white">
        <Providers>
          <TopStrip />
          <Header />
          <main className="flex flex-1 flex-col pb-20 lg:pb-0">{children}</main>
          <Footer />
          <Suspense fallback={<MobileBottomNavFallback />}>
            <MobileBottomNav />
          </Suspense>
          <Suspense fallback={<FloatingChatFallback />}>
            <FloatingChat />
          </Suspense>
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
