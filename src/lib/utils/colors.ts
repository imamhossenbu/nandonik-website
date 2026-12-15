/** The colours the picker offers, with their names. */
export const SWATCHES: [string, string][] = [
  ["#111827", "কালো"], ["#6b7280", "ধূসর"], ["#d1d5db", "হালকা ধূসর"], ["#ffffff", "সাদা"], ["#f5ecd7", "ক্রিম"], ["#c8a165", "বিস্কুট"],
  ["#7c4a21", "বাদামি"], ["#7f1d1d", "মেরুন"], ["#dc2626", "লাল"], ["#f97316", "কমলা"], ["#f4c430", "হলুদ"], ["#b08a45", "সোনালি"],
  ["#84cc16", "টিয়া"], ["#15803d", "সবুজ"], ["#9fd8c8", "মিন্ট"], ["#0f766e", "ফিরোজা"], ["#7dd3fc", "আকাশি"], ["#2563eb", "নীল"],
  ["#16243a", "নেভি"], ["#7c3aed", "বেগুনি"], ["#c4b5fd", "ল্যাভেন্ডার"], ["#f9a8d4", "গোলাপি"], ["#db2777", "ম্যাজেন্টা"], ["#fda4af", "পিচ"],
];

/** The colour of a name that was typed, so "লাল" comes out red without picking; a neutral one when it is not known. */
export function hexFor(name: string, known: { name: string; hex: string | null }[] = []): string {
  const n = name.trim().toLowerCase();
  return known.find((k) => k.hex && k.name.toLowerCase() === n)?.hex ?? SWATCHES.find(([, s]) => s === n)?.[0] ?? "#9ca3af";
}
