import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));

import { AddressesView } from "@/components/dashboard/AddressesView";
import { DashboardNavView } from "@/components/dashboard/DashboardNav";
import { Overview } from "@/components/dashboard/Overview";
import { ProfileView } from "@/components/dashboard/ProfileView";
import { useOrdersStore } from "@/store/orders";
import { useProfileStore } from "@/store/profile";
import { useWishlistStore } from "@/store/wishlist";
import { makeOrder } from "../orders/fixtures";

const profile = { name: "করিম মিয়া", phone: "01812345678", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" };

beforeEach(() => {
  useOrdersStore.setState({ orders: [] });
  useProfileStore.setState({ profile: null });
  useWishlistStore.setState({ ids: [] });
});

describe("DashboardNav", () => {
  it("links every section and marks the current one", () => {
    render(<DashboardNavView pathname="/dashboard/orders" />);
    const nav = screen.getByRole("navigation", { name: "ড্যাশবোর্ড" });
    for (const [name, href] of [["ওভারভিউ", "/dashboard"], ["আমার অর্ডার", "/dashboard/orders"], ["অর্ডার ট্র্যাক", "/dashboard/track"], ["উইশলিস্ট", "/dashboard/wishlist"], ["ঠিকানা", "/dashboard/addresses"], ["প্রোফাইল", "/dashboard/profile"]]) {
      expect(within(nav).getByRole("link", { name: new RegExp(name) })).toHaveAttribute("href", href);
    }
    expect(within(nav).getByRole("link", { name: /আমার অর্ডার/ })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: /ওভারভিউ/ })).not.toHaveAttribute("aria-current");
  });
});

describe("Overview", () => {
  it("greets the customer and summarises their orders", () => {
    useProfileStore.setState({ profile });
    useOrdersStore.setState({
      orders: [
        makeOrder({ id: "a", orderNumber: "NDK-111111", createdAt: "2026-11-01T10:00:00.000Z", status: "delivered", total: 1000 }),
        makeOrder({ id: "b", orderNumber: "NDK-222222", createdAt: "2026-12-10T10:00:00.000Z", status: "shipped", total: 1360 }),
      ],
    });
    render(<Overview />);
    expect(screen.getByRole("heading", { level: 1, name: /স্বাগতম, করিম মিয়া/ })).toBeInTheDocument();
    expect(screen.getByTestId("stat-orders")).toHaveTextContent("2");
    expect(screen.getByTestId("stat-spent")).toHaveTextContent("৳2,360");
    const active = screen.getByTestId("active-order");
    expect(active).toHaveTextContent("NDK-222222");
    expect(within(active).getByText("পথে আছে")).toBeInTheDocument();
    const recent = screen.getByTestId("recent-orders");
    expect(within(recent).getAllByRole("link", { name: /NDK-/ })[0]).toHaveTextContent("NDK-222222");
    expect(screen.getByTestId("spending-chart")).toBeInTheDocument();
  });

  it("invites a first order when there are none", () => {
    render(<Overview />);
    expect(screen.getByRole("heading", { level: 1, name: /স্বাগতম/ })).toBeInTheDocument();
    expect(screen.getByText("এখনো কোনো অর্ডার নেই")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /শপিং শুরু করুন/ })).toHaveAttribute("href", "/shop");
  });
});

describe("AddressesView", () => {
  it("lists past delivery addresses and can make one the default", () => {
    useProfileStore.setState({ profile });
    useOrdersStore.setState({
      orders: [
        makeOrder({ id: "1", createdAt: "2026-12-02T10:00:00.000Z", district: "ঢাকা", upazila: "ধানমন্ডি", address: "রোড 5, বাড়ি 12" }),
        makeOrder({ id: "2", createdAt: "2026-11-02T10:00:00.000Z", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" }),
      ],
    });
    render(<AddressesView />);
    const cards = screen.getAllByTestId("address-card");
    expect(cards).toHaveLength(2);
    expect(within(cards[1]).getByText("ডিফল্ট")).toBeInTheDocument();
    fireEvent.click(within(cards[0]).getByRole("button", { name: /ডিফল্ট করুন/ }));
    expect(useProfileStore.getState().profile).toMatchObject({ district: "ঢাকা", upazila: "ধানমন্ডি", address: "রোড 5, বাড়ি 12", name: "করিম মিয়া" });
  });
});

describe("ProfileView", () => {
  it("saves details used to pre-fill checkout, and can forget them", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    fireEvent.click(screen.getByLabelText("জেলা"));
    fireEvent.click(screen.getByRole("option", { name: /^ঢাকা/ }));
    fireEvent.click(screen.getByLabelText("উপজেলা / থানা"));
    fireEvent.click(screen.getByRole("option", { name: /^ধানমন্ডি/ }));
    fireEvent.change(screen.getByLabelText("পূর্ণ ঠিকানা"), { target: { value: "বাড়ি 12, রোড 5" } });
    fireEvent.click(screen.getByRole("button", { name: /সেভ করুন/ }));
    await waitFor(() => expect(useProfileStore.getState().profile).toMatchObject({ name: "রহিম উদ্দিন", district: "ঢাকা", upazila: "ধানমন্ডি" }));

    fireEvent.click(screen.getByRole("button", { name: /তথ্য মুছে ফেলুন/ }));
    expect(useProfileStore.getState().profile).toBeNull();
  });

  it("validates the phone number", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: /সেভ করুন/ }));
    expect(await screen.findByText("সঠিক মোবাইল নম্বর দিন")).toBeInTheDocument();
    expect(useProfileStore.getState().profile).toBeNull();
  });
});
