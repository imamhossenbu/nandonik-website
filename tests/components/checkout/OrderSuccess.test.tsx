import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeOrder } from "../orders/fixtures";

// Stable objects, like the real router and stored order.
const router = { replace: vi.fn(), push: vi.fn() };
const order = makeOrder({ orderNumber: "NDK-777777" });
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/api/orders", () => ({ getLastOrder: () => order }));

import { OrderSuccess } from "@/components/checkout/OrderSuccess";
import { useSessionStore } from "@/store/session";

beforeEach(() => useSessionStore.setState({ status: "guest" }));

describe("OrderSuccess", () => {
  it("leaves the guest note out for a member", async () => {
    useSessionStore.setState({ status: "member" });
    render(<OrderSuccess />);
    expect(await screen.findByText("NDK-777777")).toBeInTheDocument();
    expect(screen.queryByTestId("guest-note")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /আমার অর্ডার/ })).toHaveAttribute("href", "/dashboard/orders");
  });

  it("explains where a guest order lives and how to track it from anywhere", async () => {
    render(<OrderSuccess />);
    expect(await screen.findByText("NDK-777777")).toBeInTheDocument();
    const note = screen.getByTestId("guest-note");
    expect(note).toHaveTextContent("গেস্ট হিসেবে অর্ডার");
    expect(note).toHaveTextContent("এই ডিভাইসে");
    expect(note).toHaveTextContent("অর্ডার নম্বর আর মোবাইল নম্বর");
    expect(screen.getByRole("link", { name: /আমার অর্ডার/ })).toHaveAttribute("href", "/orders");
    expect(screen.getByRole("link", { name: /অন্য ডিভাইস থেকে ট্র্যাক/ })).toHaveAttribute("href", "/order/track");
  });
});
