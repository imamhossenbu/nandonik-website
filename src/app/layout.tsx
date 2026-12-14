import type { Metadata } from "next";
import { Hind_Siliguri, Poppins } from "next/font/google";
import "react-loading-skeleton/dist/skeleton.css";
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
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
