import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { CategoriesBones } from "@/components/admin/PageBones";
import { listCategories } from "@/lib/admin/catalog";

export const metadata: Metadata = { title: "ক্যাটাগরি" };

async function Categories() {
  return <CategoryManager categories={await listCategories()} />;
}

export default function AdminCategoriesPage() {
  return <Suspense fallback={<CategoriesBones />}><Categories /></Suspense>;
}
