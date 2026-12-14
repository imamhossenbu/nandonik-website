import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Faq } from "@/components/info/Faq";

const ITEMS = [
  { q: "প্রশ্ন এক?", a: "উত্তর এক" },
  { q: "প্রশ্ন দুই?", a: "উত্তর দুই" },
];

describe("Faq", () => {
  it("is an accessible accordion that opens one answer at a time", async () => {
    render(<Faq items={ITEMS} />);
    const first = screen.getByRole("button", { name: "প্রশ্ন এক?" });
    const second = screen.getByRole("button", { name: "প্রশ্ন দুই?" });
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("উত্তর এক")).toBeInTheDocument();
    expect(screen.queryByText("উত্তর দুই")).not.toBeInTheDocument();

    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("উত্তর দুই")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("উত্তর এক")).not.toBeInTheDocument());

    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-expanded", "false");
  });
});
