import type { Metadata } from "next";
import { Suspense } from "react";
import { Unsubscribe } from "@/components/info/Unsubscribe";
import { Bone, Line, Loading } from "@/components/ui/Bone";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "ইমেইল বন্ধ করুন — নান্দনিক", robots: { index: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/unsubscribe">["searchParams"] }) {
  const { t } = await searchParams;
  return <Unsubscribe token={typeof t === "string" ? t : ""} />;
}

export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return <Container className="max-w-lg py-16"><Suspense fallback={<Loading className="flex flex-col items-center rounded-2xl bg-white px-6 py-12 ring-1 ring-black/5"><Bone className="h-10 w-10 rounded-full" /><Line w="h-5 w-48" className="mt-4 text-xl" /><Line w="w-72 max-w-full" className="mt-2" /><Bone className="mt-6 h-11 w-36 rounded-xl" /></Loading>}><Form searchParams={searchParams} /></Suspense></Container>;
}
