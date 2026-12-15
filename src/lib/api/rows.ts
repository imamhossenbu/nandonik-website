import { offerRuns, salePrice, type OfferColumns } from "@/lib/utils/offer";
import type { Category, Order, OrderStatus, Product, StoreSettings, VariantType } from "@/types";

/** Database rows → the shapes the site uses. */

export const NO_IMAGE = "/brand/no-image.svg";

export interface VariantRow {
  id: string;
  product_id: string;
  label: string;
  color: string | null;
  size: string | null;
  color_hex: string | null;
  price: number;
  compare_at_price: number | null;
  stock: number;
  image: string | null;
  position: number;
}

export interface ProductRow extends OfferColumns {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  description: string;
  images: string[];
  base_price: number;
  compare_at_price: number | null;
  variant_type: string | null;
  stock: number;
  is_featured: boolean;
  is_new: boolean;
  is_visible: boolean;
  created_at: string;
  low_at: number;
  updated_at: string;
  offer_countdown: boolean;
  product_variants: VariantRow[];
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  image: string;
  position: number;
  is_visible: boolean;
}

export interface SettingsRow {
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
  facebook_page: string;
  delivery_inside: number;
  delivery_outside: number;
}

/** `at` decides whether a timed offer is running. During an offer the regular price becomes the old price. */
export function toProduct(r: ProductRow, at: number): Product {
  const running = offerRuns(r, at);
  const prices = (price: number, old: number | null) => {
    const now = salePrice(price, r, at);
    return { price: now, compareAtPrice: old ?? (now < price ? price : undefined) };
  };
  const base = prices(r.base_price, r.compare_at_price);
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    categoryId: r.category_id,
    description: r.description,
    images: r.images.length > 0 ? r.images : [NO_IMAGE],
    basePrice: base.price,
    compareAtPrice: base.compareAtPrice,
    ...(running && { offer: { endsAt: r.offer_ends!, countdown: r.offer_countdown } }),
    variantType: r.variant_type as VariantType,
    variants: [...r.product_variants]
      .sort((a, b) => a.position - b.position)
      .map((v) => ({
        id: v.id,
        productId: v.product_id,
        label: v.label,
        ...(r.variant_type === "both" && { color: v.color ?? undefined, size: v.size ?? undefined }),
        colorHex: v.color_hex ?? undefined,
        ...prices(v.price, v.compare_at_price),
        stock: v.stock,
        image: v.image ?? undefined,
      })),
    stock: r.stock,
    isFeatured: r.is_featured,
    isNew: r.is_new,
    createdAt: r.created_at,
  };
}

export const toCategory = (r: CategoryRow): Category => ({ id: r.id, name: r.name, slug: r.slug, image: r.image || NO_IMAGE });

export const toSettings = (r: SettingsRow): StoreSettings => ({
  phone: r.phone,
  email: r.email,
  address: r.address,
  whatsapp: r.whatsapp,
  facebookPage: r.facebook_page,
  deliveryCharge: { inside_dhaka: r.delivery_inside, outside_dhaka: r.delivery_outside },
});

export const ORDER_COLUMNS =
  "id, order_number, customer_name, phone, district, upazila, address, note, delivery_zone, delivery_charge, subtotal, total, status, cancel_reason, created_at, order_items (id, product_id, variant_id, slug, name, variant_label, image, price, qty), order_status_history (id, status, at)";

export interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  district: string;
  upazila: string;
  address: string;
  note: string;
  delivery_zone: string;
  delivery_charge: number;
  subtotal: number;
  total: number;
  status: string;
  cancel_reason: string | null;
  created_at: string;
  order_items: { id: string; product_id: string; variant_id: string | null; slug: string; name: string; variant_label: string | null; image: string; price: number; qty: number }[];
  order_status_history: { id: number; status: string; at: string }[];
}

export function toOrder(r: OrderRow): Order {
  return {
    id: r.id,
    orderNumber: r.order_number,
    customerName: r.customer_name,
    phone: r.phone,
    district: r.district,
    upazila: r.upazila,
    address: r.address,
    note: r.note,
    deliveryZone: r.delivery_zone as Order["deliveryZone"],
    deliveryCharge: r.delivery_charge,
    subtotal: r.subtotal,
    total: r.total,
    status: r.status as OrderStatus,
    cancelReason: r.cancel_reason,
    createdAt: r.created_at,
    items: r.order_items.map((i) => ({
      id: i.id,
      productId: i.product_id,
      variantId: i.variant_id,
      slug: i.slug,
      name: i.name,
      variantLabel: i.variant_label ?? undefined,
      image: i.image || NO_IMAGE,
      price: i.price,
      stock: i.qty,
      qty: i.qty,
    })),
    statusHistory: [...r.order_status_history].sort((a, b) => a.id - b.id).map((h) => ({ status: h.status as OrderStatus, at: h.at })),
  };
}
