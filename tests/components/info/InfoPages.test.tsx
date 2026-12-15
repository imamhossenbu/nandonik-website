import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));

import AboutPage from "@/app/(store)/about/page";
import ContactPage from "@/app/(store)/contact/page";
import ReturnPolicyPage from "@/app/(store)/return-policy/page";

describe("info pages", () => {
  it("about tells the story, values and links to shop", async () => {
    render(await AboutPage());
    expect(screen.getByRole("heading", { level: 1, name: "আমাদের সম্পর্কে" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "আমাদের গল্প" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "আমাদের মূল্যবোধ" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /শপিং শুরু করুন/ })).toHaveAttribute("href", "/shop");
  });

  it("return policy lists the steps, eligibility and refund info", async () => {
    render(await ReturnPolicyPage());
    expect(screen.getByRole("heading", { level: 1, name: "রিটার্ন পলিসি" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "রিটার্নের ধাপ" }).querySelectorAll(":scope > li")).toHaveLength(4);
    expect(screen.getByRole("heading", { name: "রিটার্ন করা যাবে" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "রিটার্ন করা যাবে না" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "রিফান্ড" })).toBeInTheDocument();
  });

  it("contact shows a callable phone, the form and FAQ", async () => {
    render(await ContactPage());
    expect(screen.getByRole("heading", { level: 1, name: "যোগাযোগ" })).toBeInTheDocument();
    expect(screen.getAllByRole("link").some((a) => a.getAttribute("href")?.startsWith("tel:"))).toBe(true);
    expect(screen.getByRole("button", { name: /বার্তা পাঠান/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "সাধারণ প্রশ্ন" })).toBeInTheDocument();
  });
});
