import { z } from "zod";
import { DISTRICTS } from "@/data/districts";
import { UPAZILAS } from "@/data/upazilas";
import { isValidBdPhone, normalizePhone } from "@/lib/utils/phone";

const nfc = (s: string) => s.normalize("NFC");

/** True when `upazila` is listed under `district` (Unicode-normalised, so য় typed either way matches). */
export function isUpazilaOf(district: string, upazila: string): boolean {
  return !!upazila && (UPAZILAS[district] ?? []).some(([bn]) => nfc(bn) === nfc(upazila));
}

export const checkoutSchema = z
  .object({
    customerName: z.string().trim().min(3, "নাম লিখুন"),
    phone: z
      .string()
      .refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন")
      .transform(normalizePhone),
    district: z.string().refine((d) => DISTRICTS.includes(d), "জেলা বাছাই করুন"),
    upazila: z.string(),
    address: z.string().trim().min(10, "পূর্ণ ঠিকানা লিখুন"),
    note: z.string().trim().max(300, "নোট 300 অক্ষরের মধ্যে রাখুন").optional(),
  })
  .superRefine((v, ctx) => {
    if (DISTRICTS.includes(v.district) && !isUpazilaOf(v.district, v.upazila)) {
      ctx.addIssue({ code: "custom", path: ["upazila"], message: "উপজেলা / থানা বাছাই করুন" });
    }
  });

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutValues = z.output<typeof checkoutSchema>;
