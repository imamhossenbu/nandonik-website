import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/utils/delay", () => ({ delay: () => Promise.resolve() }));

import { OrdersDashboard } from "@/components/orders/OrdersDashboard";
import { useOrdersStore } from "@/store/orders";
import { makeOrder } from "./fixtures";

describe("OrdersDashboard", () => {
  beforeEach(() => useOrdersStore.setState({ orders: [] }));

  it("shows an empty state with a way to shop", async () => {
    render(<OrdersDashboard />);
    expect(await screen.findByText("এখনো কোনো অর্ডার নেই")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /শপিং শুরু করুন/ })).toHaveAttribute("href", "/shop");
  });

  it("summarises spending and lists orders newest first, filterable by state", async () => {
    useOrdersStore.setState({
      orders: [
        makeOrder({ id: "a", orderNumber: "NDK-111111", createdAt: "2026-11-01T10:00:00.000Z", status: "delivered", total: 1000 }),
        makeOrder({ id: "b", orderNumber: "NDK-222222", createdAt: "2026-12-10T10:00:00.000Z", status: "pending", total: 1360 }),
      ],
    });
    render(<OrdersDashboard />);
    const stats = await screen.findByTestId("order-stats");
    expect(within(stats).getByTestId("stat-orders")).toHaveTextContent("2");
    expect(within(stats).getByTestId("stat-spent")).toHaveTextContent("৳2,360");
    expect(within(stats).getByTestId("stat-active")).toHaveTextContent("1");

    const cards = screen.getAllByTestId("order-card");
    expect(cards[0]).toHaveTextContent("NDK-222222");
    expect(cards[1]).toHaveTextContent("NDK-111111");

    fireEvent.click(screen.getByRole("tab", { name: /সম্পন্ন/ }));
    await waitFor(() => expect(screen.getAllByTestId("order-card")).toHaveLength(1));
    expect(screen.getByTestId("order-card")).toHaveTextContent("NDK-111111");
  });

  it("expands an order to show its tracking details", async () => {
    useOrdersStore.setState({ orders: [makeOrder({ id: "b", orderNumber: "NDK-222222" })] });
    render(<OrdersDashboard />);
    const toggle = await screen.findByRole("button", { name: /বিস্তারিত/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("অর্ডার গৃহীত")).toBeInTheDocument();
    expect(screen.getByText(/ধানমন্ডি/)).toBeInTheDocument();
  });
});
