import { z } from "zod";
import { isValidBdPhone, normalizePhone } from "@/lib/utils/phone";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "নাম লিখুন").max(100, "নাম 100 অক্ষরের মধ্যে রাখুন"),
  phone: z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন").transform(normalizePhone),
  topic: z.string().max(60),
  message: z.string().trim().min(10, "বার্তা কমপক্ষে 10 অক্ষরের লিখুন").max(1000, "বার্তা 1000 অক্ষরের মধ্যে রাখুন"),
});

export type ContactInput = z.input<typeof contactSchema>;
