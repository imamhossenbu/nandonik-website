import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const server = vi.hoisted(() => ({ importDevice: vi.fn() }));
vi.mock("@/lib/actions/account", () => server);

import { AccountSync } from "@/components/account/AccountSync";
import type { Account } from "@/lib/api/account";
import { useAddressStore } from "@/store/addresses";
import { useOrdersStore } from "@/store/orders";
import { useProfileStore } from "@/store/profile";
import { useSessionStore } from "@/store/session";
import { makeOrder } from "../orders/fixtures";

const home = { label: "বাসা", name: "করিম মিয়া", phone: "01812345678", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" };
const account: Account = {
  id: "u1",
  email: "karim@example.com",
  isAdmin: false,
  profile: { name: "করিম", phone: "01812345678", email: "karim@example.com", gender: "", birthDate: "" },
  avatar: null,
  addresses: [{ ...home, id: "srv-1" }],
  defaultId: "srv-1",
};

beforeEach(() => {
  server.importDevice.mockReset().mockResolvedValue(account);
  useOrdersStore.setState({ orders: [] });
  useProfileStore.setState({ profile: null, avatar: null, ownerId: null });
  useAddressStore.setState({ addresses: [], defaultId: null, seeded: false });
  useSessionStore.setState({ status: "unknown", email: "", isAdmin: false });
});

describe("AccountSync", () => {
  it("hands this device's guest orders and addresses over on first login, default address first", async () => {
    useOrdersStore.setState({ orders: [makeOrder()] });
    useAddressStore.setState({ addresses: [{ ...home, id: "a", label: "অফিস" }, { ...home, id: "b" }], defaultId: "b", seeded: true });
    render(<AccountSync account={{ ...account, addresses: [], defaultId: null }} />);
    await waitFor(() => expect(useSessionStore.getState().status).toBe("member"));
    const sent = server.importDevice.mock.calls[0][0];
    expect(sent.orders).toEqual([{ orderNumber: makeOrder().orderNumber, phone: makeOrder().phone }]);
    expect(sent.addresses[0]).toMatchObject({ label: "বাসা", makeDefault: true });
    expect(useAddressStore.getState().addresses.map((a) => a.id)).toEqual(["srv-1"]);
    expect(useProfileStore.getState()).toMatchObject({ ownerId: "u1", profile: { name: "করিম" } });
  });

  it("hands over once when the page refreshes while it is still running", async () => {
    let finish: (a: Account) => void = () => {};
    server.importDevice.mockImplementation(() => new Promise<Account>((r) => (finish = r)));
    const { rerender } = render(<AccountSync account={account} />);
    rerender(<AccountSync account={{ ...account }} />);
    finish(account);
    await waitFor(() => expect(useSessionStore.getState().status).toBe("member"));
    expect(server.importDevice).toHaveBeenCalledTimes(1);
    expect(useProfileStore.getState().ownerId).toBe("u1");
  });

  it("does not import again on the next visit", async () => {
    useProfileStore.setState({ ownerId: "u1" });
    render(<AccountSync account={account} />);
    await waitFor(() => expect(useSessionStore.getState().status).toBe("member"));
    expect(server.importDevice).not.toHaveBeenCalled();
  });

  it("never gives one customer's data to the next one on the same device", async () => {
    useProfileStore.setState({ ownerId: "someone-else", profile: { name: "অন্য কেউ", phone: "01999999999" } });
    useOrdersStore.setState({ orders: [makeOrder()] });
    render(<AccountSync account={account} />);
    await waitFor(() => expect(useSessionStore.getState().status).toBe("member"));
    expect(server.importDevice).not.toHaveBeenCalled();
    expect(useOrdersStore.getState().orders).toEqual([]);
    expect(useProfileStore.getState().profile?.name).toBe("করিম");
  });

  it("clears account data from the device after logout", async () => {
    useProfileStore.setState({ ownerId: "u1", profile: { name: "করিম", phone: "01812345678" } });
    useOrdersStore.setState({ orders: [makeOrder()] });
    useAddressStore.setState({ addresses: [{ ...home, id: "srv-1" }], defaultId: "srv-1", seeded: true });
    render(<AccountSync account={null} />);
    await waitFor(() => expect(useSessionStore.getState().status).toBe("guest"));
    expect(useOrdersStore.getState().orders).toEqual([]);
    expect(useAddressStore.getState().addresses).toEqual([]);
    expect(useProfileStore.getState()).toMatchObject({ ownerId: null, profile: null });
  });

  it("leaves a guest's own data alone", async () => {
    useOrdersStore.setState({ orders: [makeOrder()] });
    render(<AccountSync account={null} />);
    await waitFor(() => expect(useSessionStore.getState().status).toBe("guest"));
    expect(useOrdersStore.getState().orders).toHaveLength(1);
  });

  it("keeps the guest data when the hand-over fails, so the next visit can try again", async () => {
    server.importDevice.mockRejectedValue(new Error("offline"));
    useOrdersStore.setState({ orders: [makeOrder()] });
    render(<AccountSync account={account} />);
    await waitFor(() => expect(useSessionStore.getState().status).toBe("member"));
    expect(useOrdersStore.getState().orders).toHaveLength(1);
    expect(useProfileStore.getState().ownerId).toBeNull();
  });
});
