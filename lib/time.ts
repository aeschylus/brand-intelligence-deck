/**
 * Pure time utilities for computing weekly horizons.
 * No side effects — all functions take explicit inputs and return new values.
 */

import { TimeHorizon } from "./types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Format a Date as YYYY-MM-DD */
const toDateString = (d: Date): string =>
  d.toISOString().slice(0, 10);

/** Return Monday of the week containing `date` */
const mondayOf = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getUTCDay(); // 0=Sun, 1=Mon, ...
  const diff = day === 0 ? -6 : 1 - day; // distance to Monday
  d.setUTCDate(d.getUTCDate() + diff);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

/** Human-readable range label, e.g. "Jun 30 – Jul 6, 2026" */
const horizonLabel = (start: Date, end: Date): string => {
  const s = `${MONTHS[start.getUTCMonth()]} ${start.getUTCDate()}`;
  const e = `${MONTHS[end.getUTCMonth()]} ${end.getUTCDate()}, ${end.getUTCFullYear()}`;
  return `${s} – ${e}`;
};

/** Build a TimeHorizon for the ISO week containing `date` */
export const horizonForDate = (date: Date): TimeHorizon => {
  const start = mondayOf(date);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  return {
    weekStart: toDateString(start),
    weekEnd: toDateString(end),
    label: horizonLabel(start, end),
  };
};

/** Return the TimeHorizon for the current week */
export const currentWeekHorizon = (): TimeHorizon =>
  horizonForDate(new Date());

/** Return the TimeHorizon for the previous week */
export const previousWeekHorizon = (): TimeHorizon => {
  const lastWeek = new Date();
  lastWeek.setUTCDate(lastWeek.getUTCDate() - 7);
  return horizonForDate(lastWeek);
};

/** Return an array of the last N weekly horizons (newest first) */
export const recentHorizons = (n: number): TimeHorizon[] =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i * 7);
    return horizonForDate(d);
  });

/** Parse a YYYY-MM-DD string to a Date (UTC midnight) */
export const parseDate = (s: string): Date => new Date(`${s}T00:00:00Z`);

/** Format YYYY-MM-DD for display, e.g. "Mon, Jul 7" */
export const formatShort = (s: string): string => {
  const d = parseDate(s);
  return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};
