import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, prefetch: vi.fn() }) }));

import { SearchBar } from "@/components/layout/SearchBar";

const type = (v: string) => fireEvent.change(screen.getByRole("combobox", { name: "পণ্য খুঁজুন" }), { target: { value: v } });

describe("SearchBar live suggestions", () => {
  beforeEach(() => push.mockReset());

  it("shows matching products and categories while typing Banglish", async () => {
    render(<SearchBar />);
    type("modhu");
    expect(await screen.findByRole("option", { name: /লিচু ফুলের মধু/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^মধু/ })).toHaveAttribute("href", "/category/honey");
    expect(screen.getByRole("link", { name: /সব ফলাফল দেখুন/ })).toHaveAttribute("href", "/search?q=modhu");
  });

  it("works with Bangla and English too", async () => {
    render(<SearchBar />);
    type("ছাতা");
    expect(await screen.findByRole("option", { name: /রংধনু ছাতা/ })).toBeInTheDocument();
    type("fan");
    expect(await screen.findByRole("option", { name: /ক্লিপ ফ্যান/ })).toBeInTheDocument();
  });

  it("says when nothing matches", async () => {
    render(<SearchBar />);
    type("laptop");
    expect(await screen.findByText(/কিছু পাওয়া যায়নি/)).toBeInTheDocument();
  });

  it("opens a product with the keyboard, or searches on Enter", async () => {
    render(<SearchBar />);
    const box = screen.getByRole("combobox", { name: "পণ্য খুঁজুন" });
    type("lichu");
    await screen.findByRole("option", { name: /লিচু ফুলের মধু/ });
    fireEvent.keyDown(box, { key: "ArrowDown" });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/product/litchi-flower-honey");

    type("rose");
    await waitFor(() => expect(screen.getByRole("option", { name: /তায়েফ রোজ আতর/ })).toBeInTheDocument());
    fireEvent.keyDown(box, { key: "Enter" });
    expect(push).toHaveBeenLastCalledWith("/search?q=rose");
  });
});
