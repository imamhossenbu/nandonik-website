import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage } from "@/components/admin/AdminPage";
import { OfferForm } from "@/components/admin/OfferForm";
import { OfferFormBones } from "@/components/admin/PageBones";
import { listAllProducts } from "@/lib/admin/catalog";
import { one } from "@/lib/admin/search";

export const metadata: Metadata = { title: "অফার দিন" };

async function New({ searchParams }: { searchParams: PageProps<"/admin/offers/new">["searchParams"] }) {
  const product = one((await searchParams).product);
  const products = await listAllProducts();
  const selected = products.some((p) => p.id === product) ? [product] : [];
  // eslint-disable-next-line react-hooks/purity -- rendered once per request, after the account was read
  return <OfferForm key={product} products={products} selected={selected} now={Date.now()} />;
}

export default function NewOfferPage({ searchParams }: PageProps<"/admin/offers/new">) {
  return <Suspense fallback={<OfferFormBones />}><AdminPage title="অফার দিন" back={{ href: "/admin/offers", label: "সব অফার" }}><New searchParams={searchParams} /></AdminPage></Suspense>;
}
