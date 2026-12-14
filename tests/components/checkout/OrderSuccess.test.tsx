import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeOrder } from "../orders/fixtures";

// Stable objects, like the real router and stored order.
const router = { replace: vi.fn(), push: vi.fn() };
const order = makeOrder({ orderNumber: "NDK-777777" });
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/api/orders", () => ({ getLastOrder: () => order }));

import { OrderSuccess } from "@/components/checkout/OrderSuccess";

describe("OrderSuccess for a guest", () => {
  it("explains where a guest order lives and how to track it from anywhere", async () => {
    render(<OrderSuccess />);
    expect(await screen.findByText("NDK-777777")).toBeInTheDocument();
    const note = screen.getByTestId("guest-note");
    expect(note).toHaveTextContent("গেস্ট হিসেবে অর্ডার");
    expect(note).toHaveTextContent("এই ডিভাইসের ড্যাশবোর্ডে");
    expect(note).toHaveTextContent("অর্ডার নম্বর আর মোবাইল নম্বর");
    expect(screen.getByRole("link", { name: /ড্যাশবোর্ডে দেখুন/ })).toHaveAttribute("href", "/dashboard/orders");
    expect(screen.getByRole("link", { name: /অন্য ডিভাইস থেকে ট্র্যাক/ })).toHaveAttribute("href", "/dashboard/track");
  });
});
