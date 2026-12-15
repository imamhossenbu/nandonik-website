import { STORE } from "@/config/store";
import type { DeliveryZone } from "@/types";

export function getDeliveryZone(district: string): DeliveryZone {
  return district === STORE.insideDhakaDistrict ? "inside_dhaka" : "outside_dhaka";
}

/** For display while filling the form; the database works out the charge that counts. */
export function getDeliveryCharge(district: string, charges: Record<DeliveryZone, number>): number {
  return charges[getDeliveryZone(district)];
}
