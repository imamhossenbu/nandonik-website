import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ saveSection: vi.fn(), resetSection: vi.fn(), saveLayout: vi.fn() }));
vi.mock("@/lib/admin/actions/content", () => m);
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock("@/lib/admin/upload", () => ({ uploadPhoto: vi.fn() }));

import { HomeManager } from "@/components/admin/home/HomeManager";
import { SectionEditor } from "@/components/admin/home/SectionEditor";
import { DEFAULTS } from "@/lib/content/defaults";

const links = [{ value: "/shop", label: "সব পণ্য" }];
const editor = (k: "faq" | "cta" | "trust", changed = false) => render(<SectionEditor section={k} initial={DEFAULTS[k]} changed={changed} links={links} categories={[{ value: "attar", label: "আতর" }]} />);

beforeEach(() => {
  for (const f of Object.values(m)) f.mockReset().mockResolvedValue({ ok: true, data: null });
});

describe("home page manager", () => {
  it("hides a section and keeps it hidden in what is saved", async () => {
    render(<HomeManager order={DEFAULTS.layout.order} />);
    fireEvent.click(screen.getByRole("switch", { name: /সাধারণ প্রশ্ন/ }));
    await waitFor(() => expect(m.saveLayout).toHaveBeenCalledTimes(1));
    expect(m.saveLayout.mock.calls[0][0].find((s: { key: string }) => s.key === "faq")).toEqual({ key: "faq", visible: false });
  });

  it("moves a section down with the button", async () => {
    render(<HomeManager order={DEFAULTS.layout.order} />);
    fireEvent.click(screen.getByRole("button", { name: "ওপরের বড় ব্যানার নিচে নিন" }));
    await waitFor(() => expect(m.saveLayout).toHaveBeenCalled());
    expect(m.saveLayout.mock.calls[0][0].slice(0, 2).map((s: { key: string }) => s.key)).toEqual(["trust", "hero"]);
  });
});

describe("section editor", () => {
  it("saves only after something changed", async () => {
    editor("cta");
    expect(screen.getByRole("button", { name: "সেভ করুন" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("শিরোনাম"), { target: { value: "আজই নিন" } });
    fireEvent.click(screen.getByRole("button", { name: "সেভ করুন" }));
    await waitFor(() => expect(m.saveSection).toHaveBeenCalledWith("cta", expect.objectContaining({ title: "আজই নিন", button: DEFAULTS.cta.button })));
    await waitFor(() => expect(screen.getByRole("button", { name: "সেভ করুন" })).toBeDisabled());
  });

  it("adds a question, opens it, and shows an error under the right one", async () => {
    m.saveSection.mockResolvedValue({ ok: false, error: "এটি খালি রাখা যাবে না", fields: { "items.5.a": "এটি খালি রাখা যাবে না" } });
    editor("faq");
    fireEvent.click(screen.getByRole("button", { name: /আরেকটি প্রশ্ন/ }));
    fireEvent.change(await screen.findByLabelText("প্রশ্ন"), { target: { value: "গিফট র‍্যাপ হয়?" } });
    fireEvent.click(screen.getByRole("button", { name: "সেভ করুন" }));
    expect(await screen.findByText("এটি খালি রাখা যাবে না")).toBeInTheDocument();
    expect(m.saveSection.mock.calls[0][1].items).toHaveLength(6);
  });

  it("removes an item, but never below the least allowed", async () => {
    editor("trust");
    const list = screen.getByRole("list", { name: "কারণ" });
    const del = () => within(list).queryAllByRole("button", { name: /মুছুন/ }).filter((b) => !(b as HTMLButtonElement).disabled);
    fireEvent.click(del()[0]);
    fireEvent.click(del().at(-1)!);
    await waitFor(() => expect(del()).toHaveLength(0));
  });

  it("offers the starting text only when something else is stored", async () => {
    const { unmount } = editor("cta");
    expect(screen.queryByRole("button", { name: /শুরুর লেখায়/ })).toBeNull();
    unmount();
    editor("cta", true);
    fireEvent.click(screen.getByRole("button", { name: /শুরুর লেখায়/ }));
    fireEvent.click(await screen.findByRole("button", { name: "ফিরিয়ে আনুন" }));
    await waitFor(() => expect(m.resetSection).toHaveBeenCalledWith("cta"));
  });

  it("takes a link that is not in the list", () => {
    editor("cta");
    const box = screen.getAllByRole("combobox", { name: /কোথায় যাবে/ })[1];
    expect(box).toHaveTextContent("অন্য লিংক");
    expect(screen.getByDisplayValue("/order/track")).toBeInTheDocument();
  });
});
