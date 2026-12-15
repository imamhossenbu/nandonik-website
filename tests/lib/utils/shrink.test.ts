import { describe, expect, it, vi } from "vitest";
import { shrinkPhoto } from "@/lib/utils/image";

const MB = 1024 * 1024;
const file = (type: string, name = "x") => new File(["x"], name, { type });
const blob = (size: number) => ({ size, type: "image/webp" }) as Blob;
const bitmap = { width: 6000, height: 4000, close: () => {} } as ImageBitmap;

describe("shrinkPhoto", () => {
  it("makes the long side 1600 px and keeps the shape", async () => {
    const draw = vi.fn(async () => blob(MB));
    await shrinkPhoto(file("image/jpeg"), { decode: async () => bitmap, draw });
    expect(draw).toHaveBeenCalledWith(bitmap, 1600, 1067, expect.any(Number));
  });
  it("never enlarges a small picture", async () => {
    const draw = vi.fn(async () => blob(1));
    await shrinkPhoto(file("image/png"), { decode: async () => ({ ...bitmap, width: 300, height: 200 }) as ImageBitmap, draw });
    expect(draw).toHaveBeenCalledWith(expect.anything(), 300, 200, expect.any(Number));
  });
  it("lowers the quality until the picture is under 5 MB", async () => {
    const sizes = [9 * MB, 6 * MB, 3 * MB];
    const r = await shrinkPhoto(file("image/jpeg"), { decode: async () => bitmap, draw: async () => blob(sizes.shift()!) });
    expect(r.size).toBe(3 * MB);
  });
  it("explains an iPhone HEIC photo this browser cannot open", async () => {
    const decode = async () => { throw new Error("decode"); };
    await expect(shrinkPhoto(file("", "IMG_1.HEIC"), { decode })).rejects.toThrow(/HEIC/);
    await expect(shrinkPhoto(file("image/jpeg"), { decode })).rejects.toThrow(/পড়া যায়নি/);
  });
});
