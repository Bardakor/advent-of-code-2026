"use client";

import { useCallback } from "react";
import { Replay } from "@/components/ascii/Replay";
import { Canvas, type Frame } from "@/lib/canvas";

export type Day1Trace = { ids: number[]; most: number[]; least: number[] };

/** IDs are read one by one into a tally; then the three at one end of the ranking light up. */
function frames(trace: Day1Trace, part: 1 | 2, cols: number): Frame[] {
  const { ids } = trace;
  const pick = part === 1 ? trace.most : trace.least;
  const tone = part === 1 ? "lamp" : "pine";
  const distinct = [...new Set(ids)].sort((a, b) => a - b);
  const width = Math.max(...ids.map((id) => String(id).length)) + 1;
  const max = Math.max(...distinct.map((d) => ids.filter((x) => x === d).length));
  const visible = Math.max(4, Math.floor((cols - 7) / width));
  const rows = 4 + distinct.length + 3;
  const out: Frame[] = [];

  const draw = (read: number, highlight: number[] = []) => {
    const c = new Canvas(rows, cols);
    // The list as a tape, scrolled so the ID being read stays in view.
    const start = Math.max(0, Math.min(read - Math.floor(visible / 2), ids.length - visible));
    c.put(0, 0, "list", "dim");
    ids.slice(start, start + visible).forEach((id, k) => {
      const i = start + k;
      const t = i === read ? "lamp" : i < read ? "frost" : "dim";
      c.put(0, 6 + k * width, String(id).padStart(width - 1), t);
      if (i === read) c.put(1, 6 + k * width + width - 2, "^", "lamp");
    });
    // The tally so far.
    const seen = ids.slice(0, read + 1);
    distinct.forEach((id, k) => {
      const n = seen.filter((x) => x === id).length;
      const t = highlight.includes(id) ? tone : n ? "snow" : "dim";
      c.put(3 + k, 0, String(id).padStart(4), t);
      c.put(3 + k, 5, "│", "dim");
      c.put(3 + k, 7, "▇".repeat(n), highlight.includes(id) ? tone : ids[read] === id ? "lamp" : "frost");
      c.put(3 + k, 7 + max + 1, n ? `×${n}` : "", t);
    });
    return c;
  };

  ids.forEach((id, i) => {
    const n = ids.slice(0, i + 1).filter((x) => x === id).length;
    out.push(draw(i).frame(`Read ${id}: seen ${n === 1 ? "once" : `${n} times`} so far.`));
  });

  const final = draw(ids.length - 1, pick);
  const product = pick.reduce((a, b) => a * b, 1);
  final.put(rows - 2, 0, `${part === 1 ? "most " : "least"} ${pick.join(" × ")} = ${product}`, tone);
  out.push(
    final.frame(
      `The three ${part === 1 ? "most" : "least"} common IDs are ${pick.join(", ")}; their product is the answer.`,
    ),
  );
  return out;
}

export function Day1Replay({ trace }: { trace: Day1Trace }) {
  const build = useCallback((part: 1 | 2, cols: number) => frames(trace, part, cols), [trace]);
  return <Replay label="Tallying container IDs" build={build} fps={4} />;
}
