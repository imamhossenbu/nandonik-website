import { formatPrice } from "@/lib/utils/format";

interface Parcel {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  upazila?: string | null;
  district: string;
  total: number;
  note?: string | null;
  items: { name: string; variantLabel?: string | null; qty: number }[];
}

/** The order as text, ready to paste into a courier's form or chat. */
export const courierText = (o: Parcel) =>
  [
    `অর্ডার: ${o.orderNumber}`,
    `নাম: ${o.customerName}`,
    `মোবাইল: ${o.phone}`,
    `ঠিকানা: ${[o.address, o.upazila, o.district].filter(Boolean).join(", ")}`,
    `পণ্য: ${o.items.map((i) => `${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} × ${i.qty}`).join(", ")}`,
    `নেবেন (COD): ${formatPrice(o.total)}`,
    o.note && `নোট: ${o.note}`,
  ].filter(Boolean).join("\n");
