import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FloatingChatView } from "@/components/layout/FloatingChat";

const links = { whatsapp: "https://wa.me/8801712345678", messenger: "https://m.me/nandonik.shop", call: "tel:01812345678" };

describe("FloatingChat", () => {
  it("opens WhatsApp, Messenger and call options from one button", async () => {
    render(<FloatingChatView pathname="/" links={links} />);
    const button = screen.getByRole("button", { name: /চ্যাট করুন/ });
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(screen.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", links.whatsapp);
    expect(screen.getByRole("link", { name: /Messenger/ })).toHaveAttribute("href", links.messenger);
    expect(screen.getByRole("link", { name: /কল করুন/ })).toHaveAttribute("href", links.call);
    expect(screen.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("target", "_blank");
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("link", { name: /WhatsApp/ })).not.toBeInTheDocument());
  });

  it("stays out of the way on checkout and cart", () => {
    const { rerender } = render(<FloatingChatView pathname="/checkout" links={links} />);
    expect(screen.queryByRole("button", { name: /চ্যাট করুন/ })).not.toBeInTheDocument();
    rerender(<FloatingChatView pathname="/cart" links={links} />);
    expect(screen.queryByRole("button", { name: /চ্যাট করুন/ })).not.toBeInTheDocument();
  });

  it("is hidden on phones on product pages, where the buy bar sits", () => {
    render(<FloatingChatView pathname="/product/mishk-amber-attar" links={links} />);
    expect(screen.getByTestId("floating-chat")).toHaveClass("hidden", "md:flex");
  });

  it("renders nothing when no channel is set up", () => {
    render(<FloatingChatView pathname="/" links={{ whatsapp: null, messenger: null, call: null }} />);
    expect(screen.queryByTestId("floating-chat")).not.toBeInTheDocument();
  });
});
