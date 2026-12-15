import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
const h = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn(), create: vi.fn(), test: vi.fn(), some: vi.fn() }));
vi.mock("next/navigation", () => { const router = { push: h.push, refresh: h.refresh }; return { useRouter: () => router }; });
vi.mock("@/lib/admin/actions/campaigns", () => ({ createCampaign: h.create, sendTestLetter: h.test, sendSome: h.some, retryFailed: vi.fn(), dropWaiting: vi.fn() }));
import { CampaignSender } from "@/components/admin/CampaignSender";
import { LetterForm } from "@/components/admin/LetterForm";

const products = Array.from({ length: 7 }, (_, i) => ({ id: `p${i}`, name: `পণ্য ${i}`, slug: `p-${i}`, image: "/a.jpg", price: 100 }));
const campaign = { id: "c", subject: "x", createdAt: "2026-12-01T00:00:00Z", sent: 1, failed: 0, waiting: 2 };
beforeEach(() => Object.values(h).forEach((f) => f.mockReset()));

const write = async () => {
  await userEvent.type(screen.getByLabelText("বিষয়"), "নতুন আতর");
  await userEvent.type(screen.getByLabelText("লেখা"), "নতুন আতর এসে গেছে");
};

it("asks before sending to everyone, then opens the page that sends", async () => {
  h.create.mockResolvedValue({ ok: true, data: { id: "c" } });
  render(<LetterForm products={products} receivers={500} leftToday={400} myEmail="o@shop.test" />);
  await userEvent.click(screen.getByRole("button", { name: /সবাইকে পাঠান/ }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getAllByRole("alert").length).toBe(2);
  await write();
  await userEvent.click(screen.getByRole("button", { name: /সবাইকে পাঠান/ }));
  expect(screen.getByRole("dialog")).toHaveTextContent("আজ আর 400টি");
  expect(h.create).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "হ্যাঁ, পাঠান" }));
  expect(h.push).toHaveBeenCalledWith(expect.stringMatching(/^\/admin\/newsletter\/[0-9a-f-]{36}\?send=1$/));
});
it("sends the test to the admin's own address, shows the chosen products in the preview and stops at six", async () => {
  h.test.mockResolvedValue({ ok: true, data: null });
  render(<LetterForm products={products} receivers={0} leftToday={400} myEmail="o@shop.test" />);
  await write();
  const boxes = screen.getAllByRole("checkbox");
  for (const b of boxes.slice(0, 6)) await userEvent.click(b);
  expect(boxes[6]).toBeDisabled();
  expect((screen.getByTitle("ইমেইলের নমুনা") as HTMLIFrameElement).getAttribute("srcdoc")).toContain("/product/p-5");
  await userEvent.click(screen.getByRole("button", { name: /পরীক্ষা পাঠান/ }));
  expect(h.test).toHaveBeenCalledWith(expect.objectContaining({ to: "o@shop.test", products: ["p0", "p1", "p2", "p3", "p4", "p5"] }));
  expect(screen.getByRole("button", { name: /সবাইকে পাঠান/ })).toBeDisabled();
});
it("keeps asking for more until the server says stop, and says why it stopped", async () => {
  h.some.mockResolvedValueOnce({ ok: true, data: { state: "more" } }).mockResolvedValueOnce({ ok: true, data: { state: "limit" } });
  render(<CampaignSender campaign={campaign} auto />);
  expect(await screen.findByRole("alert")).toHaveTextContent("আজকের মতো পাঠানো শেষ");
  expect(h.some).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("button", { name: /বাকিদের পাঠান/ })).toBeInTheDocument();
});
it("sends nothing by itself when the page is only opened, and no more after leaving", async () => {
  const { unmount } = render(<CampaignSender campaign={campaign} auto={false} />);
  await new Promise((r) => setTimeout(r, 20));
  expect(h.some).not.toHaveBeenCalled();
  let finish: (r: unknown) => void = () => {};
  h.some.mockImplementation(() => new Promise((r) => { finish = r; }));
  await userEvent.click(screen.getByRole("button", { name: /বাকিদের পাঠান/ }));
  unmount();
  finish({ ok: true, data: { state: "more" } });
  await waitFor(() => expect(h.refresh).toHaveBeenCalled());
  expect(h.some).toHaveBeenCalledTimes(1);
});
