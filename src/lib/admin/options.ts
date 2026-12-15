import "server-only";
import { adminDb } from "./db";

export interface OptionSet {
  id: string;
  kind: "size" | "color";
  name: string;
  items: { name: string; hex: string | null }[];
}

export async function listOptionSets(): Promise<OptionSet[]> {
  const db = await adminDb();
  const { data, error } = await db.from("option_sets").select("id, kind, name, items").order("created_at");
  if (error) throw new Error(`option sets: ${error.message}`);
  return data as OptionSet[];
}
