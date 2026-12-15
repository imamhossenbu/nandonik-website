import { z } from "zod";
import { DISTRICTS } from "@/data/districts";
import { isValidBdPhone, normalizePhone } from "@/lib/utils/phone";
import { isUpazilaOf } from "./checkout";

const name = z.string().trim().min(3, "নাম লিখুন");
const phone = z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন").transform(normalizePhone);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const profileSchema = z.object({
  name,
  phone,
  email: z.string().trim().refine((v) => v === "" || EMAIL.test(v), "সঠিক ইমেইল দিন"),
  gender: z.enum(["", "male", "female", "other"]),
  birthDate: z.string(),
});

export type ProfileInput = z.input<typeof profileSchema>;
export type ProfileValues = z.output<typeof profileSchema>;

/** The admin's own details. Nothing is delivered to an admin, so the number may be left out. */
export const adminProfileSchema = z.object({ name: name.max(100, "নাম 100 অক্ষরের মধ্যে রাখুন"), phone: z.literal("").or(phone) });
export type AdminProfileInput = z.input<typeof adminProfileSchema>;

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

export const passwordSchema = z
  .object({
    current: z.string().min(1, "বর্তমান পাসওয়ার্ড দিন"),
    next: z.string().min(8, "কমপক্ষে 8 অক্ষর দিন"),
    confirm: z.string(),
  })
  // `when` keeps this check running even when other fields have errors, so all messages show at once.
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "দুটো পাসওয়ার্ড মেলেনি", when: () => true });

export type PasswordValues = z.infer<typeof passwordSchema>;
