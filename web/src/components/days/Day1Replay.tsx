"use client";

import { useCallback } from "react";
import { Replay } from "@/components/ascii/Replay";
import { type Beat, Canvas, type Line, type Scene, type Tone } from "@/lib/canvas";
import { clamp, during, easeOut, lerp } from "@/lib/motion";

export type Day1Trace = { ids: number[]; most: number[]; least: number[] };

const TAPE = 6; // first column of the list
const TOP = 3; // first tally row
const BAR = 7; // first column of the tally bars

/**
 * IDs leave the list one at a time and drop into a tally; then the tally rows slide into
 * ranked order and the three at one end light up.
 */
function scene(trace: Day1Trace, part: 1 | 2, cols: number): Scene {
  const { ids } = trace;
  const n = ids.length;
  const pick = part === 1 ? trace.most : trace.least;
  const glow: Tone = part === 1 ? "lamp" : "pine";
  const distinct = [...new Set(ids)].sort((a, b) => a - b);
  const seen = (id: number, read: number) => ids.slice(0, read).filter((x) => x === id).length;
  // Ranked like Python's Counter.most_common: by count, ties in order of first appearance.
  const ranked = [...new Set(ids)].sort((a, b) => seen(b, n) - seen(a, n));
  const order = part === 1 ? ranked : [...ranked].reverse();
  const most = seen(ranked[0], n);
  const w = Math.max(...ids.map((id) => String(id).length)) + 1;
  const visible = Math.max(3, Math.floor((cols - TAPE) / w));
  // Scroll the list so the ID being read stays near the middle.
  const scrollFor = (i: number) => clamp(i - Math.floor(visible / 2), 0, Math.max(0, n - visible));
  const tapeX = (i: number, scroll: number) => TAPE + (i - scroll) * w;
  const result = TOP + distinct.length + 1;
  const product = pick.reduce((a, b) => a * b, 1);
  const rank = n + 1; // the beat that sorts the tally
  const choose = n + 2; // the beat that picks three

  const beats: Beat[] = [
    { caption: `A list of ${n} container IDs, read one at a time into a tally.`, seconds: 1 },
    ...ids.map((id, i) => {
      const k = seen(id, i + 1);
      return { caption: `Read ${id}: seen ${k === 1 ? "once" : `${k} times`} so far.`, seconds: 0.6 };
    }),
    {
      caption: part === 1 ? "Rank the IDs by how often they appear." : "Rank the IDs from rarest to most common.",
      seconds: 1.4,
    },
    {
      caption: `The three ${part === 1 ? "most" : "least"} common IDs are ${pick.join(", ")}; their product is the answer.`,
      seconds: 1.8,
    },
  ];

  const draw = (beat: number, p: number) => {
    const c = new Canvas(result + 1, cols);
    const reading = beat >= 1 && beat <= n ? beat - 1 : -1; // the ID read in this beat
    const read = Math.min(beat, n); // IDs read once this beat is over
    const landed = reading < 0 || p >= 0.8;
    const counted = landed ? read : read - 1;

    // The list glides along as it scrolls; IDs fade out at its edges.
    const scroll =
      reading >= 0 ? lerp(scrollFor(reading - 1), scrollFor(reading), during(p, 0, 0.3)) : scrollFor(read - 1);
    ids.forEach((id, i) => {
      const x = tapeX(i, scroll);
      const tone = i === reading ? "lamp" : i < read ? "frost" : "dim";
      c.sprite(0, x, String(id).padStart(w - 1), { tone, opacity: clamp(1 + (x - TAPE) / w) * clamp(1 + (cols - x - w) / w) });
    });
    c.sprite(0, 0, "list".padEnd(TAPE), { tone: "dim" }); // covers IDs scrolling off the left

    // The reader's caret follows the list, then bows out once every ID is in.
    if (read > 0) {
      const at = reading >= 0 ? lerp(Math.max(0, reading - 1), reading, during(p, 0, 0.3)) : n - 1;
      const opacity = reading === 0 ? during(p, 0, 0.3) : beat === rank ? 1 - during(p, 0, 0.3) : beat > rank ? 0 : 1;
      c.sprite(1, tapeX(at, scroll) + w - 2, "^", { tone: "lamp", opacity });
    }

    // The tally: one row per ID, sliding into ranked order once everything is counted.
    const sorted = beat === rank ? during(p, 0.1, 0.9) : beat > rank ? 1 : 0;
    const picking = beat === choose ? p : -1;
    distinct.forEach((id, k) => {
      const count = seen(id, counted);
      const fresh = reading >= 0 && landed && ids[reading] === id ? 1 : 0;
      const picked = pick.indexOf(id);
      const lit = picked >= 0 && picking >= 0.1 + picked * 0.12;
      const faded = picking >= 0.1 && picked < 0;
      const runs: Line = [
        [String(id).padStart(4), lit ? glow : faded || !count ? "dim" : "snow"],
        [" │ ", "dim"],
        ["▇".repeat(count - fresh), lit ? glow : faded ? "dim" : "frost"],
        ["▇".repeat(fresh), "lamp"],
        [`${" ".repeat(most - count)} ${count ? `×${count}` : ""}`, lit ? glow : "frost"],
      ];
      c.sprite(lerp(TOP + k, TOP + order.indexOf(id), sorted), 0, runs);
    });

    // The ID being read drops from the list to the end of its tally row.
    if (reading >= 0 && p > 0.25 && p < 0.8) {
      const id = ids[reading];
      const label = String(id);
      // It drops out of the list first, then slides across, so it never runs over its neighbours.
      const y = lerp(0, TOP + distinct.indexOf(id), during(p, 0.25, 0.7));
      const x = lerp(tapeX(reading, scroll) + w - 1 - label.length, BAR + seen(id, reading), during(p, 0.32, 0.8));
      c.sprite(y, x, p < 0.72 ? label : "▇", { tone: "lamp" });
    }

    if (picking >= 0) {
      const value = Math.round(product * during(picking, 0.45, 0.95, easeOut));
      c.sprite(result, 0, `${part === 1 ? "most " : "least"} ${pick.join(" × ")} = ${value}`, {
        tone: glow,
        opacity: during(picking, 0.3, 0.5),
      });
    }
    return c.picture();
  };

  return { beats, draw };
}

export function Day1Replay({ trace }: { trace: Day1Trace }) {
  const build = useCallback((part: 1 | 2, cols: number) => scene(trace, part, cols), [trace]);
  return <Replay label="Tallying container IDs" build={build} />;
}
