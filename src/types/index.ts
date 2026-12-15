export type VariantType = "size" | "color" | "both" | null;

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  /** The full name, "কালো / M" when the product has both colours and sizes. */
  label: string;
  /** The two parts of the name; only when the product has both. See `colorOf` and `sizeOf`. */
  color?: string;
  size?: string;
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
  /** Set only while a timed offer is running; the prices above already include it. */
  offer?: { endsAt: string; countdown: boolean };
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

/** A line of a placed order. `id` is the line's own id in the database. */
export interface OrderItem extends CartItem {
  id?: string;
}

export interface OrderInput {
  customerName: string;
  phone: string;
  district: string;
  /** Optional only so orders saved before upazilas existed still load. */
  upazila?: string;
  address: string;
  note?: string;
  items: OrderItem[];
}

/** pending = received; the admin panel moves orders through the rest. */
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface Order extends OrderInput {
  id: string;
  orderNumber: string;
  deliveryZone: DeliveryZone;
  deliveryCharge: number;
  subtotal: number;
  total: number;
  cancelReason?: string | null;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  createdAt: string;
}

/** Shop details the owner edits in the admin. Empty text means "not set", and that item is hidden. */
export interface StoreSettings {
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
  facebookPage: string;
  deliveryCharge: Record<DeliveryZone, number>;
}
