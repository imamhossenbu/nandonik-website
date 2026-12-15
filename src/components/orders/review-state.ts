import type { MyReview } from "@/lib/actions/reviews";

export const REVIEW_STATE: Record<MyReview["status"], { text: string; cls: string }> = {
  pending: { text: "অনুমোদনের অপেক্ষায়", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  approved: { text: "সাইটে দেখাচ্ছে", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  hidden: { text: "সাইটে নেই", cls: "bg-gray-50 text-gray-600 ring-gray-200" },
};
