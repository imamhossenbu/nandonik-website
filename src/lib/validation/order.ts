import { z } from "zod";
import { toEnglishDigits } from "@/lib/utils/digits";
import type { CheckoutInput } from "./checkout";

export const orderLinesSchema = z.object({
  checkoutKey: z.uuid(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(100),
        variantId: z.string().max(150).nullable(),
        qty: z.number().int().min(1).max(9999),
        /** The price on the customer's screen; a different price in the database stops the order. */
        seenPrice: z.number().int().min(0),
      }),
    )
    .min(1)
    .max(50),
});

export type PlaceOrderInput = CheckoutInput & z.input<typeof orderLinesSchema>;

/** A cart line whose price, stock or availability is not what the customer saw. */
export interface ChangedLine {
  productId: string;
  variantId: string | null;
  price: number | null;
  stock: number | null;
  available: boolean;
}

export const normalizeOrderNumber = (raw: string) => toEnglishDigits(raw).replace(/\s+/g, "").toUpperCase();

const MAX_DEVICE_ORDERS = 20;
/** Ids of orders saved on a device. An id cannot be guessed, unlike an order number, so holding one is the proof. */
export const deviceOrderIds = (raw: unknown): string[] => (Array.isArray(raw) ? raw : []).filter((id): id is string => z.uuid().safeParse(id).success).slice(0, MAX_DEVICE_ORDERS);
