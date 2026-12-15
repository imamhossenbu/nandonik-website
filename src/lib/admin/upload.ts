import { browserClient } from "@/lib/supabase/browser";
import { shrinkPhoto } from "@/lib/utils/image";
import { uuid } from "@/lib/utils/uuid";

/** Shrinks a photo on this device and stores it. The database lets only an admin write there. */
export async function uploadPhoto(file: File, max?: number): Promise<{ url: string; photo: Blob }> {
  const photo = await shrinkPhoto(file, { max });
  const bucket = browserClient().storage.from("products");
  const name = `${uuid()}.${photo.type === "image/webp" ? "webp" : "jpg"}`;
  const { error } = await bucket.upload(name, photo, { contentType: photo.type, cacheControl: "31536000" });
  if (error) {
    console.error("upload:", error.message);
    throw new Error("ছবি আপলোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন; তাতেও না হলে আবার লগইন করুন");
  }
  return { url: bucket.getPublicUrl(name).data.publicUrl, photo };
}
