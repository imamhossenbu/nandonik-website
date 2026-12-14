import { describe, expect, it } from "vitest";
import { socialLinks } from "@/lib/social";

describe("socialLinks", () => {
  const cfg = { whatsapp: "01712-345678", facebookPage: "nandonik.shop" };

  it("builds WhatsApp, Messenger, Facebook and call links from the settings", () => {
    const s = socialLinks(cfg, "01812345678");
    expect(s.whatsapp()).toBe("https://wa.me/8801712345678");
    expect(s.whatsapp("মিশক আতর সম্পর্কে জানতে চাই")).toBe(`https://wa.me/8801712345678?text=${encodeURIComponent("মিশক আতর সম্পর্কে জানতে চাই")}`);
    expect(s.messenger).toBe("https://m.me/nandonik.shop");
    expect(s.facebook).toBe("https://www.facebook.com/nandonik.shop");
    expect(s.call).toBe("tel:01812345678");
  });

  it("leaves out whatever the owner left empty", () => {
    const s = socialLinks({ whatsapp: "", facebookPage: "" }, "");
    expect(s.hasWhatsapp).toBe(false);
    expect(s.messenger).toBeNull();
    expect(s.facebook).toBeNull();
    expect(s.call).toBeNull();
  });
});
