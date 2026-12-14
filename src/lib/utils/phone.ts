const BD_MOBILE = /^01[3-9]\d{8}$/;

export function normalizePhone(raw: string): string {
  const digits = raw
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/\D/g, "");
  return digits.startsWith("880") ? digits.slice(2) : digits;
}

export function isValidBdPhone(raw: string): boolean {
  return BD_MOBILE.test(normalizePhone(raw));
}
