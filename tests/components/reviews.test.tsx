import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ sendReview: vi.fn(), myReviews: vi.fn(), findMyPurchase: vi.fn(), subscribe: vi.fn() }));
vi.mock("@/lib/actions/reviews", () => ({ sendReview: h.sendReview, myReviews: h.myReviews, findMyPurchase: h.findMyPurchase }));
vi.mock("next/navigation", () => ({ usePathname: () => "/product/honey" }));
vi.mock("@/lib/actions/newsletter", () => ({ subscribe: h.subscribe }));

import { CustomerReviews } from "@/components/home/CustomerReviews";
import { Newsletter } from "@/components/home/Newsletter";
import { OrderReviews } from "@/components/orders/OrderReviews";
import { ProductReviews } from "@/components/product/ProductReviews";
import { REVIEWS } from "@/data/reviews";
import type { Order } from "@/types";

const line = (productId: string, name: string, variantId: string | null = null) => ({ productId, variantId, slug: productId, name, image: "/x.jpg", price: 100, stock: 1, qty: 1 });
const order = (o: Partial<Order> = {}) => ({ id: "o1", status: "delivered", items: [line("p1", "মধু", "a"), line("p1", "মধু", "b"), line("p2", "ছাতা")], ...o }) as Order;

beforeEach(() => {
  vi.resetAllMocks();
  h.myReviews.mockResolvedValue([]);
  h.sendReview.mockResolvedValue({ ok: true, data: null });
  h.subscribe.mockResolvedValue({ ok: true, data: null });
});

describe("OrderReviews", () => {
  it("asks for a review of each delivered product once", async () => {
    render(<OrderReviews order={order()} />);
    expect(await screen.findAllByRole("button", { name: /রিভিউ লিখুন/ })).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: /মধু.*রিভিউ লিখুন/ }));
    fireEvent.click(await screen.findByRole("radio", { name: "4 তারা" }));
    fireEvent.change(screen.getByLabelText("কেমন লেগেছে?"), { target: { value: "খাঁটি মধু" } });
    fireEvent.click(screen.getByRole("button", { name: "রিভিউ পাঠান" }));
    await waitFor(() => expect(h.sendReview).toHaveBeenCalledWith({ orderId: "o1", productId: "p1", rating: 4, body: "খাঁটি মধু" }));
    expect(await screen.findByText(/অনুমোদনের অপেক্ষায়/)).toBeInTheDocument();
  });
  it("shows what was written before, and offers nothing before delivery", async () => {
    h.myReviews.mockResolvedValue([{ productId: "p1", rating: 5, body: "দারুণ", status: "approved" }]);
    const { rerender } = render(<OrderReviews order={order()} />);
    expect(await screen.findByText("সাইটে দেখাচ্ছে")).toBeInTheDocument();
    rerender(<OrderReviews order={order({ status: "shipped" })} />);
    expect(screen.queryByText(/রিভিউ/)).not.toBeInTheDocument();
  });
});

describe("ProductReviews", () => {
  const r = (id: string, rating: number) => ({ id, productId: "p1", productName: "মধু", name: "রহিম", district: "ঢাকা", rating, body: `লেখা ${id}`, at: "2026-12-01T10:00:00Z" });
  it("shows the average, how the stars are spread and every review", async () => {
    render(<ProductReviews productId="p1" reviews={[r("a", 5), r("b", 5), r("c", 2)]} />);
    expect(screen.getByText("4.0")).toBeInTheDocument();
    expect(screen.getByText(/3টি রিভিউ/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /2 তারা/ }));
    expect(screen.getByText("লেখা c")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("লেখা a")).not.toBeInTheDocument());
  });
  it("says who can write one when there are none", () => {
    render(<ProductReviews productId="p1" reviews={[]} />);
    expect(screen.getByText(/এখনো কোনো রিভিউ নেই/)).toBeInTheDocument();
  });
});

describe("writing on the product page", () => {
  const press = () => fireEvent.click(screen.getByRole("button", { name: "রিভিউ লিখুন" }));
  it("opens the form for a buyer and thanks for the review", async () => {
    h.findMyPurchase.mockResolvedValue({ state: "ready", orderId: "o1", mine: null });
    render(<ProductReviews productId="p1" reviews={[]} />);
    press();
    fireEvent.click(await screen.findByRole("radio", { name: "5 তারা" }));
    fireEvent.change(screen.getByLabelText("কেমন লেগেছে?"), { target: { value: "খাঁটি মধু" } });
    fireEvent.click(screen.getByRole("button", { name: "রিভিউ পাঠান" }));
    expect(await screen.findByText(/ধন্যবাদ/)).toBeInTheDocument();
    expect(h.sendReview).toHaveBeenCalledWith({ orderId: "o1", productId: "p1", rating: 5, body: "খাঁটি মধু" });
  });
  it("says why when the visitor cannot write, and brings them back after login", async () => {
    h.findMyPurchase.mockResolvedValue({ state: "none", signedIn: false });
    render(<ProductReviews productId="p1" reviews={[]} />);
    press();
    expect(await screen.findByRole("link", { name: "লগইন করুন" })).toHaveAttribute("href", "/account?next=%2Fproduct%2Fhoney%23write-review");
  });
  it("says it when the product is still on its way", async () => {
    h.findMyPurchase.mockResolvedValue({ state: "waiting" });
    render(<ProductReviews productId="p1" reviews={[]} />);
    press();
    expect(await screen.findByText(/এখনো পথে আছে/)).toBeInTheDocument();
  });
  it("opens by itself from the link in the email", async () => {
    h.findMyPurchase.mockResolvedValue({ state: "ready", orderId: "o1", mine: null });
    Element.prototype.scrollIntoView = vi.fn();
    window.location.hash = "#write-review";
    render(<ProductReviews productId="p1" reviews={[]} />);
    expect(await screen.findByLabelText("কেমন লেগেছে?")).toBeInTheDocument();
    window.location.hash = "";
  });
});

describe("CustomerReviews", () => {
  it("never repeats the same few reviews to look like more", () => {
    render(<CustomerReviews reviews={REVIEWS.slice(0, 3)} />);
    expect(screen.getAllByText(new RegExp(REVIEWS[0].text.slice(0, 20)))).toHaveLength(1);
  });
  it("works with a single review, and stays away with none", () => {
    const { container, rerender } = render(<CustomerReviews reviews={REVIEWS.slice(0, 1)} />);
    expect(screen.getByTestId("review-spotlight")).toHaveTextContent(REVIEWS[0].text);
    expect(screen.queryByRole("button", { name: "পরের রিভিউ" })).not.toBeInTheDocument();
    rerender(<CustomerReviews reviews={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("Newsletter", () => {
  it("takes an email and thanks for it", async () => {
    render(<Newsletter />);
    fireEvent.change(screen.getByLabelText("ইমেইল"), { target: { value: "rahim@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "খবর চাই" }));
    await waitFor(() => expect(h.subscribe).toHaveBeenCalledWith("rahim@example.com"));
    expect(await screen.findByText(/ধন্যবাদ/)).toBeInTheDocument();
  });
  it("shows the reason when it was refused", async () => {
    h.subscribe.mockResolvedValue({ ok: false, error: "সঠিক ইমেইল দিন" });
    render(<Newsletter />);
    fireEvent.click(screen.getByRole("button", { name: "খবর চাই" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("সঠিক ইমেইল দিন");
  });
});
