/** A CSV file Excel opens in Unicode. A value that would start a formula is kept as plain text. */
export const toCsv = (rows: string[][]) =>
  "﻿" + rows.map((r) => r.map((v) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replaceAll('"', '""')}"`).join(",") + "\r\n").join("");
