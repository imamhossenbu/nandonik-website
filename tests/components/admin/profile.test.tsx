import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: toast }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }), usePathname: () => "/admin/profile" }));
const h = vi.hoisted(() => ({ saveMyProfile: vi.fn(), sendMyEmailCode: vi.fn(), changeMyEmail: vi.fn(), changePassword: vi.fn(), saveAvatar: vi.fn(), logout: vi.fn() }));
vi.mock("@/lib/admin/actions/profile", () => h);
vi.mock("@/lib/auth/actions", () => h);
vi.mock("@/lib/actions/account", () => h);
import { AdminNavView } from "@/components/admin/AdminNav";
import { AdminProfile } from "@/components/admin/AdminProfile";

const me = { name: "রহিম উদ্দিন", phone: "01712345678", email: "old@shop.test", avatar: null };
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
beforeEach(() => { for (const f of Object.values(h)) f.mockReset().mockResolvedValue({ ok: true, data: null }); });

it("the menu leads to the profile page and shows who is signed in", () => {
  render(<AdminNavView pathname="/admin/profile" counts={{ pending: 0, unread: 0, reviews: 0 }} me={me} />);
  const link = screen.getByRole("link", { name: /রহিম উদ্দিন/ });
  expect(link).toHaveAttribute("href", "/admin/profile");
  expect(link).toHaveAttribute("aria-current", "page");
  fireEvent.click(screen.getByRole("button", { name: /আরও/ }));
  expect(screen.getByRole("link", { name: "আমার প্রোফাইল" })).toHaveAttribute("href", "/admin/profile");
});
it("saves the name and mobile", async () => {
  render(<AdminProfile me={me} />);
  type("আপনার নাম", "করিম মিয়া");
  fireEvent.click(screen.getByRole("button", { name: "সেভ করুন" }));
  await waitFor(() => expect(h.saveMyProfile).toHaveBeenCalledWith({ name: "করিম মিয়া", phone: "01712345678" }));
});
it("changes the password from the admin panel", async () => {
  render(<AdminProfile me={me} />);
  type("বর্তমান পাসওয়ার্ড", "oldpass123");
  type("নতুন পাসওয়ার্ড", "newpass123");
  type("নতুন পাসওয়ার্ড আবার দিন", "newpass123");
  fireEvent.click(screen.getByRole("button", { name: /পাসওয়ার্ড বদলান/ }));
  await waitFor(() => expect(h.changePassword).toHaveBeenCalledWith({ current: "oldpass123", next: "newpass123" }));
});
it("changes the login email in two steps: password, then the code from the new inbox", async () => {
  h.sendMyEmailCode.mockResolvedValue({ ok: true, data: { token: "t1", email: "new@shop.test" } });
  render(<AdminProfile me={me} />);
  expect(screen.getByText("old@shop.test")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "ইমেইল বদলান" }));
  type("নতুন ইমেইল", "new@shop.test");
  type("আপনার পাসওয়ার্ড", "oldpass123");
  fireEvent.click(screen.getByRole("button", { name: "কোড পাঠান" }));
  await screen.findByLabelText("ইমেইলের কোড");
  expect(h.sendMyEmailCode).toHaveBeenCalledWith({ email: "new@shop.test", password: "oldpass123" });
  type("ইমেইলের কোড", "123456");
  fireEvent.click(screen.getByRole("button", { name: "ইমেইল নিশ্চিত করুন" }));
  await waitFor(() => expect(h.changeMyEmail).toHaveBeenCalledWith({ email: "new@shop.test", code: "123456", token: "t1" }));
  await waitFor(() => expect(screen.queryByLabelText("ইমেইলের কোড")).toBeNull());
});
it("shows a wrong password under its box and stays on the first step", async () => {
  h.sendMyEmailCode.mockResolvedValue({ ok: false, error: "পাসওয়ার্ড ভুল", fields: { password: "পাসওয়ার্ড ভুল" } });
  render(<AdminProfile me={me} />);
  fireEvent.click(screen.getByRole("button", { name: "ইমেইল বদলান" }));
  type("নতুন ইমেইল", "new@shop.test");
  type("আপনার পাসওয়ার্ড", "nope");
  fireEvent.click(screen.getByRole("button", { name: "কোড পাঠান" }));
  expect(await screen.findByText("পাসওয়ার্ড ভুল")).toBeInTheDocument();
  expect(screen.queryByLabelText("ইমেইলের কোড")).toBeNull();
});
