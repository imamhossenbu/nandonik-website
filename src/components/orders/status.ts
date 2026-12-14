import { ClipboardCheck, PackageCheck, PhoneCall, Truck } from "lucide-react";
import type { OrderStatus } from "@/types";

export const ORDER_STEPS = [
  { status: "pending", label: "অর্ডার গৃহীত", desc: "আমরা আপনার অর্ডার পেয়েছি", icon: ClipboardCheck },
  { status: "confirmed", label: "কনফার্ম হয়েছে", desc: "ফোনে অর্ডার নিশ্চিত করা হয়েছে", icon: PhoneCall },
  { status: "shipped", label: "পথে আছে", desc: "কুরিয়ারে পাঠানো হয়েছে", icon: Truck },
  { status: "delivered", label: "ডেলিভারি সম্পন্ন", desc: "পণ্য আপনার হাতে পৌঁছেছে", icon: PackageCheck },
] as const satisfies readonly { status: OrderStatus; label: string; desc: string; icon: unknown }[];

/** Short badge text and colours for lists. */
export const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  pending: { label: "প্রক্রিয়াধীন", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  confirmed: { label: "কনফার্মড", cls: "bg-sky-50 text-sky-700 ring-sky-200" },
  shipped: { label: "ডেলিভারির পথে", cls: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  delivered: { label: "ডেলিভারড", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  cancelled: { label: "বাতিল", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
};

export const isActive = (s: OrderStatus) => s === "pending" || s === "confirmed" || s === "shipped";

export const stepIndex = (s: OrderStatus) => ORDER_STEPS.findIndex((x) => x.status === s);
