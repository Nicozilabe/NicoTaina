/**
 * Parse a "YYYY-MM-DD" string as a local Date (midnight local time)
 * to avoid UTC offset shifting the calendar day.
 */
export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Format a local Date into "YYYY-MM-DD".
 */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Format a "YYYY-MM-DD" string in Spanish (e.g. "Domingo, 13 de diciembre de 2026").
 */
export function formatSpanishLongDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  const formatted = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/**
 * Format a month/year header in Spanish (e.g. "Diciembre 2026").
 */
export function formatSpanishMonthYear(year: number, monthIndex: number): string {
  const date = new Date(year, monthIndex, 1);
  const formatted = new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
