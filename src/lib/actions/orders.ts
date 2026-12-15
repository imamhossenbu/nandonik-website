"use server";

import { updateTag } from "next/cache";
import { after } from "next/server";
import { done, fail, invalid, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { ORDER_COLUMNS, toOrder, type OrderRow } from "@/lib/api/rows";
import { getSessionUser } from "@/lib/auth/session";
import { sendMail } from "@/lib/email/send";
import { newOrderMail } from "@/lib/email/templates";
import { allow, clientIp } from "@/lib/rate-limit";
import { adminClient } from "@/lib/supabase/admin";
import { serverClient } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/utils/phone";
import { checkoutSchema } from "@/lib/validation/checkout";
import { normalizeOrderNumber, normalizePair, orderLinesSchema, type ChangedLine, type OrderPair, type PlaceOrderInput } from "@/lib/validation/order";
import type { Order } from "@/types";

export type PlaceOrderResult = { ok: true; order: Order } | { ok: false; reason: "changed"; lines: ChangedLine[] } | { ok: false; reason: "error"; error: string };

const refuse = (error: string): PlaceOrderResult => ({ ok: false, reason: "error", error });

async function alertOwner(order: Order) {
  try {
    const { data } = await adminClient().from("private_settings").select("alert_email").single();
    const to = data?.alert_email || process.env.SMTP_USER;
    if (to) await sendMail(newOrderMail(to, order));
  } catch (e) {
    console.error(`alert for ${order.orderNumber} not sent:`, (e as Error).message);
  }
}

/** Prices, delivery charge and stock are all decided by the database function. */
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const details = checkoutSchema.safeParse(input);
  if (!details.success) return refuse(invalid(details.error).error);
  const lines = orderLinesSchema.safeParse(input);
  if (!lines.success) return refuse("কার্টের তথ্য ঠিক নেই, পেজটি রিফ্রেশ করে আবার চেষ্টা করুন");

  const user = await getSessionUser();
  const { data, error } = await adminClient().rpc("place_order", { p: { ...details.data, ...lines.data }, p_user: user?.id ?? null, p_ip: await clientIp() });
  if (error) {
    console.error("place_order failed:", error.message);
    return refuse("অর্ডার করা যায়নি, আবার চেষ্টা করুন");
  }
  // Stock or prices on the cached pages are out of date either way.
  if (data.ok || data.reason === "changed") updateTag("catalog");
  if (!data.ok) return data.reason === "changed" ? { ok: false, reason: "changed", lines: data.lines } : refuse("অল্প সময়ে অনেক অর্ডার হয়েছে। একটু পরে চেষ্টা করুন বা আমাদের ফোন করুন");
  if (!data.repeat) after(() => alertOwner(data.order));
  return { ok: true, order: data.order };
}

export async function trackOrder(orderNumber: string, phone: string): Promise<ActionResult<Order | null>> {
  const { data, error } = await adminClient().rpc("track_order", {
    p_number: normalizeOrderNumber(String(orderNumber)),
    p_phone: normalizePhone(String(phone)),
    p_ip: await clientIp(),
  });
  if (error) {
    console.error("track_order failed:", error.message);
    return fail(SERVER_ERROR);
  }
  return data.ok ? done(data.order) : fail("অনেকবার খোঁজা হয়েছে, 10 মিনিট পর আবার চেষ্টা করুন");
}

const MAX_PAIRS = 20;

/** Current state of guest orders placed on this device. Each pair must match, as in tracking. */
export async function loadDeviceOrders(raw: OrderPair[]): Promise<Order[]> {
  const pairs = (Array.isArray(raw) ? raw : []).slice(0, MAX_PAIRS).map(normalizePair);
  if (pairs.length === 0 || !(await allow(`device-orders:${await clientIp()}`, 20, 600))) return [];
  const { data, error } = await adminClient().from("orders").select(ORDER_COLUMNS).in("order_number", pairs.map((p) => p.orderNumber));
  if (error) {
    console.error("device orders failed:", error.message);
    return [];
  }
  const phones = new Map(pairs.map((p) => [p.orderNumber, p.phone]));
  return (data as unknown as OrderRow[]).filter((o) => phones.get(o.order_number) === o.phone).map(toOrder);
}

/** The signed-in customer's orders, newest first. */
export async function loadMyOrders(): Promise<Order[] | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const { data, error } = await (await serverClient())
    .from("orders")
    .select(ORDER_COLUMNS)
    // Needed as well as Row Level Security: an admin is allowed to read everyone's.
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    console.error("my orders failed:", error.message);
    return null;
  }
  return (data as unknown as OrderRow[]).map(toOrder);
}
