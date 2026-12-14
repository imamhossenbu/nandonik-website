// Builds placeholder colour-variant photos from existing stock photos.
// Real product photos should replace these when available.
//   node scripts/variant-images.mjs
import sharp from "sharp";

const P = "public/products/";

function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl2rgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

/** Recolours pixels whose hue/sat match `select` using `map(h,s,l) => [h,s,l]`, with a soft edge. */
async function recolor(src, out, select, map) {
  const { data, info } = await sharp(P + src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 3) {
    const [h, s, l] = rgb2hsl(data[i], data[i + 1], data[i + 2]);
    const w = select(h, s, l);
    if (w <= 0) continue;
    const [r, g, b] = hsl2rgb(...map(h, s, l));
    data[i] = data[i] * (1 - w) + r * w;
    data[i + 1] = data[i + 1] * (1 - w) + g * w;
    data[i + 2] = data[i + 2] * (1 - w) + b * w;
  }
  await sharp(data, { raw: info }).jpeg({ quality: 86 }).toFile(P + out);
  console.log("wrote", out);
}

const ramp = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
// pink: hue ~ 330–20°, saturated enough, not near-black
const pink = (h, s, l) => {
  const hd = Math.min(Math.abs(h - 350), 360 - Math.abs(h - 350));
  return (1 - ramp(hd, 28, 45)) * ramp(s, 0.12, 0.25) * ramp(l, 0.12, 0.22);
};

await recolor("fan-handheld-pink.jpg", "fan-handheld-mint.jpg", pink, (h, s, l) => [163, Math.min(1, s * 0.75), Math.min(0.92, l * 1.04)]);
await recolor("fan-handheld-pink.jpg", "fan-handheld-white.jpg", pink, (h, s, l) => [40, 0.08, Math.min(0.96, 0.25 + l * 0.85)]);
// black umbrella → navy: dark, low-saturation pixels get a navy tint
await recolor(
  "umbrella-auto-black.jpg",
  "umbrella-auto-navy.jpg",
  (h, s, l) => (1 - ramp(l, 0.22, 0.34)) * (1 - ramp(s, 0.35, 0.6)),
  (h, s, l) => [214, 0.5, Math.min(0.6, l * 1.25 + 0.04)],
);

// The duo photo shows both box fans: crop each one.
const meta = await sharp(P + "fan-box-duo.jpg").metadata();
const side = Math.round(meta.width * 0.3);
const top = Math.round(meta.height * 0.3);
for (const [name, cx] of [["orange", 0.468], ["mint", 0.736]]) {
  const left = Math.max(0, Math.min(meta.width - side, Math.round(meta.width * cx - side / 2)));
  await sharp(P + "fan-box-duo.jpg").extract({ left, top, width: side, height: side }).resize(800, 800).jpeg({ quality: 88 }).toFile(P + `fan-box-${name}.jpg`);
  console.log("wrote", `fan-box-${name}.jpg`);
}
