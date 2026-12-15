import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ logout: vi.fn(async () => {}) }));
vi.mock("@/lib/auth/actions", () => auth);
const router = { push: vi.fn(), refresh: vi.fn() };
// No usePathname: the header is drawn before the address is known on new category and product pages,
// and reading it there makes the whole page fail.
vi.mock("next/navigation", () => ({ useRouter: () => router }));

import { AccountMenu } from "@/components/layout/AccountMenu";
import { useSessionStore } from "@/store/session";

const open = () => {
  render(<AccountMenu />);
  fireEvent.click(screen.getByRole("button", { name: "আমার অ্যাকাউন্ট" }));
};
const hrefs = () => screen.getAllByRole("menuitem").map((a) => a.getAttribute("href"));

describe("AccountMenu", () => {
  beforeEach(() => useSessionStore.setState({ status: "guest", email: "", isAdmin: false }));

  it("offers a guest only pages that work without an account, and login", () => {
    open();
    expect(hrefs()).toEqual(["/orders", "/order/track", "/wishlist", "/account"]);
  });

  it("offers a member the dashboard and logout", async () => {
    useSessionStore.setState({ status: "member", email: "a@example.com" });
    open();
    expect(hrefs()).toContain("/dashboard/orders");
    expect(hrefs()).not.toContain("/account");
    expect(hrefs()).not.toContain("/admin");
    fireEvent.click(screen.getByRole("menuitem", { name: "লগআউট" }));
    await waitFor(() => expect(auth.logout).toHaveBeenCalled());
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/"));
  });

  it("shows the admin panel link to an admin", () => {
    useSessionStore.setState({ status: "member", email: "a@example.com", isAdmin: true });
    open();
    expect(hrefs()).toContain("/admin");
  });

  it("closes when a page is chosen", async () => {
    open();
    fireEvent.click(screen.getByRole("menuitem", { name: "উইশলিস্ট" }));
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });
});
