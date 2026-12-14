import { z } from "zod";
import { DISTRICTS } from "@/data/districts";
import { isValidBdPhone, normalizePhone } from "@/lib/utils/phone";
import { isUpazilaOf } from "./checkout";

const name = z.string().trim().min(3, "নাম লিখুন");
const phone = z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন").transform(normalizePhone);

export const profileSchema = z.object({ name, phone });

export type ProfileInput = z.input<typeof profileSchema>;
export type ProfileValues = z.output<typeof profileSchema>;

export const addressSchema = z
  .object({
    label: z.string(),
    name,
    phone,
    district: z.string().refine((d) => DISTRICTS.includes(d), "জেলা বাছাই করুন"),
    upazila: z.string(),
    address: z.string().trim().min(10, "পূর্ণ ঠিকানা লিখুন"),
    makeDefault: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (DISTRICTS.includes(v.district) && !isUpazilaOf(v.district, v.upazila)) {
      ctx.addIssue({ code: "custom", path: ["upazila"], message: "উপজেলা / থানা বাছাই করুন" });
    }
  });

export type AddressFormInput = z.input<typeof addressSchema>;
export type AddressFormValues = z.output<typeof addressSchema>;
