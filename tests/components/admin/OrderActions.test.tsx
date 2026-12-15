import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: toast }));
const act = vi.hoisted(() => ({ changeStatus: vi.fn(), saveNote: vi.fn() }));
vi.mock("@/lib/admin/actions/orders", () => act);
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

import { OrderActions } from "@/components/admin/OrderActions";

beforeEach(() => {
  act.changeStatus.mockReset().mockResolvedValue({ ok: true, data: null });
  toast.error.mockReset();
  refresh.mockReset();
});

describe("OrderActions", () => {
  it("offers only the next step", async () => {
    render(<OrderActions id="o1" status="confirmed" />);
    fireEvent.click(screen.getByRole("button", { name: "কুরিয়ারে দেওয়া হয়েছে" }));
    await waitFor(() => expect(act.changeStatus).toHaveBeenCalledWith("o1", "confirmed", "shipped"));
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });
  it("asks for a reason before cancelling", async () => {
    render(<OrderActions id="o1" status="pending" />);
    fireEvent.click(screen.getByRole("button", { name: "অর্ডার বাতিল" }));
    expect(screen.getByRole("button", { name: "বাতিল করুন" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "ক্রেতা ফোন ধরেননি" }));
    fireEvent.click(screen.getByRole("button", { name: "বাতিল করুন" }));
    await waitFor(() => expect(act.changeStatus).toHaveBeenCalledWith("o1", "pending", "cancelled", "ক্রেতা ফোন ধরেননি"));
  });
  it("shows the real state after a refusal", async () => {
    act.changeStatus.mockResolvedValue({ ok: false, error: "অর্ডারটি এখন বাতিল" });
    render(<OrderActions id="o1" status="pending" />);
    fireEvent.click(screen.getByRole("button", { name: "অর্ডার কনফার্ম" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("অর্ডারটি এখন বাতিল"));
    expect(refresh).toHaveBeenCalled();
  });
  it("has nothing to offer once delivered", () => {
    const { container } = render(<OrderActions id="o1" status="delivered" />);
    expect(container.querySelector("button")).toBeNull();
  });
});
