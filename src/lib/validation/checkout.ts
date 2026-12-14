import { z } from "zod";
import { DISTRICTS } from "@/data/districts";
import { isValidBdPhone, normalizePhone } from "@/lib/utils/phone";

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(3, "নাম লিখুন"),
  phone: z
    .string()
    .refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন")
    .transform(normalizePhone),
  district: z.string().refine((d) => DISTRICTS.includes(d), "জেলা বাছাই করুন"),
  address: z.string().trim().min(10, "পূর্ণ ঠিকানা লিখুন"),
  note: z.string().trim().max(300, "নোট ৩০০ অক্ষরের মধ্যে রাখুন").optional(),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutValues = z.output<typeof checkoutSchema>;
