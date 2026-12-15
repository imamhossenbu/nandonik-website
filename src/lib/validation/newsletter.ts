import { z } from "zod";
import { emailField } from "./account";

export const MAX_MAIL_PRODUCTS = 6;

export const letterSchema = z.object({
  subject: z.string().trim().min(3, "বিষয় লিখুন").max(120, "120 অক্ষরের মধ্যে রাখুন").regex(/^[^\r\n]*$/, "বিষয় এক লাইনে লিখুন"),
  body: z.string().trim().min(10, "ইমেইলে কী জানাতে চান লিখুন").max(5000, "5000 অক্ষরের মধ্যে রাখুন"),
  products: z.array(z.string().min(1).max(100)).max(MAX_MAIL_PRODUCTS, `সর্বোচ্চ ${MAX_MAIL_PRODUCTS}টি পণ্য`),
});
export type Letter = z.infer<typeof letterSchema>;

export const testSchema = letterSchema.extend({ to: emailField });
