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

const wheel = (name: string) => screen.getByRole("listbox", { name });
const option = (wheelName: string, text: string) => within(wheel(wheelName)).getByRole("option", { name: text });

describe("BirthDatePicker (wheel)", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 14));
  });
  afterEach(() => vi.useRealTimers());

  it("shows a placeholder when empty", () => {
    render(<Harness />);
    expect(screen.getByRole("button", { name: /তারিখ বেছে নিন/ })).toBeInTheDocument();
  });

  it("turns day, month and year wheels and saves on ঠিক আছে", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /তারিখ বেছে নিন/ }));
    expect(screen.getByRole("dialog", { name: "জন্মতারিখ বেছে নিন" })).toBeInTheDocument();

    fireEvent.click(option("বছর", "1995"));
    fireEvent.click(option("মাস", "মার্চ"));
    fireEvent.click(option("দিন", "12"));
    expect(option("দিন", "12")).toHaveAttribute("aria-selected", "true");
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "ঠিক আছে" }));
    expect(onChange).toHaveBeenLastCalledWith("1995-03-12");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /12 মার্চ 1995/ })).toBeInTheDocument();
  });

  it("বাতিল leaves the value unchanged", () => {
    const onChange = vi.fn();
    render(<Harness initial="1995-03-12" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /12 মার্চ 1995/ }));
    expect(option("দিন", "12")).toHaveAttribute("aria-selected", "true");
    fireEvent.click(option("দিন", "20"));
    fireEvent.click(screen.getByRole("button", { name: "বাতিল" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /12 মার্চ 1995/ })).toBeInTheDocument();
  });

  it("shortens the day when the month is shorter", () => {
    render(<Harness initial="1995-01-31" />);
    fireEvent.click(screen.getByRole("button", { name: /31 জানুয়ারি 1995/ }));
    fireEvent.click(option("মাস", "ফেব্রুয়ারি"));
    expect(option("দিন", "28")).toHaveAttribute("aria-selected", "true");
    expect(within(wheel("দিন")).queryByRole("option", { name: "29" })).not.toBeInTheDocument();
  });

  it("does not allow a date after today", () => {
    render(<Harness initial="2026-12-01" />);
    fireEvent.click(screen.getByRole("button", { name: /1 ডিসেম্বর 2026/ }));
    expect(within(wheel("বছর")).queryByRole("option", { name: "2027" })).not.toBeInTheDocument();
    expect(option("দিন", "15")).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(option("দিন", "15"));
    expect(option("দিন", "1")).toHaveAttribute("aria-selected", "true");
  });

  it("moves a wheel with the arrow keys", () => {
    render(<Harness initial="1995-03-12" />);
    fireEvent.click(screen.getByRole("button", { name: /12 মার্চ 1995/ }));
    fireEvent.keyDown(wheel("দিন"), { key: "ArrowDown" });
    expect(option("দিন", "13")).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(wheel("মাস"), { key: "ArrowUp" });
    expect(option("মাস", "ফেব্রুয়ারি")).toHaveAttribute("aria-selected", "true");
  });

  it("loops day and month wheels like iOS (no empty space above the first row)", () => {
    render(<Harness initial="1995-01-01" />);
    fireEvent.click(screen.getByRole("button", { name: /1 জানুয়ারি 1995/ }));
    fireEvent.keyDown(wheel("মাস"), { key: "ArrowUp" });
    expect(option("মাস", "ডিসেম্বর")).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(wheel("দিন"), { key: "ArrowUp" });
    expect(option("দিন", "31")).toHaveAttribute("aria-selected", "true");
    // Rows from the neighbouring loop are drawn but hidden from screen readers.
    expect(within(wheel("মাস")).getAllByText("নভেম্বর", { ignore: "[role=option]" }).length).toBeGreaterThan(0);
  });

  it("can clear a saved date", () => {
    const onChange = vi.fn();
    render(<Harness initial="1995-03-12" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /12 মার্চ 1995/ }));
    fireEvent.click(screen.getByRole("button", { name: "মুছে দিন" }));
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
