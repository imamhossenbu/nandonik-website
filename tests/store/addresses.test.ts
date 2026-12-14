import { beforeEach, describe, expect, it } from "vitest";
import { defaultAddress, ensureAddressBook, useAddressStore } from "@/store/addresses";
import { useOrdersStore } from "@/store/orders";
import { useProfileStore } from "@/store/profile";
import { makeOrder } from "../components/orders/fixtures";

const home = { label: "বাসা", name: "করিম মিয়া", phone: "01812345678", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" };
const office = { label: "অফিস", name: "করিম মিয়া", phone: "01812345678", district: "ঢাকা", upazila: "ধানমন্ডি", address: "রোড 5, বাড়ি 12" };

beforeEach(() => {
  useAddressStore.setState({ addresses: [], defaultId: null, seeded: false });
  useOrdersStore.setState({ orders: [] });
  useProfileStore.setState({ profile: null });
});

describe("address book", () => {
  it("makes the first address the default and keeps it when more are added", () => {
    const a = useAddressStore.getState().add(home);
    useAddressStore.getState().add(office);
    const s = useAddressStore.getState();
    expect(s.addresses).toHaveLength(2);
    expect(s.defaultId).toBe(a);
    expect(defaultAddress(s)).toMatchObject(home);
  });

  it("can add a new address as the default, or switch the default later", () => {
    useAddressStore.getState().add(home);
    const b = useAddressStore.getState().add(office, { makeDefault: true });
    expect(useAddressStore.getState().defaultId).toBe(b);
    const a = useAddressStore.getState().addresses.find((x) => x.label === "বাসা")!.id;
    useAddressStore.getState().setDefault(a);
    expect(defaultAddress(useAddressStore.getState())).toMatchObject(home);
  });

  it("edits an address", () => {
    const a = useAddressStore.getState().add(home);
    useAddressStore.getState().update(a, { ...home, address: "বাড়ি 10, বাজার রোড" });
    expect(useAddressStore.getState().addresses[0]).toMatchObject({ id: a, address: "বাড়ি 10, বাজার রোড" });
  });

  it("picks another default when the default is deleted", () => {
    const a = useAddressStore.getState().add(home);
    const b = useAddressStore.getState().add(office);
    useAddressStore.getState().remove(a);
    expect(useAddressStore.getState().defaultId).toBe(b);
    useAddressStore.getState().remove(b);
    expect(useAddressStore.getState().defaultId).toBeNull();
  });

  it("remembers an order's address once, without duplicates", () => {
    useAddressStore.getState().remember({ ...home, address: " বাড়ি 9, বাজার রোড " });
    useAddressStore.getState().remember(home);
    expect(useAddressStore.getState().addresses).toHaveLength(1);
    expect(useAddressStore.getState().defaultId).toBe(useAddressStore.getState().addresses[0].id);
  });

  it("imports the old profile address and past order addresses once, the profile one as default", () => {
    useProfileStore.setState({ profile: { name: home.name, phone: home.phone, district: home.district, upazila: home.upazila, address: home.address } });
    useOrdersStore.setState({
      orders: [
        makeOrder({ id: "1", customerName: "করিম", phone: "01812345678", district: "ঢাকা", upazila: "ধানমন্ডি", address: "রোড 5, বাড়ি 12" }),
        makeOrder({ id: "2", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" }),
      ],
    });
    ensureAddressBook();
    const s = useAddressStore.getState();
    expect(s.addresses).toHaveLength(2);
    expect(defaultAddress(s)).toMatchObject({ district: "খুলনা", address: "বাড়ি 9, বাজার রোড" });

    useAddressStore.getState().remove(s.addresses[0].id);
    ensureAddressBook();
    expect(useAddressStore.getState().addresses).toHaveLength(1);
  });
});
