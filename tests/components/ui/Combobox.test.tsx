import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Combobox, type ComboOption } from "@/components/ui/Combobox";

const OPTIONS: ComboOption[] = [
  { value: "ঢাকা", label: "ঢাকা", keywords: "dhaka", hint: "৳60" },
  { value: "খুলনা", label: "খুলনা", keywords: "khulna", hint: "৳120" },
  { value: "সিলেট", label: "সিলেট", keywords: "sylhet", hint: "৳120" },
];

function Harness({ searchable = true }: { searchable?: boolean }) {
  const [v, setV] = useState("");
  return (
    <>
      <label htmlFor="d">জেলা</label>
      <Combobox id="d" value={v} onChange={setV} options={OPTIONS} placeholder="জেলা বাছাই করুন" searchable={searchable} searchPlaceholder="জেলা খুঁজুন…" />
      <output data-testid="value">{v}</output>
    </>
  );
}

describe("Combobox", () => {
  it("shows the placeholder, opens a styled list with hints and picks by click", async () => {
    render(<Harness />);
    const trigger = screen.getByLabelText("জেলা");
    expect(trigger).toHaveTextContent("জেলা বাছাই করুন");
    fireEvent.click(trigger);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /খুলনা/ })).toHaveTextContent("৳120");
    fireEvent.click(screen.getByRole("option", { name: /খুলনা/ }));
    expect(screen.getByTestId("value")).toHaveTextContent("খুলনা");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(trigger).toHaveTextContent("খুলনা");
  });

  it("filters by Bangla text and by English keywords", () => {
    render(<Harness />);
    fireEvent.click(screen.getByLabelText("জেলা"));
    const search = screen.getByPlaceholderText("জেলা খুঁজুন…");
    fireEvent.change(search, { target: { value: "সিল" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.change(search, { target: { value: "khul" } });
    expect(screen.getByRole("option", { name: /খুলনা/ })).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.change(search, { target: { value: "zzz" } });
    expect(screen.getByText("কিছু পাওয়া যায়নি")).toBeInTheDocument();
  });

  it("works with the keyboard and closes on Escape", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByLabelText("জেলা"));
    const search = screen.getByPlaceholderText("জেলা খুঁজুন…");
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(screen.getByTestId("value")).toHaveTextContent("খুলনা");
    fireEvent.click(screen.getByLabelText("জেলা"));
    fireEvent.keyDown(screen.getByPlaceholderText("জেলা খুঁজুন…"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });

  it("without search the list itself takes keyboard focus", () => {
    render(<Harness searchable={false} />);
    fireEvent.click(screen.getByLabelText("জেলা"));
    expect(screen.queryByPlaceholderText("জেলা খুঁজুন…")).not.toBeInTheDocument();
    const list = screen.getByRole("listbox");
    fireEvent.keyDown(list, { key: "Enter" });
    expect(screen.getByTestId("value")).toHaveTextContent("ঢাকা");
  });
});
