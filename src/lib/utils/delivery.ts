import { STORE } from "@/config/store";
import type { DeliveryZone } from "@/types";

export function getDeliveryZone(district: string): DeliveryZone {
  return district === STORE.insideDhakaDistrict ? "inside_dhaka" : "outside_dhaka";
}

export function getDeliveryCharge(district: string): number {
  return STORE.deliveryCharge[getDeliveryZone(district)];
}
