import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CustomerReviews } from "@/components/home/CustomerReviews";
import { HomeCta } from "@/components/home/HomeCta";
import { HomeFaq } from "@/components/home/HomeFaq";
import { REVIEWS } from "@/data/reviews";

describe("home sections", () => {
  it("reviews spotlight one review, can switch between them, and list all in the wall", async () => {
    render(<CustomerReviews reviews={REVIEWS} />);
    expect(screen.getByRole("heading", { name: "গ্রাহকদের মতামত" })).toBeInTheDocument();
    const spotlight = screen.getByTestId("review-spotlight");
    expect(spotlight).toHaveTextContent(REVIEWS[0].text);
    expect(within(spotlight).getByRole("img", { name: `${REVIEWS[0].rating} এর মধ্যে 5 স্টার` })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: `রিভিউ 3: ${REVIEWS[2].name}` }));
    // The old review fades out before the next one fades in.
    await waitFor(() => expect(screen.getByTestId("review-spotlight")).toHaveTextContent(REVIEWS[2].text));
    fireEvent.click(screen.getByRole("button", { name: "পরের রিভিউ" }));
    await waitFor(() => expect(screen.getByTestId("review-spotlight")).toHaveTextContent(REVIEWS[3].text));

    // The scrolling wall repeats its cards for a seamless loop; only one copy is exposed to assistive tech.
    expect(screen.getAllByRole("article")).toHaveLength(REVIEWS.length);
    expect(screen.getByText(/নমুনা রিভিউ/)).toBeInTheDocument();
  });

  it("hides the sample notice once reviews are real", () => {
    render(<CustomerReviews reviews={REVIEWS.map((r) => ({ ...r, sample: false }))} />);
    expect(screen.queryByText(/নমুনা রিভিউ/)).not.toBeInTheDocument();
  });

  it("FAQ answers common questions in an accordion with a way to ask more", () => {
    render(<HomeFaq />);
    expect(screen.getByRole("heading", { name: "সাধারণ প্রশ্ন" })).toBeInTheDocument();
    const q = screen.getByRole("button", { name: /ডেলিভারি চার্জ কত/ });
    fireEvent.click(q);
    expect(q).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/৳60/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /যোগাযোগ করুন/ })).toHaveAttribute("href", "/contact");
  });

  it("CTA is the all-products promo banner leading to the shop, plus order tracking", () => {
    render(<HomeCta />);
    const banner = screen.getByRole("link", { name: /নিত্যপ্রয়োজনীয় সব পণ্য একসাথে/ });
    expect(banner).toHaveAttribute("href", "/shop");
    expect(banner.querySelector("img")!.getAttribute("src")).toContain("promo-all-v1");
    expect(screen.getByRole("link", { name: /অর্ডার ট্র্যাক করুন/ })).toHaveAttribute("href", "/dashboard/track");
  });
});
