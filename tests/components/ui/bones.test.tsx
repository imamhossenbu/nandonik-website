import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
import * as Pages from "@/components/admin/PageBones";
import { OrdersBones } from "@/components/orders/OrdersBones";
import { ShopViewSkeleton } from "@/components/shop/ShopBones";

it.each(Object.entries(Pages))("%s says it is loading and offers nothing to press or type in yet", (_, Bones) => {
  const { container } = render(<Bones />);
  const status = screen.getByRole("status");
  expect(status).toHaveTextContent("লোড হচ্ছে");
  expect(status).toHaveAttribute("aria-busy", "true");
  expect(container.querySelectorAll("button, input, textarea, select")).toHaveLength(0);
  expect(container.querySelectorAll(".bone").length).toBeGreaterThan(3);
});
it("already shows the real title, tabs and table heads of a list", () => {
  render(<Pages.OrdersBones />);
  expect(screen.getByRole("heading", { name: "অর্ডার" })).toBeInTheDocument();
  expect(screen.getByText("ডেলিভারির পথে")).toBeInTheDocument();
  expect(within(screen.getByRole("table")).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["অর্ডার", "ক্রেতা", "জেলা", "পণ্য", "মোট", "অবস্থা", "কাজ"]);
});
it("shows as many product cards as a shop page holds, and no figures that are not known yet", () => {
  const { container } = render(<><ShopViewSkeleton title="সব পণ্য" /><OrdersBones /></>);
  expect(container.querySelectorAll(".aspect-\\[4\\/5\\]")).toHaveLength(12);
  expect(container.textContent).not.toMatch(/[0-9০-৯৳]/);
});
