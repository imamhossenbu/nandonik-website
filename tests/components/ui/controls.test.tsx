import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "@/components/ui/Checkbox";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { Segmented } from "@/components/ui/Segmented";

describe("Checkbox", () => {
  it("is a real checkbox with its own look", () => {
    const change = vi.fn();
    render(<label><Checkbox checked={false} onChange={change} /> রাজি</label>);
    fireEvent.click(screen.getByRole("checkbox", { name: "রাজি" }));
    expect(change).toHaveBeenCalled();
  });
});

describe("Segmented", () => {
  it("picks one of several and tells a screen reader which", () => {
    const pick = vi.fn();
    render(<Segmented label="ধরন" value="a" options={[{ value: "a", label: "এক" }, { value: "b", label: "দুই" }]} onChange={pick} />);
    expect(screen.getByRole("radio", { name: "এক" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "দুই" }));
    expect(pick).toHaveBeenCalledWith("b");
  });
  it("moves with the arrow keys", () => {
    const pick = vi.fn();
    render(<Segmented label="ধরন" value="b" options={[{ value: "a", label: "এক" }, { value: "b", label: "দুই" }]} onChange={pick} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "দুই" }), { key: "ArrowRight" });
    expect(pick).toHaveBeenCalledWith("a");
  });
});

describe("DateTimePicker", () => {
  function Box() {
    const [v, setV] = useState("2026-12-15T16:05");
    return <><label htmlFor="d">শুরু</label><DateTimePicker id="d" value={v} onChange={setV} /><output>{v}</output></>;
  }
  it("shows the moment in words and changes the day, hour and half of the day", () => {
    render(<Box />);
    fireEvent.click(screen.getByLabelText("শুরু"));
    expect(screen.getByLabelText("শুরু")).toHaveTextContent("15 ডিসেম্বর 2026, 4:05 PM");
    const box = screen.getByRole("dialog");
    fireEvent.click(within(box).getByRole("button", { name: "20 ডিসেম্বর 2026" }));
    expect(screen.getByRole("status")).toHaveTextContent("2026-12-20T16:05");
    fireEvent.click(within(box).getByRole("button", { name: "ঘণ্টা বাড়ান" }));
    expect(screen.getByRole("status")).toHaveTextContent("2026-12-20T17:05");
    fireEvent.click(within(box).getByRole("radio", { name: "AM" }));
    expect(screen.getByRole("status")).toHaveTextContent("2026-12-20T05:05");
  });
  it("turns to another month and closes with Escape", async () => {
    render(<Box />);
    fireEvent.click(screen.getByLabelText("শুরু"));
    fireEvent.click(screen.getByRole("button", { name: "পরের মাস" }));
    fireEvent.click(screen.getByRole("button", { name: "1 জানুয়ারি 2027" }));
    expect(screen.getByRole("status")).toHaveTextContent("2027-01-01T16:05");
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});

describe("DateRangePicker", () => {
  const open = (props: Partial<React.ComponentProps<typeof DateRangePicker>> = {}) => {
    const change = vi.fn();
    render(<DateRangePicker label="তারিখ" from="" to="" today="2026-12-15" onChange={change} {...props} />);
    fireEvent.click(screen.getByRole("button", { name: /তারিখ/ }));
    return change;
  };
  it("takes two days, in either order", () => {
    const change = open();
    fireEvent.click(screen.getByRole("button", { name: "10 ডিসেম্বর 2026" }));
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "4 ডিসেম্বর 2026" }));
    expect(change).toHaveBeenCalledWith("2026-12-04", "2026-12-10");
  });
  it("offers ready ranges", () => {
    const change = open();
    fireEvent.click(screen.getByRole("button", { name: "গত মাস" }));
    expect(change).toHaveBeenCalledWith("2026-11-01", "2026-11-30");
  });
  it("does not offer days that have not come yet", () => {
    open();
    expect(screen.getByRole("button", { name: "16 ডিসেম্বর 2026" })).toBeDisabled();
  });
  it("clears", () => {
    const change = open({ from: "2026-12-01", to: "2026-12-05" });
    fireEvent.click(screen.getByRole("button", { name: "তারিখ মুছুন" }));
    expect(change).toHaveBeenCalledWith("", "");
  });
});

describe("RangeSlider", () => {
  const draw = (props: Partial<React.ComponentProps<typeof RangeSlider>> = {}) => {
    const commit = vi.fn();
    render(<RangeSlider min={100} max={1100} step={50} value={[100, 1100]} labels={["কম", "বেশি"]} format={(n) => `৳${n}`} onCommit={commit} {...props} />);
    return commit;
  };
  it("has two handles that say their value", () => {
    draw({ value: [300, 800] });
    expect(screen.getByRole("slider", { name: "কম" })).toHaveAttribute("aria-valuetext", "৳300");
    expect(screen.getByRole("slider", { name: "বেশি" })).toHaveAttribute("aria-valuenow", "800");
  });
  it("moves with the keyboard and commits when the key is released", () => {
    const commit = draw();
    const low = screen.getByRole("slider", { name: "কম" });
    fireEvent.keyDown(low, { key: "ArrowRight" });
    fireEvent.keyDown(low, { key: "ArrowRight" });
    expect(commit).not.toHaveBeenCalled();
    fireEvent.keyUp(low, { key: "ArrowRight" });
    expect(commit).toHaveBeenCalledWith([200, 1100]);
  });
  it("never lets the handles cross", () => {
    const commit = draw({ value: [1050, 1100] });
    const low = screen.getByRole("slider", { name: "কম" });
    fireEvent.keyDown(low, { key: "End" });
    fireEvent.keyUp(low, { key: "End" });
    expect(commit).toHaveBeenCalledWith([1100, 1100]);
  });
});

describe("ColorPicker", () => {
  it("picks a swatch or takes a code", () => {
    const pick = vi.fn();
    render(<ColorPicker label="রং" value="#1f2937" onChange={pick} />);
    fireEvent.click(screen.getByRole("button", { name: "রং" }));
    fireEvent.click(screen.getByRole("button", { name: "সাদা" }));
    expect(pick).toHaveBeenCalledWith("#ffffff");
    const code = screen.getByLabelText("রঙের কোড");
    fireEvent.change(code, { target: { value: "zzz" } });
    expect(pick).toHaveBeenCalledTimes(1);
    fireEvent.change(code, { target: { value: "#AB12cd" } });
    expect(pick).toHaveBeenLastCalledWith("#ab12cd");
  });
});
