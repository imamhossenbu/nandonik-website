import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => h }));

import { DataList } from "@/components/admin/DataList";
import { Filters, type FilterField } from "@/components/admin/Filters";
import { Tabs } from "@/components/admin/Tabs";

const FIELDS: FilterField[] = [
  { kind: "dates", label: "তারিখ" },
  { kind: "select", key: "district", label: "জেলা", options: [{ value: "", label: "সব জেলা" }, { value: "ঢাকা", label: "ঢাকা" }], more: true },
  { kind: "amount", label: "টাকা", top: 5000, more: true },
  { kind: "select", key: "sort", label: "সাজান", options: [{ value: "", label: "নতুন আগে" }, { value: "total", label: "বেশি টাকা আগে" }], plain: true },
];
const draw = (params = {}) => render(<Filters path="/admin/orders" params={params} search={{ label: "অর্ডার খুঁজুন", placeholder: "নাম বা মোবাইল" }} fields={FIELDS}>তালিকা</Filters>);
const went = () => decodeURIComponent(h.replace.mock.lastCall?.[0] ?? "");

describe("Filters", () => {
  beforeEach(() => { vi.useFakeTimers(); h.replace.mockReset(); h.push.mockReset(); return () => { vi.useRealTimers(); }; });

  it("searches while typing, once the typing stops, and keeps the other filters", () => {
    draw({ status: "pending", district: "ঢাকা" });
    const box = screen.getByLabelText("অর্ডার খুঁজুন");
    fireEvent.change(box, { target: { value: "রহি" } });
    fireEvent.change(box, { target: { value: "রহিম" } });
    expect(h.replace).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(400); });
    expect(h.replace).toHaveBeenCalledTimes(1);
    expect(went()).toBe("/admin/orders?status=pending&district=ঢাকা&q=রহিম");
  });

  it("does not lose text that is still being typed when another filter changes", () => {
    draw();
    fireEvent.change(screen.getByLabelText("অর্ডার খুঁজুন"), { target: { value: "রহিম" } });
    fireEvent.click(screen.getByRole("combobox", { name: "সাজান" }));
    fireEvent.click(screen.getByRole("option", { name: "বেশি টাকা আগে" }));
    expect(went()).toBe("/admin/orders?q=রহিম&sort=total");
    act(() => { vi.advanceTimersByTime(400); });
    expect(h.replace).toHaveBeenCalledTimes(1);
  });

  it("shows every active filter as a chip that removes it, but not the order of the list", () => {
    draw({ q: "রহিম", district: "ঢাকা", from: "2026-12-01", to: "2026-12-07", min: "500", sort: "total", status: "pending" });
    expect(screen.getByRole("button", { name: "“রহিম” সরান" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1 – 7 ডিসেম্বর 2026 সরান" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /বেশি টাকা আগে সরান/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "৳500 থেকে সরান" }));
    expect(went()).not.toContain("min=");
    expect(went()).toContain("district=ঢাকা");
    fireEvent.click(screen.getByRole("button", { name: "সব মুছুন" }));
    expect(went()).toBe("/admin/orders?sort=total&status=pending");
  });

  it("opens the further filters on request, and says how many of them are on", () => {
    draw({ district: "ঢাকা" });
    const more = screen.getByRole("button", { name: /ফিল্টার/ });
    expect(more).toHaveTextContent("1");
    expect(screen.queryByRole("slider", { name: "কমপক্ষে" })).not.toBeInTheDocument();
    fireEvent.click(more);
    fireEvent.keyDown(screen.getByRole("slider", { name: "কমপক্ষে" }), { key: "PageUp" });
    fireEvent.keyUp(screen.getByRole("slider", { name: "কমপক্ষে" }), { key: "PageUp" });
    expect(went()).toMatch(/min=\d+/);
    expect(went()).not.toContain("max=");
  });
});

describe("DataList rows", () => {
  const list = (tap = vi.fn()) => {
    render(<DataList label="অর্ডার" rows={[{ id: "1" }]} rowKey={(r) => r.id} href={(r) => `/o/${r.id}`} empty="" columns={[{ header: "নাম", cell: () => <span>রহিম</span> }, { header: "কাজ", cell: () => <button onClick={tap}>কনফার্ম</button> }]} card={() => <span>কার্ড</span>} />);
    return tap;
  };
  beforeEach(() => { h.push.mockReset(); });
  it("open from anywhere on the row", () => {
    list();
    fireEvent.click(screen.getByText("রহিম"));
    expect(h.push).toHaveBeenCalledWith("/o/1");
  });
  it("leave buttons inside the row alone", () => {
    const tap = list();
    fireEvent.click(screen.getByRole("button", { name: "কনফার্ম" }));
    expect(tap).toHaveBeenCalled();
    expect(h.push).not.toHaveBeenCalled();
  });
});

describe("Tabs", () => {
  it("marks the tapped tab at once, before the list has loaded", () => {
    render(<Tabs label="অবস্থা" tabs={[{ href: "#a", text: "সব", active: true }, { href: "#b", text: "বাতিল", active: false }]} />);
    fireEvent.click(screen.getByRole("link", { name: "বাতিল" }));
    expect(screen.getByRole("link", { name: "বাতিল" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("link", { name: "সব" })).not.toHaveAttribute("aria-current");
  });
});
