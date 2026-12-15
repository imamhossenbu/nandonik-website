import { z } from "zod";

export const reviewSchema = z.object({
  orderId: z.uuid(),
  productId: z.string().min(1).max(100),
  rating: z.number().int().min(1, "কয়টি তারা দেবেন তা বেছে নিন").max(5),
  body: z.string().trim().min(3, "কেমন লেগেছে, দু-এক কথায় লিখুন").max(1000, "1000 অক্ষরের মধ্যে রাখুন"),
});
export type ReviewInput = z.input<typeof reviewSchema>;
