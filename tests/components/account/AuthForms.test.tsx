import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const toastFn = vi.fn();
vi.mock("react-hot-toast", () => ({ default: Object.assign((...a: unknown[]) => toastFn(...a), { success: vi.fn(), error: vi.fn() }) }));

import { AuthForms } from "@/components/account/AuthForms";

describe("AuthForms", () => {
  it("toggles password visibility", () => {
    render(<AuthForms />);
    const pw = screen.getByLabelText("পাসওয়ার্ড");
    expect(pw).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "পাসওয়ার্ড দেখুন" }));
    expect(pw).toHaveAttribute("type", "text");
  });

  it("shows a forgot-password link on login", () => {
    render(<AuthForms />);
    expect(screen.getByRole("button", { name: "পাসওয়ার্ড ভুলে গেছেন?" })).toBeInTheDocument();
  });

  it("register checks matching passwords and the terms checkbox", async () => {
    render(<AuthForms />);
    fireEvent.click(screen.getByRole("tab", { name: "রেজিস্টার" }));
    fireEvent.change(await screen.findByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    fireEvent.change(screen.getByLabelText("পাসওয়ার্ড"), { target: { value: "secret12" } });
    fireEvent.change(screen.getByLabelText("পাসওয়ার্ড আবার লিখুন"), { target: { value: "secret99" } });
    fireEvent.click(screen.getByRole("button", { name: "অ্যাকাউন্ট খুলুন" }));
    expect(await screen.findByText("পাসওয়ার্ড মেলেনি")).toBeInTheDocument();
    expect(screen.getByText("শর্তাবলীতে সম্মতি দিন")).toBeInTheDocument();
    expect(toastFn).not.toHaveBeenCalled();
  });

  it("register needs a password of at least 8 characters, same as the profile page", async () => {
    render(<AuthForms />);
    fireEvent.click(screen.getByRole("tab", { name: "রেজিস্টার" }));
    await screen.findByLabelText("আপনার নাম");
    fireEvent.change(screen.getByLabelText("পাসওয়ার্ড"), { target: { value: "secret1" } });
    fireEvent.click(screen.getByRole("button", { name: "অ্যাকাউন্ট খুলুন" }));
    expect(await screen.findByText("কমপক্ষে 8 অক্ষর দিন")).toBeInTheDocument();
    expect(screen.getByLabelText("পাসওয়ার্ড")).toHaveAttribute("placeholder", "কমপক্ষে 8 অক্ষর");
  });

  it("login only asks for a password, without length rules", async () => {
    render(<AuthForms />);
    fireEvent.click(screen.getByRole("button", { name: "লগইন করুন" }));
    expect(await screen.findByText("পাসওয়ার্ড দিন")).toBeInTheDocument();
  });

  it("login validates the phone number", async () => {
    render(<AuthForms />);
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: "লগইন করুন" }));
    expect(await screen.findByText("সঠিক মোবাইল নম্বর দিন")).toBeInTheDocument();
  });
});
