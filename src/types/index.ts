export type VariantType = "size" | "color" | null;

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  label: string;
  colorHex?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  image?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  images: string[];
  basePrice: number;
  compareAtPrice?: number;
  variantType: VariantType;
  variants: ProductVariant[];
  /** Used only when `variants` is empty. */
  stock: number;
  isFeatured: boolean;
  isNew: boolean;
  createdAt: string;
}

export type DeliveryZone = "inside_dhaka" | "outside_dhaka";

export interface CartItem {
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  variantLabel?: string;
  image: string;
  price: number;
  stock: number;
  qty: number;
}

export interface OrderInput {
  customerName: string;
  phone: string;
  district: string;
  /** Optional only so orders saved before upazilas existed still load. */
  upazila?: string;
  address: string;
  note?: string;
  items: CartItem[];
}

/** pending = received; the admin panel (phase 3) moves orders through the rest. */
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface Order extends OrderInput {
  id: string;
  orderNumber: string;
  deliveryZone: DeliveryZone;
  deliveryCharge: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  createdAt: string;
}
