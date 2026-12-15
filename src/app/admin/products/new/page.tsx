import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage, PageSkeleton } from "@/components/admin/AdminPage";
import { NewProductForm } from "@/components/admin/NewProductForm";
import { listCategories } from "@/lib/admin/catalog";

export const metadata: Metadata = { title: "নতুন পণ্য" };

async function New() {
  const categories = await listCategories();
  return <NewProductForm categories={categories.map(({ id, name }) => ({ id, name }))} />;
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminPage title="নতুন পণ্য" back={{ href: "/admin/products", label: "সব পণ্য" }}><New /></AdminPage>
    </Suspense>
  );
}
