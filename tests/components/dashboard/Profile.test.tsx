import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: toast }));
vi.mock("@/lib/utils/image", () => ({ resizeImage: vi.fn(async () => new Blob(["x"], { type: "image/webp" })) }));

const server = vi.hoisted(() => ({ saveProfile: vi.fn(), saveAvatar: vi.fn() }));
const auth = vi.hoisted(() => ({ changePassword: vi.fn() }));
vi.mock("@/lib/actions/account", () => server);
vi.mock("@/lib/auth/actions", () => auth);

import { ProfileCard } from "@/components/dashboard/DashboardSidebar";
import { ProfileView } from "@/components/dashboard/ProfileView";
import { useProfileStore } from "@/store/profile";
import { useSessionStore } from "@/store/session";

const file = (type: string, size = 1000) => {
  const f = new File(["x"], "me.png", { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
};

beforeEach(() => {
  useProfileStore.setState({ profile: null, avatar: null });
  useSessionStore.setState({ status: "member", email: "rahim@example.com", isAdmin: false });
  server.saveProfile.mockReset().mockResolvedValue({ ok: true, data: null });
  server.saveAvatar.mockReset().mockImplementation(async (f: FormData) => ({ ok: true, data: { url: f.get("file") ? "https://img.test/a" : null } }));
  auth.changePassword.mockReset().mockResolvedValue({ ok: true, data: null });
  toast.mockClear();
  toast.success.mockClear();
  toast.error.mockClear();
});

describe("Profile details", () => {
  it("saves gender and date of birth along with name and phone; the login email cannot be edited", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    expect(screen.getByLabelText(/ইমেইল/)).toHaveValue("rahim@example.com");
    expect(screen.getByLabelText(/ইমেইল/)).toHaveAttribute("readonly");
    fireEvent.click(screen.getByRole("radio", { name: "পুরুষ" }));
    fireEvent.click(screen.getByLabelText(/জন্মতারিখ/));
    fireEvent.click(within(screen.getByRole("listbox", { name: "বছর" })).getByRole("option", { name: "1995" }));
    fireEvent.click(within(screen.getByRole("listbox", { name: "মাস" })).getByRole("option", { name: "এপ্রিল" }));
    fireEvent.click(within(screen.getByRole("listbox", { name: "দিন" })).getByRole("option", { name: "20" }));
    fireEvent.click(screen.getByRole("button", { name: "ঠিক আছে" }));
    fireEvent.click(screen.getByRole("button", { name: /^সেভ করুন/ }));
    await waitFor(() =>
      expect(useProfileStore.getState().profile).toMatchObject({ name: "রহিম উদ্দিন", phone: "01712345678", gender: "male", birthDate: "1995-04-20" }),
    );
    expect(server.saveProfile).toHaveBeenCalledWith(expect.objectContaining({ name: "রহিম উদ্দিন", birthDate: "1995-04-20" }));
  });

  it("says so when saving fails and keeps the old details", async () => {
    server.saveProfile.mockResolvedValue({ ok: false, error: "সার্ভারে সমস্যা" });
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    fireEvent.click(screen.getByRole("button", { name: /^সেভ করুন/ }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("সার্ভারে সমস্যা"));
    expect(useProfileStore.getState().profile).toBeNull();
  });
});

describe("Profile photo", () => {
  it("uploads a photo, shows it in the sidebar card, and can remove it", async () => {
    render(<><ProfileView /><ProfileCard /></>);
    fireEvent.change(screen.getByLabelText("প্রোফাইল ছবি"), { target: { files: [file("image/png")] } });
    await waitFor(() => expect(useProfileStore.getState().avatar).toBe("https://img.test/a"));
    expect(screen.getAllByRole("img", { name: "প্রোফাইল ছবি" }).length).toBeGreaterThanOrEqual(2);
    fireEvent.click(screen.getByRole("button", { name: /ছবি সরান/ }));
    await waitFor(() => expect(useProfileStore.getState().avatar).toBeNull());
  });

  it("refuses files that are not images or are larger than 5MB", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("প্রোফাইল ছবি"), { target: { files: [file("application/pdf")] } });
    expect(await screen.findByText(/JPG, PNG বা WebP ছবি দিন/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("প্রোফাইল ছবি"), { target: { files: [file("image/jpeg", 6 * 1024 * 1024)] } });
    expect(await screen.findByText(/5MB-এর চেয়ে ছোট/)).toBeInTheDocument();
    expect(useProfileStore.getState().avatar).toBeNull();
  });
});

describe("Change password", () => {
  it("validates the new password and its confirmation", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("নতুন পাসওয়ার্ড"), { target: { value: "short" } });
    fireEvent.change(screen.getByLabelText("নতুন পাসওয়ার্ড আবার দিন"), { target: { value: "different" } });
    fireEvent.click(screen.getByRole("button", { name: /পাসওয়ার্ড বদলান/ }));
    expect(await screen.findByText("বর্তমান পাসওয়ার্ড দিন")).toBeInTheDocument();
    expect(screen.getByText("কমপক্ষে 8 অক্ষর দিন")).toBeInTheDocument();
    expect(screen.getByText("দুটো পাসওয়ার্ড মেলেনি")).toBeInTheDocument();
  });

  const fillPasswords = () => {
    fireEvent.change(screen.getByLabelText("বর্তমান পাসওয়ার্ড"), { target: { value: "oldpass123" } });
    fireEvent.change(screen.getByLabelText("নতুন পাসওয়ার্ড"), { target: { value: "newpass123" } });
    fireEvent.change(screen.getByLabelText("নতুন পাসওয়ার্ড আবার দিন"), { target: { value: "newpass123" } });
    fireEvent.click(screen.getByRole("button", { name: /পাসওয়ার্ড বদলান/ }));
  };

  it("changes the password and empties the form", async () => {
    render(<ProfileView />);
    fillPasswords();
    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    expect(auth.changePassword).toHaveBeenCalledWith({ current: "oldpass123", next: "newpass123" });
    expect(screen.getByLabelText("বর্তমান পাসওয়ার্ড")).toHaveValue("");
  });

  it("shows a wrong current password next to its field", async () => {
    auth.changePassword.mockResolvedValue({ ok: false, error: "বর্তমান পাসওয়ার্ড ভুল", fields: { current: "বর্তমান পাসওয়ার্ড ভুল" } });
    render(<ProfileView />);
    fillPasswords();
    expect(await screen.findByText("বর্তমান পাসওয়ার্ড ভুল")).toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
  });
});
