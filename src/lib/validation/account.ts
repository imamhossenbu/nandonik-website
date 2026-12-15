import { z } from "zod";
import { toEnglishDigits } from "@/lib/utils/digits";
import { isValidBdPhone, normalizePhone } from "@/lib/utils/phone";

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(200)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "সঠিক ইমেইল দিন");
export const newPasswordField = z.string().min(8, "কমপক্ষে 8 অক্ষর দিন").max(72, "পাসওয়ার্ড 72 অক্ষরের মধ্যে রাখুন");
export const codeField = z
  .string()
  .transform((s) => toEnglishDigits(s).replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^\d{6,8}$/, "ইমেইলে পাওয়া কোডটি লিখুন"));

export const loginSchema = z.object({ email: emailField, password: z.string().min(1, "পাসওয়ার্ড দিন"), remember: z.boolean().default(true) });

export const registerSchema = z.object({
  name: z.string().trim().min(3, "নাম লিখুন").max(100),
  phone: z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন").transform(normalizePhone),
  email: emailField,
  password: newPasswordField,
});

export const codeSchema = z.object({ email: emailField, code: codeField, password: newPasswordField });

export type LoginInput = z.input<typeof loginSchema>;
export type RegisterInput = z.input<typeof registerSchema>;
export type CodeInput = z.input<typeof codeSchema>;
