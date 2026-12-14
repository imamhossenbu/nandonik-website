import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("asset + static image loader", () => {
  it("leaves paths alone when there is no base path", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "");
    const { asset } = await import("@/lib/asset");
    expect(asset("/brand/mark.png")).toBe("/brand/mark.png");
  });

  it("prefixes public files with the GitHub Pages folder", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/nandonik-website");
    const { asset } = await import("@/lib/asset");
    const loader = (await import("@/lib/image-loader")).default;
    expect(asset("/brand/mark.png")).toBe("/nandonik-website/brand/mark.png");
    expect(asset("https://x.test/a.png")).toBe("https://x.test/a.png");
    expect(loader({ src: "/stock/a.webp", width: 640 })).toBe("/nandonik-website/stock/a.webp?w=640");
    expect(loader({ src: "data:image/png;base64,AA", width: 64 })).toBe("data:image/png;base64,AA");
  });
});
