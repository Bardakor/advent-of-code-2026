import raw from "@/data/days.json";

/** One day as exported by `python -m aoc export`. Trace and stats differ per day. */
export type DayData<Trace = unknown, Stats = unknown> = {
  day: number;
  title: string;
  url: string;
  notes: string;
  parts: { part: number; answer: string; ms: number }[];
  demo: { input: string; trace: Trace };
  stats: Stats;
  source: string;
};

export const YEAR: number = raw.year;
export const TOTAL_DAYS = 12; // Advent of Code runs 12 puzzles a year since 2025.
export const REPO = "https://github.com/Bardakor/advent-of-code";

export const days = raw.days as DayData[];

export function getDay(day: number): DayData | undefined {
  return days.find((d) => d.day === day);
}

export const starCount = days.reduce((n, d) => n + d.parts.length, 0);

/** Puzzles unlock at midnight US Eastern time (UTC-5 in December). */
export function unlockTime(day: number): number {
  return Date.UTC(YEAR, 11, day, 5);
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
