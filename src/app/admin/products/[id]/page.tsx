import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Copy, ExternalLink, History } from "lucide-react";
import { AdminPage } from "@/components/admin/AdminPage";
import { OfferPill, offerText } from "@/components/admin/OfferPill";
import { ProductForm } from "@/components/admin/ProductForm";
import { buttonClasses } from "@/components/ui/Button";
import { ProductFormBones } from "@/components/admin/PageBones";
import { getProductForm, listCategories } from "@/lib/admin/catalog";
import { listOptionSets } from "@/lib/admin/options";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "পণ্য" };

async function Edit({ params }: { params: PageProps<"/admin/products/[id]">["params"] }) {
  const id = decodeURIComponent((await params).id);
  const [found, categories, sets] = await Promise.all([getProductForm(id), listCategories(), listOptionSets()]);
  if (!found) notFound();
  const { form, offer } = found;
  return (
    <AdminPage
      title={form.name}
      back={{ href: "/admin/products", label: "সব পণ্য" }}
      actions={
        <>
          <Link href={`/admin/products/new?copy=${encodeURIComponent(id)}`} className={buttonClasses({ variant: "ghost", size: "sm" })}><Copy className="h-4 w-4" /> কপি করুন</Link>
          <Link href={`/admin/inventory/history?product=${encodeURIComponent(id)}`} className={buttonClasses({ variant: "ghost", size: "sm" })}><History className="h-4 w-4" /> স্টকের হিসাব</Link>
          {form.isVisible && <Link href={`/product/${form.slug}`} className={buttonClasses({ variant: "outline", size: "sm" })}><ExternalLink className="h-4 w-4" /> দোকানে দেখুন</Link>}
        </>
      }
    >
      <ProductForm
        key={id}
        initial={form}
        sets={sets}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        offer={
          <div className="space-y-3 text-sm">
            {offer ? <p className="text-muted"><OfferPill state={offer.state} /> <span className="text-ink font-semibold">{offerText(offer)}</span><br />{formatDate(offer.starts, true)} থেকে<br />{formatDate(offer.ends, true)} পর্যন্ত</p> : <p className="text-muted">এখন কোনো অফার নেই</p>}
            <Link href={`/admin/offers/new?product=${encodeURIComponent(id)}`} className={buttonClasses({ variant: "outline", size: "sm" })}>{offer ? "অফার বদলান" : "অফার দিন"}</Link>
          </div>
        }
      />
    </AdminPage>
  );
}

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return <Suspense fallback={<ProductFormBones />}><Edit params={params} /></Suspense>;
}
