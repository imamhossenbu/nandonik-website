"use server";

import { done, fail, invalid, type ActionResult } from "@/lib/action-result";
import { allow, clientIp } from "@/lib/rate-limit";
import { adminClient } from "@/lib/supabase/admin";
import { contactSchema, type ContactInput } from "@/lib/validation/contact";

export async function sendContactMessage(input: ContactInput): Promise<ActionResult> {
  const v = contactSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  if (!(await allow(`contact:${await clientIp()}`, 5, 3600))) return fail("অনেকগুলো বার্তা পাঠানো হয়েছে। একটু পরে চেষ্টা করুন বা ফোন করুন");
  const { name, phone, topic, message } = v.data;
  const { error } = await adminClient().from("contact_messages").insert({ name, phone, message: `[${topic}] ${message}` });
  if (error) {
    console.error("contact message not saved:", error.message);
    return fail("বার্তা পাঠানো যায়নি, আবার চেষ্টা করুন");
  }
  return done(null);
}
