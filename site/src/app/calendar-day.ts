/**
 * The day under a click on one half of the contribution calendar, as an index into the year, or null
 * past the last day. `x` and `y` run from 0 to 1 across the drawing: squares of 10 units every 12,
 * one column per week. A click in a gap picks the nearest square.
 */
export function dayAt(x: number, y: number, half: { firstWeek: number; weeks: number }, days: number): number | null {
  const nearest = (units: number, last: number) => Math.min(last, Math.max(0, Math.round((units - 5) / 12)));
  const week = half.firstWeek + nearest(x * half.weeks * 12, half.weeks - 1);
  const day = week * 7 + nearest(y * 82, 6);
  return day < days ? day : null;
}
