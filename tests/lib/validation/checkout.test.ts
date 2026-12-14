import { describe, expect, it } from "vitest";
import { checkoutSchema } from "@/lib/validation/checkout";

const valid = { customerName: "রহিম উদ্দিন", phone: "01712345678", district: "ঢাকা", upazila: "ধানমন্ডি", address: "বাড়ি ১২, রোড ৫, ধানমন্ডি", note: "" };

const errorFor = (data: object, field: string) => {
  const r = checkoutSchema.safeParse(data);
  expect(r.success).toBe(false);
  return r.success ? undefined : r.error.issues.find((i) => i.path[0] === field)?.message;
};

describe("checkoutSchema", () => {
  it("accepts valid input", () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true);
  });
  it("requires a name of 3+ characters", () => {
    expect(errorFor({ ...valid, customerName: "রা" }, "customerName")).toBe("নাম লিখুন");
  });
  it("rejects a 10-digit phone", () => {
    expect(errorFor({ ...valid, phone: "0171234567" }, "phone")).toBe("সঠিক মোবাইল নম্বর দিন");
  });
  it("normalises +880 phone numbers", () => {
    const r = checkoutSchema.safeParse({ ...valid, phone: "+8801712345678" });
    expect(r.success && r.data.phone).toBe("01712345678");
  });
  it("rejects an unknown district", () => {
    expect(errorFor({ ...valid, district: "লন্ডন" }, "district")).toBe("জেলা বাছাই করুন");
  });
  it("requires an upazila that belongs to the chosen district", () => {
    expect(errorFor({ ...valid, upazila: "" }, "upazila")).toBe("উপজেলা / থানা বাছাই করুন");
    expect(errorFor({ ...valid, upazila: "ডুমুরিয়া" }, "upazila")).toBe("উপজেলা / থানা বাছাই করুন");
    expect(checkoutSchema.safeParse({ ...valid, district: "খুলনা", upazila: "ডুমুরিয়া" }).success).toBe(true);
  });
  it("requires a full address", () => {
    expect(errorFor({ ...valid, address: "ঢাকা" }, "address")).toBe("পূর্ণ ঠিকানা লিখুন");
  });
  it("note is optional", () => {
    const { note: _n, ...rest } = valid;
    void _n;
    expect(checkoutSchema.safeParse(rest).success).toBe(true);
  });
});
