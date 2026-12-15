import type { Metadata } from "next";
import { Suspense } from "react";
import { Unsubscribe } from "@/components/info/Unsubscribe";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "ইমেইল বন্ধ করুন — নান্দনিক", robots: { index: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/unsubscribe">["searchParams"] }) {
  const { t } = await searchParams;
  return <Unsubscribe token={typeof t === "string" ? t : ""} />;
}

export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return <Container className="max-w-lg py-16"><Suspense fallback={<div className="h-56" />}><Form searchParams={searchParams} /></Suspense></Container>;
}
