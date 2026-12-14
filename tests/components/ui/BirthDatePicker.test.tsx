import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BirthDatePicker } from "@/components/ui/BirthDatePicker";

function Harness({ initial = "", onChange }: { initial?: string; onChange?: (v: string) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <BirthDatePicker
      id="birthDate"
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
    />
  );
}

describe("BirthDatePicker", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 14));
  });
  afterEach(() => vi.useRealTimers());

  it("shows a placeholder when empty", () => {
    render(<Harness />);
    expect(screen.getByRole("button", { name: /তারিখ বেছে নিন/ })).toBeInTheDocument();
  });

  it("picks year, then month, then day and writes YYYY-MM-DD", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /তারিখ বেছে নিন/ }));
    const dialog = screen.getByRole("dialog", { name: "জন্মতারিখ বেছে নিন" });

    fireEvent.click(within(dialog).getByRole("button", { name: "1995" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "মার্চ" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "12 মার্চ 1995" }));

    expect(onChange).toHaveBeenLastCalledWith("1995-03-12");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /12 মার্চ 1995/ })).toBeInTheDocument();
  });

  it("pages through years and blocks future years", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /তারিখ বেছে নিন/ }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).queryByRole("button", { name: "1985" })).not.toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "আগের বছরগুলো" }));
    expect(within(dialog).getByRole("button", { name: "1985" })).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "পরের বছরগুলো" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "পরের বছরগুলো" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "পরের বছরগুলো" }));
    expect(within(dialog).getByRole("button", { name: "পরের বছরগুলো" })).toBeDisabled();
    expect(within(dialog).getByRole("button", { name: "2026" })).toBeEnabled();
    expect(within(dialog).getByRole("button", { name: "2027" })).toBeDisabled();
  });

  it("blocks days after today", () => {
    render(<Harness initial="2026-12-01" />);
    fireEvent.click(screen.getByRole("button", { name: /1 ডিসেম্বর 2026/ }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("button", { name: "14 ডিসেম্বর 2026" })).toBeEnabled();
    expect(within(dialog).getByRole("button", { name: "15 ডিসেম্বর 2026" })).toBeDisabled();
  });

  it("opens on the saved month and can clear the date", () => {
    const onChange = vi.fn();
    render(<Harness initial="1995-03-12" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /12 মার্চ 1995/ }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("button", { name: "12 মার্চ 1995" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(within(dialog).getByRole("button", { name: "মুছে দিন" }));
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(screen.getByRole("button", { name: /তারিখ বেছে নিন/ })).toBeInTheDocument();
  });

  it("closes on Escape", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /তারিখ বেছে নিন/ }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
