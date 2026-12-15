import { expect, it } from "vitest";
import { safeNext } from "@/lib/utils/next-path";

it.each([
  ["/checkout", "/checkout"],
  ["/dashboard/orders?x=1", "/dashboard/orders?x=1"],
  [null, "/dashboard"],
  ["https://evil.example", "/dashboard"],
  ["//evil.example", "/dashboard"],
  ["/\\evil.example", "/dashboard"],
  ["/\t/evil.example", "/dashboard"],
  ["javascript:alert(1)", "/dashboard"],
])("next=%j goes to %s", (raw, out) => expect(safeNext(raw)).toBe(out));
