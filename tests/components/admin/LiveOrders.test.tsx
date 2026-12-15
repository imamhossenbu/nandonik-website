import { act, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ calls: [] as string[], handlers: {} as Record<string, (p: unknown) => void>, toast: vi.fn(), refresh: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: { success: m.toast } }));
const router = { refresh: m.refresh };
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/supabase/browser", () => {
  const channel = {
    on: (_: string, o: { event: string }, fn: (p: unknown) => void) => ((m.handlers[o.event] = fn), channel),
    subscribe: () => (m.calls.push("subscribe"), channel),
  };
  return { browserClient: () => ({ channel: () => channel, removeChannel: () => m.calls.push("remove"), realtime: { setAuth: async () => void m.calls.push("auth") } }) };
});

import { LiveOrders } from "@/components/admin/LiveOrders";

beforeEach(() => {
  m.calls.length = 0;
  m.toast.mockReset();
  m.refresh.mockReset();
});

describe("LiveOrders", () => {
  it("signs in to the live connection before joining, or the database would show it nothing", async () => {
    const { unmount } = render(<LiveOrders />);
    await waitFor(() => expect(m.calls).toEqual(["auth", "subscribe"]));
    unmount();
    expect(m.calls).toContain("remove");
  });
  it("announces a new order and reloads the page's data", async () => {
    render(<LiveOrders />);
    act(() => m.handlers.INSERT({ new: { order_number: "NDK-123456", total: 510 } }));
    expect(m.toast.mock.calls[0][0]).toContain("NDK-123456");
    await waitFor(() => expect(m.refresh).toHaveBeenCalledTimes(1));
  });
});
