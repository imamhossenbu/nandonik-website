import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { makeOrder } from "./fixtures";

const number = vi.hoisted(() => ({ value: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams({ order: number.value }) }));
vi.mock("@/lib/hooks/useFreshOrders", () => ({ useFreshOrders: () => ({ loading: false, failed: false }) }));

import { CustomerInvoice } from "@/components/orders/CustomerInvoice";
import { useOrdersStore } from "@/store/orders";

it("opens only an order this visitor holds", () => {
  const order = makeOrder();
  useOrdersStore.setState({ orders: [order] });
  number.value = order.orderNumber;
  const { unmount } = render(<CustomerInvoice />);
  expect(screen.getByRole("article")).toHaveTextContent(order.customerName);
  unmount();
  number.value = "NDK-000000";
  render(<CustomerInvoice />);
  expect(screen.getByText("ইনভয়েসটি পাওয়া যায়নি")).toBeInTheDocument();
});
