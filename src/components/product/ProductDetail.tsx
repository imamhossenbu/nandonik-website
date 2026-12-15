"use client";

import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Banknote, RotateCcw, Truck } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { Stars } from "@/components/ui/Stars";
import { summaryId } from "@/lib/reviews";
import { useShop } from "@/lib/shop-data";
import { socialLinks } from "@/lib/social";
import { formatPrice } from "@/lib/utils/format";
import type { Category, Product } from "@/types";
import { AddToCartActions } from "./AddToCartActions";
import { parseDescription, ProductAccordion } from "./ProductAccordion";
import { ProductGallery } from "./ProductGallery";
import { WishlistButton } from "./WishlistButton";

const TRUST = [
  { icon: BadgeCheck, text: "100% আসল পণ্য" },
  { icon: RotateCcw, text: "7 দিনে সহজ রিটার্ন" },
  { icon: Banknote, text: "হাতে পেয়ে টাকা" },
];

export function ProductDetail({ product, category, rating }: { product: Product; category: Category | null; rating?: { average: number; count: number } }) {
  const { settings } = useShop();
  const variantImages = product.variants.flatMap((v) => (v.image ? [v.image] : []));
  const images = Array.from(new Set([...product.images, ...variantImages]));
  // Same default as AddToCartActions: the first variant in stock.
  const initialVariant = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [active, setActive] = useState(initialVariant?.image ?? images[0]);
  const tagline = parseDescription(product.description).paragraphs[0];
  const wa = socialLinks(settings, settings.phone).whatsapp(`আসসালামু আলাইকুম, "${product.name}" (কোড: ${product.slug}) সম্পর্কে জানতে চাই।`);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
      <div className="-mx-4 sm:mx-0 lg:sticky lg:top-24 lg:self-start">
        <ProductGallery images={images} active={active} onChange={setActive} alt={product.name} />
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-3">
          {category && (
            <Link href={`/category/${category.slug}`} className="text-cta text-sm font-medium hover:underline">
              {category.name}
            </Link>
          )}
          {product.isNew && <span className="rounded-full bg-[#bf4800]/10 px-2.5 py-0.5 text-xs font-semibold text-[#bf4800]">নতুন</span>}
        </div>
        <div className="mt-2 flex items-start justify-between gap-4">
          <h1 className="text-ink text-[28px] leading-tight font-semibold tracking-tight sm:text-[40px]">{product.name}</h1>
          <WishlistButton productId={product.id} className="mt-1 h-11 w-11 shrink-0 bg-surface" />
        </div>
        {rating && (
          <a href={`#${summaryId}`} className="group mt-2 inline-flex items-center gap-2 text-sm"><Stars rating={rating.average} className="h-4.5" /><span className="text-ink font-semibold">{rating.average.toFixed(1)}</span><span className="text-muted group-hover:underline">{rating.count}টি রিভিউ</span></a>
        )}
        {tagline && (
          <p data-testid="product-tagline" className="text-muted mt-3 text-[17px] leading-relaxed">
            {tagline}
          </p>
        )}

        <div className="mt-6">
          <AddToCartActions
            product={product}
            onVariantChange={(id) => {
              // A variant without its own photo shows the main product photo, never the previous variant's.
              setActive(product.variants.find((v) => v.id === id)?.image ?? images[0]);
            }}
          />
        </div>

        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-[#25D366]/40 bg-[#25D366]/5 px-4 py-3 text-[15px] font-medium text-[#128C7E] transition hover:bg-[#25D366]/10"
          >
            <WhatsAppIcon className="h-5 w-5" /> প্রশ্ন আছে? WhatsApp-এ জিজ্ঞেস করুন
          </a>
        )}

        <div data-testid="delivery-info" className="bg-surface mt-6 rounded-xl p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Truck className="text-ink mt-0.5 h-5 w-5 shrink-0" />
            <p className="text-sm">
              <span className="text-ink font-semibold">হোম ডেলিভারি · </span>
              <span className="text-muted">
                ঢাকার ভেতরে {formatPrice(settings.deliveryCharge.inside_dhaka)} (1–2 দিন) · ঢাকার বাইরে {formatPrice(settings.deliveryCharge.outside_dhaka)} (2–4 দিন)
              </span>
            </p>
          </div>
          <ul className="border-hairline/70 mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t pt-4">
            {TRUST.map(({ icon: Icon, text }) => (
              <li key={text} className="text-ink flex items-center gap-1.5 text-sm font-medium">
                <Icon className="h-4 w-4 text-emerald-600" /> {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8">
          <ProductAccordion description={product.description} />
        </div>
      </div>
    </div>
  );
}
