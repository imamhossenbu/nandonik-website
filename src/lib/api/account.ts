import "server-only";
import { getAdmin, getSessionUser } from "@/lib/auth/session";
import { serverClient } from "@/lib/supabase/server";
import type { SavedAddress } from "@/store/addresses";
import type { Profile } from "@/store/profile";

export interface AddressBook {
  addresses: SavedAddress[];
  defaultId: string | null;
}

export interface Account extends AddressBook {
  id: string;
  email: string;
  isAdmin: boolean;
  profile: Profile;
  avatar: string | null;
}

export async function loadAddressBook(userId: string): Promise<AddressBook> {
  const { data, error } = await (await serverClient()).from("addresses").select("id, label, name, phone, district, upazila, address, is_default").eq("user_id", userId).order("created_at");
  if (error) throw new Error(`addresses: ${error.message}`);
  return {
    addresses: data.map(({ id, label, name, phone, district, upazila, address }) => ({ id, label, name, phone, district, upazila, address })),
    defaultId: data.find((a) => a.is_default)?.id ?? data[0]?.id ?? null,
  };
}

/** The signed-in customer's own details, or null for a guest. */
export async function getAccount(): Promise<Account | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const db = await serverClient();
  const [profile, book, admin] = await Promise.all([
    db.from("profiles").select("name, phone, gender, birth_date, avatar_url").eq("id", user.id).maybeSingle(),
    loadAddressBook(user.id),
    getAdmin(),
  ]);
  // A deleted account can still hold a valid token for a while; treat it as signed out.
  if (!profile.data) return null;
  const p = profile.data;
  return {
    ...user,
    ...book,
    isAdmin: admin !== null,
    profile: { name: p.name, phone: p.phone, email: user.email, gender: p.gender, birthDate: p.birth_date ?? "" },
    avatar: p.avatar_url,
  };
}
