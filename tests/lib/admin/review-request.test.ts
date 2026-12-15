// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
const h = vi.hoisted(() => ({ mail: vi.fn(), order: {} as Record<string, unknown>, email: "rahim@example.com" as string | undefined, products: [] as unknown[] }));
vi.mock("@/lib/email/send", () => ({ sendMail: h.mail }));
vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => ({
    auth: { admin: { getUserById: async () => ({ data: { user: h.email ? { email: h.email } : null } }) } },
    from: (t: string) => ({ select: () => (t === "orders" ? { eq: () => ({ single: async () => ({ data: h.order, error: null }) }) } : { in: () => ({ eq: async () => ({ data: h.products, error: null }) }) }) }),
  }),
}));
import { askForReview } from "@/lib/admin/review-request";

beforeEach(() => {
  h.mail.mockReset();
  h.email = "rahim@example.com";
  h.order = { user_id: "u", customer_name: "<b>রহিম</b>", order_number: "NK-1", order_items: [{ product_id: "p" }, { product_id: "p" }] };
  h.products = [{ name: "মধু & আদা", slug: "honey" }];
});

it("sends the buyer a link to the review form of each product, with typed text escaped", async () => {
  await askForReview("o", "https://shop.test");
  const m = h.mail.mock.calls[0][0];
  expect(m.to).toBe("rahim@example.com");
  expect(m.text).toContain("https://shop.test/product/honey#write-review");
  expect(m.html).toContain('href="https://shop.test/product/honey#write-review"');
  expect(m.html).not.toContain("<b>রহিম");
});
it("leaves guests, deleted accounts and hidden products alone, and never fails the delivery", async () => {
  h.order.user_id = null;
  await askForReview("o", "x");
  h.order.user_id = "u"; h.email = undefined;
  await askForReview("o", "x");
  h.email = "a@b.co"; h.products = [];
  await askForReview("o", "x");
  expect(h.mail).not.toHaveBeenCalled();
  h.products = [{ name: "ক", slug: "k" }];
  h.mail.mockRejectedValue(new Error("smtp"));
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  await expect(askForReview("o", "x")).resolves.toBeUndefined();
  log.mockRestore();
});
