import { expect, it } from "vitest";
import { newsletterMail } from "@/lib/email/templates";

const product = { name: "আতর <b>", slug: "attar", image: "/p/a.jpg", price: 900, oldPrice: 1200 };
const make = (body: string, products = [product]) => newsletterMail("a@b.co", { subject: "ঈদ <i>", body }, products, "https://shop.test", "https://shop.test/unsubscribe?t=1");

it("escapes what was typed, keeps paragraphs and lines, and makes only web links clickable", () => {
  const { html } = make("এক\nদুই\n\n<script>x</script> https://a.test/x?a=1&b=2। javascript:alert(1)");
  expect(html).toContain("এক<br>দুই</p>");
  expect(html).not.toContain("<script>");
  expect(html).not.toContain("<i>");
  expect(html).not.toContain("আতর <b>");
  const box = document.createElement("div");
  box.innerHTML = html;
  const links = [...box.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  expect(links).toContain("https://a.test/x?a=1&b=2");
  expect(links.every((l) => l?.startsWith("https://"))).toBe(true);
});
it("shows products with full addresses and both prices, and leaves out pictures that email apps cannot show", () => {
  const { html, text } = make("লেখা লেখা", [product, { ...product, image: "/p/b.svg", oldPrice: undefined as unknown as number }]);
  expect(html).toContain('href="https://shop.test/product/attar"');
  expect(html).toContain('src="https://shop.test/p/a.jpg"');
  expect(html).not.toContain("b.svg");
  expect(html.match(/<s /g)).toHaveLength(1);
  expect(text).toContain("https://shop.test/product/attar");
});
it("always has the way out, in both forms of the email", () => {
  const { html, text } = make("লেখা লেখা", []);
  expect(html).toContain('href="https://shop.test/unsubscribe?t=1"');
  expect(text).toContain("https://shop.test/unsubscribe?t=1");
});
