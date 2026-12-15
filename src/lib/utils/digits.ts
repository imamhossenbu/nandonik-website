/** Bangla digits typed on a phone keyboard become English ones. */
export const toEnglishDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
