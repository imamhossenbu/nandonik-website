import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: toast }));
vi.mock("@/lib/utils/image", () => ({ resizeImage: vi.fn(async () => "data:image/webp;base64,AAAA") }));

import { ProfileCard } from "@/components/dashboard/DashboardSidebar";
import { ProfileView } from "@/components/dashboard/ProfileView";
import { useProfileStore } from "@/store/profile";

const file = (type: string, size = 1000) => {
  const f = new File(["x"], "me.png", { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
};

beforeEach(() => {
  useProfileStore.setState({ profile: null, avatar: null });
  toast.mockClear();
  toast.success.mockClear();
  toast.error.mockClear();
});

describe("Profile details", () => {
  it("saves email, gender and date of birth along with name and phone", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    fireEvent.change(screen.getByLabelText(/ইমেইল/), { target: { value: "rahim@example.com" } });
    fireEvent.click(screen.getByRole("radio", { name: "পুরুষ" }));
    fireEvent.click(screen.getByLabelText(/জন্মতারিখ/));
    fireEvent.click(within(screen.getByRole("listbox", { name: "বছর" })).getByRole("option", { name: "1995" }));
    fireEvent.click(within(screen.getByRole("listbox", { name: "মাস" })).getByRole("option", { name: "এপ্রিল" }));
    fireEvent.click(within(screen.getByRole("listbox", { name: "দিন" })).getByRole("option", { name: "20" }));
    fireEvent.click(screen.getByRole("button", { name: "ঠিক আছে" }));
    fireEvent.click(screen.getByRole("button", { name: /^সেভ করুন/ }));
    await waitFor(() =>
      expect(useProfileStore.getState().profile).toMatchObject({ name: "রহিম উদ্দিন", phone: "01712345678", email: "rahim@example.com", gender: "male", birthDate: "1995-04-20" }),
    );
  });

  it("rejects a malformed email", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText(/ইমেইল/), { target: { value: "rahim@" } });
    fireEvent.click(screen.getByRole("button", { name: /^সেভ করুন/ }));
    expect(await screen.findByText("সঠিক ইমেইল দিন")).toBeInTheDocument();
  });
});

describe("Profile photo", () => {
  it("uploads a photo, shows it in the sidebar card, and can remove it", async () => {
    render(<><ProfileView /><ProfileCard /></>);
    fireEvent.change(screen.getByLabelText("প্রোফাইল ছবি"), { target: { files: [file("image/png")] } });
    await waitFor(() => expect(useProfileStore.getState().avatar).toBe("data:image/webp;base64,AAAA"));
    expect(screen.getAllByRole("img", { name: "প্রোফাইল ছবি" }).length).toBeGreaterThanOrEqual(2);
    fireEvent.click(screen.getByRole("button", { name: /ছবি সরান/ }));
    expect(useProfileStore.getState().avatar).toBeNull();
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

  it("says honestly that password change works once accounts are live", async () => {
    render(<ProfileView />);
    fireEvent.change(screen.getByLabelText("বর্তমান পাসওয়ার্ড"), { target: { value: "oldpass123" } });
    fireEvent.change(screen.getByLabelText("নতুন পাসওয়ার্ড"), { target: { value: "newpass123" } });
    fireEvent.change(screen.getByLabelText("নতুন পাসওয়ার্ড আবার দিন"), { target: { value: "newpass123" } });
    fireEvent.click(screen.getByRole("button", { name: /পাসওয়ার্ড বদলান/ }));
    await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.stringContaining("অ্যাকাউন্ট চালু হলে"), expect.anything()));
    expect(toast.success).not.toHaveBeenCalled();
  });
});
