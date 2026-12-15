import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage } from "@/components/admin/AdminPage";
import { NewProductForm } from "@/components/admin/NewProductForm";
import { ProductFormBones } from "@/components/admin/PageBones";
import { getProductForm, listCategories } from "@/lib/admin/catalog";
import { listOptionSets } from "@/lib/admin/options";
import { one } from "@/lib/admin/search";
import { copyOf } from "@/lib/utils/variants";

export const metadata: Metadata = { title: "নতুন পণ্য" };

async function New({ searchParams }: { searchParams: PageProps<"/admin/products/new">["searchParams"] }) {
  const copy = one((await searchParams).copy);
  const [categories, sets, found] = await Promise.all([listCategories(), listOptionSets(), copy ? getProductForm(copy) : null]);
  return (
    <>
      {found && <p className="bg-gold/10 text-ink rounded-2xl px-4 py-3 text-sm">“{found.form.name}” থেকে কপি করা হয়েছে। নতুন নাম, ছবি আর স্টক দিয়ে সেভ করুন। আগের পণ্যটি বদলাবে না।</p>}
      <NewProductForm key={copy} from={found && copyOf(found.form)} sets={sets} categories={categories.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}

export default function NewProductPage({ searchParams }: PageProps<"/admin/products/new">) {
  return (
    <Suspense fallback={<ProductFormBones isNew />}>
      <AdminPage title="নতুন পণ্য" back={{ href: "/admin/products", label: "সব পণ্য" }}><New searchParams={searchParams} /></AdminPage>
    </Suspense>
  );
}
