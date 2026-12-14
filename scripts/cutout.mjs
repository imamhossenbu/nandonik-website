// Removes a plain background from a product photo and writes a trimmed transparent PNG.
// Background = pixels close to the colour sampled from the crop border AND connected to the border
// (flood fill), so light parts inside the product are kept.
// Usage: node scripts/cutout.mjs in.jpg out.png --crop x,y,w,h [--t 38] [--soft 18] [--circle] [--median 5] [--width 900]
import sharp from "sharp";

const [input, output, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(
  rest.reduce((acc, v, i, a) => (v.startsWith("--") ? [...acc, [v.slice(2), a[i + 1]?.startsWith("--") || a[i + 1] === undefined ? "1" : a[i + 1]]] : acc), []),
);
const [cx, cy, cw, ch] = (opt.crop ?? "").split(",").map(Number);
const T = Number(opt.t ?? 38);
const SOFT = Number(opt.soft ?? 18);
const WIDTH = Number(opt.width ?? 900);

let img = sharp(input);
if (opt.crop) img = img.extract({ left: cx, top: cy, width: cw, height: ch });
img = img.resize({ width: WIDTH });
const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;

// background colour: median of border pixels
const border = [];
for (let x = 0; x < W; x++) border.push(x, x + (H - 1) * W);
for (let y = 0; y < H; y++) border.push(y * W, y * W + W - 1);
const med = [0, 1, 2].map((c) => {
  const vals = border.map((p) => data[p * 3 + c]).sort((a, b) => a - b);
  return vals[vals.length >> 1];
});
const dist = new Float32Array(W * H);
for (let p = 0; p < W * H; p++) {
  const dr = data[p * 3] - med[0], dg = data[p * 3 + 1] - med[1], db = data[p * 3 + 2] - med[2];
  dist[p] = Math.sqrt(dr * dr + dg * dg + db * db);
}

// flood fill background from the border over pixels with dist < T + SOFT
const bg = new Uint8Array(W * H);
const stack = border.filter((p) => dist[p] < T + SOFT);
for (const p of stack) bg[p] = 1;
while (stack.length) {
  const p = stack.pop();
  const x = p % W, y = (p / W) | 0;
  for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
    if (q >= 0 && !bg[q] && dist[q] < T + SOFT) {
      bg[q] = 1;
      stack.push(q);
    }
  }
}

const alpha = Buffer.alloc(W * H);
const r = Math.min(W, H) / 2;
for (let p = 0; p < W * H; p++) {
  let a = 255;
  if (bg[p]) a = dist[p] <= T ? 0 : Math.round(((dist[p] - T) / SOFT) * 255);
  if (opt.roundrect) {
    // keep only a rounded rectangle filling the crop (radius as a fraction of the shorter side)
    const rad = Number(opt.roundrect) * Math.min(W, H);
    const x = p % W, y = (p / W) | 0;
    const dx = Math.max(rad - x, x - (W - 1 - rad), 0), dy = Math.max(rad - y, y - (H - 1 - rad), 0);
    const d = Math.hypot(dx, dy) - rad;
    a = d > 0.5 ? 0 : d > -0.5 ? 128 : 255;
  }
  if (opt.circle) {
    const x = (p % W) - W / 2, y = ((p / W) | 0) - H / 2;
    if (Math.hypot(x, y) > r) a = 0;
  }
  alpha[p] = a;
}

let mask = sharp(alpha, { raw: { width: W, height: H, channels: 1 } });
if (opt.median) mask = mask.median(Number(opt.median));
const maskBuf = await mask.extractChannel(0).raw().toBuffer();
if (maskBuf.length !== W * H) throw new Error(`mask size ${maskBuf.length} != ${W * H}`);

await sharp(data, { raw: { width: W, height: H, channels: 3 } })
  .joinChannel(maskBuf, { raw: { width: W, height: H, channels: 1 } })
  .png()
  .toBuffer()
  .then((buf) => sharp(buf).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).png({ compressionLevel: 9 }).toFile(output))
  .then((i) => console.log(output, i.width, i.height, "bg", med.join(",")));
