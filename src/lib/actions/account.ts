"use server";

import { done, fail, invalid, LOGIN_REQUIRED, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { getAccount, loadAddressBook, type Account, type AddressBook } from "@/lib/api/account";
import { getSessionUser } from "@/lib/auth/session";
import { allow } from "@/lib/rate-limit";
import { adminClient } from "@/lib/supabase/admin";
import { serverClient } from "@/lib/supabase/server";
import { normalizePair, type OrderPair } from "@/lib/validation/order";
import { addressSchema, profileSchema, type AddressFormInput, type ProfileInput } from "@/lib/validation/profile";

const MAX_ADDRESSES = 20;
const MAX_AVATAR_BYTES = 500 * 1024;

const failed = (what: string, error: { message: string }) => {
  console.error(`${what}:`, error.message);
  return fail(SERVER_ERROR);
};

export async function saveProfile(input: ProfileInput): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return fail(LOGIN_REQUIRED);
  const v = profileSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const { name, phone, gender, birthDate } = v.data;
  const { error } = await (await serverClient()).from("profiles").update({ name, phone, gender, birth_date: birthDate || null }).eq("id", user.id);
  return error ? failed("profile not saved", error) : done(null);
}

/** Adds an address, or changes the one with `id`. Returns the whole address book. */
export async function saveAddress(input: AddressFormInput, id?: string): Promise<ActionResult<AddressBook>> {
  const user = await getSessionUser();
  if (!user) return fail(LOGIN_REQUIRED);
  const v = addressSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const { makeDefault, ...address } = v.data;
  const db = await serverClient();
  const book = await loadAddressBook(user.id);
  if (!id && book.addresses.length >= MAX_ADDRESSES) return fail(`সর্বোচ্চ ${MAX_ADDRESSES}টি ঠিকানা রাখা যায়`);

  const row = { ...address, label: address.label || "বাসা" };
  const saved = id
    ? await db.from("addresses").update(row).eq("id", id).eq("user_id", user.id).select("id").maybeSingle()
    : await db.from("addresses").insert({ ...row, user_id: user.id }).select("id").single();
  if (saved.error) return failed("address not saved", saved.error);
  if (!saved.data) return fail("ঠিকানাটি পাওয়া যায়নি");
  if (makeDefault || book.addresses.length === 0) return setDefaultAddress(saved.data.id);
  return done(await loadAddressBook(user.id));
}

export async function setDefaultAddress(id: string): Promise<ActionResult<AddressBook>> {
  const user = await getSessionUser();
  if (!user) return fail(LOGIN_REQUIRED);
  const db = await serverClient();
  const cleared = await db.from("addresses").update({ is_default: false }).eq("user_id", user.id).neq("id", id);
  if (cleared.error) return failed("default address", cleared.error);
  const { error } = await db.from("addresses").update({ is_default: true }).eq("id", id).eq("user_id", user.id);
  return error ? failed("default address", error) : done(await loadAddressBook(user.id));
}

export async function deleteAddress(id: string): Promise<ActionResult<AddressBook>> {
  const user = await getSessionUser();
  if (!user) return fail(LOGIN_REQUIRED);
  const { error } = await (await serverClient()).from("addresses").delete().eq("id", id).eq("user_id", user.id);
  return error ? failed("address not deleted", error) : done(await loadAddressBook(user.id));
}

/** Stores the small square picture made by the browser, or removes it when there is no file. */
export async function saveAvatar(form: FormData): Promise<ActionResult<{ url: string | null }>> {
  const user = await getSessionUser();
  if (!user) return fail(LOGIN_REQUIRED);
  if (!(await allow(`avatar:${user.id}`, 20, 3600))) return fail("অনেকবার বদলানো হয়েছে, একটু পরে চেষ্টা করুন");
  const file = form.get("file");
  const db = await serverClient();
  let url: string | null = null;
  if (file instanceof File) {
    if (!["image/webp", "image/jpeg", "image/png"].includes(file.type) || file.size > MAX_AVATAR_BYTES) return fail("ছবিটি নেওয়া যায়নি, অন্য একটি দিন");
    const path = `${user.id}/${crypto.randomUUID()}`;
    const up = await db.storage.from("avatars").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (up.error) return failed("avatar not stored", up.error);
    url = db.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  }
  const { error } = await db.from("profiles").update({ avatar_url: url }).eq("id", user.id);
  if (error) return failed("avatar not saved", error);
  const { data: files } = await db.storage.from("avatars").list(user.id);
  const old = (files ?? []).map((f) => `${user.id}/${f.name}`).filter((path) => !url?.endsWith(path));
  if (old.length > 0) await db.storage.from("avatars").remove(old);
  return done({ url });
}

/**
 * First login on a device: attach the guest orders placed here, and copy the addresses and
 * name saved here if the account has none of its own.
 */
export async function importDevice(input: { orders: OrderPair[]; addresses: AddressFormInput[]; profile: { name: string; phone: string } | null }): Promise<Account | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const pairs = (Array.isArray(input.orders) ? input.orders : []).slice(0, 20).map(normalizePair);
  if (pairs.length > 0 && (await allow(`claim-device:${user.id}`, 5, 3600))) {
    const { error } = await adminClient().rpc("claim_orders", { p_user: user.id, p_pairs: pairs });
    if (error) console.error("claim_orders failed:", error.message);
  }
  const account = await getAccount();
  if (!account) return null;
  // Two imports can overlap when the page is reloaded; only the first may copy addresses.
  if (account.addresses.length === 0 && (await allow(`import-addresses:${user.id}`, 1, 60))) {
    for (const a of (Array.isArray(input.addresses) ? input.addresses : []).slice(0, MAX_ADDRESSES)) await saveAddress(a);
  }
  if (!account.profile.name && input.profile) await saveProfile({ ...input.profile, email: "", gender: "", birthDate: "" });
  return getAccount();
}
