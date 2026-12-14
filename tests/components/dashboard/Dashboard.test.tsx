import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));

import { AddressesView } from "@/components/dashboard/AddressesView";
import { DashboardNavView } from "@/components/dashboard/DashboardNav";
import { Overview } from "@/components/dashboard/Overview";
import { ProfileView } from "@/components/dashboard/ProfileView";
import { useOrdersStore } from "@/store/orders";
import { defaultAddress, useAddressStore } from "@/store/addresses";
import { useProfileStore } from "@/store/profile";
import { useWishlistStore } from "@/store/wishlist";
import { makeOrder } from "../orders/fixtures";

const profile = { name: "করিম মিয়া", phone: "01812345678", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" };

beforeEach(() => {
  useOrdersStore.setState({ orders: [] });
  useProfileStore.setState({ profile: null });
  useAddressStore.setState({ addresses: [], defaultId: null, seeded: false });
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
  const home = { label: "বাসা", name: "করিম মিয়া", phone: "01812345678", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" };
  const office = { label: "অফিস", name: "করিম মিয়া", phone: "01812345678", district: "ঢাকা", upazila: "ধানমন্ডি", address: "রোড 5, বাড়ি 12" };

  it("lists saved addresses and can make any one the default", () => {
    useAddressStore.getState().add(home);
    useAddressStore.getState().add(office);
    render(<AddressesView />);
    const cards = screen.getAllByTestId("address-card");
    expect(cards).toHaveLength(2);
    expect(within(cards[0]).getByText("ডিফল্ট")).toBeInTheDocument();
    fireEvent.click(within(cards[1]).getByRole("button", { name: /ডিফল্ট করুন/ }));
    expect(defaultAddress(useAddressStore.getState())).toMatchObject({ label: "অফিস", district: "ঢাকা" });
  });

  it("adds a new address with the form", async () => {
    useAddressStore.getState().add(home);
    render(<AddressesView />);
    fireEvent.click(screen.getByRole("button", { name: /নতুন ঠিকানা/ }));
    const form = screen.getByRole("form", { name: /ঠিকানা/ });
    fireEvent.click(within(form).getByRole("radio", { name: "অফিস" }));
    fireEvent.change(within(form).getByLabelText("প্রাপকের নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(within(form).getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    fireEvent.click(within(form).getByLabelText("জেলা"));
    fireEvent.click(screen.getByRole("option", { name: /^ঢাকা/ }));
    fireEvent.click(within(form).getByLabelText("উপজেলা / থানা"));
    fireEvent.click(screen.getByRole("option", { name: /^ধানমন্ডি/ }));
    fireEvent.change(within(form).getByLabelText("পূর্ণ ঠিকানা"), { target: { value: "বাড়ি 12, রোড 5" } });
    fireEvent.click(within(form).getByRole("checkbox", { name: /ডিফল্ট/ }));
    fireEvent.click(within(form).getByRole("button", { name: /ঠিকানা সেভ করুন/ }));
    await waitFor(() => expect(useAddressStore.getState().addresses).toHaveLength(2));
    expect(defaultAddress(useAddressStore.getState())).toMatchObject({ label: "অফিস", name: "রহিম উদ্দিন", upazila: "ধানমন্ডি" });
    expect(await screen.findAllByTestId("address-card")).toHaveLength(2);
  });

  it("edits and deletes an address", async () => {
    useAddressStore.getState().add(home);
    useAddressStore.getState().add(office);
    render(<AddressesView />);
    const card = screen.getAllByTestId("address-card")[1];
    fireEvent.click(within(card).getByRole("button", { name: /এডিট/ }));
    const form = screen.getByRole("form", { name: /ঠিকানা/ });
    expect(within(form).getByLabelText("পূর্ণ ঠিকানা")).toHaveValue("রোড 5, বাড়ি 12");
    fireEvent.change(within(form).getByLabelText("পূর্ণ ঠিকানা"), { target: { value: "রোড 7, বাড়ি 3" } });
    fireEvent.click(within(form).getByRole("button", { name: /ঠিকানা সেভ করুন/ }));
    await waitFor(() => expect(useAddressStore.getState().addresses[1].address).toBe("রোড 7, বাড়ি 3"));

    fireEvent.click(within(screen.getAllByTestId("address-card")[1]).getByRole("button", { name: /মুছুন/ }));
    await waitFor(() => expect(useAddressStore.getState().addresses).toHaveLength(1));
  });

  it("imports addresses from past orders the first time", () => {
    useOrdersStore.setState({ orders: [makeOrder({ id: "1", district: "বরিশাল", upazila: "বরিশাল সদর", address: "Rupatoli, Barishal" })] });
    render(<AddressesView />);
    const cards = screen.getAllByTestId("address-card");
    expect(cards).toHaveLength(1);
    expect(cards[0]).toHaveTextContent("Rupatoli, Barishal");
    expect(within(cards[0]).getByText("ডিফল্ট")).toBeInTheDocument();
  });
});

describe("ProfileView", () => {
  it("saves the name and phone, and can forget them", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    expect(screen.queryByLabelText("জেলা")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /সেভ করুন/ }));
    await waitFor(() => expect(useProfileStore.getState().profile).toMatchObject({ name: "রহিম উদ্দিন", phone: "01712345678" }));
    expect(screen.getByRole("link", { name: /ঠিকানা/ })).toHaveAttribute("href", "/dashboard/addresses");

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
