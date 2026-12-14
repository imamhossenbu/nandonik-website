import { z } from "zod";
import { DISTRICTS } from "@/data/districts";
import { isValidBdPhone, normalizePhone } from "@/lib/utils/phone";
import { isUpazilaOf } from "./checkout";

export const profileSchema = z
  .object({
    name: z.string().trim().min(3, "নাম লিখুন"),
    phone: z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন").transform(normalizePhone),
    district: z.string().refine((d) => DISTRICTS.includes(d), "জেলা বাছাই করুন"),
    upazila: z.string(),
    address: z.string().trim().min(10, "পূর্ণ ঠিকানা লিখুন"),
  })
  .superRefine((v, ctx) => {
    if (DISTRICTS.includes(v.district) && !isUpazilaOf(v.district, v.upazila)) {
      ctx.addIssue({ code: "custom", path: ["upazila"], message: "উপজেলা / থানা বাছাই করুন" });
    }
  });

export type ProfileInput = z.input<typeof profileSchema>;
export type ProfileValues = z.output<typeof profileSchema>;
