import type { ReactNode } from "react";
import type { DayData } from "@/lib/data";
import { type Day1Trace, Day1Replay } from "./Day1Replay";
import { type Day2Trace, Day2Replay } from "./Day2Replay";
import { type Day3Trace, Day3Replay } from "./Day3Replay";
import { type Day4Trace, Day4Replay } from "./Day4Replay";
import { Day1Stats, Day2Stats, Day3Stats, Day4Stats } from "./stats";

/**
 * Each day's replay and input stats. The JSON shapes are fixed by aoc/days/dayNN.py
 * (`trace` and `stats`); add a day here after adding its Python module.
 */
export const VIEWS: Record<number, { replay: (d: DayData) => ReactNode; stats: (d: DayData) => ReactNode }> = {
  1: {
    replay: (d) => <Day1Replay trace={d.demo.trace as Day1Trace} />,
    stats: (d) => <Day1Stats s={d.stats as Day1Stats} />,
  },
  2: {
    replay: (d) => <Day2Replay trace={d.demo.trace as Day2Trace} />,
    stats: (d) => <Day2Stats s={d.stats as Day2Stats} />,
  },
  3: {
    replay: (d) => <Day3Replay trace={d.demo.trace as Day3Trace} />,
    stats: (d) => <Day3Stats s={d.stats as Day3Stats} />,
  },
  4: {
    replay: (d) => <Day4Replay trace={d.demo.trace as Day4Trace} />,
    stats: (d) => <Day4Stats s={d.stats as Day4Stats} />,
  },
};
