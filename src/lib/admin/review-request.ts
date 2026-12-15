import "server-only";
import { sendMail } from "@/lib/email/send";
import { reviewRequestMail } from "@/lib/email/templates";
import { writeId } from "@/lib/reviews";
import { adminClient } from "@/lib/supabase/admin";

/** Asks the buyer for reviews after a delivery. Only an account has an email; a guest order is left alone. Never throws. */
export async function askForReview(orderId: string, site: string): Promise<void> {
  try {
    const db = adminClient();
    const { data: order, error } = await db.from("orders").select("user_id, customer_name, order_number, order_items (product_id)").eq("id", orderId).single();
    if (error) throw error;
    if (!order.user_id) return;
    const ids = [...new Set((order.order_items as { product_id: string }[]).map((i) => i.product_id))];
    const [{ data: account }, { data: products, error: failed }] = await Promise.all([
      db.auth.admin.getUserById(order.user_id),
      // A product that is hidden now has no page to write on.
      db.from("products").select("name, slug").in("id", ids).eq("is_visible", true),
    ]);
    if (failed) throw failed;
    const to = account.user?.email;
    if (!to || !products.length) return;
    await sendMail(reviewRequestMail(to, { customerName: order.customer_name, orderNumber: order.order_number }, products.map((x) => ({ name: x.name, url: `${site}/product/${x.slug}#${writeId}` }))));
  } catch (e) {
    console.error(`review request for order ${orderId} not sent:`, (e as Error).message);
  }
}
