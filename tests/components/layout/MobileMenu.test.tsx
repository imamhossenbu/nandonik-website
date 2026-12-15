import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/category/honey", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/lib/auth/actions", () => ({ logout: vi.fn() }));

import { MobileMenu } from "@/components/layout/MobileMenu";
import { useUiStore } from "@/store/ui";

beforeEach(() => useUiStore.setState({ menuOpen: false }));

describe("MobileMenu", () => {
  it("opens a drawer with every page a shopper needs", () => {
    render(<MobileMenu />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "মেনু খুলুন" }));
    const menu = screen.getByRole("dialog", { name: "মেনু" });
    for (const [name, href] of [
      ["হোম", "/"],
      ["সব পণ্য", "/shop"],
      ["আতর", "/category/attar"],
      ["মধু", "/category/honey"],
      ["ছাতা", "/category/umbrella"],
      ["মিনি ফ্যান", "/category/mini-fan"],
      ["আমার অর্ডার", "/orders"],
      ["অর্ডার ট্র্যাক", "/order/track"],
      ["উইশলিস্ট", "/wishlist"],
      ["লগইন / রেজিস্টার", "/account"],
      ["যোগাযোগ", "/contact"],
    ]) {
      expect(within(menu).getByRole("link", { name: new RegExp(`^${name}`) })).toHaveAttribute("href", href);
    }
    expect(within(menu).getByRole("link", { name: /^মধু/ })).toHaveAttribute("aria-current", "page");
  });

  it("closes when a link is chosen, on the close button and on Escape", async () => {
    render(<MobileMenu />);
    const open = () => fireEvent.click(screen.getByRole("button", { name: "মেনু খুলুন" }));

    open();
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("link", { name: /^আতর/ }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    open();
    fireEvent.click(screen.getByRole("button", { name: "মেনু বন্ধ করুন" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    open();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
