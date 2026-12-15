import { z } from "zod";

/** Pictures of the site itself or from the shop's own storage; next/image refuses anything else. */
export const imageField = z.string().refine((s) => /^\/(?![/\\])/.test(s) || s.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://none.invalid"}/storage/v1/object/public/`), "ছবিটি আপলোড করে দিন");
