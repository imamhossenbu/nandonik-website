import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage, PageSkeleton } from "@/components/admin/AdminPage";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { listCategories } from "@/lib/admin/catalog";

export const metadata: Metadata = { title: "ক্যাটাগরি" };

async function Categories() {
  return <CategoryManager categories={await listCategories()} />;
}

export default function AdminCategoriesPage() {
  return <Suspense fallback={<PageSkeleton />}><AdminPage title="ক্যাটাগরি"><Categories /></AdminPage></Suspense>;
}
