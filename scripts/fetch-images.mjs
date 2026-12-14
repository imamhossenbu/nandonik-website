// Downloads free (Unsplash License) stock photos used as phase-1 placeholders
// and crops them to 800x800 squares in public/products and public/categories.
// Usage: node scripts/fetch-images.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const PRODUCTS = {
  "attar-mishk-amber": "pUHIdIiv7i8",
  "attar-rose": "twRdPibWIlQ",
  "attar-oud-arabia": "om36HPHTTRg",
  "attar-white-musk": "JW0s7FI7ioI",
  "attar-amber-oud": "UaO58q6ioxI",
  "attar-sandal": "mGMqA4zaPCU",
  "umbrella-auto-black": "hAYlE-zG4QI",
  "umbrella-auto-teal": "GD3m6GnFoxw",
  "umbrella-windproof": "3h-1-Fb-M50",
  "umbrella-windproof-2": "KHyyLfu8qv0",
  "umbrella-rainbow": "Zefrx2tAyGU",
  "umbrella-white": "wTtiXU7GZ5A",
  "fan-handheld-pink": "ZBa8Jp411kY",
  "fan-desk-metal": "6KZcjJoaqNI",
  "fan-box-duo": "6fxIrkjKJFg",
  "fan-clip-white": "wpT14nCjOBI",
  "honey-khalisha": "JwTJ4t4aKPc",
  "honey-mustard": "BRbCU_8uGEQ",
  "honey-litchi": "KlG7j4F8tl4",
  "honey-comb": "PRS2m3KI9D0",
  "honey-comb-2": "ysoJX9zBbPM",
};

const CATEGORIES = {
  attar: "pUHIdIiv7i8",
  umbrella: "hAYlE-zG4QI",
  "mini-fan": "ZBa8Jp411kY",
  honey: "JwTJ4t4aKPc",
};

async function fetchSquare(id, outFile) {
  if (fs.existsSync(outFile)) return;
  const res = await fetch(`https://unsplash.com/photos/${id}/download?w=1200`);
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await sharp(buf).resize(800, 800, { fit: "cover", position: "attention" }).jpeg({ quality: 82 }).toFile(outFile);
  console.log("saved", outFile);
}

for (const [dir, map] of [["public/products", PRODUCTS], ["public/categories", CATEGORIES]]) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, id] of Object.entries(map)) {
    await fetchSquare(id, path.join(dir, `${name}.jpg`));
  }
}
