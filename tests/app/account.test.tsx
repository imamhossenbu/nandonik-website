import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/account", useSearchParams: () => new URLSearchParams() }));

import AccountPage from "@/app/(store)/account/page";

describe("account page", () => {
  it("compares ordering as a guest with having an account, on every screen size", () => {
    render(<AccountPage />);
    const block = screen.getByTestId("guest-vs-account");
    expect(block).not.toHaveClass("hidden");
    expect(within(block).getByRole("heading", { name: /গেস্ট হিসেবে/ })).toBeInTheDocument();
    expect(within(block).getByRole("heading", { name: /অ্যাকাউন্ট থাকলে/ })).toBeInTheDocument();
    expect(block).toHaveTextContent("যেকোনো ডিভাইস");
    expect(block).toHaveTextContent("মোবাইল নম্বর");
  });
});
