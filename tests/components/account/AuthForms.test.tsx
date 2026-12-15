import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ login: vi.fn(), register: vi.fn(), verifyRegistration: vi.fn(), requestReset: vi.fn(), resetPassword: vi.fn(), push: vi.fn() }));
vi.mock("@/lib/auth/actions", () => h);
const router = { push: h.push, replace: h.push, refresh: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));

import { AuthForms } from "@/components/account/AuthForms";

beforeEach(() => {
  vi.resetAllMocks();
  window.history.replaceState(null, "", "/account");
});

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

async function fillRegister() {
  fireEvent.click(screen.getByRole("tab", { name: "রেজিস্টার" }));
  await screen.findByLabelText("আপনার নাম");
  type("আপনার নাম", "রহিম উদ্দিন");
  type("মোবাইল নম্বর", "01712345678");
  type("ইমেইল", "rahim@example.com");
  type("পাসওয়ার্ড", "secret12");
  type("পাসওয়ার্ড আবার লিখুন", "secret12");
  fireEvent.click(screen.getByRole("checkbox"));
  press("অ্যাকাউন্ট খুলুন");
}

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
    expect(h.register).not.toHaveBeenCalled();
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

  it("login validates the email", async () => {
    render(<AuthForms />);
    type("ইমেইল", "123");
    press("লগইন করুন");
    expect(await screen.findByText("সঠিক ইমেইল দিন")).toBeInTheDocument();
  });

  it("registering asks for the emailed code, then signs in", async () => {
    h.register.mockResolvedValue({ ok: true, data: { step: "code", email: "rahim@example.com" } });
    h.verifyRegistration.mockResolvedValue({ ok: true, data: null });
    render(<AuthForms />);
    await fillRegister();
    const code = await screen.findByLabelText("ইমেইলের কোড");
    expect(screen.getByText("rahim@example.com")).toBeInTheDocument();
    expect(code).toHaveAttribute("autocomplete", "one-time-code");
    expect(code).toHaveAttribute("inputmode", "numeric");
    fireEvent.change(code, { target: { value: "482913" } });
    press("নিশ্চিত করুন");
    await waitFor(() => expect(h.verifyRegistration).toHaveBeenCalledWith({ email: "rahim@example.com", code: "482913", password: "secret12" }));
    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/dashboard"));
  });

  it("shows why a code was refused", async () => {
    h.register.mockResolvedValue({ ok: true, data: { step: "code", email: "rahim@example.com" } });
    h.verifyRegistration.mockResolvedValue({ ok: false, error: "কোডটি ভুল" });
    render(<AuthForms />);
    await fillRegister();
    fireEvent.change(await screen.findByLabelText("ইমেইলের কোড"), { target: { value: "000000" } });
    press("নিশ্চিত করুন");
    expect(await screen.findByText("কোডটি ভুল")).toBeInTheDocument();
  });

  it("a new code can be asked for only after a minute", async () => {
    h.register.mockResolvedValue({ ok: true, data: { step: "code", email: "rahim@example.com" } });
    render(<AuthForms />);
    await fillRegister();
    await screen.findByLabelText("ইমেইলের কোড");
    expect(screen.getByRole("button", { name: /নতুন কোড/ })).toBeDisabled();
  });

  it("login shows the server's message and follows a same-site next address", async () => {
    window.history.replaceState(null, "", "/account?next=/checkout");
    h.login.mockResolvedValueOnce({ ok: false, error: "ইমেইল বা পাসওয়ার্ড ভুল" }).mockResolvedValueOnce({ ok: true, data: { step: "done" } });
    render(<AuthForms />);
    type("ইমেইল", "a@b.co");
    type("পাসওয়ার্ড", "x");
    press("লগইন করুন");
    expect(await screen.findByText("ইমেইল বা পাসওয়ার্ড ভুল")).toBeInTheDocument();
    press("লগইন করুন");
    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/checkout"));
  });

  it("forgotten password: email, then code and new password", async () => {
    h.requestReset.mockResolvedValue({ ok: true, data: { email: "a@b.co" } });
    h.resetPassword.mockResolvedValue({ ok: true, data: null });
    render(<AuthForms />);
    press("পাসওয়ার্ড ভুলে গেছেন?");
    await screen.findByRole("button", { name: "কোড পাঠান" });
    type("ইমেইল", "a@b.co");
    press("কোড পাঠান");
    fireEvent.change(await screen.findByLabelText("ইমেইলের কোড"), { target: { value: "482913" } });
    type("নতুন পাসওয়ার্ড", "newpass12");
    press("পাসওয়ার্ড বদলান");
    await waitFor(() => expect(h.resetPassword).toHaveBeenCalledWith({ email: "a@b.co", code: "482913", password: "newpass12" }));
    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/dashboard"));
  });

  it("remembers the visitor unless they untick it", async () => {
    h.login.mockResolvedValue({ ok: true, data: { step: "done" } });
    render(<AuthForms />);
    const box = screen.getByRole("checkbox", { name: /মনে রাখুন/ });
    expect(box).toBeChecked();
    fireEvent.click(box);
    type("ইমেইল", "rahim@example.com");
    type("পাসওয়ার্ড", "secret12");
    press("লগইন করুন");
    await waitFor(() => expect(h.login).toHaveBeenCalledWith({ email: "rahim@example.com", password: "secret12", remember: false }));
    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/dashboard"));
  });
  it("takes an admin to the panel, unless another page was asked for", async () => {
    h.login.mockResolvedValue({ ok: true, data: { step: "done", admin: true } });
    render(<AuthForms />);
    type("ইমেইল", "a@example.com");
    type("পাসওয়ার্ড", "secret12");
    press("লগইন করুন");
    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/admin"));
  });
});
