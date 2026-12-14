import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OrderTimeline } from "@/components/orders/OrderTimeline";

describe("OrderTimeline", () => {
  it("marks finished steps and the current step", () => {
    render(<OrderTimeline status="shipped" history={[{ status: "pending", at: "2026-12-10T10:00:00.000Z" }, { status: "shipped", at: "2026-12-11T10:00:00.000Z" }]} />);
    const steps = screen.getAllByRole("listitem");
    expect(steps).toHaveLength(4);
    expect(steps[0]).toHaveAttribute("data-state", "done");
    expect(steps[1]).toHaveAttribute("data-state", "done");
    expect(steps[2]).toHaveAttribute("aria-current", "step");
    expect(steps[2]).toHaveTextContent("পথে আছে");
    expect(steps[3]).toHaveAttribute("data-state", "todo");
  });

  it("shows a cancelled order plainly instead of the steps", () => {
    render(<OrderTimeline status="cancelled" history={[]} />);
    expect(screen.getByText("অর্ডারটি বাতিল হয়েছে")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
