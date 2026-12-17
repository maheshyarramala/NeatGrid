/**
 * CLIENT-SIDE FORMULA-SAFE CSV EXPORT
 * ---------------------------------------------------------------------------
 * Exports interactive demo tables cleanly as UTF-8 CSV (with BOM so Microsoft
 * Excel renders ₹ currency symbols accurately) while escaping spreadsheet
 * formula prefixes (=, +, -, @, tab, CR) to prevent CSV formula injection.
 */

export type CsvCellValue = string | number | boolean | null | undefined;

export function escapeCsvCell(value: CsvCellValue): string {
  if (value === null || value === undefined) return "";
  let str = String(value);

  // Neutralize spreadsheet formula triggers if leading character is unsafe
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvContent(
  headers: string[],
  rows: CsvCellValue[][]
): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(","));
  return `\uFEFF${[headerLine, ...bodyLines].join("\r\n")}\r\n`;
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: CsvCellValue[][]
): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const csv = buildCsvContent(headers, rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}
