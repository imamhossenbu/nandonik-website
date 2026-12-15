import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const track = vi.hoisted(() => vi.fn());
vi.mock("@/lib/actions/orders", () => ({ trackOrder: track }));

import { TrackOrder } from "@/components/orders/TrackOrder";
import { makeOrder } from "./fixtures";

describe("TrackOrder", () => {
  beforeEach(() => track.mockReset().mockImplementation(async (_n: string, phone: string) => ({ ok: true, data: phone === "01712345678" ? makeOrder() : null })));

  it("finds an order by number and phone and shows its progress", async () => {
    render(<TrackOrder />);
    fireEvent.change(screen.getByLabelText("অর্ডার নম্বর"), { target: { value: "ndk-123456" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    fireEvent.click(screen.getByRole("button", { name: /ট্র্যাক করুন/ }));
    expect(await screen.findByRole("heading", { name: /NDK-123456/ })).toBeInTheDocument();
    expect(screen.getByText("অর্ডার গৃহীত")).toBeInTheDocument();
    expect(screen.getByText("মিশক আম্বার আতর")).toBeInTheDocument();
  });

  it("says so when nothing matches", async () => {
    render(<TrackOrder />);
    fireEvent.change(screen.getByLabelText("অর্ডার নম্বর"), { target: { value: "NDK-123456" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01999999999" } });
    fireEvent.click(screen.getByRole("button", { name: /ট্র্যাক করুন/ }));
    expect(await screen.findByText("অর্ডার পাওয়া যায়নি")).toBeInTheDocument();
  });

  it("validates the inputs", async () => {
    render(<TrackOrder />);
    fireEvent.click(screen.getByRole("button", { name: /ট্র্যাক করুন/ }));
    expect(await screen.findByText("অর্ডার নম্বর লিখুন")).toBeInTheDocument();
    expect(screen.getByText("সঠিক মোবাইল নম্বর দিন")).toBeInTheDocument();
  });

  it("shows the server's message when there were too many tries", async () => {
    track.mockResolvedValue({ ok: false, error: "একটু পরে আবার চেষ্টা করুন" });
    render(<TrackOrder />);
    fireEvent.change(screen.getByLabelText("অর্ডার নম্বর"), { target: { value: "NDK-123456" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    fireEvent.click(screen.getByRole("button", { name: /ট্র্যাক করুন/ }));
    expect(await screen.findByText("একটু পরে আবার চেষ্টা করুন")).toBeInTheDocument();
  });
});
