/** Crops an image file to a centred square and returns it as a small WebP (PNG where the browser cannot write WebP). Browser only. */
export async function resizeImage(file: File, size = 256): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("canvas empty"))), "image/webp", 0.85));
}

const MAX_UPLOAD = 5 * 1024 * 1024;

async function drawPhoto(bitmap: ImageBitmap, width: number, height: number, quality: number): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.drawImage(bitmap, 0, 0, width, height);
  const blob = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  const webp = await blob("image/webp");
  // Older Safari answers with a (huge) PNG when asked for WebP.
  const out = webp?.type === "image/webp" ? webp : await blob("image/jpeg");
  if (!out) throw new Error("canvas empty");
  return out;
}

/** A photo ready to upload: at most `max` px wide or high and 5 MB. Throws an Error whose message can be shown. */
export async function shrinkPhoto(file: File, { decode = (f: File) => createImageBitmap(f), draw = drawPhoto, max = 1600 } = {}): Promise<Blob> {
  const bitmap = await decode(file).catch(() => {
    const heic = /heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
    throw new Error(heic ? "এটি আইফোনের HEIC ছবি, এই ব্রাউজারে খোলে না। ছবিটি JPG করে দিন (Settings → Camera → Formats → Most Compatible)" : "ছবিটি পড়া যায়নি। JPG, PNG বা WebP ছবি দিন");
  });
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const [width, height] = [Math.round(bitmap.width * scale), Math.round(bitmap.height * scale)];
  let out: Blob | undefined;
  for (const quality of [0.86, 0.7, 0.5, 0.3]) {
    out = await draw(bitmap, width, height, quality);
    if (out.size <= MAX_UPLOAD) break;
  }
  bitmap.close?.();
  if (!out || out.size > MAX_UPLOAD) throw new Error("ছবিটি অনেক বড়, অন্য একটি দিন");
  return out;
}

/** The average colour along the left and right edge, to fill the space beside a banner on very wide screens. */
export async function edgeColors(photo: Blob): Promise<[string, string]> {
  const bitmap = await createImageBitmap(photo);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("canvas unavailable");
  const strip = Math.max(1, Math.round(bitmap.width * 0.01));
  const at = (x: number) => {
    // Drawn into one pixel, the strip averages itself.
    ctx.drawImage(bitmap, x, 0, strip, bitmap.height, 0, 0, 1, 1);
    return `#${[...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  };
  const colors: [string, string] = [at(0), at(bitmap.width - strip)];
  bitmap.close();
  return colors;
}
