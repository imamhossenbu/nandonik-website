import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));

type Saved = { id: string; label: string; name: string; phone: string; district: string; upazila: string; address: string };
// A small stand-in for the address actions: keeps one book and returns it, as the server does.
const book = vi.hoisted(() => ({ addresses: [] as unknown[], defaultId: null as string | null }));
const server = vi.hoisted(() => {
  const reply = () => ({ ok: true, data: { addresses: [...book.addresses], defaultId: book.defaultId } });
  return {
    saveProfile: async () => ({ ok: true, data: null }),
    saveAddress: async ({ makeDefault, ...a }: Record<string, unknown>, id?: string) => {
      const key = id ?? `n${book.addresses.length}`;
      book.addresses = id ? book.addresses.map((x) => ((x as Saved).id === id ? { ...a, id } : x)) : [...book.addresses, { ...a, id: key }];
      if (makeDefault) book.defaultId = key;
      return reply();
    },
    setDefaultAddress: async (id: string) => ((book.defaultId = id), reply()),
    deleteAddress: async (id: string) => ((book.addresses = book.addresses.filter((x) => (x as Saved).id !== id)), reply()),
  };
});
vi.mock("@/lib/actions/account", () => server);
vi.mock("@/lib/auth/actions", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/dashboard" }));
vi.mock("@/lib/actions/orders", () => ({ loadMyOrders: async () => null, loadDeviceOrders: async () => [] }));

import { AddressesView } from "@/components/dashboard/AddressesView";
import { DashboardNavView } from "@/components/dashboard/DashboardNav";
import { Overview } from "@/components/dashboard/Overview";
import { ProfileView } from "@/components/dashboard/ProfileView";
import { useOrdersStore } from "@/store/orders";
import { defaultAddress, useAddressStore } from "@/store/addresses";
import { useProfileStore } from "@/store/profile";
import { useSessionStore } from "@/store/session";
import { useWishlistStore } from "@/store/wishlist";
import { makeOrder } from "../orders/fixtures";

const profile = { name: "করিম মিয়া", phone: "01812345678", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" };

beforeEach(() => {
  useSessionStore.setState({ status: "guest" });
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
  const start = (...list: Omit<Saved, "id">[]) => {
    book.addresses = list.map((a, i) => ({ ...a, id: `s${i}` }));
    book.defaultId = list.length ? "s0" : null;
    useAddressStore.setState({ addresses: book.addresses as Saved[], defaultId: book.defaultId, seeded: true });
  };
  const home = { label: "বাসা", name: "করিম মিয়া", phone: "01812345678", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" };
  const office = { label: "অফিস", name: "করিম মিয়া", phone: "01812345678", district: "ঢাকা", upazila: "ধানমন্ডি", address: "রোড 5, বাড়ি 12" };

  it("lists saved addresses and can make any one the default", async () => {
    start(home, office);
    render(<AddressesView />);
    const cards = screen.getAllByTestId("address-card");
    expect(cards).toHaveLength(2);
    expect(within(cards[0]).getByText("ডিফল্ট")).toBeInTheDocument();
    fireEvent.click(within(cards[1]).getByRole("button", { name: /ডিফল্ট করুন/ }));
    await waitFor(() => expect(defaultAddress(useAddressStore.getState())).toMatchObject({ label: "অফিস", district: "ঢাকা" }));
  });

  it("adds a new address with the form", async () => {
    start(home);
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
    start(home, office);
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
});

describe("ProfileView", () => {
  it("saves the name and phone", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    expect(screen.queryByLabelText("জেলা")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /সেভ করুন/ }));
    await waitFor(() => expect(useProfileStore.getState().profile).toMatchObject({ name: "রহিম উদ্দিন", phone: "01712345678" }));
    expect(screen.getByRole("link", { name: /ঠিকানা/ })).toHaveAttribute("href", "/dashboard/addresses");
  });

  it("validates the phone number", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: /সেভ করুন/ }));
    expect(await screen.findByText("সঠিক মোবাইল নম্বর দিন")).toBeInTheDocument();
    expect(useProfileStore.getState().profile).toBeNull();
  });
});
