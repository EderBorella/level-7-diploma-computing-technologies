/**
 * How this prototype writes dates.
 *
 * Everything the user reads is UK format (DD/MM/YYYY) and a time appears
 * only when the record genuinely carries one.
 */

/** 28/08/2026, 16:00. A full timestamp, the way a date is written in the UK. */
export function formatDueAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}, ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/**
 * A date the UK way, and a time only when the record actually carries one.
 *
 * Seeded records hold a date alone ("2026-08-28") which `formatDueAt` reads
 * as midnight UTC and renders as "01:00" through British Summer Time. That
 * reads as a real appointment time to a planner, or a real collection time to
 * a supplier, so a date-only value is shown as a date and nothing more.
 */
export function formatDue(iso: string): string {
  if (!iso.includes('T')) {
    const [year, month, day] = iso.split('-');
    if (year && month && day) return `${day}/${month}/${year}`;
  }
  return formatDueAt(iso);
}
