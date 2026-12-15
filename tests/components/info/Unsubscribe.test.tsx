import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
const leave = vi.hoisted(() => vi.fn());
vi.mock("@/lib/actions/newsletter", () => ({ unsubscribe: leave }));
import { Unsubscribe } from "@/components/info/Unsubscribe";

beforeEach(() => leave.mockReset());

it("takes nobody off the list until the button is pressed", async () => {
  leave.mockResolvedValue({ ok: true, data: null });
  render(<Unsubscribe token="t" />);
  expect(leave).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: /বন্ধ করুন/ }));
  expect(leave).toHaveBeenCalledWith("t");
  expect(await screen.findByRole("heading", { name: "আর ইমেইল যাবে না" })).toBeInTheDocument();
});
it("says why it did not work and lets them try again", async () => {
  leave.mockResolvedValue({ ok: false, error: "লিংকটি ঠিক নেই" });
  render(<Unsubscribe token="" />);
  await userEvent.click(screen.getByRole("button"));
  expect(await screen.findByRole("alert")).toHaveTextContent("লিংকটি ঠিক নেই");
  expect(screen.getByRole("button")).toBeEnabled();
});
