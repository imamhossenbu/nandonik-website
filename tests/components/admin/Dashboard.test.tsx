import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/admin/orders/1", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/lib/auth/actions", () => ({ logout: vi.fn() }));

import { AdminNav } from "@/components/admin/AdminNav";
import { DataList } from "@/components/admin/DataList";
import { SalesChart } from "@/components/admin/SalesChart";
import { StatCard } from "@/components/admin/StatCard";

describe("admin pieces", () => {
  it("marks the current section and shows how many orders wait", () => {
    render(<AdminNav pending={3} unread={0} reviews={0} me={{ name: "ডেমো", avatar: null }} />);
    const side = screen.getByRole("navigation", { name: "অ্যাডমিন মেনু" });
    const orders = within(side).getByRole("link", { name: /অর্ডার/ });
    expect(orders).toHaveAttribute("aria-current", "page");
    expect(orders).toHaveTextContent("3");
    expect(within(side).getByRole("link", { name: /ড্যাশবোর্ড/ })).not.toHaveAttribute("aria-current");
    expect(within(side).getByRole("link", { name: /মেসেজ/ })).not.toHaveTextContent("0");
  });

  it("gives every bar its value on focus, and the same numbers in a table", () => {
    render(<SalesChart days={7} series={[{ key: "2026-12-14", total: 1200, orders: 2 }, { key: "2026-12-15", total: 0, orders: 0 }]} />);
    fireEvent.focus(screen.getByRole("button", { name: /14 ডিসেম্বর/ }));
    expect(screen.getByRole("tooltip")).toHaveTextContent("৳1,200");
    expect(screen.getByRole("tooltip")).toHaveTextContent("2টি অর্ডার");
    fireEvent.click(screen.getByRole("button", { name: "সংখ্যায় দেখুন" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(3);
  });

  it("compares with the previous period only when there was one", () => {
    const { rerender } = render(<StatCard label="বিক্রি" value="৳150" now={150} before={100} icon={() => null} />);
    expect(screen.getByText(/50% বেশি/)).toBeInTheDocument();
    rerender(<StatCard label="বিক্রি" value="৳150" now={150} before={0} icon={() => null} />);
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it("lists rows as a table and as cards", () => {
    render(<DataList label="পণ্য" rows={[{ id: "1", name: "আতর" }]} rowKey={(r) => r.id} columns={[{ header: "নাম", cell: (r) => r.name }]} card={(r) => <p>কার্ড {r.name}</p>} empty="কিছু নেই" />);
    expect(screen.getByRole("columnheader", { name: "নাম" })).toBeInTheDocument();
    expect(screen.getByText("কার্ড আতর")).toBeInTheDocument();
  });
});
