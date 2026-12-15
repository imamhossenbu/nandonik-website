import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const success = vi.fn();
vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: (m: string) => success(m), error: vi.fn() }) }));
const send = vi.hoisted(() => vi.fn());
vi.mock("@/lib/actions/contact", () => ({ sendContactMessage: send }));

import { ContactForm } from "@/components/info/ContactForm";

describe("ContactForm", () => {
  it("validates required fields", async () => {
    render(<ContactForm />);
    fireEvent.click(screen.getByRole("button", { name: /বার্তা পাঠান/ }));
    expect(await screen.findByText("নাম লিখুন")).toBeInTheDocument();
    expect(screen.getByText("সঠিক মোবাইল নম্বর দিন")).toBeInTheDocument();
    expect(screen.getByText("বার্তা কমপক্ষে 10 অক্ষরের লিখুন")).toBeInTheDocument();
  });

  it("sends a valid message and clears the form", async () => {
    send.mockResolvedValue({ ok: true, data: null });
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
    const topic = screen.getByLabelText("বিষয়");
    expect(topic).toHaveTextContent("অর্ডার সংক্রান্ত");
    expect(topic).not.toHaveTextContent("অন্যান্য");
    expect(document.querySelector("select")).toBeNull();
    fireEvent.click(topic);
    fireEvent.click(screen.getByRole("option", { name: /ডেলিভারি/ }));
    expect(topic).toHaveTextContent("ডেলিভারি");
    fireEvent.change(screen.getByLabelText("বার্তা"), { target: { value: "আমার অর্ডার কবে আসবে জানতে চাই" } });
    fireEvent.click(screen.getByRole("button", { name: /বার্তা পাঠান/ }));
    await waitFor(() => expect(success).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByLabelText("বার্তা")).toHaveValue(""));
  });

  it("keeps the message and says so when it was not saved", async () => {
    success.mockReset();
    send.mockResolvedValue({ ok: false, error: "বার্তা পাঠানো যায়নি" });
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
    fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "০১৭১২৩৪৫৬৭৮" } });
    fireEvent.change(screen.getByLabelText("বার্তা"), { target: { value: "আমার অর্ডার কবে আসবে জানতে চাই" } });
    fireEvent.click(screen.getByRole("button", { name: /বার্তা পাঠান/ }));
    expect(await screen.findByText("বার্তা পাঠানো যায়নি")).toBeInTheDocument();
    expect(screen.getByLabelText("বার্তা")).toHaveValue("আমার অর্ডার কবে আসবে জানতে চাই");
    expect(success).not.toHaveBeenCalled();
  });
});
