import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/layout/Footer";

describe("Footer", () => {
  it("links to the shop's Facebook page, Messenger and WhatsApp", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Facebook পেজ" }).getAttribute("href")).toMatch(/^https:\/\/www\.facebook\.com\//);
    expect(screen.getByRole("link", { name: "Messenger-এ মেসেজ দিন" }).getAttribute("href")).toMatch(/^https:\/\/m\.me\//);
    expect(screen.getByRole("link", { name: "WhatsApp-এ মেসেজ দিন" }).getAttribute("href")).toMatch(/^https:\/\/wa\.me\//);
  });
});
