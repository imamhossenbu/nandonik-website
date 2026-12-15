import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pager } from "@/components/admin/Pager";
import { pageNumbers, Pagination } from "@/components/ui/Pagination";

describe("pagination", () => {
  it("shows the ends and the neighbours, and never a gap for one page", () => {
    expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
    expect(pageNumbers(1, 10)).toEqual([1, 2, null, 10]);
    expect(pageNumbers(4, 10)).toEqual([1, 2, 3, 4, 5, null, 10]);
    expect(pageNumbers(6, 10)).toEqual([1, null, 5, 6, 7, null, 10]);
  });
  it("is not there for a single page", () => {
    const { container } = render(<Pagination page={1} pages={1} href={() => "/"} />);
    expect(container).toBeEmptyDOMElement();
  });
  it("keeps the filters in an admin list's links and says what is on screen", () => {
    render(<Pager path="/admin/orders" params={{ q: "রহিম", page: "9" }} page={2} total={45} />);
    expect(screen.getByText("মোট 45টির মধ্যে 11–20 দেখাচ্ছে")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "পৃষ্ঠা 2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "পৃষ্ঠা 1" })).toHaveAttribute("href", `/admin/orders?q=${encodeURIComponent("রহিম")}`);
    expect(screen.getByRole("link", { name: "পরের পৃষ্ঠা" }).getAttribute("href")).toContain("page=3");
  });
  it("still says the total on one page", () => {
    render(<Pager path="/x" params={{}} page={1} total={3} />);
    expect(screen.getByText("মোট 3টির মধ্যে 1–3 দেখাচ্ছে")).toBeInTheDocument();
  });
});
